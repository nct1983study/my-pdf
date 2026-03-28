import multer from "multer";
import path from "path";
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), "uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      "application/pdf",
      "text/plain",
      "text/markdown",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      // docx
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      // xlsx
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      // pptx
      "application/msword",
      // doc
      "application/vnd.ms-excel",
      // xls
      "application/vnd.ms-powerpoint"
      // ppt
    ];
    if (allowedMimeTypes.includes(file.mimetype) || file.mimetype.startsWith("image/") || file.originalname.endsWith(".md")) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Allowed: PDF, Images, TXT, MD, DOCX, XLSX, PPTX."));
    }
  }
});
export {
  upload
};
