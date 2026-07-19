import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cron from 'node-cron';
import connectDB from "./config/db.js";
import passport from './config/passport.js';
import promptRoutes from './routes/promptRoutes.js';

import Post from "./models/Post.js";
import GuestPost from "./models/GuestPost.js";
import { sendEmail } from "./utils/sendMail.js";
import './jobs/dailyMotivation.js';
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import userRoutes from "./routes/userRoutes.js";

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

/* ---------------- MIDDLEWARE ---------------- */
app.use(express.json());

// ✅ Phone এর জন্য CORS + Credentials

// ✅ এই CORS টা Paste কর
app.use((req, res, next) => {
  const origin = req.headers.origin;
  console.log('🔥 Origin:', origin);

  // Local + Phone IP Allow কর
  const allowedOrigins = [
    'http://localhost:5173',
    'http://192.168.42.251:5173'  // ← তোর Phone এর IP
  ];
  
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
console.log('✅ Static uploads path:', path.join(__dirname, 'uploads'));
app.use('/api/prompts', promptRoutes);
// ✅ Session লাগবে না - JWT Use করছি
app.use(passport.initialize());
// ❌ app.use(passport.session()); ← এই লাইন Delete কর
/* ---------------- DB ---------------- */

connectDB()
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.log("❌ DB Error:", err);
    process.exit(1);
  });

/* ---------------- CRON JOB - SCHEDULED POSTS ---------------- */

cron.schedule('*/5 * * * *', async () => {
  try {
    const now = new Date();
    console.log('🔄 Running scheduled posts cron:', now.toLocaleString());

    // USER POSTS
    const userPosts = await Post.find({
      status: 'scheduled',
      publishAt: { $lte: now },
      isApproved: false
    }).populate('author.userId', 'email name');

    for (let post of userPosts) {
      post.status = 'approved';
      post.isApproved = true;
      post.approvedAt = now;
      post.publishAt = null;
      await post.save();

      if (post.author?.userId?.email) {
        await sendEmail({
          to: post.author.userId.email,
          subject: `Your Scheduled Post is Now Live! ✅`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
              <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                <h2 style="color: #22c55e; margin: 0 0 20px 0;">Published! 🎉</h2>
                <p>Hello ${post.author.userId.name || 'User'},</p>
                <p>Your scheduled ${post.type} is now live on ${process.env.APP_NAME}.</p>
                <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
                  <b>Your Post:</b><br>
                  <p style="margin: 8px 0 0 0; color: #1b5e20; font-size: 16px;">${post.title}</p>
                </div>
                <a href="${process.env.CLIENT_URL}/feed" style="display: inline-block; padding: 12px 24px; background: #22c55e; color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">View on Feed</a>
                <br><br>
                <p style="color: #666;">Best regards,<br><b>Team ${process.env.APP_NAME}</b></p>
              </div>
            </div>
          `
        });
      }
      console.log(`✅ Published User Post: ${post.title}`);
    }

    // GUEST POSTS
    const guestPosts = await GuestPost.find({
      status: 'scheduled',
      publishAt: { $lte: now },
      isApproved: false
    });

    for (let post of guestPosts) {
      post.status = 'approved';
      post.isApproved = true;
      post.approvedAt = now;
      post.publishAt = null;
      await post.save();

      if (post.email) {
        await sendEmail({
          to: post.email,
          subject: `Your Scheduled Guest Post is Now Live! ✅`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
              <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                <h2 style="color: #22c55e; margin: 0 0 20px 0;">Published! 🎉</h2>
                <p>Hello ${post.name || 'Guest'},</p>
                <p>Your scheduled guest ${post.type} is now live on ${process.env.APP_NAME}.</p>
                <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
                  <b>Your Post:</b><br>
                  <p style="margin: 8px 0 0 0; color: #1b5e20; font-size: 16px;">${post.title}</p>
                </div>
                <a href="${process.env.CLIENT_URL}/feed" style="display: inline-block; padding: 12px 24px; background: #22c55e; color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">View on Feed</a>
                <br><br>
                <p style="color: #666;">Best regards,<br><b>Team ${process.env.APP_NAME}</b></p>
              </div>
            </div>
          `
        });
      }
      console.log(`✅ Published Guest Post: ${post.title}`);
    }

    if (userPosts.length + guestPosts.length > 0) {
      console.log(`✅ Published ${userPosts.length + guestPosts.length} scheduled posts`);
    }
  } catch (err) {
    console.log('❌ Cron error:', err);
  }
});

console.log('✅ Cron job scheduled: Every 5 minutes');

/* ---------------- ROUTES ---------------- */

app.use("/api/auth", authRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/story", storyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/post", postRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);

/* ---------------- HEALTH CHECK ---------------- */

app.get("/", (req, res) => {
  res.send("🚀 Backend Running Fine");
});

/* ---------------- 404 HANDLER ---------------- */

app.use((req, res) => {
  res.status(404).json({ msg: "Route not found" });
});

/* ---------------- START SERVER ---------------- */

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {  // ← '0.0.0.0' Add কর
  console.log(`🚀 Server running on port ${PORT}`);
});