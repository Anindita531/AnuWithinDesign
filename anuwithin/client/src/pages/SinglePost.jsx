import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import Avatar from "../components/Avatar";
import { useAuth } from "../context/AuthContext";

export default function SinglePost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const res = await API.get(`/posts/${id}`);
      setPost(res.data);
    } catch (err) {
      console.error("Failed to fetch post:", err);
      alert("Post not found");
      navigate("/feed");
    } finally {
      setLoading(false);
    }
  };

  const handleReaction = async (action) => {
    if (!user) {
      alert("Please login to react");
      navigate("/login");
      return;
    }

    try {
      const endpoint = post.isGuest
      ? `/posts/guest/${id}/react`
        : `/posts/${id}/react`;

      const res = await API.post(endpoint, { action });
      setPost({
      ...post,
        likes: res.data.likes,
        dislikes: res.data.dislikes,
        userReaction: res.data.userReaction
      });
    } catch (err) {
      console.error("Failed to react:", err);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px' }}>⏳ Loading...</div>;
  }

  if (!post) {
    return <div style={{ textAlign: 'center', padding: '40px' }}>Post not found</div>;
  }

  return (
    <div className="feed" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'var(--text-primary)',
          fontSize: '24px',
          cursor: 'pointer',
          marginBottom: '20px'
        }}
      >
        ← Back
      </button>

      <div className="card" style={{
        padding: '32px',
        background: 'var(--bg-secondary)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <Avatar
            name={post.author?.name || post.name || 'Anonymous'}
            photo={post.author?.avatar}
            size={50}
          />
          <div>
            <p style={{
              color: 'var(--text-primary)',
              fontWeight: '700',
              margin: 0,
              fontSize: '16px'
            }}>
              {post.author?.name || post.name || 'Anonymous'}
            </p>
            <p style={{
              color: 'var(--text-muted)',
              fontSize: '13px',
              margin: 0
            }}>
              {new Date(post.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
        </div>

        <h1 style={{
          color: 'var(--text-primary)',
          marginBottom: '20px',
          fontSize: '28px',
          fontWeight: '700'
        }}>
          {post.title}
        </h1>

        {post.image && (
          <img
            src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${post.image}`}
            alt={post.title}
            style={{
              width: '100%',
              maxHeight: '500px',
              objectFit: 'cover',
              borderRadius: '12px',
              marginBottom: '20px'
            }}
          />
        )}

        {post.content!== "Image Post" && (
          <p style={{
            color: 'var(--text-primary)',
            fontSize: '18px',
            lineHeight: '1.8',
            marginBottom: '20px',
            whiteSpace: 'pre-wrap',
            fontStyle: 'italic'
          }}>
            {post.content}
          </p>
        )}

        {post.explanation && (
          <div style={{
            background: 'var(--bg-primary)',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '20px',
            borderLeft: '4px solid #f59e0b'
          }}>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '15px',
              margin: 0,
              lineHeight: '1.6'
            }}>
              💭 {post.explanation}
            </p>
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '12px',
          borderTop: '1px solid var(--border)',
          paddingTop: '20px'
        }}>
          <button
            onClick={() => handleReaction('like')}
            style={{
              background: post.userReaction === 'like'? '#fef3c7' : 'transparent',
              border: `2px solid ${post.userReaction === 'like'? '#f59e0b' : 'var(--border)'}`,
              color: post.userReaction === 'like'? '#f59e0b' : 'var(--text-secondary)',
              padding: '10px 20px',
              borderRadius: '20px',
              fontWeight: '700',
              fontSize: '15px',
              cursor: 'pointer'
            }}
          >
            👍 {post.likes || 0}
          </button>

          <button
            onClick={() => handleReaction('dislike')}
            style={{
              background: post.userReaction === 'dislike'? 'rgba(239, 68, 68, 0.2)' : 'transparent',
              border: `2px solid ${post.userReaction === 'dislike'? '#ef4444' : 'var(--border)'}`,
              color: post.userReaction === 'dislike'? '#ef4444' : 'var(--text-secondary)',
              padding: '10px 20px',
              borderRadius: '20px',
              fontWeight: '700',
              fontSize: '15px',
              cursor: 'pointer'
            }}
          >
            👎 {post.dislikes || 0}
          </button>
        </div>
      </div>
    </div>
  );
}