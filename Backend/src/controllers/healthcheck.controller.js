import mongoose from "mongoose";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// controller to verify API and database health
const healthcheck = asyncHandler(async (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        status: "OK",
        dbConnected: isDbConnected,
        timestamp: new Date().toISOString(),
      },
      "Healthcheck passed successfully"
    )
  );
});

export { healthcheck };
