import { useState, useEffect } from "react";
import API from "../../services/api";
import EditPostModal from "../../components/EditPostModal"; // ✅ 1. Import কর

export default function MyPosts() {
  const [posts, setPosts] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false); // ✅ 2. State Add
  const [selectedPost, setSelectedPost] = useState(null); // ✅ 3. State Add

  useEffect(() => {
    fetchMyPosts();
  }, []);

  const fetchMyPosts = async () => {
    const res = await API.get("/posts/my-posts"); // Backend এ route বানা
    setPosts(res.data);
  };

  return (
    <div className="feed">
      <h2>My Posts</h2>
      
      {posts.map(post => (
        <div key={post._id} className="post-card">
          <h3>{post.title}</h3>
          <p>{post.content}</p>
          
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <span style={{
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '12px',
              background: post.isApproved ? '#d4edda' : post.isRejected ? '#f8d7da' : '#fff3cd',
              color: post.isApproved ? '#155724' : post.isRejected ? '#721c24' : '#856404'
            }}>
              {post.isApproved ? 'Approved' : post.isRejected ? 'Rejected' : 'Pending'}
            </span>

            {/* ✅ Edit Button - Pending বা Rejected হলে */}
            {(post.status === 'pending' || post.isRejected) && !post.isApproved && (
              <button
                onClick={() => {
                  setSelectedPost(post);
                  setEditModalOpen(true);
                }}
                style={{
                  padding: '6px 12px',
                  background: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                ✏️ Edit
              </button>
            )}
          </div>

          {post.isRejected && (
            <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '8px' }}>
              <b>Reason:</b> {post.rejectionReason}
            </p>
          )}
        </div>
      ))}

      {/* ✅ Edit Modal */}
      <EditPostModal
        post={selectedPost}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onUpdate={(updatedPost) => {
          setPosts(posts.map(p => p._id === updatedPost._id ? updatedPost : p));
        }}
      />
    </div>
  );
}