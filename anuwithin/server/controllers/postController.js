import Post from "../models/Post.js";
import GuestPost from "../models/GuestPost.js";
import Story from "../models/Story.js";
import Notification from "../models/Notification.js";
import { generateMentalHealthReply } from "../services/aiService.js";
import { notifyAdminEmail, sendEmail } from "../utils/sendMail.js";
import User from "../models/User.js";
import { checkPostContent } from "../utils/autoModerate.js";
import { getEmbedding } from "../utils/embeddings.js"; // ✅ CHANGE 1: Add কর
import { checkDuplicate } from "../utils/duplicateCheck.js"; // ✅ CHANGE 2: এটা রাখ
// File এর Top এ Add কর
function extractTags(text) {
  const hashtags = text.match(/#[\u0980-\u09FFa-zA-Z0-9_]+/g);
  return hashtags ? hashtags.map(t => t.slice(1).toLowerCase()) : [];
}
// ✅ PUBLIC FEED - Filter Support Add কর
// ✅ PUBLIC FEED - Guest দের Funny/Meme দেখাবি না
export const getPublicPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const type = req.query.type;
    const skip = (page - 1) * limit;

    // ✅ Check কর Token আছে কিনা
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    const query = { 
      isApproved: true,
      $or: [
        { publishAt: null },
        { publishAt: { $lte: new Date() } }
      ]
    };

    // ✅ Guest হলে শুধু Safe Types দেখা
    if (!token) {
      query.type = { $in: ['quote', 'poem', 'quotes', 'shayari', 'funny', 'meme'] };
    }
    
    // ✅ Logged In User Filter করতে পারবে
    if (type && type !== 'all') {
      // Guest Funny/Meme চাইলে Block কর
      if (!token && ['funny', 'meme'].includes(type.toLowerCase())) {
        return res.status(401).json({ msg: "Please login to view Fun Zone" });
      }
      query.type = type.toLowerCase();
    }

    const [userPosts, guestPosts, userCount, guestCount] = await Promise.all([
      Post.find(query)
        .populate("author.userId", "name city _id")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      GuestPost.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Post.countDocuments(query),
      GuestPost.countDocuments(query)
    ]);

    const formattedUserPosts = userPosts.map(post => {
      if (post.author?.userId) {
        post.userId = post.author.userId._id || post.author.userId;
        post.author.name = post.author.userId.name || post.author.name || "Anonymous";
        post.author.city = post.author.userId.city || post.author.city || "";
      }
      post.isGuest = false;
      return post;
    });

    const formattedGuestPosts = guestPosts.map(post => ({
      ...post,
      isGuest: true,
      userId: null,
      author: {
        name: post.name || "Guest",
        city: post.city || ""
      }
    }));

    const allPosts = [...formattedUserPosts, ...formattedGuestPosts].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    ).slice(0, limit);

    const totalPosts = userCount + guestCount;
    const hasMore = skip + limit < totalPosts;

    res.json({
      posts: allPosts,
      currentPage: page,
      totalPosts,
      totalPages: Math.ceil(totalPosts / limit),
      hasMore
    });
  } catch (err) {
    console.log("getPublicPosts error:", err);
    res.status(500).json({ error: err.message });
  }
};
// ✅ USER POST - Auto-Moderation + Duplicate Check - FIXED
export const createPost = async (req, res) => {
  try {
    const { title, content, explanation, type } = req.body;
  const tags = extractTags(content + ' ' + title); // ✅ এই লাইন Add কর
    if (type === "story") {
      return res.status(400).json({ msg: "Use /api/stories route for stories" });
    }

    if (!req.file && (!content || content.trim().length < 20)) {
      return res.status(400).json({ msg: "Content must be at least 20 characters" });
    }

    // ✅ 1. EMBEDDING বানা
    console.log('🤖 Generating embedding for duplicate check...');
    const embedding = await getEmbedding(content || title);

    // ✅ 2. DUPLICATE CHECK - checkDuplicate.js Use কর
    const duplicate = await checkDuplicate(content || title, embedding);
    if (duplicate.isDuplicate) {
      return res.status(400).json({
        msg: 'Duplicate post detected',
        similarity: duplicate.similarity,
        existingPost: {
          title: duplicate.originalTitle,
          author: duplicate.author
        }
      });
    }

    // ✅ 3. AUTO-MODERATION
    const moderation = checkPostContent(content || "", title);

    const user = await User.findById(req.user.id).select('name city');
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    // ✅ 4. POST CREATE - Embedding সহ
    const post = await Post.create({
      title,
      content: content || "Image Post",
      explanation,
      image: req.file ? `/uploads/${req.file.filename}` : null,
      tags, // ✅ এই লাইন Add কর
      type: type.toLowerCase(),
      author: {
        name: user.name || "Anonymous",
        city: user.city || "",
        userId: req.user.id
      },
      isGuest: false,
      isApproved: false,
      embedding: embedding,
      isFlagged: moderation.isFlagged,
      flagReason: moderation.flags.join(', '),
      spamScore: moderation.score,
      status: 'pending'
    });

    // ✅ Auto Reject if High Spam Score
    if (moderation.score >= 3) {
      post.isRejected = true;
      post.rejectionReason = 'Auto-rejected: ' + moderation.flags.join(', ');
      post.status = 'rejected';
      await post.save();

      return res.status(400).json({
        msg: 'Post rejected by auto-moderation',
        reason: moderation.flags
      });
    }

    // ✅ সব Admin কে Notification পাঠা
    const admins = await User.find({ role: 'admin' });
    const adminNotifications = admins.map(admin => ({
      type: "post",
      contentId: post._id,
      contentModel: "Post",
      userId: req.user.id,
      targetUserId: admin._id,
      message: `New ${post.type} submitted by ${user.name}: "${post.title}"${moderation.isFlagged ? ' 🚨 Flagged' : ''}`,
      isRead: false
    }));
    
    await Notification.insertMany(adminNotifications);
    console.log(`🔥 Sent notification to ${admins.length} admins`);

    res.status(201).json({ message: "Post submitted for approval", post });
  } catch (err) {
    console.log("Create post error:", err);
    res.status(500).json({ msg: "Post error", error: err.message });
  }
};

