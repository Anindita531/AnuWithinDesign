import { 
  login, 
  signup, 
  forgotPassword, 
  resetPassword,
  verifyEmail,
  getUserById,
  resendVerification
} from "../controllers/authController.js";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { verifyToken } from "../middleware/authMiddleware.js";
import User from "../models/User.js";
import passport from 'passport';

const router = Router();

// ✅ Google OAuth Routes
router.get('/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    // ✅ শুধু id দিয়ে Token বানা - role DB থেকে আসবে
    const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    res.redirect(`${process.env.CLIENT_URL}/auth/success?token=${token}`);
  }
);

// Get User by ID - Profile এর জন্য
router.get("/user/:userId", getUserById);
router.post("/login", login);
router.post("/signup", signup);
router.get("/verify-email/:token", verifyEmail);
router.post("/resend-verification", resendVerification);
router.post("/forgot", forgotPassword);
router.post("/reset", resetPassword);

// ✅ Fix: { user } Wrap করে পাঠা
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json({ user }); // ✅ { user } পাঠাতে হবে
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

export default router;