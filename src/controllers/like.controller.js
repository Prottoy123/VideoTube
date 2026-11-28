import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.models.js";
import { Video } from "../models/video.models.js";
import { Comment } from "../models/comment.models.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// helper to ensure private videos are only accessible by their owner
const ensureVideoAccessible = (video, userId, errorMessage) => {
  if (!video.isPublished && video.owner?.toString() !== userId.toString()) {
    throw new ApiError(403, errorMessage);
  }
};

// target configuration mapping for uniform like toggling across entities
const LIKE_TARGETS = {
  video: {
    model: Video,
    label: "Video",
    validateAccess: async (video, userId) => {
      ensureVideoAccessible(video, userId, "Cannot like a private video");
    },
  },
  comment: {
    model: Comment,
    label: "Comment",
    validateAccess: async (comment, userId) => {
      if (!comment.video) return;
      const parentVideo = await Video.findById(comment.video);
      if (parentVideo) {
        ensureVideoAccessible(
          parentVideo,
          userId,
          "Cannot like a comment on a private video"
        );
      }
    },
  },
  tweet: {
    model: Tweet,
    label: "Tweet",
  },
};

// shared helper to toggle like (like / unlike) for video, comment, or tweet
const toggleLikeForTarget = async (req, res, targetType, targetId) => {
  const {
    model: TargetModel,
    label,
    validateAccess,
  } = LIKE_TARGETS[targetType];

  // check if user is authenticated
  if (!req.user?._id) {
    throw new ApiError(401, "Unauthorized request");
  }

  // validation - check if targetId is valid
  if (!targetId || !isValidObjectId(targetId)) {
    throw new ApiError(400, `Invalid ${label} ID`);
  }

  // check if target exists in DB
  const targetDoc = await TargetModel.findById(targetId);
  if (!targetDoc) {
    throw new ApiError(404, `${label} does not exist`);
  }

  // edge case: validate privacy/access rules if applicable
  if (validateAccess) {
    await validateAccess(targetDoc, req.user._id);
  }

  // check if like already exists
  const existingLike = await Like.findOne({
    [targetType]: targetId,
    likedBy: req.user._id,
  });

  // if already liked, remove like (unlike)
  if (existingLike) {
    await Like.findByIdAndDelete(existingLike._id);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { isLiked: false },
          `${label} unliked successfully`
        )
      );
  }

  // if not liked, create like entry
  const newLike = await Like.create({
    [targetType]: targetId,
    likedBy: req.user._id,
  });

  if (!newLike) {
    throw new ApiError(500, `Failed to like ${label.toLowerCase()}`);
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { isLiked: true, like: newLike },
        `${label} liked successfully`
      )
    );
};

// controller to toggle like on a video
const toggleVideoLike = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  return toggleLikeForTarget(req, res, "video", videoId);
});

// controller to toggle like on a comment
const toggleCommentLike = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  return toggleLikeForTarget(req, res, "comment", commentId);
});

// controller to toggle like on a tweet
const toggleTweetLike = asyncHandler(async (req, res) => {
  const { tweetId } = req.params;
  return toggleLikeForTarget(req, res, "tweet", tweetId);
});

// controller to get all liked videos for the authenticated user
const getLikedVideos = asyncHandler(async (req, res) => {
  // check if user is authenticated
  if (!req.user?._id) {
    throw new ApiError(401, "Unauthorized request");
  }

  const userId = new mongoose.Types.ObjectId(req.user._id);

  // aggregation pipeline to get all liked videos with video and owner details
  const likedVideos = await Like.aggregate([
    {
      // match only video likes belonging to this user (exclude comment/tweet likes)
      $match: {
        likedBy: userId,
        video: { $exists: true, $ne: null },
      },
    },
    {
      $lookup: {
        from: "videos",
        localField: "video",
        foreignField: "_id",
        as: "likedVideo",
        pipeline: [
          {
            // filter out unpublished videos unless owned by the requesting user
            $match: {
              $or: [{ isPublished: true }, { owner: userId }],
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [
                {
                  $project: {
                    fullName: 1,
                    username: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: "$owner",
              },
            },
          },
          {
            // filter out videos whose owner account no longer exists
            $match: {
              owner: { $exists: true, $ne: null },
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
              owner: 1,
            },
          },
        ],
      },
    },
    {
      $addFields: {
        likedVideo: {
          $first: "$likedVideo",
        },
      },
    },
    {
      // filter out deleted or inaccessible videos
      $match: {
        likedVideo: { $exists: true, $ne: null },
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    {
      $project: {
        _id: 1,
        likedVideo: 1,
        createdAt: 1,
      },
    },
  ]);

  return res
    .status(200)
    .json(
      new ApiResponse(200, likedVideos, "Liked videos fetched successfully")
    );
});

export { toggleCommentLike, toggleTweetLike, toggleVideoLike, getLikedVideos };
