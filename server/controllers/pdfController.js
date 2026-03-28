import File from "../models/File.js";
import Job from "../models/Job.js";
import { processPdfJob } from "../services/pdfService.js";
import path from "path";
import fs from "fs";
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const { email } = req.body;
    const userId = req.user?.userId;
    const file = new File({
      filename: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      type: req.file.mimetype,
      email: email || null,
      userId: userId || null
    });
    await file.save();
    res.status(201).json({ fileId: file._id, message: "File uploaded successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error uploading file" });
  }
};
const processFile = async (req, res) => {
  try {
    const { fileId, toolType, email } = req.body;
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: "File not found" });
    if (email && !file.email) {
      file.email = email;
      await file.save();
    }
    const job = new Job({
      fileId: file._id,
      type: toolType,
      status: "pending"
    });
    await job.save();
    processPdfJob(job._id.toString(), file, toolType, {}).catch(console.error);
    res.json({ jobId: job._id, message: "Processing started" });
  } catch (error) {
    res.status(500).json({ message: "Error starting process" });
  }
};
const getJobStatus = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json({ status: job.status, resultPath: job.resultPath });
  } catch (error) {
    res.status(500).json({ message: "Error fetching job status" });
  }
};
const downloadResult = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId).populate("fileId");
    if (!job || job.status !== "done" || !job.resultPath) {
      return res.status(404).json({ message: "Result not found" });
    }
    const filePath = path.resolve(job.resultPath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found on server" });
    }
    const fileName = path.basename(filePath);
    res.download(filePath, fileName);
  } catch (error) {
    res.status(500).json({ message: "Error downloading file" });
  }
};
export {
  downloadResult,
  getJobStatus,
  processFile,
  uploadFile
};
