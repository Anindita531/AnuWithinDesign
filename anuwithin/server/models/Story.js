import mongoose from "mongoose";

const storySchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  content: { 
    type: String, 
    required: true,
    minlength: 10
  },
  isApproved: { 
    type: Boolean, 
    default: false 
  },
  isRejected: { 
    type: Boolean, 
    default: false 
  },
  rejectionReason: {
    type: String,
    default: ""
  },
  // ❌ adminReply: { type: String, default: "" } ← এটা Delete কর
  replies: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    userName: String,
    userRole: { type: String, enum: ['user', 'admin'] },
    message: String,
    isAI: { type: Boolean, default: false },
    parentReplyId: { type: mongoose.Schema.Types.ObjectId, default: null },
    createdAt: { type: Date, default: Date.now }
  }],
  approvedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  },
  approvedAt: Date,
  rejectedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  },
  rejectedAt: Date
}, { timestamps: true });
  
export default mongoose.model("Story", storySchema);