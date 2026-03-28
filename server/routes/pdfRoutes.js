import express from "express";
import { uploadFile, processFile, getJobStatus, downloadResult } from "../controllers/pdfController.js";
import { upload } from "../middlewares/uploadMiddleware.js";
const router = express.Router();
router.post("/upload", upload.single("file"), uploadFile);
router.post("/process", processFile);
router.get("/status/:jobId", getJobStatus);
router.get("/download/:jobId", downloadResult);
var pdfRoutes_default = router;
export {
  pdfRoutes_default as default
};
