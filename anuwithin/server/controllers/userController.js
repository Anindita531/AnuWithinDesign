import mongoose from 'mongoose'; 
import User from "../models/User.js";
import Notification from "../models/Notification.js";
export const followUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    console.log('🔥 Follow Request:', { userId, currentUserId });

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ msg: "Invalid user ID" });
    }

    if (userId === currentUserId) {
      return res.status(400).json({ msg: "You cannot follow yourself" });
    }

    const userToFollow = await User.findById(userId);
    const currentUser = await User.findById(currentUserId);

    if (!userToFollow || !currentUser) {
      return res.status(404).json({ msg: "User not found" });
    }

    // ✅ followers array ensure কর
    if (!userToFollow.followers) userToFollow.followers = [];
    if (!currentUser.following) currentUser.following = [];

    const isFollowing = userToFollow.followers.some(
      f => String(f._id || f) === String(currentUserId)
    );

    if (isFollowing) {
      // ✅ UNFOLLOW
      userToFollow.followers = userToFollow.followers.filter(
        f => String(f._id || f) !== String(currentUserId)
      );
      currentUser.following = currentUser.following.filter(
        f => String(f._id || f) !== String(userId)
      );

      // ✅ UNFOLLOW Notification - এখন কাজ করবে
      await Notification.create({
        userId: currentUserId,
        targetUserId: userId,
        type: 'unfollow',
        contentId: currentUserId,
        contentModel: 'User',
        message: `${currentUser.name} unfollowed you`,
        isRead: false
      });

    } else {
      // ✅ FOLLOW
      userToFollow.followers.push(currentUserId);
      currentUser.following.push(userId);

      await Notification.create({
        userId: currentUserId,
        targetUserId: userId,
        type: 'follow',
        contentId: currentUserId,
        contentModel: 'User',
        message: `${currentUser.name} started following you`,
        isRead: false
      });
    }

    await userToFollow.save();
    await currentUser.save();

    const updatedUser = await User.findById(userId)
      .populate('followers', '_id name avatar')
      .populate('following', '_id name avatar')
      .lean();

    res.json({
      following: !isFollowing,
      targetUser: updatedUser
    });

  } catch (err) {
    console.error('Follow error:', err);
    res.status(500).json({ msg: err.message });
  }
};
// ✅ toggleFollow Function পুরো Delete করেছি

export const getFollowers = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('followers', 'name avatar city role _id')
      .select('followers');
    
    if (!user) return res.status(404).json({ msg: "User not found" });
    
    res.json({ users: user.followers || [] });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

export const getFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate('following', 'name avatar city role _id')
      .select('following');
    
    if (!user) return res.status(404).json({ msg: "User not found" });
    
    res.json({ users: user.following || [] });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
export const getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const filter = req.query.filter || 'all';
    const type = req.query.type || 'all';
    
    let dateFilter = {};
    if (filter === 'week') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (filter === 'month') {
      dateFilter = { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
    }
    
    let postMatch = { isApproved: true, ...dateFilter };
    if (type !== 'all') {
      postMatch.type = type;
    }
    
    const users = await User.aggregate([
      { $match: { role: { $ne: 'admin' } } },
      
      // ✅ FIX: followers field ensure কর array হিসাবে
      {
        $addFields: {
          followers: { $ifNull: ['$followers', []] }
        }
      },
      
      {
        $lookup: {
          from: 'posts',
          localField: '_id',
          foreignField: 'author.userId',
          as: 'posts',
          pipeline: [{ $match: postMatch }]
        }
      },
      
      {
        $addFields: {
          totalLikes: { $sum: '$posts.likes' },
          totalPosts: { $size: '$posts' },
          totalDislikes: { $sum: '$posts.dislikes' },
          followersCount: { $size: '$followers' }, // ✅ এখন Safe
          lastPostAt: { $max: '$posts.createdAt' },
          score: { 
            $add: [
              { $multiply: [{ $size: '$followers' }, 10] }, 
              { $subtract: [{ $sum: '$posts.likes' }, { $sum: '$posts.dislikes' }] }
            ]
          }
        }
      },
      
      { $match: { totalPosts: { $gt: 0 } } },
      { $sort: { score: -1, followersCount: -1, totalLikes: -1 } },
      { $limit: limit },
      {
        $project: {
          name: 1,
          city: 1,
          avatar: 1,
          followersCount: 1,
          totalLikes: 1,
          totalPosts: 1,
          lastPostAt: 1
        }
      }
    ]);
    
    res.json({ users });
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ msg: err.message });
  }
};