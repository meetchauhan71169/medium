import multer from "multer";
import AppError from "../utils/AppError.js";

// Keep images in memory buffer (ideal for sending directly to AWS S3/Cloudinary later)
const storage = multer.memoryStorage();

// Only accept actual images, reject malicious files masquerading as images
const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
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
  },
});
