import express from "express";
import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";
import {
  getAllPosts,
  approvePost,
  deletePost,
   banUser,        // ✅ Import কর
  unbanUser  ,     // ✅ Import কর
  getAllGuestPosts,
  approveGuestPost,
  rejectGuestPost, // ✅ Add কর
  getAllStories,
  getStoryById,
  approveStory,
  rejectStory,
  replyToStory,
  deleteStory,
  getDashboardStats,
  getAllUsers
} from "../controllers/adminController.js";

const router = express.Router();

router.use(verifyToken, isAdmin);

// Dashboard
router.get("/stats", getDashboardStats);
router.get("/users", getAllUsers);

// Posts
router.get("/posts", getAllPosts);
router.put("/posts/:id/approve", approvePost);
router.delete("/posts/:id", deletePost);

// Guest Posts
router.get("/guest-posts", getAllGuestPosts);
router.put("/guest-posts/:id/approve", approveGuestPost);
router.put("/guest-posts/:id/reject", rejectGuestPost); // ✅ Add কর

// Stories
router.get("/stories", getAllStories);
router.get("/stories/:id", getStoryById);
router.put("/stories/:id/approve", approveStory);
router.put("/stories/:id/reject", rejectStory);
router.post("/stories/reply/:id", replyToStory);
router.delete("/stories/:id", deleteStory);
router.put('/ban-user/:userId', verifyToken, isAdmin, banUser);
router.put('/unban-user/:userId', verifyToken, isAdmin, unbanUser);
export default router;