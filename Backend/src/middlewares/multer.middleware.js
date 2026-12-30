import multer from "multer";
import fs from "fs";

const TEMP_DIR = "./public/temp";
const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    fs.mkdirSync(TEMP_DIR, { recursive: true });
    cb(null, TEMP_DIR);
  },
  filename: function (req, file, cb) {
    // prevent filename collisions across concurrent uploads
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
  },
});
