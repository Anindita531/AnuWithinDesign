import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";

export default function CheckGuestPost() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchType, setSearchType] = useState("email"); // email or name

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!email.trim() && !name.trim()) {
      alert("Please enter email or name");
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const query = searchType === "email" ? `email=${email}` : `name=${name}`;
      const res = await API.get(`/guest-posts?${query}`);
      setPosts(res.data);
    } catch (err) {
      console.log("Search error:", err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (post) => {
    if (post.isApproved) {
      return (
        <span style={{ 
          background: '#22c55e', 
          color: 'white', 
          padding: '6px 14px', 
          borderRadius: '12px', 
          fontSize: '13px', 
          fontWeight: '600' 
        }}>
          ✅ Approved & Live
        </span>
      );
    }
    if (post.isRejected) {
      return (
        <span style={{ 
          background: '#ef4444', 
          color: 'white', 
          padding: '6px 14px', 
          borderRadius: '12px', 
          fontSize: '13px', 
          fontWeight: '600' 
        }}>
          ❌ Rejected
        </span>
      );
    }
    return (
      <span style={{ 
        background: '#f59e0b', 
        color: 'white', 
        padding: '6px 14px', 
        borderRadius: '12px', 
        fontSize: '13px', 
        fontWeight: '600' 
      }}>
        ⏳ Pending Review
      </span>
    );
  };

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>
          Check Your Guest Post Status
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
          Track your submitted posts and see if they're approved
        </p>
      </div>

      <div style={{
        background: 'var(--bg-secondary)',
        padding: '30px',
        borderRadius: '16px',
        border: '1px solid var(--border)',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            type="button"
            onClick={() => setSearchType("email")}
            style={{
              flex: 1,
              padding: '10px',
              background: searchType === "email" ? '#1d9bf0' : 'var(--bg-primary)',
              color: searchType === "email" ? 'white' : 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Search by Email
          </button>
          <button
            type="button"
            onClick={() => setSearchType("name")}
            style={{
              flex: 1,
              padding: '10px',
              background: searchType === "name" ? '#1d9bf0' : 'var(--bg-primary)',
              color: searchType === "name" ? 'white' : 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Search by Name
          </button>
        </div>

        <form onSubmit={handleSearch}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type={searchType === "email" ? "email" : "text"}
              placeholder={searchType === "email" ? "Enter your email" : "Enter your name"}
              value={searchType === "email" ? email : name}
              onChange={(e) => searchType === "email" ? setEmail(e.target.value) : setName(e.target.value)}
              style={{
                flex: 1,
                padding: '14px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '15px'
              }}
              required
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '14px 30px',
                background: loading ? '#666' : '#1d9bf0',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                fontSize: '15px'
              }}
            >
              {loading ? "Searching..." : "Check Status"}
            </button>
          </div>
        </form>
      </div>

      {searched && (
        <>
          {posts.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '60px 20px', 
              background: 'var(--bg-secondary)',
              borderRadius: '16px',
              border: '1px solid var(--border)'
            }}>
              <div style={{ fontSize: '50px', marginBottom: '16px' }}>📭</div>
              <h3 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>No posts found</h3>
              <p style={{ color: 'var(--text-muted)' }}>
                No submissions found with this {searchType}
              </p>
              <Link 
                to="/create" 
                style={{
                  display: 'inline-block',
                  marginTop: '20px',
                  padding: '12px 24px',
                  background: '#1d9bf0',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '8px',
                  fontWeight: '600'
                }}
              >
                Submit New Post
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
                Found {posts.length} post{posts.length > 1 ? 's' : ''}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {posts.map((post) => (
                  <div key={post._id} style={{
                    padding: '24px',
                    background: 'var(--bg-secondary)',
                    borderRadius: '16px',
                    border: '1px solid var(--border)',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ color: 'var(--text-primary)', margin: '0 0 8px 0', fontSize: '20px' }}>
                          {post.title}
                        </h3>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span style={{ 
                            padding: '4px 10px',
                            background: 'rgba(29, 155, 240, 0.1)',
                            color: '#1d9bf0',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '600',
                            textTransform: 'capitalize'
                          }}>
                            {post.type}
                          </span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                            Submitted: {new Date(post.createdAt).toLocaleDateString('en-IN', { 
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric' 
                            })}
                          </span>
                        </div>
                      </div>
                      {getStatusBadge(post)}
                    </div>

                    <div style={{ 
                      color: 'var(--text-secondary)', 
                      marginBottom: '16px', 
                      lineHeight: '1.7',
                      fontSize: '15px'
                    }}>
                      {post.content.length > 300 
                        ? post.content.substring(0, 300) + '...' 
                        : post.content
                      }
                    </div>

                    {post.isRejected && post.rejectionReason && (
                      <div style={{
                        padding: '16px',
                        background: 'rgba(239, 68, 68, 0.1)',
                        borderLeft: '4px solid #ef4444',
                        borderRadius: '8px',
                        marginTop: '16px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <b style={{ color: '#ef4444', fontSize: '15px' }}>❌ Rejection Reason:</b>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: '1.6' }}>
                          {post.rejectionReason}
                        </p>
                        <p style={{ margin: '12px 0 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                          💡 You can submit a new post after addressing this issue
                        </p>
                      </div>
                    )}

                    {post.isApproved && (
                      <div style={{
                        padding: '16px',
                        background: 'rgba(34, 197, 94, 0.1)',
                        borderLeft: '4px solid #22c55e',
                        borderRadius: '8px',
                        marginTop: '16px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <b style={{ color: '#22c55e', fontSize: '15px' }}>✅ Your post is live!</b>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-primary)' }}>
                          Approved on {new Date(post.approvedAt).toLocaleDateString('en-IN', { 
                            day: 'numeric', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </p>
                        <Link 
                          to="/feed" 
                          style={{
                            display: 'inline-block',
                            marginTop: '12px',
                            padding: '8px 16px',
                            background: '#22c55e',
                            color: 'white',
                            textDecoration: 'none',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600'
                          }}
                        >
                          View on Feed →
                        </Link>
                      </div>
                    )}

                    {!post.isApproved && !post.isRejected && (
                      <div style={{
                        padding: '16px',
                        background: 'rgba(245, 158, 11, 0.1)',
                        borderLeft: '4px solid #f59e0b',
                        borderRadius: '8px',
                        marginTop: '16px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                          <b style={{ color: '#f59e0b', fontSize: '15px' }}>⏳ Under Review</b>
                        </div>
                        <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: '1.6' }}>
                          Your post is being reviewed by our team. 
                          {post.email ? " You'll receive an email notification once it's approved." : " Check back later to see the status."}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}