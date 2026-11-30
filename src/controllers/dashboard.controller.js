import mongoose, { isValidObjectId } from "mongoose";
import { Video } from "../models/video.models.js";
import * as subscriptionModule from "../models/subscription.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Handle model export whether exported as 'Subscription' or 'Subsrciption'
const Subscription =
  subscriptionModule.Subscription || subscriptionModule.Subsrciption;

const ALLOWED_SORT_FIELDS = ["createdAt", "views", "duration", "title"];

// helper to validate and return the authenticated channel's ObjectId
const getAuthenticatedChannelId = (req) => {
  if (!req.user?._id) {
    throw new ApiError(401, "Unauthorized request");
  }

  if (!isValidObjectId(req.user._id)) {
    throw new ApiError(400, "Invalid User ID");
  }

  return new mongoose.Types.ObjectId(req.user._id);
};

// controller to get channel stats (views, subscribers, videos, likes)
const getChannelStats = asyncHandler(async (req, res) => {
  const channelId = getAuthenticatedChannelId(req);

  // run video/like aggregation and subscriber aggregation concurrently
  const [videoStats, subscriberStats] = await Promise.all([
    Video.aggregate([
      {
        $match: {
          owner: channelId,
        },
      },
      {
        $lookup: {
          from: "likes",
          localField: "_id",
          foreignField: "video",
          as: "likes",
        },
      },
      {
        $group: {
          _id: null,
          totalVideos: { $sum: 1 },
          publishedVideos: {
            $sum: {
              $cond: [{ $eq: ["$isPublished", true] }, 1, 0],
            },
          },
          totalViews: { $sum: { $ifNull: ["$views", 0] } },
          totalLikes: { $sum: { $size: "$likes" } },
        },
      },
    ]),
    Subscription.aggregate([
      {
        $match: {
          channel: channelId,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "subscriber",
          foreignField: "_id",
          as: "subscriberUser",
        },
      },
      {
        // exclude dangling subscriptions whose subscriber account was deleted
        $match: {
          "subscriberUser.0": { $exists: true },
        },
      },
      {
        $count: "totalSubscribers",
      },
    ]),
  ]);

  // edge case: safely default all stats to 0 when channel has no videos or subscribers
  const stats = {
    totalVideos: videoStats[0]?.totalVideos || 0,
    publishedVideos: videoStats[0]?.publishedVideos || 0,
    totalViews: videoStats[0]?.totalViews || 0,
    totalSubscribers: subscriberStats[0]?.totalSubscribers || 0,
    totalLikes: videoStats[0]?.totalLikes || 0,
  };

  return res
    .status(200)
    .json(new ApiResponse(200, stats, "Channel stats fetched successfully"));
});

// controller to get all videos uploaded by the channel (including unpublished)
const getChannelVideos = asyncHandler(async (req, res) => {
  const channelId = getAuthenticatedChannelId(req);
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortType = "desc",
    isPublished,
  } = req.query || {};

  // sanitize pagination and sorting parameters
  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const sortField = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : "createdAt";
  const sortDirection =
    typeof sortType === "string" && sortType.toLowerCase() === "asc" ? 1 : -1;

  const matchStage = {
    owner: channelId,
  };

  // optional filter to inspect only published or unpublished videos
  if (isPublished === "true" || isPublished === "false") {
    matchStage.isPublished = isPublished === "true";
  }

  // aggregation pipeline to get channel videos with likes and comments counts
  const videosAggregate = Video.aggregate([
    {
      $match: matchStage,
    },
    {
      $lookup: {
        from: "likes",
        localField: "_id",
        foreignField: "video",
        as: "likes",
      },
    },
    {
      $lookup: {
        from: "comments",
        localField: "_id",
        foreignField: "video",
        as: "comments",
      },
    },
    {
      $addFields: {
        likesCount: {
          $size: "$likes",
        },
        commentsCount: {
          $size: "$comments",
        },
      },
    },
    {
      $sort: {
        [sortField]: sortDirection,
      },
    },
    {
      $project: {
        videoFIle: 1,
        thumdbnail: 1,
        title: 1,
        description: 1,
        duration: 1,
        views: 1,
        isPublished: 1,
        createdAt: 1,
        updatedAt: 1,
        likesCount: 1,
        commentsCount: 1,
      },
    },
  ]);

  const videos = await Video.aggregatePaginate(videosAggregate, {
    page: pageNumber,
    limit: limitNumber,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, videos, "Channel videos fetched successfully"));
});

export { getChannelStats, getChannelVideos };