// ✅ GUEST POST - Auto-Moderation + Duplicate Check - FIXED
export const createGuestPost = async (req, res) => {
  try {
    const { title, content, explanation, name, location, city, type, email } = req.body;
    const tags = extractTags(content + ' ' + title); // ✅ Add কর
    if (!name || !title || !type || !city) {
      return res.status(400).json({ msg: "Name, city, title, type are required" });
    }

    if (!req.file && (!content || content.trim().length < 20)) {
      return res.status(400).json({ msg: "Content must be at least 20 characters" });
    }

    // ✅ 1. EMBEDDING বানা
    console.log('🤖 Generating embedding for guest post...');
    const embedding = await getEmbedding(content || title);

    // ✅ 2. DUPLICATE CHECK
    const duplicate = await checkDuplicate(content || title, embedding);
    if (duplicate.isDuplicate) {
      return res.status(400).json({
        msg: 'Duplicate post detected',
        similarity: duplicate.similarity,
        existingPost: {
          title: duplicate.originalTitle,
          author: duplicate.author
        }
      });
    }

    // ✅ 3. AUTO-MODERATION
    const moderation = checkPostContent(content || "", title);

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const post = new GuestPost({
      title,
      content: content || "Image Post",
      explanation,
      image: imagePath,
      name,
      location,
      city,
      email: email || null,
      type: type.toLowerCase(),     
      tags, // ✅ Add কর
      isApproved: false,
      isRejected: false,
      embedding: embedding, // ✅ Embedding Save কর
      isFlagged: moderation.isFlagged,
      flagReason: moderation.flags.join(', '),
      spamScore: moderation.score,
      status: 'pending'
    });

    await post.save();

    // ✅ Auto Reject if High Spam Score
    if (moderation.score >= 3) {
      post.isRejected = true;
      post.rejectionReason = 'Auto-rejected: ' + moderation.flags.join(', ');
      post.status = 'rejected';
      await post.save();

      return res.status(400).json({
        msg: 'Post rejected by auto-moderation',
        reason: moderation.flags
      });
    }

    // ✅ সব Admin কে Notification পাঠা
    const admins = await User.find({ role: 'admin' });
    const adminNotifications = admins.map(admin => ({
      type: "post",
      contentId: post._id,
      contentModel: "GuestPost",
      userId: null,
      targetUserId: admin._id,
      message: `New Guest ${post.type} submitted by ${name}: "${title}"${moderation.isFlagged ? ' 🚨 Flagged' : ''}`,
      isRead: false
    }));
    
    await Notification.insertMany(adminNotifications);
    console.log(`🔥 Sent notification to ${admins.length} admins`);

    try {
      await notifyAdminEmail(
        `Guest ${type}`, 
        `From: ${name} ${email ? `(${email})` : '(No Email)'} \nCity: ${city}\n\nTitle: ${title}\n\n${content || 'Image Post'}${post.image ? `\n\nImage: ${process.env.SERVER_URL}${post.image}` : ''}${moderation.isFlagged ? `\n\n🚨 FLAGGED: ${moderation.flags.join(', ')}` : ''}`, 
        post._id
      );
    } catch (emailErr) {
      console.log("⚠️ Admin Email failed:", emailErr.message);
    }

    res.status(201).json({ 
      message: email 
        ? "Post submitted! You'll receive email updates." 
        : "Post submitted! Check back later to see if it's approved.",
      post 
    });
  } catch (err) {
    console.log('Create guest post error:', err);
    res.status(500).json({ error: err.message });
  }
};

