import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import https from "https";
import dotenv from "dotenv";
import { ApiError } from "./ApiError.js";

dotenv.config({
  path: "./.env",
});

// Node 19+ defaults https.globalAgent to keepAlive=true, which can trigger 499 Request Timeout
// on multipart stream uploads to Cloudinary; use a dedicated non-keepAlive agent for uploads.
const cloudinaryHttpsAgent = new https.Agent({ keepAlive: false });
const CHUNKED_UPLOAD_THRESHOLD_BYTES = 20 * 1024 * 1024; // 20 MB

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// safely remove temporary local file from disk if it exists
const removeLocalFile = (localFilePath) => {
  try {
    if (localFilePath && fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
  } catch (cleanupError) {
    console.error("Failed to remove temp file:", cleanupError);
  }
};

// clean up any temporary Multer files attached to a request
const cleanupRequestFiles = (req) => {
  if (!req) return;
  if (req.file?.path) {
    removeLocalFile(req.file.path);
  }
  if (req.files && typeof req.files === "object") {
    const fileGroups = Array.isArray(req.files)
      ? [req.files]
      : Object.values(req.files);
    for (const group of fileGroups) {
      if (!Array.isArray(group)) continue;
      for (const file of group) {
        if (file?.path) {
          removeLocalFile(file.path);
        }
      }
    }
  }
};

// extract Cloudinary public_id from a full secure/http Cloudinary URL
const extractCloudinaryPublicId = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return null;

  const uploadMarker = "/upload/";
  const uploadIdx = fileUrl.indexOf(uploadMarker);
  if (uploadIdx === -1) {
    return fileUrl.split("/").pop()?.split(".")[0] || null;
  }

  const afterUpload = fileUrl.slice(uploadIdx + uploadMarker.length);
  // strip optional version segment like v1700000000/ and file extension
  const withoutVersion = afterUpload.replace(/^v\d+\//, "");
  return withoutVersion.replace(/\.[^/.]+$/, "");
};

const uploadLargePromise = (localFilePath, options) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader.upload_large(localFilePath, options, (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result);
      }
    });
  });

const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) return null;

    const fileSize = fs.existsSync(localFilePath)
      ? fs.statSync(localFilePath).size
      : 0;

    const uploadOptions = {
      resource_type: "auto",
      agent: cloudinaryHttpsAgent,
      timeout: 120000,
    };

    const response =
      fileSize > CHUNKED_UPLOAD_THRESHOLD_BYTES
        ? await uploadLargePromise(localFilePath, {
            ...uploadOptions,
            chunk_size: CHUNKED_UPLOAD_THRESHOLD_BYTES,
          })
        : await cloudinary.uploader.upload(localFilePath, uploadOptions);

    return response;
  } catch (error) {
    console.error(
      "Cloudinary upload error:",
      error?.error?.message || error?.message || error
    );
    return null;
  } finally {
    // remove the locally saved temporary file after upload attempt
    removeLocalFile(localFilePath);
  }
};

const deleteFromCloudinary = async (
  publicId,
  resourceTypeOrOptions = "image"
) => {
  try {
    if (!publicId) return null;

    const resourceType =
      typeof resourceTypeOrOptions === "string"
        ? resourceTypeOrOptions
        : resourceTypeOrOptions?.resource_type || "image";

    const response = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      agent: cloudinaryHttpsAgent,
    });

    return response;
  } catch (error) {
    throw new ApiError(
      500,
      error?.message || "Error while deleting the file from cloudinary"
    );
  }
};

export {
  uploadOnCloudinary,
  deleteFromCloudinary,
  extractCloudinaryPublicId,
  removeLocalFile,
  cleanupRequestFiles,
};
