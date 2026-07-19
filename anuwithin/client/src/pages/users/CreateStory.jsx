import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function CreateStory() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    if (location.state?.pendingStory && user) {
      setContent(location.state.pendingStory);
      handleSubmit(null, location.state.pendingStory);
      window.history.replaceState({}, document.title);
    }
  }, [user, location.state]);

  const handleSubmit = async (e, autoContent = null) => {
    if (e) e.preventDefault();
    
    const storyContent = autoContent || content;
    
    if (!user) {
      navigate("/login", { 
        state: { 
          from: "/create-story",
          pendingStory: storyContent,
          message: "Login to share your story 💙"
        } 
      });
      return;
    }

    setLoading(true);
    setMsg("");
    
    try {
      const res = await API.post("/stories", { content: storyContent });
      
      // ✅ Better Message
      setMsg("Story posted! 🤖 AI is analyzing... You'll see AI support in My Stories shortly 💙");
      setContent("");
      
      setTimeout(() => {
        navigate("/stories");
      }, 2000);
      
    } catch (err) {
      setMsg(err.response?.data?.msg || "Error posting story");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feed">
      <h2>Share Your Story 💙</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
        This is private. Only you and admin can see it. 
        {!user && <b> Login required to submit.</b>}
      </p>

      <form onSubmit={handleSubmit}>
        <textarea
          placeholder="Share what's on your mind, what difficulties you are facing currently... AI & Admin will guide you 💙"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows="8"
          required
          minLength={10} // ✅ Backend এর সাথে Match
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)'
          }}
        />
        
        <button 
          type="submit" 
          disabled={loading || content.trim().length < 10} // ✅ Min Length Check
          style={{
            marginTop: '12px',
            padding: '12px 24px',
            background: loading || content.trim().length < 10 ? '#666' : '#1d9bf0',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading || content.trim().length < 10 ? 'not-allowed' : 'pointer',
            fontWeight: '600'
          }}
        >
          {loading? "Sharing..." : user? "Share Story 🔒" : "Login to Share 🔒"}
        </button>
      </form>

      {msg && (
        <div style={{
          marginTop: '20px',
          padding: '12px',
          borderRadius: '8px',
          background: msg.includes("posted")? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `1px solid ${msg.includes("posted")? '#22c55e' : '#ef4444'}`,
          color: 'var(--text-primary)'
        }}>
          {msg}
        </div>
      )}
    </div>
  );
}