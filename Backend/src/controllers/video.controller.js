import mongoose, { isValidObjectId } from "mongoose";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { Video } from "../models/video.models.js";
import { User } from "../models/user.models.js";
import { Comment } from "../models/comment.models.js";
import { Like } from "../models/like.models.js";
import { Playlist } from "../models/playlist.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  deleteFromCloudinary,
  extractCloudinaryPublicId,
  uploadOnCloudinary,
} from "../utils/cloudinary.js";

const ALLOWED_SORT_FIELDS = ["createdAt", "views", "duration", "title"];

// escape special regex characters in user search queries
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const MIME_EXTENSION_MAP = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/ogg": "ogg",
  "video/quicktime": "mov",
  "video/x-matroska": "mkv",
};

const sanitizeDownloadName = (title, fallback = "videotube-video") => {
  if (!title || typeof title !== "string") return fallback;
  const cleaned = title
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
  return cleaned || fallback;
};

const normalizeVideoSourceUrl = (rawUrl) => {
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.hostname.endsWith("cloudinary.com") &&
      parsed.protocol === "http:"
    ) {
      parsed.protocol = "https:";
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
};

const resolveVideoExtension = (sourceUrl, contentType = "") => {
  try {
    const pathname = new URL(sourceUrl).pathname;
    const match = pathname.match(/\.([a-zA-Z0-9]{2,5})$/);
    if (match?.[1]) return match[1].toLowerCase();
  } catch {
    // ignore URL parse failure and fall back to content-type
  }

  const normalizedMime = contentType.split(";")[0].trim().toLowerCase();
  return MIME_EXTENSION_MAP[normalizedMime] || "mp4";
};

const getAllVideos = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    query,
    sortBy = "createdAt",
    sortType = "desc",
    userId,
  } = req.query || {};

  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const sortField = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : "createdAt";
  const sortDirection =
    typeof sortType === "string" && sortType.toLowerCase() === "asc" ? 1 : -1;

  const matchStage = {
    isPublished: true,
  };

  if (query && typeof query === "string" && query.trim() !== "") {
    const safePattern = escapeRegex(query.trim());
    matchStage.$or = [
      { title: { $regex: safePattern, $options: "i" } },
      { description: { $regex: safePattern, $options: "i" } },
    ];
  }

  if (userId) {
    if (!isValidObjectId(userId)) {
      throw new ApiError(400, "Invalid User ID");
    }
    matchStage.owner = new mongoose.Types.ObjectId(userId);
  }

  const videosAggregate = Video.aggregate([
    {
      $match: matchStage,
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
      $match: {
        owner: { $exists: true, $ne: null },
      },
    },
    {
      $sort: {
        [sortField]: sortDirection,
      },
    },
    {
      $project: {
        title: 1,
        description: 1,
        thumbnail: 1,
        videoFile: 1,
        duration: 1,
        views: 1,
        isPublished: 1,
        createdAt: 1,
        owner: 1,
      },
    },
  ]);

  const videos = await Video.aggregatePaginate(videosAggregate, {
    page: pageNumber,
    limit: limitNumber,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, videos, "Videos fetched successfully"));
});

const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body || {};

  if (!req.user?._id) {
    throw new ApiError(401, "Unauthorized request");
  }

  if (
    !title ||
    typeof title !== "string" ||
    title.trim() === "" ||
    !description ||
    typeof description !== "string" ||
    description.trim() === ""
  ) {
    throw new ApiError(400, "Title and description are required");
  }

  const videoLocalPath = req.files?.videoFile?.[0]?.path;
  const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

  if (!videoLocalPath) {
    throw new ApiError(400, "Video file is required");
  }

  if (!thumbnailLocalPath) {
    throw new ApiError(400, "Thumbnail file is required");
  }

  const [uploadVideo, uploadThumbnail] = await Promise.all([
    uploadOnCloudinary(videoLocalPath),
    uploadOnCloudinary(thumbnailLocalPath),
  ]);

  const videoUrl = uploadVideo?.secure_url || uploadVideo?.url;
  const thumbnailUrl = uploadThumbnail?.secure_url || uploadThumbnail?.url;

  if (!videoUrl) {
    if (uploadThumbnail?.public_id) {
      await deleteFromCloudinary(uploadThumbnail.public_id).catch(() => {});
    }
    throw new ApiError(500, "Failed to upload video file");
  }

  if (!thumbnailUrl) {
    if (uploadVideo?.public_id) {
      await deleteFromCloudinary(uploadVideo.public_id, {
        resource_type: "video",
      }).catch(() => {});
    }
    throw new ApiError(500, "Failed to upload thumbnail file");
  }

  let video;
  try {
    video = await Video.create({
      title: title.trim(),
      description: description.trim(),
      videoFile: videoUrl,
      thumbnail: thumbnailUrl,
      duration: uploadVideo.duration || 0,
      owner: req.user._id,
    });
  } catch (createError) {
    await Promise.all([
      uploadVideo?.public_id
        ? deleteFromCloudinary(uploadVideo.public_id, {
            resource_type: "video",
          }).catch(() => {})
        : Promise.resolve(),
      uploadThumbnail?.public_id
        ? deleteFromCloudinary(uploadThumbnail.public_id).catch(() => {})
        : Promise.resolve(),
    ]);
    throw createError;
  }

  if (!video) {
    throw new ApiError(500, "Failed to publish video");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, video, "Video uploaded successfully"));
});

