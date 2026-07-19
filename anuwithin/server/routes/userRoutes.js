import { Router } from "express";
import { getFollowers, getFollowing, getLeaderboard, followUser } from '../controllers/userController.js';
import { verifyToken } from "../middleware/authMiddleware.js";
const router = Router();

router.get("/leaderboard", getLeaderboard);

router.post('/:userId/follow', verifyToken, followUser);

router.get('/:userId/followers', getFollowers);
router.get('/:userId/following', getFollowing);

export default router;