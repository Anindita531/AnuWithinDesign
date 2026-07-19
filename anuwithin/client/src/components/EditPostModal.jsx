import { useState, useEffect } from "react";
import API from "../services/api";

export default function EditPostModal({ post, isOpen, onClose, onUpdate }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [explanation, setExplanation] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [duplicateError, setDuplicateError] = useState(null);

  // Modal Open হলে Data Load কর
  useEffect(() => {
    if (post && isOpen) {
      setTitle(post.title || "");
      setContent(post.content || "");
      setExplanation(post.explanation || "");
      setImagePreview(post.image ? `http://localhost:5000${post.image}` : null);
      setMsg("");
      setDuplicateError(null);
    }
  }, [post, isOpen]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    setDuplicateError(null);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      formData.append("explanation", explanation);
      if (image) formData.append("image", image);

      // API Call - PUT /api/posts/:id
      const res = await API.put(`/posts/${post._id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setMsg("✅ Post updated! Sent for re-approval");
      setTimeout(() => {
        onUpdate(res.data.post); // Parent কে Updated Post দে
        onClose(); // Modal Close কর
      }, 1500);

    } catch (err) {
      if (err.response?.data?.msg === 'Duplicate post detected') {
        const { similarity, existingPost } = err.response.data;
        setDuplicateError({
          similarity,
          title: existingPost.title,
          author: existingPost.author
        });
      } else {
        setMsg(err.response?.data?.msg || "Error updating post");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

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
      zIndex: 9999,
      padding: '20px'
    }}>
      <div style={{
        background: 'var(--bg-primary)',
        borderRadius: '16px',
        padding: '30px',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        border: '1px solid var(--border)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, color: 'var(--text-primary)' }}>Edit Post</h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '28px',
              cursor: 'pointer',
              color: 'var(--text-muted)'
            }}
          >
            ×
          </button>
        </div>

        {post.isRejected && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #ef4444',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '16px'
          }}>
            <p style={{ color: '#dc2626', fontSize: '13px', margin: 0 }}>
              <b>Rejection Reason:</b> {post.rejectionReason || 'Violates guidelines'}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '12px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)'
            }}
            required
          />

          <textarea
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="6"
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '12px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              resize: 'vertical'
            }}
            required
          />

          {imagePreview && (
            <div style={{ position: 'relative', marginBottom: '12px' }}>
              <img
                src={imagePreview}
                alt="Preview"
                style={{
                  width: '100%',
                  maxHeight: '300px',
                  objectFit: 'contain',
                  borderRadius: '8px',
                  border: '1px solid var(--border)'
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setImagePreview(null);
                }}
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  cursor: 'pointer'
                }}
              >
                ×
              </button>
            </div>
          )}

          <label style={{
            display: 'block',
            padding: '10px',
            marginBottom: '12px',
            border: '1px dashed var(--border)',
            borderRadius: '8px',
            textAlign: 'center',
            cursor: 'pointer',
            color: 'var(--text-muted)'
          }}>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
            📷 Change Image
          </label>

          <textarea
            placeholder="Explanation (optional)"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            rows="3"
            style={{
              width: '100%',
              padding: '12px',
              marginBottom: '16px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)'
            }}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              background: '#1d9bf0',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? "Updating..." : "Update & Resubmit"}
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
          </div>
        )}

        {msg && !duplicateError && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            borderRadius: '8px',
            background: msg.includes("✅") ? '#d4edda' : '#f8d7da',
            color: msg.includes("✅") ? '#155724' : '#721c24'
          }}>
            {msg}
          </div>
        )}
      </div>
    </div>
  );
}