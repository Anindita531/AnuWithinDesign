import { useEffect, useState } from "react";
import API from "../../services/api";

export default function ManageUserPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ show: false, postId: null, reason: '' });

  // ✅ SELECTION STATES
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // ✅ FILTER STATES - ADD কর
  const [filters, setFilters] = useState({
    status: 'pending',
    type: 'all',
    dateFilter: 'all',
    hasImage: false,
    isFlagged: false
  });

  // ✅ SCHEDULE STATE - ADD কর
  const [publishAt, setPublishAt] = useState("");

  // ✅ MODAL STATES
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultType, setResultType] = useState("");

  // ✅ FETCH WITH FILTERS - UPDATE কর
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await API.get("/admin/posts", { params: filters });
      setPosts(res.data);
      setSelectedPosts([]);
      setSelectAll(false);
    } catch (err) {
      console.error('Error fetching posts:', err);
      showResult("error", "Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [filters]); // ✅ Filter Change হলে Auto Fetch

  // ✅ SINGLE CHECKBOX TOGGLE
  const togglePostSelection = (postId) => {
    setSelectedPosts(prev => {
      if (prev.includes(postId)) {
        const newSelection = prev.filter(id => id!== postId);
        setSelectAll(false);
        return newSelection;
      } else {
        const newSelection = [...prev, postId];
        if (newSelection.length === posts.length) {
          setSelectAll(true);
        }
        return newSelection;
      }
    });
  };

  // ✅ SELECT ALL TOGGLE
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedPosts([]);
      setSelectAll(false);
    } else {
      setSelectedPosts(posts.map(p => p._id));
      setSelectAll(true);
    }
  };

  // ✅ BULK APPROVE WITH SCHEDULE - UPDATE কর
  const openApproveModal = () => {
    if (selectedPosts.length === 0) {
      showResult("error", "Please select at least one post");
      return;
    }
    setShowApproveModal(true);
  };

  const handleBulkApprove = async () => {
    try {
      await Promise.all(
        selectedPosts.map(id => API.put(`/admin/posts/${id}/approve`, {
          publishAt: publishAt || null // ✅ Schedule Time পাঠা
        }))
      );

      showResult("success", `${selectedPosts.length} posts ${publishAt? 'scheduled' : 'approved'} & emails sent! ✅`);
      setShowApproveModal(false);
      setPublishAt(""); // ✅ Reset
      setSelectedPosts([]);
      setSelectAll(false);
      fetchPosts();
    } catch (err) {
      showResult("error", "Failed to approve some posts");
      console.error('Bulk approve error:', err);
    }
  };

  const openRejectModal = (id) => {
    setRejectModal({ show: true, postId: id, reason: '' });
  };

  const handleReject = async () => {
    if (!rejectModal.reason.trim()) {
      showResult("error", "Please enter a reason");
      return;
    }

    try {
      await API.delete(`/admin/posts/${rejectModal.postId}`, {
        data: { reason: rejectModal.reason }
      });
      showResult("success", "Post rejected & email sent! 📧");
      setRejectModal({ show: false, postId: null, reason: '' });
      fetchPosts();
    } catch (err) {
      showResult("error", "Failed to reject post");
    }
  };

  const showResult = (type, message) => {
    setResultType(type);
    setResultMessage(message);
    setShowResultModal(true);
  };

  // ✅ Modal Component
  const Modal = ({ show, onClose, title, children, onConfirm, confirmText, confirmColor, showCancel = true }) => {
    if (!show) return null;

    return (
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
        zIndex: 1000
      }} onClick={onClose}>
        <div style={{
          background: 'var(--bg-primary)',
          padding: '24px',
          borderRadius: '12px',
          width: '90%',
          maxWidth: '500px',
          border: '1px solid var(--border)'
        }} onClick={(e) => e.stopPropagation()}>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>{title}</h3>
          {children}
          <div style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
            {showCancel && (
              <button
                onClick={onClose}
                style={{
                  padding: '10px 20px',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Cancel
              </button>
            )}
            <button
              onClick={onConfirm}
              style={{
                padding: '10px 20px',
                background: confirmColor,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) return <div className="admin-posts"><h2>Loading...</h2></div>;

  return (
    <div className="admin-posts" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Manage User Posts</h2>

        {/* ✅ BULK ACTION BAR */}
        {selectedPosts.length > 0 && (
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              {selectedPosts.length} selected
            </span>
            <button
              onClick={openApproveModal}
              style={{
                padding: '10px 20px',
                background: '#22c55e',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              ✅ Approve Selected ({selectedPosts.length})
            </button>
          </div>
        )}
      </div>

      {/* ✅ FILTER BAR - NEW ADD */}
      <div style={{
        background: 'var(--bg-secondary)',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px',
        border: '1px solid var(--border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <span>🔍</span>
          <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '16px' }}>Filters</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>

          <select
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            style={{
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="scheduled">Scheduled</option>
          </select>

          <select
            value={filters.type}
            onChange={(e) => setFilters({...filters, type: e.target.value})}
            style={{
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="all">All Types</option>
            <option value="quotes">Quotes</option>
            <option value="poems">Poems</option>
            <option value="shayeris">Shayeris</option>
          </select>

          <select
            value={filters.dateFilter}
            onChange={(e) => setFilters({...filters, dateFilter: e.target.value})}
            style={{
              padding: '10px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)'
            }}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-primary)',
            cursor: 'pointer'
          }}>
            <input
              type="checkbox"
              checked={filters.hasImage}
              onChange={(e) => setFilters({...filters, hasImage: e.target.checked})}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            With Image Only
          </label>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-primary)',
            cursor: 'pointer'
          }}>
            <input
              type="checkbox"
              checked={filters.isFlagged}
              onChange={(e) => setFilters({...filters, isFlagged: e.target.checked})}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            🚨 Flagged Only
          </label>
        </div>
      </div>

      {posts.length === 0? (
        <p>No posts found</p>
      ) : (
        <>
          {/* ✅ SELECT ALL CHECKBOX */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'var(--bg-secondary)',
            borderRadius: '8px',
            marginBottom: '16px',
            border: '1px solid var(--border)'
          }}>
            <input
              type="checkbox"
              checked={selectAll}
              onChange={handleSelectAll}
              style={{
                width: '18px',
                height: '18px',
                cursor: 'pointer'
              }}
            />
            <label style={{
              color: 'var(--text-primary)',
              fontWeight: '600',
              cursor: 'pointer',
              userSelect: 'none'
            }}
            onClick={handleSelectAll}
            >
              Select All ({posts.length} posts)
            </label>
          </div>

          {posts.map(post => (
            <div key={post._id} style={{
              border: selectedPosts.includes(post._id)? '2px solid #22c55e' : '1px solid var(--border)',
              padding: '20px',
              borderRadius: '12px',
              background: selectedPosts.includes(post._id)? 'rgba(34, 197, 94, 0.05)' : 'var(--bg-secondary)',
              marginBottom: '16px',
              transition: 'all 0.2s'
            }}>
              {/* ✅ CHECKBOX + POST HEADER */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                <input
                  type="checkbox"
                  checked={selectedPosts.includes(post._id)}
                  onChange={() => togglePostSelection(post._id)}
                  style={{
                    width: '18px',
                    height: '18px',
                    cursor: 'pointer',
                    marginTop: '4px'
                  }}
                />
                <div style={{ flex: 1 }}>
                  {/* ✅ FLAGGED BADGE - NEW */}
                  {post.isFlagged && (
                    <div style={{
                      background: '#fee2e2',
                      padding: '12px',
                      borderRadius: '8px',
                      marginBottom: '12px',
                      borderLeft: '4px solid #ef4444'
                    }}>
                      <div style={{ color: '#991b1b', fontWeight: '600', marginBottom: '4px' }}>
                        🚨 Auto-Flagged (Spam Score: {post.spamScore}/5)
                      </div>
                      <div style={{ color: '#7f1d1d', fontSize: '13px' }}>
                        {post.flagReason}
                      </div>
                    </div>
                  )}
                  {/* ✅ DAILY MOTIVATION BADGE */}
                  {post.isDailyMotivation && (
                    <div style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      marginBottom: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <span>✨</span>
                      <span style={{ color: 'white', fontSize: '13px', fontWeight: '600' }}>
  Daily Motivation by {post.author?.name || 'Admin'}
</span>
                    </div>
                  )}
                  {/* ✅ SCHEDULED BADGE - NEW */}
                  {post.status === 'scheduled' && (
                    <div style={{
                      background: '#dbeafe',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      marginBottom: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <span>📅</span>
                      <span style={{ color: '#1e40af', fontSize: '13px', fontWeight: '600' }}>
                        Scheduled: {new Date(post.publishAt).toLocaleString()}
                      </span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <h3 style={{ margin: 0 }}>{post.title}</h3>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: post.type === 'quotes'? '#f59e0b' : post.type === 'poems'? '#8b5cf6' : '#ec4899',
                      color: 'white'
                    }}>
                      {post.type}
                    </span>
                  </div>

                  {post.image && (
                    <div style={{ marginBottom: '16px' }}>
                      <img
                        src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${post.image}`}
                        alt={post.title}
                        style={{
                          width: '100%',
                          maxHeight: '400px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid var(--border)'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}

                  <p><b>By:</b> {post.author?.name || 'N/A'} | <b>City:</b> {post.author?.city || 'N/A'}</p>

                  {post.content!== "Image Post" && (
                    <p style={{
                      margin: '12px 0',
                      color: 'var(--text-secondary)',
                      whiteSpace: 'pre-wrap',
                      lineHeight: '1.6'
                    }}>
                      {post.content}
                    </p>
                  )}

                  {post.explanation && (
                    <p style={{
                      margin: '12px 0',
                      color: 'var(--text-muted)',
                      fontSize: '14px',
                      fontStyle: 'italic',
                      borderLeft: '3px solid var(--border)',
                      paddingLeft: '12px'
                    }}>
                      <b>Explanation:</b> {post.explanation}
                    </p>
                  )}

                  {/* ✅ Individual Approve Button - Disabled if Selected */}
                  <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                    <button
                      onClick={() => {
                        setSelectedPosts([post._id]);
                        setShowApproveModal(true);
                      }}
                      disabled={selectedPosts.includes(post._id)}
                      style={{
                        flex: 1,
                        padding: '12px',
                        background: selectedPosts.includes(post._id)? '#ccc' : '#22c55e',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: selectedPosts.includes(post._id)? 'not-allowed' : 'pointer',
                        fontWeight: '600',
                        opacity: selectedPosts.includes(post._id)? 0.5 : 1
                      }}
                    >
                      {selectedPosts.includes(post._id)? 'Selected for Bulk' : '✅ Approve'}
                    </button>
                    <button
                      onClick={() => openRejectModal(post._id)}
                      style={{
                        flex: 1,
                        padding: '12px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </>
      )}

      {/* ✅ BULK APPROVE MODAL WITH SCHEDULE */}
      <Modal
        show={showApproveModal}
        onClose={() => {
          setShowApproveModal(false);
          setPublishAt("");
        }}
        title={`Approve ${selectedPosts.length} Posts`}
        onConfirm={handleBulkApprove}
        confirmText={publishAt? '📅 Schedule' : '✅ Approve Now'}
        confirmColor="#22c55e"
      >
        <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
          Are you sure you want to approve <b>{selectedPosts.length} selected posts</b>?
          All authors will receive approval emails.
        </p>

        {/* ✅ SCHEDULE INPUT - NEW */}
        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-primary)', fontWeight: '600' }}>
          📅 Publish Time (Optional):
        </label>
        <input
          type="datetime-local"
          value={publishAt}
          onChange={(e) => setPublishAt(e.target.value)}
          min={new Date().toISOString().slice(0, 16)}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            marginBottom: '8px'
          }}
        />
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
          Leave empty to publish immediately
        </p>
      </Modal>

      {/* ✅ REJECT MODAL */}
      <Modal
        show={rejectModal.show}
        onClose={() => setRejectModal({ show: false, postId: null, reason: '' })}
        title="Reject Post"
        onConfirm={handleReject}
        confirmText="❌ Reject & Send Email"
        confirmColor="#ef4444"
      >
        <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
          Enter reason for rejection (will be sent to user via email):
        </p>
        <textarea
          value={rejectModal.reason}
          onChange={(e) => setRejectModal({...rejectModal, reason: e.target.value })}
          placeholder="E.g., Doesn't meet community guidelines..."
          rows="4"
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            fontFamily: 'inherit'
          }}
        />
      </Modal>

      {/* ✅ RESULT MODAL */}
      <Modal
        show={showResultModal}
        onClose={() => setShowResultModal(false)}
        title={resultType === "success"? "Success!" : "Error"}
        onConfirm={() => setShowResultModal(false)}
        confirmText="OK"
        confirmColor={resultType === "success"? "#22c55e" : "#ef4444"}
        showCancel={false}
      >
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>
            {resultType === "success"? "✅" : "❌"}
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '15px' }}>
            {resultMessage}
          </p>
        </div>
      </Modal>
    </div>
  );
}