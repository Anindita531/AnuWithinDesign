import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import Avatar from './Avatar';

export default function PostCard({ post, onUpdate }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [likes, setLikes] = useState(post.likes || 0);
  const [dislikes, setDislikes] = useState(post.dislikes || 0);
  const [likedByUser, setLikedByUser] = useState(post.userReaction === 'like');
  const [dislikedByUser, setDislikedByUser] = useState(post.userReaction === 'dislike');
  const [loading, setLoading] = useState(false);
  
  const [isFollowingAuthor, setIsFollowingAuthor] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const author = post.isGuest
    ? { name: post.name || post.guestName || 'Anonymous', city: post.city }
    : post.author?.userId || post.author;

  const authorId = post.isGuest 
    ? null 
    : post.author?.userId?._id || post.author?.userId || post.author?._id || post.author;

  const isAuthorAdmin = author?.role === 'admin';
  const isOwnPost = user && authorId && user._id === authorId;

  // ✅ FIXED: Follow Status Check - Object/String Handle + toString()
  const fetchFollowStatus = async () => {
    if (!user || !authorId || post.isGuest || isOwnPost) return;
    
    try {
      const res = await API.get(`/auth/user/${authorId}`);
      const followersList = res.data.followers || [];
      const isFollowed = followersList.some(f => {
        const followerId = typeof f === 'object' && f !== null ? f._id?.toString() : f?.toString();
        return followerId === user._id?.toString();
      });
      setIsFollowingAuthor(isFollowed);
    } catch {
      setIsFollowingAuthor(false);
    }
  };

  useEffect(() => {
    fetchFollowStatus();
  }, [authorId, user, isOwnPost, post.isGuest]);

  // ✅ FIXED: Follow Handle - Backend Response Use + Re-fetch
  const handleFollowAuthor = async (e) => {
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }

    setFollowLoading(true);
    try {
      const res = await API.post(`/users/${authorId}/follow`);
      
      // ✅ Backend থেকে Updated TargetUser Use কর
      if (res.data.targetUser) {
        const updatedFollowers = res.data.targetUser.followers || [];
        const stillFollowing = updatedFollowers.some(f => {
          const followerId = typeof f === 'object' && f !== null ? f._id?.toString() : f?.toString();
          return followerId === user._id?.toString();
        });
        setIsFollowingAuthor(stillFollowing);
      } else {
        // Fallback
        await fetchFollowStatus();
      }

      if (onUpdate) onUpdate('refresh-following');
      window.dispatchEvent(new Event('follow-updated'));

    } catch (err) {
      console.error('Follow error:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInSeconds = Math.floor((now - postDate) / 1000);
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return postDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const handleReaction = async (e, action) => {
    e.stopPropagation();
    if (!user) {
      alert('Please login to react');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const endpoint = post.isGuest ? `/posts/guest/${post._id}/react` : `/posts/${post._id}/react`;
      const res = await API.post(endpoint, { action });
      setLikes(res.data.likes);
      setDislikes(res.data.dislikes);
      setLikedByUser(res.data.userReaction === 'like');
      setDislikedByUser(res.data.userReaction === 'dislike');
      if (onUpdate) onUpdate(post._id, res.data);
    } catch (err) {
      console.error('Reaction error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    const postText = post.content !== "Image Post"? post.content : post.title;
    const shareData = {
      title: post.title || 'AnuWithin Post',
      text: `"${postText}"\n\n- ${author?.name || 'Anonymous'}\n\n💜 Shared from AnuWithin`,
      url: `${window.location.origin}/post/${post._id}`
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        const fullText = `${shareData.text}\n\nRead more: ${shareData.url}`;
        await navigator.clipboard.writeText(fullText);
        alert('Quote copied! এখন WhatsApp এ Paste কর 📋');
      }
    } catch (err) {
      if (err.name !== 'AbortError') console.log('Share failed:', err);
    }
  };

  const goToProfile = (e) => {
    e.stopPropagation();
    if (authorId && !post.isGuest) navigate(`/profile/${authorId}`);
  };

  return (
    <div
      onClick={() => navigate(`/post/${post._id}`)}
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '16px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div onClick={goToProfile} style={{ cursor: authorId && !post.isGuest ? 'pointer' : 'default' }}>
          <Avatar name={author?.name} photo={author?.avatar} size={40} />
        </div>

        <div style={{ flex: 1 }}>
          <p
            onClick={goToProfile}
            style={{
              fontWeight: '600',
              margin: 0,
              color: 'var(--text-primary)',
              cursor: authorId && !post.isGuest ? 'pointer' : 'default',
              textDecoration: authorId && !post.isGuest ? 'underline' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap'
            }}
          >
            {author?.name || 'Anonymous'}
            {isAuthorAdmin && <span title="Community Admin" style={{ fontSize: '14px' }}>👑</span>}
            
            {user && !post.isGuest && !isOwnPost && (
              <button
                onClick={handleFollowAuthor}
                disabled={followLoading}
                style={{
                  background: isFollowingAuthor ? 'var(--bg-tertiary)' : '#8b5cf6',
                  color: isFollowingAuthor ? 'var(--text-primary)' : 'white',
                  border: 'none',
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: followLoading ? 'not-allowed' : 'pointer',
                  opacity: followLoading ? 0.6 : 1,
                  transition: 'all 0.2s'
                }}
              >
                {followLoading ? '...' : isFollowingAuthor ? '✓ Following' : '+ Follow'}
              </button>
            )}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
            {getTimeAgo(post.createdAt)}
            {isAuthorAdmin && <span style={{ marginLeft: '6px', color: '#f59e0b', fontWeight: '600' }}>- Admin</span>}
          </p>
        </div>

        <span style={{
          background: 'rgba(139, 92, 246, 0.2)',
          color: '#8b5cf6',
          padding: '4px 10px',
          borderRadius: '12px',
          fontSize: '11px',
          fontWeight: '700',
          textTransform: 'capitalize'
        }}>
          {post.type}
        </span>
      </div>

      <h3 style={{ fontSize: '18px', fontWeight: '700', margin: '0 0 8px 0', color: 'var(--text-primary)', lineHeight: '1.4' }}>
        {post.title}
      </h3>

      <p style={{
        color: 'var(--text-secondary)',
        fontSize: '14px',
        lineHeight: '1.6',
        margin: '0 0 12px 0',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden'
      }}>
        {post.content}
      </p>

      {post.explanation && (
        <p style={{
          color: 'var(--text-muted)',
          fontSize: '13px',
          fontStyle: 'italic',
          lineHeight: '1.5',
          margin: '0 0 12px 0',
          paddingLeft: '12px',
          borderLeft: '3px solid var(--border)'
        }}>
          {post.explanation}
        </p>
      )}

      {post.tags && post.tags.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {post.tags.map((tag, idx) => (
            <span
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/feed?search=${tag}`);
              }}
              style={{
                background: 'rgba(139, 92, 246, 0.1)',
                color: '#8b5cf6',
                padding: '3px 8px',
                borderRadius: '10px',
                fontSize: '11px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {post.image && (
        <img
          src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${post.image}`}
          alt={post.title}
          style={{
            width: '100%',
            height: '200px',
            objectFit: 'cover',
            borderRadius: '8px',
            marginBottom: '12px'
          }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
        <button
          onClick={(e) => handleReaction(e, 'like')}
          disabled={loading}
          style={{
            background: likedByUser? 'rgba(34, 197, 94, 0.2)' : 'transparent',
            border: `2px solid ${likedByUser? '#22c55e' : 'var(--border)'}`,
            color: likedByUser? '#22c55e' : 'var(--text-secondary)',
            padding: '6px 14px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '14px',
            cursor: loading? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            opacity: loading? 0.6 : 1,
            transition: 'all 0.2s'
          }}
        >
          👍 {likes}
        </button>

        <button
          onClick={(e) => handleReaction(e, 'dislike')}
          disabled={loading}
          style={{
            background: dislikedByUser? 'rgba(239, 68, 68, 0.2)' : 'transparent',
            border: `2px solid ${dislikedByUser? '#ef4444' : 'var(--border)'}`,
            color: dislikedByUser? '#ef4444' : 'var(--text-secondary)',
            padding: '6px 14px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '14px',
            cursor: loading? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            opacity: loading? 0.6 : 1,
            transition: 'all 0.2s'
          }}
        >
          👎 {dislikes}
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/post/${post._id}`);
          }}
          style={{
            background: 'transparent',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            padding: '6px 14px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          👁️ View
        </button>

        <button
          onClick={handleShare}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            padding: '8px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
            marginLeft: 'auto'
          }}
          title="Share"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}