import { Router } from "express";
import { verifyToken, isAdmin } from "../middleware/authMiddleware.js";
import {
  getPublicPosts,
  createPost,
  createGuestPost,
  approvePost,
  rejectPost,
  approveGuestPost,
  reactToPost,
  reactToGuestPost,
  getFollowingFeed
} from "../controllers/postController.js";
import { upload } from "../middleware/upload.js";
import Post from "../models/Post.js";
import GuestPost from "../models/GuestPost.js";
import { getEmbedding } from "../utils/embeddings.js";
import { checkDuplicate } from "../utils/duplicateCheck.js";

const router = Router();

// ✅ SEARCH ROUTE - সবার আগে
router.get("/search", async (req, res) => {
  try {
    const { q, type, limit = 20 } = req.query;
    if (!q) return res.json({ posts: [] });

    const query = {
      isApproved: true,
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { content: { $regex: q, $options: 'i' } },
        { 'author.name': { $regex: q, $options: 'i' } },
        { tags: q.toLowerCase() }
      ]
    };
    if (type) query.type = type;

    const posts = await Post.find(query)
    .populate('author.userId', 'name avatar city')
    .limit(parseInt(limit))
    .sort({ likes: -1 })
    .lean();
    res.json({ posts });
  } catch (err) {
    console.log("Search error:", err);
    res.status(500).json({ msg: err.message });
  }
});

// ✅ FOLLOWING FEED - Specific Route আগে
router.get("/following", verifyToken, getFollowingFeed);

// ✅ PUBLIC POSTS
router.get("/public", getPublicPosts);

// ✅ MY POSTS
router.get("/my-posts", verifyToken, async (req, res) => {
  try {
    const posts = await Post.find({ "author.userId": req.user.id })
    .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ✅ USER PROFILE POSTS - Dynamic কিন্তু specific path
router.get("/user/:userId", async (req, res) => {
  try {
    const posts = await Post.find({
      'author.userId': req.params.userId,
      isApproved: true
    })
    .populate('author.userId', 'name avatar city')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
    res.json({ posts, total: posts.length });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ✅ CREATE POSTS
router.post("/", verifyToken, upload.single('image'), createPost);
router.post("/guest", upload.single('image'), createGuestPost);

// ✅ ADMIN ROUTES
router.put("/:id/approve", verifyToken, isAdmin, approvePost);
router.put("/:id/reject", verifyToken, isAdmin, rejectPost);
router.put("/guest/:id/approve", verifyToken, isAdmin, approveGuestPost);

// ✅ REACT ROUTES
router.post('/:id/react', verifyToken, reactToPost);
router.post('/guest/:id/react', verifyToken, reactToGuestPost);

// ✅ EDIT POST
router.put('/:id', verifyToken, upload.single('image'), async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: "Post not found" });
    if (post.author?.userId?.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized" });
    }
    if (post.isApproved) {
      return res.status(400).json({ msg: "Approved posts cannot be edited" });
    }

    const contentToCheck = req.body.content || post.content;
    const embedding = await getEmbedding(contentToCheck);
    const duplicate = await checkDuplicate(contentToCheck, embedding, post._id);

    if (duplicate.isDuplicate) {
      return res.status(400).json({
        msg: 'Duplicate post detected',
        similarity: duplicate.similarity,
        existingPost: { title: duplicate.originalTitle, author: duplicate.author }
      });
    }

    post.title = req.body.title || post.title;
    post.content = req.body.content || post.content;
    post.explanation = req.body.explanation !== undefined ? req.body.explanation : post.explanation;
    post.embedding = embedding;
    post.isRejected = false;
    post.rejectionReason = '';
    post.status = 'pending';
    if (req.file) post.image = `/uploads/${req.file.filename}`;
    await post.save();
    res.json({ msg: "Post updated successfully", post });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// ✅ GET SINGLE POST - সবার শেষে রাখবি
router.get("/:id", async (req, res) => {
  try {
    let post = await Post.findById(req.params.id)
    .populate('author.userId', 'name avatar city')
    .lean();

    if (!post) {
      post = await GuestPost.findById(req.params.id).lean();
      if (!post) return res.status(404).json({ msg: "Post not found" });
      post.isGuest = true;
    } else {
      post.isGuest = false;
      post.author = post.author?.userId || post.author;
    }
    res.json(post);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

export default router;