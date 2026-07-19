import { questionAnswering } from "@huggingface/inference";
import mongoose from "mongoose";

const guestPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { 
    type: String, 
    required: true,
    minlength: [1, "Content is required"]
  },
  explanation: String,
  name: { type: String, required: true },
  location: String,
  city: String,
  email: { type: String, lowercase: true },
  image: String,
  type: { 
    type: String, 
    required: true,
    enum: ['quotes', 'quote','poems', 'shayeris','funny', 'stories', 'meme', 'other'],
    lowercase: true 
  },
  isApproved: { type: Boolean, default: false },
  isRejected: { type: Boolean, default: false },
  rejectionReason: { type: String, default: "" },
  adminReply: { type: String, default: "" },
  replies: [{
    message: String,
    isAI: { type: Boolean, default: false },
    isAdmin: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }],
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  approvedAt: Date,
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  rejectedAt: Date,
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  dislikedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likes: { type: Number, default: 0 },
  dislikes: { type: Number, default: 0 },

  // ✅ AUTO-MODERATION FIELDS - ADD কর
  isFlagged: { type: Boolean, default: false },
  flagReason: { type: String, default: '' },
  spamScore: { type: Number, default: 0, min: 0, max: 5 },

  // ✅ SCHEDULE POSTS FIELDS - ADD কর
  publishAt: { type: Date, default: null },
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'approved', 'rejected'],
    default: 'pending'
  },

  // ✅ DUPLICATE CHECK FIELD - ADD কর
  contentHash: { type: String, index: true },
  
  // ✅ LINK TO USER - ADD কর (Registered User Guest Post দিলে)
  author: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  }
  
}, { timestamps: true });

// ✅ INDEX FOR FAST QUERIES - ADD কর
guestPostSchema.index({ status: 1, createdAt: -1 });
guestPostSchema.index({ type: 1, status: 1 });
guestPostSchema.index({ isFlagged: 1, spamScore: -1 });

export default mongoose.model("GuestPost", guestPostSchema);