import Notification from "../models/Notification.js";

export const getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      targetUserId: req.user.id
    })
  .populate("contentId")
  .populate("userId", "name avatar")
  .sort({ createdAt: -1 })
  .limit(50)
  .lean();

    console.log('🔥 Notifications for user:', req.user.id, notifications.length);
    // ✅ Array Direct Return কর, Object না
    res.json(notifications);
  } catch (err) {
    console.log("Get notifications error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      targetUserId: req.user.id,
      isRead: false
    });
    res.json({ count });
  } catch (err) {
    console.log("Get unread count error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        targetUserId: req.user.id
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ msg: "Notification not found" });
    }

    res.json({ msg: "Marked as read", notification });
  } catch (err) {
    console.log("Mark read error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        targetUserId: req.user.id,
        isRead: false
      },
      { $set: { isRead: true } }
    );
    res.json({ msg: "All notifications marked as read" });
  } catch (err) {
    console.log("Mark all read error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const clearAllNotifications = async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      targetUserId: req.user.id
    });

    console.log(`🔥 Deleted ${result.deletedCount} notifications for:`, req.user.id);
    res.json({
      msg: "All notifications cleared",
      deletedCount: result.deletedCount
    });
  } catch (err) {
    console.log("Clear all error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const deleted = await Notification.findOneAndDelete({
      _id: req.params.id,
      targetUserId: req.user.id
    });

    if (!deleted) {
      return res.status(404).json({ msg: "Notification not found" });
    }

    res.json({ msg: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};