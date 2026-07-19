import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";

export default function SingleStory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/story/${id}`)
     .then(res => {
        console.log("Story Data:", res.data); // ✅ Debug এর জন্য
        setStory(res.data);
        setLoading(false);
      })
     .catch(err => {
        console.log("Error:", err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="feed">Loading...</div>;
  if (!story) return <div className="feed">Story not found</div>;

  return (
    <div className="feed">
      <button
        onClick={() => navigate(-1)}
        style={{ marginBottom: '15px' }}
      >
        ← Back
      </button>

      <div className="card">
        <h3>{story.userId?.name || "Unknown User"}</h3>

        {/* ✅ তোর Schema তে "content" আছে, "story" না */}
        <p style={{ marginTop: '10px', fontSize: '16px' }}>
          {story.content}
        </p>

        {/* ✅ Admin Reply থাকলে তবেই show করবে */}
        {story.adminReply && story.adminReply!== "" && (
          <div style={{
            background: '#e8f4ff',
            padding: '12px',
            marginTop: '15px',
            borderRadius: '8px',
            borderLeft: '4px solid #1d9bf0'
          }}>
            <b style={{ color: '#1d9bf0' }}>Admin Reply:</b>
            <p style={{ margin: '8px 0 0 0' }}>{story.adminReply}</p>
          </div>
        )}

        <p style={{
          marginTop: '15px',
          fontSize: '12px',
          color: '#666'
        }}>
          {new Date(story.createdAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}