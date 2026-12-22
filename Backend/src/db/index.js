import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URL}/${DB_NAME}`,
      {
        serverSelectionTimeoutMS: 5000,
      }
    );
    console.log(
      `\nMongoDB connected !! DB HOST: ${connectionInstance.connection.host}`
    );
    return true;
  } catch (err) {
    console.error("MongoDB connection error:", err?.message || err);
    return false;
  }
};

export default connectDB;
