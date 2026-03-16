import multer from "multer";
import os from "os";
import path from "path";
import { randomUUID } from "crypto";
import AppError from "../utils/AppError.js";

// Store uploads in temporary disk storage to avoid in-memory pressure under concurrency.
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, os.tmpdir());
  },
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname) || ".bin";
    cb(null, `${Date.now()}-${randomUUID()}${extension}`);
  },
});

// Only accept actual images, reject malicious files masquerading as images
const multerFilter = (req, file, cb) => {
  const allowedImageTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
  ]);

  if (allowedImageTypes.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        "Not an image! Please upload only images.",
        400,
        "INVALID_FILE_TYPE",
      ),
      false,
    );
  }
};

export const uploadImage = multer({
  storage: storage,
  fileFilter: multerFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB strict limit
    files: 1,
  },
});
