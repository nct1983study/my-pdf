import mongoose from "mongoose";
const fileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  path: { type: String, required: true },
  size: { type: Number, required: true },
  type: { type: String, required: true },
  processedType: { type: String },
  email: { type: String },
  // For guest users
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});
var File_default = mongoose.model("File", fileSchema);
export {
  File_default as default
};