// বাকি Functions Same থাকবে...
export const createStory = async (req, res) => {
  try {
    const aiReply = await generateMentalHealthReply(req.body.content);

    const story = await Story.create({
      userId: req.user.id,
      content: req.body.content,
      isApproved: false,
      isRejected: false,
      adminReply: aiReply
    });

    const admins = await User.find({ role: 'admin' });
    const user = await User.findById(req.user.id);
    
    const adminNotifications = admins.map(admin => ({
      type: "story",
      contentId: story._id,
      contentModel: "Story",
      userId: req.user.id,
      targetUserId: admin._id,
      message: `New story submitted by ${user.name}`,
      isRead: false
    }));
    
    await Notification.insertMany(adminNotifications);
    console.log(`🔥 Sent story notification to ${admins.length} admins`);

    res.status(201).json({ message: "Story submitted", story });
  } catch (err) {
    console.log("Create story error:", err);
    res.status(500).json({ msg: "Story error" });
  }
};

export const approvePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        isApproved: true,
        isRejected: false,
        approvedBy: req.user.id,
        approvedAt: new Date()
      },
      { new: true }
    ).populate('author.userId', 'name email');

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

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
        message: `You approved ${post.type}: "${post.title}" by ${post.author.userId.name}`,
        isRead: false
      });
    }

    res.json({ msg: "Post approved", post });
  } catch (err) {
    console.log("Approve post error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const rejectPost = async (req, res) => {
  try {
    const { reason } = req.body;

    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        isRejected: true,
        isApproved: false,
        rejectedBy: req.user.id,
        rejectionReason: reason || "Violates community guidelines"
      },
      { new: true }
    ).populate('author.userId', 'name email');

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    if (post.author.userId) {
      await Notification.create({
        type: "post_rejected",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: post.author.userId._id,
        message: `Your ${post.type} was rejected`,
        replyText: reason || "Violates community guidelines",
        isRead: false
      });

      await Notification.create({
        type: "admin_action",
        contentId: post._id,
        contentModel: "Post",
        userId: req.user.id,
        targetUserId: req.user.id,
        message: `You rejected ${post.type}: "${post.title}" by ${post.author.userId.name}`,
        replyText: reason || "Violates community guidelines",
        isRead: false
      });
    }

    res.json({ msg: "Post rejected", post });
  } catch (err) {
    console.log("Reject post error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const approveGuestPost = async (req, res) => {
  try {
    const post = await GuestPost.findByIdAndUpdate(
      req.params.id,
      { 
        isApproved: true,
        isRejected: false,
        approvedBy: req.user.id,
        approvedAt: new Date()
      },
      { new: true }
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
      message: `You approved Guest ${post.type}: "${post.title}" by ${post.name}`,
      isRead: false
    });

    if (post.email) {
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

    res.json({ msg: "Guest post approved", post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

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
        rejectedAt: new Date()
      },
      { new: true }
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

export const reactToPost = async (req, res) => {
  try {
    const { action } = req.body;
    const postId = req.params.id;
    const userId = req.user.id;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (!post.likedBy) post.likedBy = [];
    if (!post.dislikedBy) post.dislikedBy = [];

    const alreadyLiked = post.likedBy.includes(userId);
    const alreadyDisliked = post.dislikedBy.includes(userId);

    if (action === 'like') {
      if (alreadyLiked) {
        post.likedBy = post.likedBy.filter(id => id.toString() !== userId);
      } else {
        post.likedBy.push(userId);
        post.dislikedBy = post.dislikedBy.filter(id => id.toString() !== userId);

        const existingNotif = await Notification.findOne({
          userId: userId,
          targetUserId: post.author.userId,
          contentId: postId,
          type: 'like',
          createdAt: { $gte: new Date(Date.now() - 5000) }
        });

        if (!existingNotif && post.author?.userId?.toString() !== userId) {
          await Notification.create({
            userId: userId,
            targetUserId: post.author.userId,
            type: 'like',
            message: `Someone liked your ${post.type}`,
            contentId: post._id,
            contentModel: 'Post',
            isRead: false
          });
        }
      }
    } else if (action === 'dislike') {
      if (alreadyDisliked) {
        post.dislikedBy = post.dislikedBy.filter(id => id.toString() !== userId);
      } else {
        post.dislikedBy.push(userId);
        post.likedBy = post.likedBy.filter(id => id.toString() !== userId);
        
        if (post.author?.userId?.toString() !== userId) {
          await Notification.create({
            userId: userId,
            targetUserId: post.author.userId,
            type: 'dislike',
            message: `Someone disliked your ${post.type}`,
            contentId: post._id,
            contentModel: 'Post',
            isRead: false
          });
        }
      }
    }

    post.likes = post.likedBy.length;
    post.dislikes = post.dislikedBy.length;

    await post.save();

    res.json({
      likes: post.likes,
      dislikes: post.dislikes,
      userReaction: post.likedBy.includes(userId) ? 'like' :
                   post.dislikedBy.includes(userId) ? 'dislike' : null
    });
  } catch (err) {
    console.log("React error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const reactToGuestPost = async (req, res) => {
  try {
    const { action } = req.body;
    const postId = req.params.id;
    const userId = req.user.id;

    const post = await GuestPost.findById(postId);
    if (!post) return res.status(404).json({ message: 'Guest post not found' });

    if (!post.likedBy) post.likedBy = [];
    if (!post.dislikedBy) post.dislikedBy = [];

    const alreadyLiked = post.likedBy.includes(userId);
    const alreadyDisliked = post.dislikedBy.includes(userId);

    if (action === 'like') {
      if (alreadyLiked) {
        post.likedBy = post.likedBy.filter(id => id.toString() !== userId);
      } else {
        post.likedBy.push(userId);
        post.dislikedBy = post.dislikedBy.filter(id => id.toString() !== userId);
      }
    } else if (action === 'dislike') {
      if (alreadyDisliked) {
        post.dislikedBy = post.dislikedBy.filter(id => id.toString() !== userId);
      } else {
        post.dislikedBy.push(userId);
        post.likedBy = post.likedBy.filter(id => id.toString() !== userId);
      }
    }

    post.likes = post.likedBy.length;
    post.dislikes = post.dislikedBy.length;

    await post.save();

    res.json({
      likes: post.likes,
      dislikes: post.dislikes,
      userReaction: post.likedBy.includes(userId) ? 'like' :
                   post.dislikedBy.includes(userId) ? 'dislike' : null
    });
  } catch (err) {
    console.log("Guest post react error:", err);
    res.status(500).json({ message: err.message });
  }
};// 🟢 GET FOLLOWING FEED
// 🟢 GET FOLLOWING FEED - Ranking Fix
export const getFollowingFeed = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(userId).select('following');

    if (!currentUser.following || currentUser.following.length === 0) {
      return res.json({ posts: [], total: 0, page, hasMore: false });
    }

    // ✅ Ranking: Followers Count + Likes + Recent
    const posts = await Post.aggregate([
      {
        $match: {
          'author.userId': { $in: currentUser.following },
          isApproved: true
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'author.userId',
          foreignField: '_id',
          as: 'authorDetails'
        }
      },
      {
        $addFields: {
          authorFollowersCount: { 
            $size: { $ifNull: [{ $arrayElemAt: ['$authorDetails.followers', 0] }, []] }
          }
        }
      },
      {
        $sort: {
          authorFollowersCount: -1, // ✅ 1. Followers বেশি আগে
          likes: -1,                // ✅ 2. Likes বেশি আগে  
          createdAt: -1             // ✅ 3. Recent আগে
        }
      },
      { $skip: skip },
      { $limit: limit }
    ]);

    // ✅ Populate করতে হবে manually
    await Post.populate(posts, {
      path: 'author.userId',
      select: 'name avatar city role followers'
    });

    const total = await Post.countDocuments({
      'author.userId': { $in: currentUser.following },
      isApproved: true
    });

    res.json({
      posts,
      total,
      page,
      hasMore: skip + posts.length < total
    });

  } catch (err) {
    console.error('Following feed error:', err);
    res.status(500).json({ msg: err.message });
  }
};