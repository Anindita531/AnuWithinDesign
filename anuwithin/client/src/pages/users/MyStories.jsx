import { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function MyStories() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingStory, setEditingStory] = useState(null); // ✅ Story Edit
  const [editContent, setEditContent] = useState("");
  const [editingReply, setEditingReply] = useState(null); // ✅ Reply Edit
  const [editReplyText, setEditReplyText] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchMyStories();
  }, []);

  useEffect(() => {
    if (location.state?.scrollToId && stories.length > 0 && !loading) {
      setTimeout(() => {
        const element = document.getElementById(location.state.scrollToId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
          const highlightColor = isDark ? '#3d3d00' : '#fff9c4';
          element.style.transition = 'background 0.3s';
          element.style.background = highlightColor;
          setTimeout(() => {
            element.style.background = 'transparent';
          }, 2000);
          window.history.replaceState({}, document.title);
        }
      }, 300);
    }
  }, [stories, loading, location.state]);

  const fetchMyStories = async () => {
    try {
      const res = await API.get("/stories");
      setStories(res.data);
    } catch (err) {
      console.log("Fetch error:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (storyId, parentReplyId = null) => {
    const content = replyContent[storyId + (parentReplyId || '')];
    if (!content?.trim()) return;

    try {
      await API.post(`/stories/${storyId}/reply`, {
        message: content,
        parentReplyId
      });
      
      setReplyContent({ ...replyContent, [storyId + (parentReplyId || '')]: '' });
      setReplyingTo(null);
      fetchMyStories();
    } catch (err) {
      alert(err.response?.data?.msg || "Error sending reply");
    }
  };

  // ✅ EDIT STORY
  const handleStoryEdit = async (storyId) => {
    if (!editContent.trim() || editContent.trim().length < 10) {
      setMsg("Story must be at least 10 characters");
      return;
    }

    try {
      const res = await API.put(`/stories/${storyId}`, { content: editContent });
      setMsg(res.data.msg || "Story updated ✅");
      setEditingStory(null);
      setEditContent("");
      fetchMyStories();
    } catch (err) {
      setMsg(err.response?.data?.msg || "Failed to edit story");
    }
  };

  // ✅ EDIT REPLY
  const handleReplyEdit = async (storyId, replyId) => {
    if (!editReplyText.trim()) {
      setMsg("Reply cannot be empty");
      return;
    }

    try {
      const res = await API.put(`/stories/${storyId}/reply/${replyId}`, {
        message: editReplyText
      });
      setMsg(res.data.msg || "Reply updated ✅");
      setEditingReply(null);
      setEditReplyText("");
      fetchMyStories();
    } catch (err) {
      setMsg(err.response?.data?.msg || "Failed to edit reply");
    }
  };

  if (loading) return <div className="feed"><h2>Loading...</h2></div>;

  return (
    <div className="feed">
      <h2>My Stories 💙</h2>
      {msg && (
        <div style={{
          padding: '12px',
          borderRadius: '8px',
          background: msg.includes("✅") ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${msg.includes("✅") ? '#22c55e' : '#ef4444'}`,
          marginBottom: '20px'
        }}>
          {msg}
        </div>
      )}
      
      {stories.length === 0 && <p>No stories yet.</p>}

      {stories.map(story => {
        const canReply = user && (user.role === 'admin' || story.userId === user.id);
        const canEditStory = !story.isApproved && !story.isRejected; // ✅ Pending Check
        
        return (
          <div key={story._id} id={story._id} className="card" style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {story.isApproved ? "✅ Approved" : story.isRejected ? "❌ Rejected" : "⏳ Pending"} | 
                {new Date(story.createdAt).toLocaleString()}
                {story.editedAt && <span style={{ marginLeft: '8px' }}>(edited)</span>}
              </span>
              
              {/* ✅ EDIT STORY BUTTON */}
              {canEditStory && (
                <button
                  onClick={() => {
                    setEditingStory(story._id);
                    setEditContent(story.content);
                  }}
                  style={{
                    padding: '4px 10px',
                    background: 'transparent',
                    border: '1px solid var(--border)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    color: 'var(--text-muted)'
                  }}
                >
                  ✏️ Edit Story
                </button>
              )}
            </div>

            {/* ✅ EDIT STORY MODE */}
            {editingStory === story._id ? (
              <div>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows="6"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    marginBottom: '8px'
                  }}
                  autoFocus
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleStoryEdit(story._id)}
                    style={{
                      flex: 1,
                      background: '#22c55e',
                      color: 'white',
                      padding: '10px',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => {
                      setEditingStory(null);
                      setEditContent("");
                    }}
                    style={{
                      flex: 1,
                      background: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      padding: '10px',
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
            ) : (
              <p style={{ fontSize: '16px', marginBottom: '12px' }}>{story.content}</p>
            )}

            {/* ✅ ALL REPLIES */}
            {story.replies?.map((r, i) => {
              const canEditReply = r.userId === user?.id && !r.isAI;
              const timeDiff = (new Date() - new Date(r.createdAt)) / 1000 / 60;
              const canEditTime = user?.role === 'admin' || timeDiff <= 5;

              return (
                <div
                  key={i}
                  className={`reply ${r.isAI ? "ai" : r.userRole}`}
                  style={{
                    background: r.isAI ? 'var(--bg-tertiary)' : r.userRole === 'admin' ? '#000000' : 'var(--bg-primary)',
                    padding: '12px',
                    color: 'var(--text-primary)',
                    marginTop: '10px',
                    marginLeft: r.parentReplyId ? '20px' : '0',
                    borderRadius: '8px',
                    borderLeft: `4px solid ${r.isAI ? '#666' : r.userRole === 'admin' ? '#1d9bf0' : '#10b981'}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <b>
                      {r.isAI ? "🤖 AI Support" : r.userRole === 'admin' ? "👨‍⚕️ Admin" : "👤 You"}:
                    </b>
                    <div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginRight: '8px' }}>
                        {new Date(r.createdAt).toLocaleTimeString()}
                        {r.editedAt && <span> (edited)</span>}
                      </span>
                      
                      {/* ✅ EDIT REPLY BUTTON */}
                      {canEditReply && canEditTime && (
                        <button
                          onClick={() => {
                            setEditingReply(r._id);
                            setEditReplyText(r.message);
                          }}
                          style={{
                            padding: '2px 6px',
                            background: 'transparent',
                            border: '1px solid var(--border)',
                            borderRadius: '4px',
                            fontSize: '10px',
                            cursor: 'pointer',
                            color: 'var(--text-muted)'
                          }}
                        >
                          ✏️
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ✅ EDIT REPLY MODE */}
                  {editingReply === r._id ? (
                    <div style={{ marginTop: '8px' }}>
                      <textarea
                        value={editReplyText}
                        onChange={(e) => setEditReplyText(e.target.value)}
                        rows="2"
                        style={{
                          width: '100%',
                          padding: '8px',
                          borderRadius: '6px',
                          border: '1px solid var(--border)',
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-primary)'
                        }}
                        autoFocus
                      />
                      <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                        <button
                          onClick={() => handleReplyEdit(story._id, r._id)}
                          style={{
                            padding: '6px 12px',
                            background: '#22c55e',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingReply(null);
                            setEditReplyText("");
                          }}
                          style={{
                            padding: '6px 12px',
                            background: 'transparent',
                            border: '1px solid var(--border)',
                            borderRadius: '4px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p style={{ margin: '6px 0 0 0' }}>{r.message}</p>
                  )}

                  {/* ✅ REPLY BUTTON */}
                  {canReply && !r.isAI && !editingReply && (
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

                  {/* ✅ NESTED REPLY BOX */}
                  {replyingTo === r._id && canReply && (
                    <div style={{ marginTop: '8px' }}>
                      <textarea
                        placeholder="Write reply..."
                        value={replyContent[story._id + r._id] || ''}
                        onChange={(e) => setReplyContent({
                          ...replyContent,
                          [story._id + r._id]: e.target.value
                        })}
                        rows="2"
                        style={{
                          width: '100%',
                          padding: '8px',
                          borderRadius: '6px',
                          border: '1px solid var(--border)',
                          background: 'var(--bg-secondary)'
                        }}
                      />
                      <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                        <button
                          onClick={() => handleReply(story._id, r._id)}
                          style={{
                            padding: '6px 12px',
                            background: '#1d9bf0',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Send
                        </button>
                        <button
                          onClick={() => setReplyingTo(null)}
                          style={{
                            padding: '6px 12px',
                            background: 'transparent',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            fontSize: '12px',
                            cursor: 'pointer'
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* ✅ MAIN REPLY BOX */}
            {canReply ? (
              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                <textarea
                  placeholder={user.role === 'admin' ? "Reply as admin..." : "Reply to admin..."}
                  value={replyContent[story._id] || ''}
                  onChange={(e) => setReplyContent({ ...replyContent, [story._id]: e.target.value })}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-primary)'
                  }}
                />
                <button
                  onClick={() => handleReply(story._id)}
                  style={{
                    marginTop: '8px',
                    padding: '10px 20px',
                    background: '#1d9bf0',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Send Reply
                </button>
              </div>
            ) : (
              <p style={{
                color: 'var(--text-muted)',
                fontSize: '13px',
                fontStyle: 'italic',
                marginTop: '16px',
                paddingTop: '16px',
                borderTop: '1px solid var(--border)'
              }}>
                🔒 This is a private conversation between you and admin
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}