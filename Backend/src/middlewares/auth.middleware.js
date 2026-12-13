import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.models.js";

const extractAccessToken = (req) => {
  const authHeader = req.header("Authorization");
  return (
    req.cookies?.accessToken ||
    (authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader?.trim())
  );
};

const findAuthenticatedUser = async (token) => {
  const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  return User.findById(decodedToken?._id).select("-password -refreshToken");
};

export const verifyJWT = asyncHandler(async (req, res, next) => {
  try {
    const token = extractAccessToken(req);

    if (!token) {
      throw new ApiError(401, "Unauthorized request");
    }

    const user = await findAuthenticatedUser(token);

    if (!user) {
      throw new ApiError(401, "Invalid Access Token");
    }

    req.user = user;
    next();
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid access token");
  }
});

// Attach req.user when a valid access token is present, otherwise continue as guest
export const optionalVerifyJWT = asyncHandler(async (req, res, next) => {
  const token = extractAccessToken(req);

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const user = await findAuthenticatedUser(token);
    req.user = user || null;
  } catch {
    req.user = null;
  }

  return next();
});
