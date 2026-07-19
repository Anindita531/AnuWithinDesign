import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: {
    type: String,
    required: true,
    minlength: [1, "Content is required"]
  },
  explanation: String,
  image: String,
  type: {
    type: String,
    enum: ["quotes", "poems", "shayeris","funny", "meme"],
    required: true,
    lowercase: true
  },
  // ✅ Tags Field
  tags: [{ type: String, lowercase: true, trim: true }],

  author: {
    name: String,
    city: String,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  isDailyMotivation: { type: Boolean, default: false },

  isGuest: { type: Boolean, default: false },
  guestName: String,
  guestEmail: String,
  city: String,
  visibility: { type: String, default: "public" },
  isApproved: { type: Boolean, default: false },
  isRejected: { type: Boolean, default: false },
  rejectionReason: String,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  approvedAt: Date,
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  rejectedAt: Date,
  replies: [{
    message: String,
    date: { type: Date, default: Date.now },
    isAdmin: { type: Boolean, default: false }
  }],

  // LIKE/DISLIKE FIELDS
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  dislikedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  likes: { type: Number, default: 0 },
  dislikes: { type: Number, default: 0 },

  // AUTO-MODERATION FIELDS
  isFlagged: { type: Boolean, default: false },
  flagReason: { type: String, default: '' },
  spamScore: { type: Number, default: 0, min: 0, max: 5 },

  // SCHEDULE POSTS FIELDS
  publishAt: { type: Date, default: null },
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'approved', 'rejected'],
    default: 'pending'
  },

  // DUPLICATE CHECK FIELDS
  contentHash: { type: String, index: true },
  embedding: { type: [Number], default: [] },
  isDuplicate: { type: Boolean, default: false },
  duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null },

}, { timestamps: true });

// ✅ Indexes
postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ type: 1, status: 1 });
postSchema.index({ isFlagged: 1, spamScore: -1 });
postSchema.index({ isApproved: 1, embedding: 1 });
postSchema.index({ isDuplicate: 1 });
// ✅ Text Index for Search
postSchema.index({
  title: 'text',
  content: 'text',
  'author.name': 'text',
  tags: 'text'
});

export default mongoose.model("Post", postSchema);