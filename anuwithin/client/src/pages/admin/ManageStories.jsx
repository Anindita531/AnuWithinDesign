import { useState, useEffect } from "react";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function ManageStories() {
  const [stories, setStories] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null); // ✅ storyId বা replyId
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "" });

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectingStoryId, setRejectingStoryId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [sortBy, setSortBy] = useState("latest");
  const LIMIT = 10;

  useEffect(() => {
    fetchStories(true);
  }, [sortBy]);

  const fetchStories = async (reset = false) => {
    try {
      const currentPage = reset? 1 : page;
      if (reset) setLoading(true);
      else setLoadingMore(true);

      const res = await API.get(`/admin/stories?page=${currentPage}&limit=${LIMIT}&sort=${sortBy}`);

      if (reset) {
        setStories(res.data.stories);
        setPage(2);
      } else {
        setStories(prev => [...prev,...res.data.stories]);
        setPage(prev => prev + 1);
      }

      setHasMore(res.data.hasMore);
    } catch (err) {
      showToast("Failed to load stories", "error");
      console.log("Fetch error:", err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: "", type: "" });
    }, 3000);
  };

  const handleApprove = async (id) => {
    try {
      const res = await API.put(`/admin/stories/${id}/approve`);
      showToast(res.data.msg || "Story approved successfully ✅", "success");
      fetchStories(true);
    } catch (err) {
      showToast(err.response?.data?.error || "Failed to approve story", "error");
    }
  };

  const openRejectModal = (id) => {
    setRejectingStoryId(id);
    setRejectReason("");
    setShowRejectModal(true);
  };

  const closeRejectModal = () => {
    setShowRejectModal(false);
    setRejectingStoryId(null);
    setRejectReason("");
    setRejectSubmitting(false);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      showToast("Please enter a rejection reason", "error");
      return;
    }
    setRejectSubmitting(true);
    try {
      const res = await API.put(`/admin/stories/${rejectingStoryId}/reject`, {
        reason: rejectReason.trim()
      });
      showToast(res.data.msg || "Story rejected successfully ❌", "success");
      closeRejectModal();
      fetchStories(true);
    } catch (err) {
      console.error("Reject error:", err.response?.data || err);
      showToast(err.response?.data?.error || "Failed to reject story", "error");
      setRejectSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this story permanently?')) return;
    try {
      const res = await API.delete(`/admin/stories/${id}`);
      showToast(res.data.msg || "Story deleted 🗑️", "success");
      fetchStories(true);
    } catch (err) {
      showToast(err.response?.data?.error || "Failed to delete story", "error");
      console.error(err);
    }
  };

  // ✅ Nested Reply Submit
  const handleReplySubmit = async (storyId, parentReplyId = null) => {
    if (!replyText.trim()) {
      showToast("Reply cannot be empty", "error");
      return;
    }

    try {
      const res = await API.post(`/admin/stories/reply/${storyId}`, {
        message: replyText,
        parentReplyId // ✅ Parent ID পাঠা
      });
      showToast(res.data.msg || "Reply sent to user 💙", "success");
      setReplyingTo(null);
      setReplyText("");
      fetchStories(true);
    } catch (err) {
      showToast(err.response?.data?.error || "Failed to send reply", "error");
    }
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setReplyText("");
  };

  // ✅ Nested Reply Render Function
  const renderReplies = (replies, storyId, parentId = null, level = 0) => {
    return replies
     .filter(r => r.parentReplyId === parentId)
     .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
     .map((r) => (
        <div key={r._id} style={{
          padding: '12px',
          marginTop: '8px',
          marginLeft: `${level * 20}px`, // ✅ Indent
          borderRadius: '8px',
          background: r.isAI? 'var(--bg-primary)' : r.userRole === 'admin'? 'rgba(29, 155, 240, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          borderLeft: `3px solid ${r.isAI? '#8b5cf6' : r.userRole === 'admin'? '#1d9bf0' : '#10b981'}`
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <b style={{ color: 'var(--text-primary)' }}>
              {r.isAI? "🤖 AI Support" : r.userRole === 'admin'? "👨‍⚕️ Admin" : `👤 ${r.userName}`}:
            </b>
            <small style={{ color: 'var(--text-muted)' }}>
              {new Date(r.createdAt).toLocaleString()}
            </small>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: '6px 0' }}>{r.message}</p>

          {/* ✅ Reply Button - Admin সব Reply তে করতে পারবে */}
          {!r.isAI && (
            <button
              onClick={() => setReplyingTo(r._id)}
              style={{
                marginTop: '8px',
                padding: '4px 10px',
                background: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                color: 'var(--text-muted)'
              }}
            >
              ↪️ Reply
            </button>
          )}

          {/* ✅ Reply Box */}
          {replyingTo === r._id && (
            <div style={{ marginTop: '12px' }}>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${r.userName}...`}
                rows="3"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  marginBottom: '8px',
                  resize: 'vertical'
                }}
                autoFocus
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => handleReplySubmit(storyId, r._id)}
                  disabled={!replyText.trim()}
                  style={{
                    flex: 1,
                    background: replyText.trim()? '#1d9bf0' : '#666',
                    color: 'white',
                    padding: '8px',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: replyText.trim()? 'pointer' : 'not-allowed',
                    fontWeight: '600'
                  }}
                >
                  Send
                </button>
                <button
                  onClick={cancelReply}
                  style={{
                    flex: 1,
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    padding: '8px',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* ✅ Recursive Nested Replies */}
          {renderReplies(replies, storyId, r._id, level + 1)}
        </div>
      ));
  };

  if (loading) {
    return (
      <div className="admin-container">
        <h2 style={{ color: 'var(--text-primary)' }}>Loading stories...</h2>
      </div>
    );
  }

  const pendingCount = stories.filter(s =>!s.isApproved &&!s.isRejected).length;

  return (
    <div className="admin-container" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Toast */}
      {toast.show && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '12px 20px',
          borderRadius: '8px',
          background: toast.type === 'success'? '#22c55e' : '#ef4444',
          color: 'white',
          zIndex: 9999,
          fontWeight: '600',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
        }}>
          {toast.message}
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}>
          <div style={{
            background: 'var(--bg-secondary)',
            padding: '30px',
            borderRadius: '12px',
            width: '90%',
            maxWidth: '500px',
            border: '1px solid var(--border)'
          }}>
            <h3 style={{ color: 'var(--text-primary)', marginTop: 0 }}>Reject Story</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
              Please provide a reason for rejecting this story. User will be notified.
            </p>

            <form onSubmit={handleRejectSubmit}>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Example: Violates community guidelines, inappropriate content, spam, etc."
                rows="5"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  marginBottom: '20px',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
                autoFocus
                required
              />

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="submit"
                  disabled={rejectSubmitting ||!rejectReason.trim()}
                  style={{
                    flex: 1,
                    background: rejectSubmitting ||!rejectReason.trim()? '#666' : '#ef4444',
                    color: 'white',
                    padding: '12px',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: rejectSubmitting ||!rejectReason.trim()? 'not-allowed' : 'pointer',
                    fontWeight: '600'
                  }}
                >
                  {rejectSubmitting? "Rejecting..." : "Confirm Reject"}
                </button>
                <button
                  type="button"
                  onClick={closeRejectModal}
                  disabled={rejectSubmitting}
                  style={{
                    flex: 1,
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    padding: '12px',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    cursor: rejectSubmitting? 'not-allowed' : 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ color: 'var(--text-primary)', margin: 0 }}>Manage Stories</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 0 0' }}>
            {pendingCount} pending | Total: {stories.length}
          </p>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            cursor: 'pointer'
          }}
        >
          <option value="latest">Latest Activity</option>
          <option value="oldest">Oldest First</option>
          <option value="pending">Pending Only</option>
        </select>
      </div>

      {stories.length === 0? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <p>No stories found</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {stories.map((story) => (
              <div key={story._id} className="post-card" style={{
                padding: '20px',
                background: 'var(--bg-secondary)',
                borderRadius: '12px',
                border: '1px solid var(--border)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                      {story.userId?.name || story.userId?.email || "Anonymous"}
                    </span>
                    <span style={{
                      marginLeft: '12px',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: story.isApproved? '#22c55e' : story.isRejected? '#ef4444' : '#f59e0b',
                      color: 'white'
                    }}>
                      {story.isApproved? "✅ Approved" : story.isRejected? "❌ Rejected" : "⏳ Pending"}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {new Date(story.createdAt).toLocaleDateString('en-IN')}
                  </div>
                </div>

                <div style={{ color: 'var(--text-primary)', marginBottom: '16px', lineHeight: '1.6' }}>
                  <p>{story.content}</p>
                </div>

                {story.isRejected && story.rejectionReason && (
                  <div style={{
                    padding: '12px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    borderLeft: '3px solid #ef4444',
                    borderRadius: '8px',
                    marginBottom: '12px'
                  }}>
                    <b style={{ color: '#ef4444' }}>Rejection Reason:</b>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-primary)' }}>{story.rejectionReason}</p>
                  </div>
                )}

                {/* ✅ Nested Replies Render */}
                {story.replies && story.replies.length > 0 && (
                  <div style={{ marginTop: '16px' }}>
                    <b style={{ color: 'var(--text-primary)' }}>Conversation:</b>
                    {renderReplies(story.replies, story._id)}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
                  {!story.isApproved &&!story.isRejected && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => handleApprove(story._id)}
                        style={{
                          flex: 1,
                          background: '#22c55e',
                          color: 'white',
                          padding: '12px',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        ✅ Approve
                      </button>

                      <button
                        onClick={() => openRejectModal(story._id)}
                        style={{
                          flex: 1,
                          background: '#ef4444',
                          color: 'white',
                          padding: '12px',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600'
                        }}
                      >
                        ❌ Reject
                      </button>
                    </div>
                  )}

                  {story.isApproved &&!story.isRejected && (
                    <button
                      onClick={() => handleDelete(story._id)}
                      style={{
                        width: '100%',
                        background: '#dc2626',
                        color: 'white',
                        padding: '12px',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      🗑️ Delete Permanently
                    </button>
                  )}

                  {/* ✅ Main Reply Button */}
                  {replyingTo === story._id? (
                    <div>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your supportive reply..."
                        rows="4"
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          background: 'var(--bg-primary)',
                          color: 'var(--text-primary)',
                          marginBottom: '10px',
                          resize: 'vertical'
                        }}
                        autoFocus
                      />
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                          onClick={() => handleReplySubmit(story._id)}
                          disabled={!replyText.trim()}
                          style={{
                            flex: 1,
                            background: replyText.trim()? '#1d9bf0' : '#666',
                            color: 'white',
                            padding: '10px',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: replyText.trim()? 'pointer' : 'not-allowed',
                            fontWeight: '600'
                          }}
                        >
                          Send Reply
                        </button>
                        <button
                          onClick={cancelReply}
                          style={{
                            flex: 1,
                            background: 'var(--bg-primary)',
                            color: 'var(--text-primary)',
                            padding: '10px',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: '600'
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setReplyingTo(story._id);
                        setReplyText("");
                      }}
                      style={{
                        width: '100%',
                        background: '#1d9bf0',
                        color: 'white',
                        padding: '12px',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      💬 Reply
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {hasMore && (
            <div style={{ textAlign: 'center', marginTop: '30px' }}>
              <button
                onClick={() => fetchStories(false)}
                disabled={loadingMore}
                style={{
                  padding: '12px 30px',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  cursor: loadingMore? 'not-allowed' : 'pointer',
                  fontWeight: '600'
                }}
              >
                {loadingMore? "Loading..." : "Load More Stories"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}