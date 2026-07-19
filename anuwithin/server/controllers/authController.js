import mongoose from 'mongoose'; // ✅ এই লাইন Add কর
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import ResetToken from "../models/ResetToken.js";
import { sendEmail } from "../utils/sendMail.js";

const JWT_SECRET = process.env.JWT_SECRET;

// 🟢 SIGNUP - Email Verify Token পাঠাবে
export const signup = async (req, res) => {
  try {
    const { name, email, city, password, confirmPassword } = req.body;

    if (!name || !email || !city || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ msg: "Passwords do not match" });
    }

    if (password.length < 6) {
      return res.status(400).json({ msg: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Verify Token Generate
    const verifyToken = crypto.randomBytes(32).toString("hex");

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      city: city.trim(),
      password: hashedPassword,
      emailVerifyToken: verifyToken,
      emailVerifyExpires: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
    });

    // ✅ Verification Email Send
    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
    try {
      await sendEmail({
        to: email,
        subject: `Verify Your Email - ${process.env.APP_NAME} 💙`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
              <h2 style="color: #1d9bf0; margin: 0 0 20px 0;">Welcome ${name}! 💙</h2>
              <p>Thanks for signing up to ${process.env.APP_NAME}.</p>
              <p>Please verify your email to start writing:</p>
              
              <a href="${verifyUrl}" style="display: inline-block; padding: 12px 24px; background: #1d9bf0; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0;">
                Verify Email
              </a>
              
              <p style="color: #666; font-size: 14px;">This link expires in 24 hours.</p>
              <p style="color: #666;">If you didn't sign up, please ignore this email.</p>
              <br>
              <p style="color: #666;">Best regards,<br><b>Team ${process.env.APP_NAME}</b></p>
            </div>
          </div>
        `
      });
    } catch (emailErr) {
      console.log('Email failed:', emailErr.message);
    }

    res.status(201).json({ 
      msg: "User created successfully! Check your email to verify." 
    });
  } catch (err) {
    console.log("Signup error:", err);
    res.status(500).json({ msg: "Signup error" });
  }
};

// 🟢 VERIFY EMAIL
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      emailVerifyToken: token,
      emailVerifyExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ msg: "Invalid or expired verification link" });
    }

    user.isEmailVerified = true;
    user.emailVerifyToken = undefined;
    user.emailVerifyExpires = undefined;
    await user.save();

    res.json({ msg: "Email verified successfully! You can now login." });
  } catch (err) {
    console.log("Verify error:", err);
    res.status(500).json({ msg: "Verification error" });
  }
};

// 🟢 LOGIN - Remember Me Added
export const login = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "All fields required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(400).json({ msg: "User not found" });
    }

    // ✅ 1. Banned Check
    if (user.isBanned) {
      return res.status(403).json({
        msg: "Your account has been banned",
        reason: user.banReason || "Violation of community guidelines",
        banned: true
      });
    }

    // ✅ 2. Email Verify Check
    if (!user.isEmailVerified) {
      return res.status(403).json({
        msg: "Please verify your email first",
        needVerification: true,
        email: user.email
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ msg: "Invalid password" });
    }

    if (!process.env.JWT_SECRET) {
      console.log("JWT_SECRET missing!");
      return res.status(500).json({ msg: "Server config error" });
    }

    // ✅ Remember Me Logic
    const tokenExpiry = rememberMe ? "30d" : "1d";

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: tokenExpiry }
    );

    res.json({
      token,
      user: {
        id: user._id,
        role: user.role,
        email: user.email,
        name: user.name,
        city: user.city
      }
    });

  } catch (err) {
    console.log("LOGIN ERROR:", err);
    res.status(500).json({ msg: "Login error" });
  }
};

// 🔵 FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ msg: "User not found" });

    const token = crypto.randomBytes(32).toString("hex");

    await ResetToken.create({
      userId: user._id,
      token,
      expires: Date.now() + 15 * 60 * 1000
    });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    try {
      await sendEmail({
        to: email,
        subject: `Reset Your Password - ${process.env.APP_NAME}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Password Reset</h2>
            <p>Click below to reset your password:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background: #1d9bf0; color: white; text-decoration: none; border-radius: 8px;">
              Reset Password
            </a>
            <p style="color: #666; font-size: 14px;">Link expires in 15 minutes.</p>
          </div>
        `
      });
    } catch (emailErr) {
      console.log('Reset email failed:', emailErr.message);
    }

    res.json({ msg: "Reset link sent to your email" });
  } catch (err) {
    console.log("Forgot password error:", err);
    res.status(500).json({ msg: "Error sending reset link" });
  }
};

// 🔵 RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ msg: "Token and new password required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ msg: "Password must be at least 6 characters" });
    }

    const record = await ResetToken.findOne({ token });

    if (!record || record.expires < Date.now()) {
      return res.status(400).json({ msg: "Invalid or expired token" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await User.findByIdAndUpdate(record.userId, {
      password: hashed
    });

    await ResetToken.deleteMany({ userId: record.userId });

    res.json({ msg: "Password reset successful" });
  } catch (err) {
    console.log("Reset password error:", err);
    res.status(500).json({ msg: "Error resetting password" });
  }
};

// 🟢 RESEND VERIFICATION
export const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }
    
    if (user.isEmailVerified) {
      return res.status(400).json({ msg: "Email already verified" });
    }

    const verifyToken = crypto.randomBytes(32).toString("hex");
    user.emailVerifyToken = verifyToken;
    user.emailVerifyExpires = Date.now() + 24 * 60 * 60 * 1000;
    await user.save();

    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;
    await sendEmail({
      to: email,
      subject: `Verify Your Email - ${process.env.APP_NAME} 💙`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
            <h2 style="color: #1d9bf0;">Verify Your Email 💙</h2>
            <p>Click below to verify your email:</p>
            <a href="${verifyUrl}" style="display: inline-block; padding: 12px 24px; background: #1d9bf0; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0;">
              Verify Email
            </a>
            <p style="color: #666; font-size: 14px;">This link expires in 24 hours.</p>
          </div>
        </div>
      `
    });

    res.json({ msg: "Verification email sent!" });
  } catch (err) {
    console.log("Resend error:", err);
    res.status(500).json({ msg: "Error sending email" });
  }
};
// ✅ GET USER BY ID - Profile এর জন্য
// ✅ GET USER BY ID - Profile এর জন্য + Populate Fix
export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    console.log('Fetching user:', userId);

    // ✅ Invalid ObjectId Check
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ msg: "Invalid user ID format" });
    }

    // ✅ Populate + _id Include কর
    const user = await User.findById(userId)
      .select('name email avatar city role followers following createdAt')
      .populate('followers', '_id name avatar') // ✅ _id Must
      .populate('following', '_id name avatar'); // ✅ _id Must

    if (!user) {
      console.log('User not found:', userId);
      return res.status(404).json({ msg: "User not found" });
    }

    console.log('User found:', user.name, 'Followers:', user.followers?.length);
    res.json(user);
    
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ msg: err.message });
  }
};