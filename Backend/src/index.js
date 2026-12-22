import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./db/index.js";
import { app } from "./app.js";

dotenv.config({
  path: "./.env",
});

const port = process.env.PORT || 8000;
const DB_RETRY_INTERVAL_MS = 10000;

app.listen(port, () => {
  console.log(`Server is running at port: ${port}`);
});

let isConnecting = false;

async function ensureDbConnection() {
  if (isConnecting || mongoose.connection.readyState === 1) {
    return;
  }

  isConnecting = true;
  const connected = await connectDB();
  isConnecting = false;

  if (!connected) {
    setTimeout(ensureDbConnection, DB_RETRY_INTERVAL_MS);
  }
}

ensureDbConnection();
