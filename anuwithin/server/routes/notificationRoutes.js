import express from "express";
import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";
import Notification from "../models/Notification.js"; // ✅ এইটা Add কর
import {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  clearAllNotifications,
  deleteNotification
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/", verifyToken, getUserNotifications);

router.put("/mark-all-read", verifyToken, markAllAsRead);

router.delete("/clear-all", verifyToken, clearAllNotifications);

router.delete("/admin/clear-all", verifyToken, isAdmin, async (req, res) => {
  try {
    await Notification.deleteMany({}); // ✅ এখন কাজ করবে
    res.json({ msg: "All notifications cleared by admin" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id/read", verifyToken, markAsRead);

router.delete("/:id", verifyToken, deleteNotification);

export default router;