import mongoose from "mongoose";

const resetSchema = new mongoose.Schema({
  userId: String,
  token: String,
  expires: Date
});

export default mongoose.model("ResetToken", resetSchema);