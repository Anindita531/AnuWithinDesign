import Story from "../models/Story.js";
import { generateMentalHealthReply } from "../services/aiService.js";
import Notification from "../models/Notification.js";
import { notifyAdminEmail } from "../utils/sendMail.js";
import User from "../models/User.js";

export const createStory = async (req, res) => {
  try {
    const { content } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ msg: "Login required" });
    }

    if (!content || content.trim().length < 10) {
      return res.status(400).json({ msg: "Story must be at least 10 characters" });
    }

    console.log("🟡 Generating AI reply...");
    const aiMessage = await generateMentalHealthReply(content);
    console.log("✅ AI reply generated");

    const newStory = new Story({
      userId,
      content,
      isApproved: false,
      replies: [{
        message: aiMessage,
        isAI: true,
        createdAt: new Date()
      }]
    });

    await newStory.save();
    console.log("✅ Story saved:", newStory._id);

    // ✅ Admin + User Fetch কর
    const admins = await User.find({ role: 'admin' });
    const user = await User.findById(userId);
    
    // ✅ Admin দের Notification
    const adminNotifications = admins.map(admin => ({
      type: "story",
      contentId: newStory._id,
      contentModel: "Story",
      userId: userId,
      targetUserId: admin._id,
      message: `New story by ${user.name} - AI already replied 🤖`,
      replyText: `AI: ${aiMessage.substring(0, 50)}...`,
      isRead: false
    }));
    await Notification.insertMany(adminNotifications);
    console.log(`🔥 Sent story notification to ${admins.length} admins`);

    // ✅ USER কে AI Reply Notification
    await Notification.create({
      type: "story_reply",
      contentId: newStory._id,
      contentModel: "Story",
      userId: userId,
      targetUserId: userId,
      message: `AI support replied to your story 🤖💙`,
      replyText: aiMessage.substring(0, 100),
      isRead: false
    });
    console.log(`🔥 Sent AI reply notification to user`);

    try {
      notifyAdminEmail("Story", content, newStory._id);
      console.log("✅ Email triggered");
    } catch (emailErr) {
      console.log("⚠️ Email error:", emailErr.message);
    }

    res.status(201).json({
      msg: "Story posted successfully. AI support added 💙",
      story: newStory
    });

  } catch (err) {
    console.log("🔴 Create story error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getMyStories = async (req, res) => {
  try {
    console.log('req.user:', req.user);

    if (!req.user?.id) {
      return res.status(401).json({ msg: 'User ID missing in token' });
    }

    const stories = await Story.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();

    console.log('Found stories:', stories.length);
    res.json(stories);

  } catch (err) {
    console.log("Get stories error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ EDIT STORY - VersionError Fix + User Notification
export const editStory = async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content || content.trim().length < 10) {
      return res.status(400).json({ msg: "Story must be at least 10 characters" });
    }

    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ msg: "Story not found" });

    if (story.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "You can only edit your own stories" });
    }

    if (story.isApproved) {
      return res.status(403).json({ msg: "Cannot edit approved stories" });
    }
    if (story.isRejected) {
      return res.status(403).json({ msg: "Cannot edit rejected stories" });
    }

    // ✅ AI Reply Generate কর আগে
    let aiMessage = "Thank you for sharing. We're here to support you 💙";
    try {
      console.log("🟡 Generating new AI reply...");
      aiMessage = await generateMentalHealthReply(content);
      console.log("✅ New AI reply generated");
    } catch (aiErr) {
      console.log("⚠️ AI generation failed, using fallback:", aiErr.message);
    }

    // ✅ Atomic Update - VersionError হবে না
    const updatedStory = await Story.findByIdAndUpdate(
      req.params.id,
      {
        content: content.trim(),
        editedAt: new Date(),
        replies: [
          ...story.replies.filter(r => !r.isAI),
          {
            message: aiMessage,
            isAI: true,
            createdAt: new Date()
          }
        ]
      },
      { new: true }
    );

    const admins = await User.find({ role: 'admin' });
    const user = await User.findById(req.user.id);
    
    // ✅ Admin Notification
    const adminNotifications = admins.map(admin => ({
      type: "story_edited",
      contentId: updatedStory._id,
      contentModel: "Story",
      userId: req.user.id,
      targetUserId: admin._id,
      message: `${user.name} edited story - AI replied again 🤖`,
      replyText: `AI: ${aiMessage.substring(0, 50)}...`,
      isRead: false
    }));
    await Notification.insertMany(adminNotifications);

    // ✅ USER Notification - নতুন AI Reply
    await Notification.create({
      type: "story_reply",
      contentId: updatedStory._id,
      contentModel: "Story",
      userId: req.user.id,
      targetUserId: req.user.id,
      message: `AI updated reply for your edited story 🤖💙`,
      replyText: aiMessage.substring(0, 100),
      isRead: false
    });
    console.log(`🔥 Sent new AI reply notification to user`);

    res.json({ 
      msg: "Story updated successfully ✅ AI generated new reply", 
      story: updatedStory 
    });
  } catch (err) {
    console.log("🔴 Edit story error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

// ✅ EDIT REPLY - তোরটা ঠিক আছে
export const editReply = async (req, res) => {
  try {
    const { storyId, replyId } = req.params;
    const { message } = req.body;

    if (!message || message.trim().length < 2) {
      return res.status(400).json({ msg: "Reply must be at least 2 characters" });
    }

    const story = await Story.findById(storyId);
    if (!story) return res.status(404).json({ msg: "Story not found" });

    const reply = story.replies.id(replyId);
    if (!reply) return res.status(404).json({ msg: "Reply not found" });

    if (reply.userId.toString() !== req.user.id) {
      return res.status(403).json({ msg: "You can only edit your own replies" });
    }

    if (reply.isAI) {
      return res.status(403).json({ msg: "Cannot edit AI replies" });
    }

    if (req.user.role !== 'admin') {
      const timeDiff = (new Date() - new Date(reply.createdAt)) / 1000 / 60;
      if (timeDiff > 5) {
        return res.status(403).json({ msg: "You can only edit within 5 minutes" });
      }
    }

    reply.message = message.trim();
    reply.editedAt = new Date();
    await story.save();

    if (req.user.role === 'user') {
      const admins = await User.find({ role: 'admin' });
      const user = await User.findById(req.user.id);
      
      const notifications = admins.map(admin => ({
        type: "story_reply",
        contentId: story._id,
        contentModel: "Story",
        userId: req.user.id,
        targetUserId: admin._id,
        message: `${user.name} edited their reply ✏️`,
        replyText: message,
        isRead: false
      }));
      
      await Notification.insertMany(notifications);
    } else {
      await Notification.create({
        type: "story_reply",
        contentId: story._id,
        contentModel: "Story",
        userId: req.user.id,
        targetUserId: story.userId,
        message: `Admin edited their reply ✏️`,
        replyText: message,
        isRead: false
      });
    }

    res.json({ msg: "Reply updated successfully", reply });
  } catch (err) {
    console.log("Edit reply error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};