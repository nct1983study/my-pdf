import mongoose from "mongoose";
const jobSchema = new mongoose.Schema({
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: "File", required: true },
  type: { type: String, required: true },
  status: { type: String, enum: ["pending", "processing", "done", "error"], default: "pending" },
  resultPath: { type: String },
  createdAt: { type: Date, default: Date.now }
});
var Job_default = mongoose.model("Job", jobSchema);
export {
  Job_default as default
};
