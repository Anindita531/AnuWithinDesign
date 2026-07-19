import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { 
  createStory, 
  getMyStories,
  editStory,
  editReply
} from "../controllers/storyController.js";
import Story from "../models/Story.js";
import Notification from "../models/Notification.js"; // ✅ Add কর

const router = express.Router();

// ✅ POST /stories - Story create কর
router.post("/", verifyToken, createStory);

// ✅ GET /stories - User এর সব stories list
router.get("/", verifyToken, getMyStories);

// ✅ EDIT STORY - Pending থাকলে
router.put("/:id", verifyToken, editStory);

// ✅ EDIT REPLY - 5min User / Anytime Admin
router.put("/:storyId/reply/:replyId", verifyToken, editReply);

// ✅ GET /stories/:id - Single story detail
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const story = await Story.findOne({ 
      _id: req.params.id, 
      userId: req.user.id
    }).populate("userId", "name");
    
    if (!story) return res.status(404).json({ msg: "Story not found" });
    res.json(story);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ✅ Reply to Story - Only Admin or Story Owner
router.post('/:id/reply', verifyToken, async (req, res) => {
  try {
    const { message, parentReplyId } = req.body;
    const story = await Story.findById(req.params.id);

    if (!story) return res.status(404).json({ msg: "Story not found" });

    const isAdmin = req.user.role === 'admin';
    const isOwner = story.userId.toString() === req.user.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ 
        msg: "Only admin or story owner can reply" 
      });
    }

    if (!message || message.trim().length < 2) {
      return res.status(400).json({ msg: "Reply must be at least 2 characters" });
    }

    const newReply = {
      userId: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      message: message.trim(),
      isAI: false,
      parentReplyId: parentReplyId || null,
      createdAt: new Date()
    };

    story.replies.push(newReply);
    await story.save();

    if (isAdmin) {
      await Notification.create({
        type: "story_reply",
        contentId: story._id,
        contentModel: "Story",
        userId: req.user.id,
        targetUserId: story.userId,
        message: `Admin replied to your story`,
        replyText: message.substring(0, 50),
        isRead: false
      });
    }

    res.json({ msg: "Reply added", reply: newReply });

  } catch (err) {
    console.log("Reply error:", err);
    res.status(500).json({ msg: err.message });
  }
});

export default router;