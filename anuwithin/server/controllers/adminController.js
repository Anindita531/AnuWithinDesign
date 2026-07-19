import Post from "../models/Post.js";
import GuestPost from "../models/GuestPost.js";
import Story from "../models/Story.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { sendEmail } from "../utils/sendMail.js";
// ✅ POSTS - Pending only with $or fix
// ✅ USER POSTS - Filter Support
export const getAllPosts = async (req, res) => {
  try {
    const { status, type, dateFilter, hasImage, isFlagged } = req.query;
    let query = { isGuest: false };
    
    if (status === 'pending') {
      query = { 
        ...query, 
        isApproved: false,
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      };
    } else if (status === 'approved') {
      query.isApproved = true;
    } else if (status === 'rejected') {
      query.isRejected = true;
    } else if (status === 'scheduled') {
      query.status = 'scheduled';
    } else {
      query = { 
        ...query, 
        isApproved: false,
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      };
    }

    if (type && type !== 'all') query.type = type.toLowerCase();

    if (dateFilter === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query.createdAt = { $gte: today };
    } else if (dateFilter === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query.createdAt = { $gte: weekAgo };
    }

    if (hasImage === 'true') {
      query.image = { $exists: true, $ne: null, $ne: '' };
    }

    if (isFlagged === 'true') {
      query.isFlagged = true;
    }

    const posts = await Post.find(query)
      .populate('author.userId', 'name email')
      .populate("approvedBy", "name")
      .populate("rejectedBy", "name")
      .sort({ spamScore: -1, createdAt: -1 })
      .lean();

    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ✅ POST APPROVE - User + Admin দুইজনকেই Notification
export const approvePost = async (req, res) => {
  try {
    const { publishAt } = req.body; // ✅ Schedule Support
    
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    post.isApproved = true;
    post.isRejected = false;
    post.approvedBy = req.user.id;
    post.approvedAt = new Date();

    if (publishAt) {
      const publishDate = new Date(publishAt);
      if (publishDate > new Date()) {
        post.publishAt = publishDate;
        post.status = 'scheduled';
      } else {
        post.status = 'approved';
      }
    } else {
      post.status = 'approved';
    }

    await post.save();
    await post.populate('author.userId', 'name email');

    if (post.author.userId) {
      await Notification.create({
        type: "post_approved",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: post.author.userId._id,
        message: `Your ${post.type} has been approved! 🎉`,
        isRead: false
      });

      await Notification.create({
        type: "admin_action",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: req.user.id,
        message: `You ${post.status === 'scheduled' ? 'scheduled' : 'approved'} ${post.type}: "${post.title}" by ${post.author.userId.name}`,
        isRead: false
      });

      if (post.status === 'approved') {
        try {
          await sendEmail({
            to: post.author.userId.email,
            subject: `Your ${post.type} is Live on ${process.env.APP_NAME}! 🎉`,
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                  <h2 style="color: #22c55e; margin: 0 0 20px 0;">Congratulations! 🎉</h2>
                  <p>Hello ${post.author.userId.name || 'User'},</p>
                  <p>Great news! Your ${post.type} has been approved and is now live on ${process.env.APP_NAME}.</p>
                  
                  <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
                    <b>Your Post:</b><br>
                    <p style="margin: 8px 0 0 0; color: #1b5e20; font-size: 16px;">${post.title}</p>
                  </div>

                  <p>Thank you for sharing your thoughts with our community!</p>
                  <br>
                  <a href="${process.env.CLIENT_URL}/feed" style="display: inline-block; padding: 12px 24px; background: #22c55e; color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">View on Feed</a>
                  <br><br>
                  <p style="color: #666;">Best regards,<br><b>Team ${process.env.APP_NAME}</b></p>
                </div>
              </div>
            `
          });
        } catch (emailErr) {
          console.log('Email failed but continuing:', emailErr.message);
        }
      }
    }
    
    res.json({ msg: post.status === 'scheduled' ? "Post scheduled" : "Post approved", post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ POST REJECT - User + Admin Notification
export const deletePost = async (req, res) => {
  try {
    const { reason } = req.body;
    const post = await Post.findById(req.params.id).populate('author.userId', 'name email');
    
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.author.userId) {
      // ✅ 1. USER কে Notification
      await Notification.create({
        type: "post_rejected",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: post.author.userId._id,
        message: `Your ${post.type} was rejected`,
        replyText: reason || "Doesn't meet community guidelines",
        isRead: false
      });

      // ✅ 2. ADMIN কেও Notification
      await Notification.create({
        type: "admin_action",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: req.user.id,
        message: `You rejected ${post.type}: "${post.title}" by ${post.author.userId.name}`,
        replyText: reason || "Doesn't meet community guidelines",
        isRead: false
      });

      try {
        await sendEmail({
          to: post.author.userId.email,
          subject: `Your ${post.type} Update - Not Approved`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
              <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                <h2 style="color: #ef4444; margin: 0 0 20px 0;">Post Not Approved</h2>
                <p>Hello ${post.author.userId.name || 'User'},</p>
                <p>We reviewed your ${post.type} but couldn't approve it at this time.</p>
                
                <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                  <b>Your Post:</b><br>
                  <p style="margin: 8px 0 0 0; color: #333;">${post.title}</p>
                  <p style="margin: 8px 0 0 0; color: #666; font-size: 14px;">${post.content.substring(0, 150)}...</p>
                </div>

                <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800;">
                  <b style="color: #856404;">Reason:</b><br>
                  <p style="margin: 8px 0 0 0; color: #856404;">${reason || "Doesn't meet our community guidelines"}</p>
                </div>

                <p>Please review our community guidelines and feel free to submit again with necessary changes.</p>
                <br>
                <p style="color: #666;">Thank you,<br><b>Team ${process.env.APP_NAME}</b></p>
              </div>
            </div>
          `
        });
      } catch (emailErr) {
        console.log('Email failed but continuing:', emailErr.message);
      }
    }
    
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Post rejected & email sent" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const replyPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    
    post.replies.push({ 
      message: req.body.message, 
      isAdmin: true,
      date: new Date()
    });
    await post.save();

    if (post.author.userId) {
      // ✅ USER কে Notification
      await Notification.create({
        type: "reply",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: post.author.userId,
        message: "Admin replied to your post",
        replyText: req.body.message,
        isRead: false
      });

      // ✅ ADMIN কেও Notification
      await Notification.create({
        type: "admin_action",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: req.user.id,
        message: `You replied to ${post.type}: "${post.title}"`,
        replyText: req.body.message,
        isRead: false
      });
    }
    
    res.json({ msg: "Reply added", post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ GUEST POSTS

// ✅ GUEST POSTS - Filter + Flagged Support
export const getAllGuestPosts = async (req, res) => {
  try {
    const { status, type, dateFilter, hasImage, isFlagged } = req.query;
    let query = {};
    
    // ✅ Status Filter
    if (status === 'pending') {
      query = { 
        isApproved: false, 
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      };
    } else if (status === 'approved') {
      query.isApproved = true;
    } else if (status === 'rejected') {
      query.isRejected = true;
    } else if (status === 'scheduled') {
      query.status = 'scheduled';
    } else {
      query = { 
        isApproved: false, 
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      };
    }

    // ✅ Type Filter
    if (type && type !== 'all') query.type = type.toLowerCase();

    // ✅ Date Filter
    if (dateFilter === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query.createdAt = { $gte: today };
    } else if (dateFilter === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      query.createdAt = { $gte: weekAgo };
    } else if (dateFilter === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      query.createdAt = { $gte: monthAgo };
    }

    // ✅ Image Filter
    if (hasImage === 'true') {
      query.image = { $exists: true, $ne: null, $ne: '' };
    }

    // ✅ Flagged Filter
    if (isFlagged === 'true') {
      query.isFlagged = true;
    }

    const posts = await GuestPost.find(query)
      .populate("approvedBy", "name")
      .populate("rejectedBy", "name")
      .sort({ spamScore: -1, createdAt: -1 }) // ✅ High Spam আগে
      .lean();
    
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ✅ GUEST POST APPROVE - Admin Notification
// ✅ APPROVE GUEST POST - Schedule Support
export const approveGuestPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { publishAt } = req.body; // ✅ Schedule Time

    const post = await GuestPost.findById(id);
    if (!post) {
      return res.status(404).json({ msg: "Guest post not found" });
    }

    post.isApproved = true;
    post.isRejected = false;
    post.approvedBy = req.user.id;
    post.approvedAt = new Date();

    // ✅ Schedule Logic
    if (publishAt) {
      const publishDate = new Date(publishAt);
      if (publishDate > new Date()) {
        post.publishAt = publishDate;
        post.status = 'scheduled';
      } else {
        post.status = 'approved';
        post.publishAt = null;
      }
    } else {
      post.status = 'approved';
      post.publishAt = null;
    }

    await post.save();

    await Notification.create({
      type: "admin_action",
      contentId: post._id,
      contentModel: "GuestPost",
      userId: req.user.id,
      targetUserId: req.user.id,
      message: `You ${post.status === 'scheduled' ? 'scheduled' : 'approved'} Guest ${post.type}: "${post.title}" by ${post.name}`,
      isRead: false
    });

    // ✅ Immediate Publish হলে Email পাঠা
    if (post.status === 'approved' && post.email) {
      try {
        await sendEmail({
          to: post.email,
          subject: `Your Guest ${post.type} is Live on ${process.env.APP_NAME}! 🎉`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
              <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                <h2 style="color: #22c55e; margin: 0 0 20px 0;">Congratulations! 🎉</h2>
                <p>Hello ${post.name || 'Guest'},</p>
                <p>Great news! Your guest ${post.type} has been approved and is now live on ${process.env.APP_NAME}.</p>
                
                <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
                  <b>Your Post:</b><br>
                  <p style="margin: 8px 0 0 0; color: #1b5e20; font-size: 16px;">${post.title}</p>
                  ${post.image ? `<img src="${process.env.SERVER_URL}${post.image}" style="max-width: 100%; border-radius: 8px; margin-top: 12px;" />` : ''}
                </div>

                <p>Thank you for contributing to our community!</p>
                <br>
                <a href="${process.env.CLIENT_URL}/feed" style="display: inline-block; padding: 12px 24px; background: #22c55e; color: white; text-decoration: none; border-radius: 8px; font-weight: 600;">View on Feed</a>
                <br><br>
                <p style="color: #666;">Best regards,<br><b>Team ${process.env.APP_NAME}</b></p>
              </div>
            </div>
          `
        });
      } catch (emailErr) {
        console.log('Email failed but continuing:', emailErr.message);
      }
    }

    res.json({ 
      msg: post.status === 'scheduled' ? "Guest post scheduled" : "Guest post approved", 
      post 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ GUEST POST REJECT - Admin Notification
// ✅ REJECT GUEST POST - Warning System
export const rejectGuestPost = async (req, res) => {
  try {
    const { id } = req.params;
    const reason = req.body?.reason || "Doesn't meet community guidelines";

    const post = await GuestPost.findByIdAndUpdate(
      id,
      {
        isApproved: false,
        isRejected: true,
        rejectionReason: reason,
        rejectedBy: req.user.id,
        rejectedAt: new Date(),
        status: 'rejected'
      },
      { returnDocument: 'after' }
    );

    if (!post) {
      return res.status(404).json({ msg: "Guest post not found" });
    }

    await Notification.create({
      type: "admin_action",
      contentId: post._id,
      contentModel: "GuestPost",
      userId: req.user.id,
      targetUserId: req.user.id,
      message: `You rejected Guest ${post.type}: "${post.title}" by ${post.name}`,
      replyText: reason,
      isRead: false
    });

    // ✅ User Warning System - যদি Registered User হয়
    if (post.author?.userId) {
      const user = await User.findById(post.author.userId);
      if (user) {
        user.rejectedPostsCount += 1;

        // 3টা Rejection = Warning
        if (user.rejectedPostsCount >= 3 && user.rejectedPostsCount % 3 === 0) {
          user.warningCount += 1;
          user.lastWarningAt = new Date();
          user.warningHistory.push({
            reason,
            postId: post._id,
            date: new Date()
          });

          await sendEmail({
            to: user.email,
            subject: 'Warning: Multiple Post Rejections ⚠️',
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                  <h2 style="color: #ff9800; margin: 0 0 20px 0;">⚠️ Account Warning</h2>
                  <p>Dear ${user.name},</p>
                  <p>Your <b>${user.rejectedPostsCount} posts</b> have been rejected for violating community guidelines.</p>
                  <p><b>Warning Count:</b> ${user.warningCount}/3</p>
                  <p><b>Latest Rejection Reason:</b> ${reason}</p>
                  <div style="background: #fffbeb; padding: 16px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800;">
                    <p style="margin: 0; color: #92400e;"><b>⚠️ Important:</b> After 3 warnings, your account will be suspended.</p>
                  </div>
                  <p>Please review our community guidelines before posting again.</p>
                  <br>
                  <p style="color: #666;">Thank you,<br><b>Team ${process.env.APP_NAME}</b></p>
                </div>
              </div>
            `
          });
        }

        // 3টা Warning = Auto Ban
        if (user.warningCount >= 3) {
          user.isBanned = true;
          user.banReason = 'Multiple warnings: Too many rejected posts';
          user.bannedAt = new Date();

          await sendEmail({
            to: user.email,
            subject: 'Account Suspended 🚫',
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
                <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                  <h2 style="color: #ef4444; margin: 0 0 20px 0;">Account Suspended 🚫</h2>
                  <p>Dear ${user.name},</p>
                  <p>Your account has been suspended due to multiple warnings.</p>
                  <p><b>Total Rejected Posts:</b> ${user.rejectedPostsCount}</p>
                  <p><b>Total Warnings:</b> ${user.warningCount}</p>
                  <div style="background: #fef2f2; padding: 16px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                    <p style="margin: 0; color: #991b1b;">Your account has been banned. Contact support if you believe this is a mistake.</p>
                  </div>
                  <br>
                  <p style="color: #666;">Team ${process.env.APP_NAME}</p>
                </div>
              </div>
            `
          });
        }

        await user.save();
      }
    }

    // ✅ Guest User Email
    if (post.email) {
      try {
        await sendEmail({
          to: post.email,
          subject: `Your Guest ${post.type} Update - Not Approved`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
              <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
                <h2 style="color: #ef4444; margin: 0 0 20px 0;">Post Not Approved</h2>
                <p>Hello ${post.name || 'Guest'},</p>
                <p>We reviewed your guest ${post.type} but couldn't approve it at this time.</p>
                
                <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                  <b>Your Post:</b><br>
                  <p style="margin: 8px 0 0 0; color: #333;">${post.title}</p>
                </div>

                <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800;">
                  <b style="color: #856404;">Reason:</b><br>
                  <p style="margin: 8px 0 0 0; color: #856404;">${reason}</p>
                </div>

                <p>Please review our community guidelines and feel free to submit again.</p>
                <br>
                <p style="color: #666;">Thank you,<br><b>Team ${process.env.APP_NAME}</b></p>
              </div>
            </div>
          `
        });
      } catch (emailErr) {
        console.log('Email failed but continuing:', emailErr.message);
      }
    }

    res.json({ msg: "Guest post rejected successfully", post });
  } catch (err) {
    console.log("Reject guest post error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ STORIES
export const getAllStories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sort = req.query.sort || "latest";
    const skip = (page - 1) * limit;

    let query = {};
    let sortQuery = {};

    if (sort === "pending") {
      query = {
        isApproved: false,
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      };
      sortQuery = { createdAt: -1 };
    } else if (sort === "oldest") {
      sortQuery = { createdAt: 1 };
    } else {
      sortQuery = { updatedAt: -1 };
    }

    const stories = await Story.find(query)
      .populate("userId", "email username name")
      .sort(sortQuery)
      .skip(skip)
      .limit(limit);

    const total = await Story.countDocuments(query);

    res.json({
      stories,
      hasMore: skip + stories.length < total,
      total,
      page,
      limit
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ GET SINGLE STORY
export const getStoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const story = await Story.findById(id)
      .populate("userId", "name email")
      .populate("approvedBy", "name")
      .populate("rejectedBy", "name")
      .lean();

    if (!story) {
      return res.status(404).json({ msg: "Story not found" });
    }

    res.json(story);
  } catch (err) {
    console.log("🔴 Get story by ID error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ STORY APPROVE - User + Admin Notification
export const approveStory = async (req, res) => {
  try {
    const story = await Story.findByIdAndUpdate(
      req.params.id, 
      { 
        isApproved: true, 
        isRejected: false,
        approvedBy: req.user.id,
        approvedAt: new Date()
      },
      { returnDocument: 'after' }
    ).populate('userId', 'email name');
    
    if (!story) {
      return res.status(404).json({ msg: "Story not found" });
    }

    // ✅ USER কে Notification
    await Notification.create({
      type: "story_approved",
      contentId: story._id,
      contentModel: "Story",
      userId: req.user.id,
      targetUserId: story.userId,
      message: "Your story has been approved! 🎉",
      isRead: false
    });

    // ✅ ADMIN কেও Notification
    await Notification.create({
      type: "admin_action",
      contentId: story._id,
      contentModel: "Story",
      userId: req.user.id,
      targetUserId: req.user.id,
      message: `You approved story by ${story.userId.name}`,
      isRead: false
    });

    try {
      await sendEmail({
        to: story.userId.email,
        subject: `Your Story is Live on ${process.env.APP_NAME}! 🎉`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
              <h2 style="color: #22c55e; margin: 0 0 20px 0;">Congratulations! 🎉</h2>
              <p>Hello ${story.userId.name || 'User'},</p>
              <p>Your story has been approved and is now live on ${process.env.APP_NAME}.</p>
              <p>Thank you for sharing your experience with our community!</p>
              <br>
              <p style="color: #666;">Best regards,<br><b>Team ${process.env.APP_NAME}</b></p>
            </div>
          </div>
        `
      });
    } catch (emailErr) {
      console.log('Email failed but continuing:', emailErr.message);
    }
    
    res.json({ msg: "Story approved", story });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ STORY REJECT - User + Admin Notification
export const rejectStory = async (req, res) => {
  try {
    const { id } = req.params;
    const reason = req.body?.reason || "Not suitable for platform";
    const adminId = req.user.id;

    console.log("🔵 Rejecting story:", id, "Reason:", reason);

    const story = await Story.findByIdAndUpdate(
      id,
      {
        isApproved: false,
        isRejected: true,
        rejectionReason: reason,
        rejectedBy: adminId,
        rejectedAt: new Date()
      },
      { returnDocument: 'after' }
    ).populate("userId", "name email");

    if (!story) {
      return res.status(404).json({ msg: "Story not found" });
    }

    // ✅ USER কে Notification
    await Notification.create({
      type: "story_rejected",
      contentId: story._id,
      contentModel: "Story",
      userId: adminId,
      targetUserId: story.userId._id,
      message: `Your story was rejected`,
      replyText: reason,
      isRead: false
    });

    // ✅ ADMIN কেও Notification
    await Notification.create({
      type: "admin_action",
      contentId: story._id,
      contentModel: "Story",
      userId: adminId,
      targetUserId: adminId,
      message: `You rejected story by ${story.userId.name}`,
      replyText: reason,
      isRead: false
    });

    try {
      await sendEmail({
        to: story.userId.email,
        subject: `Your Story Update - Not Approved`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px;">
              <h2 style="color: #ef4444; margin: 0 0 20px 0;">Story Not Approved</h2>
              <p>Hello ${story.userId.name || 'User'},</p>
              <p>We reviewed your story but couldn't approve it at this time.</p>
              <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff9800;">
                <b style="color: #856404;">Reason:</b><br>
                <p style="margin: 8px 0 0 0; color: #856404;">${reason}</p>
              </div>
              <p>Please review our community guidelines and feel free to submit again.</p>
              <br>
              <p style="color: #666;">Thank you,<br><b>Team ${process.env.APP_NAME}</b></p>
            </div>
          </div>
        `
      });
    } catch (emailErr) {
      console.log('Email failed but continuing:', emailErr.message);
    }

    console.log("✅ Story rejected successfully:", id);
    res.json({ 
      msg: "Story rejected successfully", 
      story: story 
    });
  } catch (err) {
    console.log("🔴 Reject story error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ REPLY TO STORY - User + Admin Notification
export const replyToStory = async (req, res) => {
  try {
    const { message, parentReplyId } = req.body;
    
    if (!message || message.trim().length < 2) {
      return res.status(400).json({ msg: "Reply must be at least 2 characters" });
    }

    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ msg: "Story not found" });

    // ✅ User Data Fetch কর Name এর জন্য
    const adminUser = await User.findById(req.user.id);

    const newReply = {
      userId: req.user.id,
      userName: adminUser?.name || req.user.name || 'Admin', // ✅ Fallback
      userRole: 'admin',
      message: message.trim(),
      isAI: false,
      parentReplyId: parentReplyId || null,
      createdAt: new Date()
    };

    story.replies.push(newReply);
    
    if (!story.isApproved && !story.isRejected) {
      story.isApproved = true;
      story.approvedBy = req.user.id;
      story.approvedAt = new Date();
    }
    
    await story.save();

    await Notification.create({
      userId: story.userId,
      targetUserId: story.userId,
      type: "story_reply",
      contentId: story._id,
      contentModel: "Story",
      message: parentReplyId ? `Admin replied to your comment 💙` : `Admin replied to your story 💙`,
      replyText: message,
      isRead: false
    });

    await Notification.create({
      userId: req.user.id,
      targetUserId: req.user.id,
      type: "admin_action",
      contentId: story._id,
      contentModel: "Story",
      message: parentReplyId ? "You replied to a comment" : "You replied to a story",
      replyText: message,
      isRead: false
    });

    res.json({ msg: "Reply added successfully", reply: newReply });
  } catch (err) {
    console.log("Admin reply error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};
// ✅ DELETE STORY
export const deleteStory = async (req, res) => {
  try {
    const story = await Story.findByIdAndDelete(req.params.id);
    if (!story) return res.status(404).json({ msg: "Story not found" });
    res.json({ msg: "Story deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ DASHBOARD
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUserPosts,
      pendingUserPosts,
      approvedUserPosts,
      rejectedUserPosts,
      totalGuestPosts,
      pendingGuestPosts,
      approvedGuestPosts,
      rejectedGuestPosts,
      totalStories,
      pendingStories,
      approvedStories,
      users
    ] = await Promise.all([
      Post.countDocuments({ isGuest: false }),
      Post.countDocuments({ 
        isGuest: false, 
        isApproved: false, 
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      }),
      Post.countDocuments({ isGuest: false, isApproved: true }),
      Post.countDocuments({ isGuest: false, isRejected: true }),
      GuestPost.countDocuments(),
      GuestPost.countDocuments({ 
        isApproved: false, 
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      }),
      GuestPost.countDocuments({ isApproved: true }),
      GuestPost.countDocuments({ isRejected: true }),
      Story.countDocuments({}),
      Story.countDocuments({ 
        isApproved: false, 
        $or: [{ isRejected: false }, { isRejected: { $exists: false } }]
      }),
      Story.countDocuments({ isApproved: true }),
      User.countDocuments()
    ]);

    res.json({
      posts: {
        total: totalUserPosts + totalGuestPosts,
        pending: pendingUserPosts + pendingGuestPosts,
        approved: approvedUserPosts + approvedGuestPosts,
        rejected: rejectedUserPosts + rejectedGuestPosts,
        userPosts: totalUserPosts,
        guestPosts: totalGuestPosts
      },
      stories: {
        total: totalStories,
        pending: pendingStories,
        approved: approvedStories
      },
      users
    });
  } catch (err) {
    console.log("Stats error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};// Ban User
// ✅ BAN USER + EMAIL WITH REGULATIONS
export const banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    const user = await User.findByIdAndUpdate(userId, {
      isBanned: true,
      banReason: reason || "Violation of community guidelines",
      bannedAt: new Date(),
      bannedBy: req.user.id
    }, { new: true });

    if (!user) return res.status(404).json({ msg: "User not found" });

    await Post.updateMany(
      { 'author.userId': userId, isApproved: false },
      { isRejected: true, rejectionReason: 'User account banned' }
    );

    try {
      await sendEmail({
        to: user.email,
        subject: `Account Suspended - ${process.env.APP_NAME} 🚫`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; border-top: 4px solid #ef4444;">
              <h2 style="color: #ef4444; margin: 0 0 20px 0;">🚫 Account Suspended</h2>
              <p style="color: #333; font-size: 16px;">Dear <b>${user.name}</b>,</p>
              <p style="color: #666; line-height: 1.6;">Your account on <b>${process.env.APP_NAME}</b> has been suspended due to violation of our community guidelines.</p>
              <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 20px 0; border-radius: 6px;">
                <p style="margin: 0 0 8px 0; color: #991b1b; font-weight: 600;">Reason for Suspension:</p>
                <p style="margin: 0; color: #7f1d1d;">${reason}</p>
                <p style="margin: 8px 0 0 0; color: #7f1d1d; font-size: 13px;">Date: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
              </div>
              <div style="background: #f9fafb; padding: 16px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #1f2937; margin: 0 0 12px 0; font-size: 16px;">📋 Community Guidelines & Regulations</h3>
                <ul style="color: #4b5563; margin: 0; padding-left: 20px; line-height: 1.8; font-size: 14px;">
                  <li><b>No Spam:</b> Repeated promotional or irrelevant content</li>
                  <li><b>No Harassment:</b> Bullying, hate speech, or personal attacks</li>
                  <li><b>No Misinformation:</b> False or misleading information</li>
                  <li><b>Respect Privacy:</b> Do not share personal info of others</li>
                  <li><b>No Inappropriate Content:</b> Offensive, violent, or adult content</li>
                  <li><b>Copyright:</b> Only share content you own or have rights to</li>
                  <li><b>Authentic Identity:</b> No impersonation or fake accounts</li>
                </ul>
              </div>
              <div style="background: #fffbeb; border: 1px solid #fbbf24; padding: 16px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #92400e; font-size: 14px;"><b>⚠️ Important Notice:</b> This suspension is permanent as per Section 3.2 of our Terms of Service. You will no longer be able to login, post, or access any features of your account.</p>
              </div>
              <div style="background: #eff6ff; border: 1px solid #3b82f6; padding: 16px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0 0 8px 0; color: #1e40af; font-weight: 600; font-size: 14px;">Appeal Process:</p>
                <p style="margin: 0; color: #1e3a8a; font-size: 13px; line-height: 1.6;">If you believe this suspension was made in error, you may submit an appeal within 7 days to support team with your user ID and detailed explanation. All appeals are reviewed within 48 hours.</p>
              </div>
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 13px; margin: 0;">This is an automated notification. Please do not reply to this email.<br><br><b>Team ${process.env.APP_NAME}</b><br><a href="${process.env.CLIENT_URL}" style="color: #1d9bf0; text-decoration: none;">${process.env.CLIENT_URL}</a></p>
              </div>
            </div>
          </div>
        `
      });
      console.log(`✅ Ban email sent to ${user.email}`);
    } catch (emailErr) {
      console.log('❌ Ban email failed:', emailErr.message);
    }

    res.json({ msg: 'User banned successfully', user });
  } catch (err) {
    console.log("Ban user error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ UNBAN USER + EMAIL
export const unbanUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findByIdAndUpdate(userId, {
      isBanned: false,
      banReason: '',
      bannedAt: null,
      bannedBy: null
    }, { new: true });

    if (!user) return res.status(404).json({ msg: "User not found" });

    try {
      await sendEmail({
        to: user.email,
        subject: `Account Reactivated - ${process.env.APP_NAME} ✅`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; border-top: 4px solid #22c55e;">
              <h2 style="color: #22c55e; margin: 0 0 20px 0;">✅ Account Reactivated</h2>
              <p style="color: #333; font-size: 16px;">Dear <b>${user.name}</b>,</p>
              <p style="color: #666; line-height: 1.6;">Good news! Your account on <b>${process.env.APP_NAME}</b> has been reactivated after review.</p>
              <div style="background: #f0fdf4; border-left: 4px solid #22c55e; padding: 16px; margin: 20px 0; border-radius: 6px;">
                <p style="margin: 0; color: #166534; line-height: 1.6;">You can now login and continue using our platform. We appreciate your patience during the review process.</p>
              </div>
              <div style="background: #fffbeb; border: 1px solid #fbbf24; padding: 16px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0; color: #92400e; font-size: 14px;"><b>⚠️ Reminder:</b> Please ensure you follow our community guidelines to avoid future suspensions. Repeated violations may result in permanent account termination.</p>
              </div>
              <a href="${process.env.CLIENT_URL}/login" style="display: inline-block; padding: 12px 24px; background: #22c55e; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0;">Login to Your Account</a>
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 14px; margin: 0;">Welcome back!<br><b>Team ${process.env.APP_NAME}</b><br><a href="${process.env.CLIENT_URL}" style="color: #1d9bf0; text-decoration: none;">${process.env.CLIENT_URL}</a></p>
              </div>
            </div>
          </div>
        `
      });
      console.log(`✅ Unban email sent to ${user.email}`);
    } catch (emailErr) {
      console.log('❌ Unban email failed:', emailErr.message);
    }

    res.json({ msg: 'User unbanned successfully', user });
  } catch (err) {
    console.log("Unban user error:", err);
    res.status(500).json({ error: err.message });
  }
};