const getVideoById = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId || !isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid Video ID");
  }

  const foundVideo = await Video.findById(videoId);
  if (!foundVideo) {
    throw new ApiError(404, "Video not found in the database");
  }

  if (
    !foundVideo.isPublished &&
    foundVideo.owner?.toString() !== req.user?._id?.toString()
  ) {
    throw new ApiError(
      403,
      "This video is private and only accessible by the owner"
    );
  }

  // increment view count and record in authenticated user's watch history
  await Video.findByIdAndUpdate(videoId, { $inc: { views: 1 } });

  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { watchHistory: videoId },
    });
  }

  const requesterId = req.user?._id
    ? new mongoose.Types.ObjectId(req.user._id)
    : null;

  const video = await Video.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(videoId),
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
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
        pipeline: [
          {
            $lookup: {
              from: "subscriptions",
              localField: "_id",
              foreignField: "channel",
              as: "subscribers",
            },
          },
          {
            $addFields: {
              subscribersCount: { $size: "$subscribers" },
              isSubscribed: {
                $cond: {
                  if: requesterId
                    ? { $in: [requesterId, "$subscribers.subscriber"] }
                    : false,
                  then: true,
                  else: false,
                },
              },
            },
          },
          {
            $project: {
              fullName: 1,
              username: 1,
              avatar: 1,
              subscribersCount: 1,
              isSubscribed: 1,
            },
          },
        ],
      },
    },
    {
      $addFields: {
        likesCount: { $size: "$likes" },
        owner: { $first: "$owner" },
        isLiked: {
          $cond: {
            if: requesterId ? { $in: [requesterId, "$likes.likedBy"] } : false,
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        likes: 0,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, video[0], "Video Found Successfully"));
});

const updateVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const { title, description } = req.body || {};
  const thumbnailLocalPath = req.file?.path;

  if (!req.user?._id) {
    throw new ApiError(401, "Unauthorized request");
  }

  if (!videoId || !isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid Video ID");
  }

  const existingVideo = await Video.findById(videoId);
  if (!existingVideo) {
    throw new ApiError(404, "Video not found");
  }

  if (existingVideo.owner?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to update this video");
  }

  const updateFields = {};
  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      throw new ApiError(400, "Title cannot be empty");
    }
    updateFields.title = title.trim();
  }

  if (description !== undefined) {
    if (typeof description !== "string" || description.trim() === "") {
      throw new ApiError(400, "Description cannot be empty");
    }
    updateFields.description = description.trim();
  }

  if (thumbnailLocalPath) {
    const uploadThumbnail = await uploadOnCloudinary(thumbnailLocalPath);
    const thumbnailUrl = uploadThumbnail?.secure_url || uploadThumbnail?.url;
    if (!thumbnailUrl) {
      throw new ApiError(500, "Upload thumbnail failed");
    }
    updateFields.thumbnail = thumbnailUrl;
  }

  if (Object.keys(updateFields).length === 0) {
    throw new ApiError(
      400,
      "At least title, description, or thumbnail is required to update"
    );
  }

  const updatedVideo = await Video.findByIdAndUpdate(
    videoId,
    { $set: updateFields },
    { new: true }
  );

  if (thumbnailLocalPath && existingVideo.thumbnail) {
    const publicId = extractCloudinaryPublicId(existingVideo.thumbnail);
    if (publicId) {
      await deleteFromCloudinary(publicId).catch((err) =>
        console.error("Failed to delete old thumbnail:", err)
      );
    }
  }

  return res
    .status(200)
    .json(new ApiResponse(200, updatedVideo, "Video updated successfully"));
});

const deleteVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!req.user?._id) {
    throw new ApiError(401, "Unauthorized request");
  }

  if (!videoId || !isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid Video ID");
  }

  const foundVideo = await Video.findById(videoId);
  if (!foundVideo) {
    throw new ApiError(404, "Video does not exist");
  }

  if (foundVideo.owner?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to delete this video");
  }

  const videoPublicId = extractCloudinaryPublicId(foundVideo.videoFile);
  const thumbnailPublicId = extractCloudinaryPublicId(foundVideo.thumbnail);

  if (videoPublicId) {
    await deleteFromCloudinary(videoPublicId, { resource_type: "video" }).catch(
      (err) => console.error("Failed to delete video from Cloudinary:", err)
    );
  }
  if (thumbnailPublicId) {
    await deleteFromCloudinary(thumbnailPublicId, {
      resource_type: "image",
    }).catch((err) =>
      console.error("Failed to delete thumbnail from Cloudinary:", err)
    );
  }

  // find comment IDs so likes on deleted comments can also be cleaned up
  const videoComments = await Comment.find({ video: videoId }).select("_id");
  const commentIds = videoComments.map((comment) => comment._id);

  await Promise.all([
    Video.findByIdAndDelete(videoId),
    Comment.deleteMany({ video: videoId }),
    Like.deleteMany({
      $or: [
        { video: videoId },
        ...(commentIds.length ? [{ comment: { $in: commentIds } }] : []),
      ],
    }),
    Playlist.updateMany({ videos: videoId }, { $pull: { videos: videoId } }),
    User.updateMany(
      { watchHistory: videoId },
      { $pull: { watchHistory: videoId } }
    ),
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Video Deleted Successfully"));
});

const togglePublishStatus = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!req.user?._id) {
    throw new ApiError(401, "Unauthorized request");
  }

  if (!videoId || !isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid Video ID");
  }

  const foundVideo = await Video.findById(videoId);
  if (!foundVideo) {
    throw new ApiError(404, "Video does not exist");
  }

  if (foundVideo.owner?.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not authorized to modify this video");
  }

  const toggledVideo = await Video.findByIdAndUpdate(
    videoId,
    {
      $set: {
        isPublished: !foundVideo.isPublished,
      },
    },
    {
      new: true,
    }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, toggledVideo, "Publish status changed"));
});

const downloadVideo = asyncHandler(async (req, res) => {
  const { videoId } = req.params;

  if (!videoId || !isValidObjectId(videoId)) {
    throw new ApiError(400, "Invalid Video ID");
  }

  const foundVideo = await Video.findById(videoId).select(
    "title videoFile isPublished owner"
  );
  if (!foundVideo) {
    throw new ApiError(404, "Video does not exist");
  }

  if (
    !foundVideo.isPublished &&
    foundVideo.owner?.toString() !== req.user?._id?.toString()
  ) {
    throw new ApiError(
      403,
      "This video is private and only accessible by the owner"
    );
  }

  if (!foundVideo.videoFile) {
    throw new ApiError(404, "Video file is not available");
  }

  const sourceUrl = normalizeVideoSourceUrl(foundVideo.videoFile);
  const abortController = new AbortController();

  res.on("close", () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  let upstream;
  try {
    upstream = await fetch(sourceUrl, {
      method: req.method === "HEAD" ? "HEAD" : "GET",
      signal: abortController.signal,
    });
  } catch (err) {
    if (abortController.signal.aborted || err?.name === "AbortError") {
      return;
    }
    throw new ApiError(502, "Unable to reach video storage for download");
  }

  if (!upstream.ok) {
    throw new ApiError(502, "Failed to retrieve video file from storage");
  }

  const contentType = upstream.headers.get("content-type") || "video/mp4";
  const contentLength = upstream.headers.get("content-length");
  const ext = resolveVideoExtension(sourceUrl, contentType);
  const baseName = sanitizeDownloadName(foundVideo.title);
  const filename = `${baseName}.${ext}`;

  res.setHeader("Content-Type", contentType);
  if (contentLength) {
    res.setHeader("Content-Length", contentLength);
  }
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`
  );
  res.setHeader("Cache-Control", "private, max-age=300");

  if (req.method === "HEAD") {
    return res.status(200).end();
  }

  if (!upstream.body) {
    throw new ApiError(502, "Empty video stream received");
  }

  try {
    await pipeline(Readable.fromWeb(upstream.body), res);
  } catch (err) {
    if (
      abortController.signal.aborted ||
      err?.name === "AbortError" ||
      err?.code === "ERR_STREAM_PREMATURE_CLOSE"
    ) {
      return;
    }
    if (!res.headersSent) {
      throw new ApiError(502, "Interrupted while streaming video download");
    }
  }
});

export {
  getAllVideos,
  publishAVideo,
  getVideoById,
  updateVideo,
  deleteVideo,
  togglePublishStatus,
  downloadVideo,
};
