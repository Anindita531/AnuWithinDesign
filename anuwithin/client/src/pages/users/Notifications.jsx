import { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Notifications() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showClearModal, setShowClearModal] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      setData([]);
      return;
    }
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [user]);

  // ✅ Fixed: Handle Array Directly
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await API.get("/notifications");
      console.log('🔥 Notifications:', res.data);

      // Backend এখন Array Return করে
      const notifArray = Array.isArray(res.data)? res.data : [];

      const uniqueData = notifArray.filter((notif, index, self) =>
        index === self.findIndex((n) => n._id === notif._id)
      );
      setData(uniqueData);
    } catch (err) {
      console.error("Fetch error:", err);
      if (err.response?.status === 403) setData([]);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      setData(prev => prev.map(n => n._id === id? {...n, isRead: true} : n));
      await API.put(`/notifications/${id}/read`);
    } catch (err) {
      console.error("Mark read error:", err);
      fetchNotifications();
    }
  };

  const handleClearAll = async () => {
    try {
      const res = await API.delete("/notifications/clear-all");
      console.log('🔥 Clear response:', res.data);
      setData([]);
      setShowClearModal(false);
      setTimeout(() => fetchNotifications(), 300);
    } catch (err) {
      console.error("Clear all error:", err);
      alert("Failed to clear notifications");
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.put("/notifications/mark-all-read");
      setData(prev => prev.map(n => ({...n, isRead: true})));
    } catch (err) {
      console.error("Mark all read error:", err);
    }
  };

  const handleViewContent = async (notif) => {
    if (!notif.isRead) await markAsRead(notif._id);

    let route = "/feed";

    if (["story", "story_approved", "story_rejected", "reply", "story_edited", "story_reply", "reply_edited"].includes(notif.type)) {
      if (user?.role === 'admin' && (notif.type === 'story' || notif.type === 'story_edited')) {
        route = "/admin/stories";
      } else {
        route = "/stories";
      }
    }

    else if (["post", "post_approved", "post_rejected", "like", "dislike"].includes(notif.type)) {
      if (user?.role === 'admin' && notif.type === 'post') {
        route = "/admin/posts";
      } else {
        route = "/feed";
      }
    }

    else if (["follow", "unfollow"].includes(notif.type)) {
      const userId = notif.userId?._id || notif.userId;
      route = `/profile/${userId}`;
    }

    else if (notif.contentModel === "GuestPost") {
      route = "/admin/guest-posts";
    }

    else if (notif.type === "admin_action") {
      if (notif.contentModel === "Post") route = "/admin/posts";
      else if (notif.contentModel === "Story") route = "/admin/stories";
      else if (notif.contentModel === "GuestPost") route = "/admin/guest-posts";
      else route = "/admin";
    }

    const contentId = notif.contentId?._id || notif.contentId;
    navigate(route, { state: { scrollToId: contentId, highlight: true } });
  };

  const getNotifColor = (type) => {
    const colors = {
      story_approved: '#22c55e',
      story_rejected: '#ef4444',
      story_edited: '#8b5cf6',
      reply: '#1d9bf0',
      story_reply: '#1d9bf0',
      reply_edited: '#0ea5e9',
      story: '#8b5cf6',
      post: '#f59e0b',
      like: '#ec4899',
      dislike: '#f97316',
      post_approved: '#22c55e',
      post_rejected: '#ef4444',
      admin_action: '#3b82f6',
      follow: '#8b5cf6',
      unfollow: '#94a3b8'
    };
    return colors[type] || '#6b7280';
  };

  const getNotifIcon = (type) => {
    const icons = {
      story_approved: '✅',
      story_rejected: '❌',
      story_edited: '✏️',
      reply: '💬',
      story_reply: '🤖',
      reply_edited: '✏️',
      story: '📖',
      post: '📝',
      like: '❤️',
      dislike: '👎',
      post_approved: '✅',
      post_rejected: '❌',
      admin_action: '👨‍💼',
      follow: '👥',
      unfollow: '👋'
    };
    return icons[type] || '🔔';
  };

  const getNotifTitle = (type) => {
    const titles = {
      story_approved: 'Story Approved',
      story_rejected: 'Story Rejected',
      story_edited: 'Story Edited',
      reply: 'Admin Replied',
      story_reply: 'AI Support Replied',
      reply_edited: 'Reply Edited',
      story: 'New Story',
      post: 'New Post',
      like: 'Post Liked',
      dislike: 'Post Disliked',
      post_approved: 'Post Approved',
      post_rejected: 'Post Rejected',
      admin_action: 'Admin Action',
      follow: 'New Follower',
      unfollow: 'Unfollowed You'
    };
    return titles[type] || 'Notification';
  };

  const ClearModal = () => {
    if (!showClearModal) return null;
    return (
      <div onClick={() => setShowClearModal(false)} style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px'
      }}>
        <div onClick={(e) => e.stopPropagation()} style={{
          background: 'var(--bg-primary)', border: '1px solid var(--border)',
          borderRadius: '16px', padding: '32px', maxWidth: '450px', width: '100%'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗑️</div>
            <h3 style={{ margin: '0 0 12px 0', color: 'var(--text-primary)', fontSize: '24px' }}>
              Clear All Notifications?
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '15px' }}>
              This will permanently delete all your notifications.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button onClick={() => setShowClearModal(false)} style={{
              flex: 1, padding: '12px 24px', background: 'var(--bg-secondary)',
              color: 'var(--text-primary)', border: '1px solid var(--border)',
              borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
            }}>
              Cancel
            </button>
            <button onClick={handleClearAll} style={{
              flex: 1, padding: '12px 24px', background: '#ef4444',
              color: 'white', border: 'none', borderRadius: '8px',
              cursor: 'pointer', fontWeight: '600'
            }}>
              Yes, Clear All
            </button>
          </div>
        </div>
      </div>
    );
  };

  const unreadCount = data.filter(n =>!n.isRead).length;

  if (!user) {
    return (
      <div className="feed" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <h2 style={{ color: 'var(--text-primary)', margin: 0 }}>🔔 Notifications</h2>
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '48px', margin: '0 0 16px 0' }}>🔒</p>
          <p>Please login to view notifications</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="feed" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <h2 style={{ color: 'var(--text-primary)', margin: 0 }}>🔔 Notifications</h2>
        <div style={{ textAlign: 'center', padding: '40px' }}><p>Loading...</p></div>
      </div>
    );
  }

  return (
    <>
      <div className="feed" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ color: 'var(--text-primary)', margin: 0 }}>
            🔔 Notifications {unreadCount > 0 && `(${unreadCount})`}
          </h2>
          {data.length > 0 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} style={{
                  background: '#22c55e', color: 'white', border: 'none',
                  padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
                }}>
                  ✓ Mark All Read
                </button>
              )}
              <button onClick={() => setShowClearModal(true)} style={{
                background: '#ef4444', color: 'white', border: 'none',
                padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
              }}>
                🗑️ Clear All
              </button>
            </div>
          )}
        </div>

        {data.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '48px', margin: '0 0 16px 0' }}>🔔</p>
            <p>No notifications yet</p>
          </div>
        )}

        {data.map((n) => (
          <div key={n._id} className="card" style={{
            border: `1px solid ${n.isRead? 'var(--border)' : getNotifColor(n.type)}`,
            padding: '16px', margin: '12px 0', borderRadius: '12px',
            background: n.isRead? 'var(--bg-secondary)' : 'var(--bg-primary)',
            opacity: n.isRead? 0.7 : 1
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '20px' }}>{getNotifIcon(n.type)}</span>
                  <b style={{ color: 'var(--text-primary)', fontSize: '16px' }}>{getNotifTitle(n.type)}</b>
                </div>
                <p style={{ color: 'var(--text-secondary)', margin: '4px 0' }}>{n.message}</p>
                {n.userId && n.userId.name && (
                  <p style={{ color: 'var(--text-muted)', margin: '4px 0', fontSize: '12px' }}>
                    by {n.userId.name}
                  </p>
                )}
              </div>
              {!n.isRead && (
                <span style={{
                  background: getNotifColor(n.type), color: 'white',
                  padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: '600'
                }}>NEW</span>
              )}
            </div>

            {n.replyText && (
              <div style={{
                background: 'rgba(29, 155, 240, 0.1)', padding: '12px', margin: '12px 0',
                borderRadius: '8px', borderLeft: `4px solid ${getNotifColor(n.type)}`
              }}>
                <b style={{ color: 'var(--text-primary)' }}>
                  {n.type === 'story_reply' || n.type === 'story_edited'? '🤖 AI Reply:' : '💬 Reason:'}
                </b>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-secondary)' }}>{n.replyText}</p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
              <small style={{ color: 'var(--text-muted)' }}>
                {new Date(n.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
              </small>
              <div style={{ display: 'flex', gap: '8px' }}>
                {(n.contentId || n.type === 'follow' || n.type === 'unfollow') && (
                  <button onClick={() => handleViewContent(n)} style={{
                    background: getNotifColor(n.type), color: 'white', border: 'none',
                    padding: '6px 14px', borderRadius: '6px', cursor: 'pointer',
                    fontWeight: '600', fontSize: '13px'
                  }}>
                    {user?.role === 'admin' && (n.type === 'post' || n.type === 'story' || n.type === 'story_edited')? 'View & Approve' :
                     (n.type === 'follow' || n.type === 'unfollow')? 'View Profile' : 'View'}
                  </button>
                )}
                {!n.isRead? (
                  <button onClick={() => markAsRead(n._id)} style={{
                    background: 'var(--bg-secondary)', color: 'var(--text-primary)',
                    border: '1px solid var(--border)', padding: '6px 14px',
                    borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px'
                  }}>
                    Mark as Read
                  </button>
                ) : (
                  <span style={{ color: '#22c55e', fontSize: '13px', fontWeight: '600' }}>✅ Read</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <ClearModal />
    </>
  );
}