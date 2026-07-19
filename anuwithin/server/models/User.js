import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  city: String,
  
  // ✅ Email Verify Fields
  isEmailVerified: { 
    type: Boolean, 
    default: false 
  },
  emailVerifyToken: String,
  emailVerifyExpires: Date,
  
  // ✅ Banned User Fields
  isBanned: { 
    type: Boolean, 
    default: false 
  },
  banReason: { 
    type: String, 
    default: '' 
  },
  bannedAt: Date,
  bannedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },

  // ✅ USER WARNING SYSTEM FIELDS
  warningCount: { type: Number, default: 0 },
  rejectedPostsCount: { type: Number, default: 0 },
  lastWarningAt: Date,
  warningHistory: [{
    reason: String,
    date: { type: Date, default: Date.now },
    postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' }
  }],
 // ✅ Follow System Add কর
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  ,
  // ❌ এইগুলা User Schema তে দরকার নাই - Remove কর
  // likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // dislikedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // likes: { type: Number, default: 0 },
  // dislikes: { type: Number, default: 0 },

  role: { 
    type: String, 
    enum: ['user', 'admin'],
    default: "user" 
  }
}, { timestamps: true });

// ✅ Index for warning system
userSchema.index({ warningCount: 1, isBanned: 1 });

export default mongoose.model("User", userSchema);