import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Confetti from "react-confetti";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function CreatePost() {
  const { user } = useAuth();
  const locationState = useLocation();
  const navigate = useNavigate();

  const [type, setType] = useState("quote");
  const [inputMode, setInputMode] = useState("text");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState(locationState.state?.prompt || "");
  const [explanation, setExplanation] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [userLocation, setUserLocation] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [duplicateError, setDuplicateError] = useState(null);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const promptId = locationState.state?.promptId;
  const promptText = locationState.state?.prompt;
  const token = localStorage.getItem("token");

  // Update window size for confetti
  useState(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (inputMode === "text" &&!content.trim()) {
      setMsg("Please write your content");
      return;
    }
    if (inputMode === "image" &&!image) {
      setMsg("Please upload an image");
      return;
    }

    setLoading(true);
    setMsg("");
    setDuplicateError(null);

    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("title", title);
      formData.append("explanation", explanation);

      if (promptId) {
        formData.append("promptId", promptId);
      }

      if (inputMode === "text") {
        formData.append("content", content);
      } else {
        formData.append("content", "Image Post");
        formData.append("image", image);
      }

      if (!token) {
        formData.append("name", name);
        formData.append("city", city);
        formData.append("location", userLocation);
        if (email.trim()) formData.append("email", email);
        setSubmittedEmail(email);
      }

      const endpoint = token? "/posts" : "/posts/guest";
      const res = await API.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      if (promptId) {
        try {
          await API.post(`/prompts/${promptId}/use`);
        } catch (err) {
          console.error("Mark prompt used error:", err);
        }
      }

      setMsg(res.data.message);
      setShowSuccess(true);

      // Reset form
      setTitle("");
      setContent("");
      setExplanation("");
      setName("");
      setCity("");
      setEmail("");
      setUserLocation("");
      setImage(null);
      setImagePreview(null);
      setInputMode("text");

    } catch (err) {
      console.log("Post error:", err);

      if (err.response?.data?.msg === 'Duplicate post detected') {
        const { similarity, existingPost } = err.response.data;
        setDuplicateError({
          similarity,
          title: existingPost.title,
          author: existingPost.author
        });
        setMsg("");
      } else {
        setMsg(err.response?.data?.msg || err.response?.data?.message || "Error posting");
        setDuplicateError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px', textAlign: 'center', position: 'relative' }}>
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={400}
          gravity={0.3}
          style={{ position: 'fixed', top: 0, left: 0, zIndex: 9999 }}
        />

        <div style={{
          padding: '40px',
          background: 'var(--bg-secondary)',
          borderRadius: '16px',
          border: '1px solid var(--border)',
          position: 'relative',
          zIndex: 10000
        }}>
          <div style={{ fontSize: '60px', marginBottom: '20px', animation: 'bounce 1s infinite' }}>🎉</div>
          <h2 style={{ color: 'var(--text-primary)', marginBottom: '12px' }}>
            Submitted Successfully!
          </h2>

          {submittedEmail? (
            <>
              <p style={{ color: 'var(--text-muted)', marginBottom: '12px', lineHeight: '1.6' }}>
                Your post is now under review. You'll receive an email update at:
              </p>
              <p style={{
                color: '#1d9bf0',
                fontWeight: '600',
                fontSize: '18px',
                marginBottom: '20px'
              }}>
                {submittedEmail}
              </p>
            </>
          ) : (
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px', lineHeight: '1.6' }}>
              Wait for approval. Your post is under review.
              <br />
              <b>Once approved, you will see it on the feed.</b>
            </p>
          )}

          <button
            onClick={() => {
              setShowSuccess(false);
              navigate('/feed');
            }}
            style={{
              padding: '12px 30px',
              background: '#1d9bf0',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              marginRight: '12px'
            }}
          >
            Go to Feed
          </button>

          <button
            onClick={() => setShowSuccess(false)}
            style={{
              padding: '12px 30px',
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="create-container">
      <div className="create-card">
        <h2 className="create-title">Share Your Thoughts</h2>
        <p className="create-subtitle">
          {token? "Post as logged in user" : "Post anonymously as guest"}
        </p>

        {promptText && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(236, 72, 153, 0.1))',
            border: '2px solid rgba(139, 92, 246, 0.4)',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '24px' }}>✨</span>
              <p style={{
                color: '#8b5cf6',
                margin: 0,
                fontSize: '12px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Today's Prompt
              </p>
            </div>
            <p style={{
              color: 'var(--text-primary)',
              margin: 0,
              fontSize: '16px',
              fontWeight: '600',
              lineHeight: '1.4',
              fontStyle: 'italic'
            }}>
              "{promptText}"
            </p>
          </div>
        )}

        <div style={{
          background: '#e0f2fe',
          border: '1px solid #38bdf8',
          borderRadius: '8px',
          padding: '12px',
          marginBottom: '16px'
        }}>
          <p style={{ color: '#075985', fontSize: '13px', margin: 0 }}>
            💡 <b>Original Content Only:</b> We use AI to detect duplicates.
            Copy-paste content will be auto-rejected.
          </p>
        </div>

        <div className="tab-group">
          <button
            type="button"
            className={`tab ${type === "quote"? "active" : ""}`}
            onClick={() => setType("quote")}
          >
            💬 Quote
          </button>
          <button
            type="button"
            className={`tab ${type === "poem"? "active" : ""}`}
            onClick={() => setType("poem")}
          >
            ✍️ Poem
          </button>
          <button
            type="button"
            className={`tab ${type === "shayari"? "active" : ""}`}
            onClick={() => setType("shayari")}
          >
            💕 Shayari
          </button>

          {user && (
            <>
              <button
                type="button"
                className={`tab ${type === "funny"? "active" : ""}`}
                onClick={() => setType("funny")}
              >
                😂 Funny
              </button>
              <button
                type="button"
                className={`tab ${type === "meme"? "active" : ""}`}
                onClick={() => setType("meme")}
              >
                🤣 Meme
              </button>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="create-form">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-input"
            required
          />

          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '16px',
            padding: '12px',
            background: 'var(--bg-primary)',
            borderRadius: '8px',
            border: '1px solid var(--border)'
          }}>
            <button
              type="button"
              onClick={() => {
                setInputMode("text");
                setImage(null);
                setImagePreview(null);
              }}
              style={{
                flex: 1,
                padding: '10px',
                background: inputMode === "text"? '#1d9bf0' : 'transparent',
                color: inputMode === "text"? 'white' : 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              ✍️ Write Text
            </button>
            <button
              type="button"
              onClick={() => {
                setInputMode("image");
                setContent("");
              }}
              style={{
                flex: 1,
                padding: '10px',
                background: inputMode === "image"? '#1d9bf0' : 'transparent',
                color: inputMode === "image"? 'white' : 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              📸 Upload Image
            </button>
          </div>

          {inputMode === "text" && (
            <textarea
              placeholder={promptText? `Write on: "${promptText}"...` : `Write your ${type}...`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="form-textarea"
              rows="6"
              required
            />
          )}

          {inputMode === "image" && (
            <div style={{ marginBottom: '16px' }}>
              {!imagePreview? (
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '60px',
                  border: '2px dashed var(--border)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background: 'var(--bg-primary)',
                  transition: 'all 0.3s'
                }}>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                    required
                  />
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '50px', marginBottom: '12px' }}>📷</div>
                    <p style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                      Upload Image of {type}
                    </p>
                    <p style={{ margin: '8px 0 0 0', fontSize: '13px' }}>
                      JPG, PNG, WEBP (Max 5MB)
                    </p>
                  </div>
                </label>
              ) : (
                <div style={{ position: 'relative' }}>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    style={{
                      width: '100%',
                      maxHeight: '500px',
                      objectFit: 'contain',
                      borderRadius: '8px',
                      border: '1px solid var(--border)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      cursor: 'pointer',
                      fontSize: '20px',
                      fontWeight: 'bold'
                    }}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          )}

          <textarea
            placeholder="Explanation (optional)"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            className="form-textarea"
            rows="3"
          />

          {!token && (
            <>
              <input
                type="text"
                placeholder="Your Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
                required
              />
              <input
                type="text"
                placeholder="City *"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="form-input"
                required
              />
              <input
                type="email"
                placeholder="Email (Optional - for approval updates)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
              />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '-8px', marginBottom: '12px' }}>
                💡 Add email to receive approval notification, or skip to wait for manual check
              </p>
              <input
                type="text"
                placeholder="Location (optional)"
                value={userLocation}
                onChange={(e) => setUserLocation(e.target.value)}
                className="form-input"
              />
            </>
          )}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading? "Posting..." : "Post"}
          </button>
        </form>

        {duplicateError && (
          <div style={{
            background: '#fef2f2',
            border: '2px solid #ef4444',
            borderRadius: '8px',
            padding: '16px',
            marginTop: '16px'
          }}>
            <p style={{ color: '#dc2626', fontWeight: '600', margin: '0 0 8px 0' }}>
              ❌ Duplicate Content Detected!
            </p>
            <p style={{ color: '#7f1d1d', fontSize: '14px', margin: '0 0 8px 0' }}>
              Your post is <b>{duplicateError.similarity}% similar</b> to:
            </p>
            <div style={{
              background: 'white',
              padding: '12px',
              borderRadius: '6px',
              border: '1px solid #fecaca'
            }}>
              <p style={{ color: '#1f2937', fontWeight: '600', margin: '0 0 4px 0' }}>
                "{duplicateError.title}"
              </p>
              <p style={{ color: '#6b7280', fontSize: '13px', margin: 0 }}>
                by {duplicateError.author}
              </p>
            </div>
            <p style={{ color: '#7f1d1d', fontSize: '13px', margin: '12px 0 0 0' }}>
              Please write original content or make significant changes.
            </p>
          </div>
        )}

        {msg &&!duplicateError && (
          <div className={`alert ${msg.includes("success") || msg.includes("approval") || msg.includes("submitted")? "success" : "error"}`}>
            {msg}
          </div>
        )}

        {!token && (
          <p className="login-link" style={{ textAlign: 'center', marginTop: '16px', color: 'var(--text-muted)' }}>
            Have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: '600' }}>Login</Link> to post as user
          </p>
        )}
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}