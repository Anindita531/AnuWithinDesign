import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Sender
  targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Recipient
  type: { 
    type: String, 
    required: true, 
    enum: [
      'story', 
      'post', 
      'story_approved', 
      'story_rejected', 
      'reply', 
      'story_edited',
      'reply_edited',
      'story_reply',
      'post_approved', 
      'post_rejected',
      'like',
      'dislike',
      'admin_action',
           'follow', 'unfollow' // ✅ Add করলাম

    ] 
  }, 
  contentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true,
    refPath: 'contentModel'
  },
  contentModel: {
    type: String,
    required: true,
    enum: ['Story', 'Post', 'GuestPost', 'User'] // ✅ 'User' Add কর
  },
  message: String,
  replyText: String,
  isRead: { type: Boolean, default: false },
  link: String // ✅ এটা Add করতে পারিস - Optional
}, { timestamps: true });

export default mongoose.model("Notification", notificationSchema);