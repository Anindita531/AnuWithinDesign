import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import Avatar from "../../components/Avatar";

export default function Leaderboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [category, setCategory] = useState("all"); // ✅ Category Add
  const [currentUser, setCurrentUser] = useState(null);

  // ✅ TIME AGO FUNCTION
  const getTimeAgo = (date) => {
    if (!date) return '';
    const now = new Date();
    const postDate = new Date(date);
    const diffInSeconds = Math.floor((now - postDate) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return postDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short'
    });
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [filter, category]); // ✅ Category dependency add

  const fetchUser = async () => {
    try {
      const res = await API.get("/auth/me");
      setCurrentUser(res.data);
    } catch (err) {
      console.log("User not logged in");
    }
  };

  // ✅ Category অনুযায়ী Leaderboard Fetch
  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      let url = `/users/leaderboard?limit=50&filter=${filter}`;
      
      // ✅ Category Query Add
      if (category !== "all") {
        const typeMap = {
          quotes: "quotes",
          poems: "poems",
          shayeris: "shayeri",
          funny: "funny",
          meme: "meme"
        };
        url += `&type=${typeMap[category] || category}`;
      }
      
      const res = await API.get(url);
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("Failed to fetch leaderboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const getRankEmoji = (index) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return `#${index + 1}`;
  };

  const getRankColor = (index) => {
    if (index === 0) return "#fbbf24";
    if (index === 1) return "#94a3b8";
    if (index === 2) return "#d97706";
    return "var(--border)";
  };

  const getRankBg = (index) => {
    if (index === 0) return "linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(251, 191, 36, 0.1))";
    if (index === 1) return "linear-gradient(135deg, rgba(148, 163, 184, 0.2), rgba(203, 213, 225, 0.1))";
    if (index === 2) return "linear-gradient(135deg, rgba(217, 119, 6, 0.2), rgba(234, 88, 12, 0.1))";
    return "var(--bg-secondary)";
  };

  return (
    <div className="feed" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ marginBottom: '24px' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-primary)',
            fontSize: '24px',
            cursor: 'pointer',
            marginBottom: '16px',
            padding: '0'
          }}
        >
          ← Back
        </button>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏆</div>
          <h1 style={{
            color: 'var(--text-primary)',
            marginBottom: '8px',
            fontSize: '28px',
            fontWeight: '700'
          }}>
            Top Creators
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '15px',
            margin: 0
          }}>
            {category === 'all' 
              ? 'Ranked by Followers + Total Likes' 
              : `Top ${category.charAt(0).toUpperCase() + category.slice(1)} Writers`
            }
          </p>
        </div>

        {/* ✅ Category Filter - ফিরিয়ে আনলাম */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '12px',
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          {[
            { id: 'all', label: 'All', icon: '🌟' },
            { id: 'quotes', label: 'Quotes', icon: '💬' },
            { id: 'poems', label: 'Poems', icon: '📝' },
            { id: 'shayeris', label: 'Shayari', icon: '✨' },
            { id: 'funny', label: 'Funny', icon: '😂' },
            { id: 'meme', label: 'Meme', icon: '🤣' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              style={{
                background: category === cat.id? '#f59e0b' : 'var(--bg-secondary)',
                color: category === cat.id? 'white' : 'var(--text-primary)',
                border: `1px solid ${category === cat.id? '#f59e0b' : 'var(--border)'}`,
                padding: '8px 20px',
                borderRadius: '20px',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>

        {/* Time Filter */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
          justifyContent: 'center'
        }}>
          {[
            { id: 'all', label: 'All Time' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              style={{
                background: filter === f.id? '#8b5cf6' : 'var(--bg-secondary)',
                color: filter === f.id? 'white' : 'var(--text-primary)',
                border: `1px solid ${filter === f.id? '#8b5cf6' : 'var(--border)'}`,
                padding: '8px 20px',
                borderRadius: '20px',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {currentUser && (
          <button
            onClick={() => navigate('/post')}
            style={{
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white',
              border: 'none',
              padding: '12px 32px',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '15px',
              cursor: 'pointer',
              width: '100%',
              marginBottom: '24px',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
            }}
          >
            ✍️ Post Your Original Content
          </button>
        )}
      </div>

      {loading? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
          Loading leaderboard...
        </div>
      ) : users.length === 0? (
        <div className="card" style={{
          padding: '40px',
          textAlign: 'center',
          background: 'var(--bg-secondary)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>👥</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '20px' }}>
            No {category === 'all'? 'creators' : `${category} writers`} yet. Be the first!
          </p>
          {currentUser && (
            <button
              onClick={() => navigate('/post')}
              style={{
                background: '#f59e0b',
                color: 'white',
                border: 'none',
                padding: '12px 32px',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer'
              }}
            >
              Create First Post
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {users.map((user, index) => (
            <div
              key={user._id}
              className="card"
              onClick={() => navigate(`/profile/${user._id}`)}
              style={{
                padding: '16px',
                background: getRankBg(index),
                border: `2px solid ${getRankColor(index)}`,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: index < 3? '0 4px 16px rgba(245, 158, 11, 0.2)' : 'none'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              {/* Rank Badge */}
              <div style={{
                background: getRankColor(index),
                color: 'white',
                padding: '8px 12px',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '700',
                minWidth: '50px',
                textAlign: 'center'
              }}>
                {getRankEmoji(index)}
              </div>

              {/* Avatar */}
              <Avatar
                name={user.name}
                photo={user.avatar}
                size={48}
              />

              {/* User Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  color: 'var(--text-primary)',
                  fontWeight: '700',
                  margin: '0 0 4px 0',
                  fontSize: '16px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {user.name}
                </p>
                
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}>
                  {user.city && (
                    <p style={{
                      color: 'var(--text-secondary)',
                      fontSize: '13px',
                      margin: 0
                    }}>
                      📍 {user.city}
                    </p>
                  )}
                  {user.lastPostAt && (
                    <>
                      <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>•</span>
                      <p style={{
                        color: 'var(--text-muted)',
                        fontSize: '12px',
                        margin: 0
                      }}>
                        Active {getTimeAgo(user.lastPostAt)}
                      </p>
                    </>
                  )}
                </div>

                {/* Category Badge */}
                {category !== 'all' && (
                  <div style={{ marginTop: '6px' }}>
                    <span style={{
                      background: 'rgba(139, 92, 246, 0.2)',
                      color: '#8b5cf6',
                      padding: '2px 8px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: '700'
                    }}>
                      #{category}
                    </span>
                  </div>
                )}
              </div>

              {/* Stats - ✅ Score Hide করলাম, শুধু Followers + Likes */}
              <div style={{ 
                display: 'flex', 
                gap: '20px', 
                alignItems: 'center',
                textAlign: 'center'
              }}>
                <div>
                  <div style={{ 
                    fontSize: '20px', 
                    fontWeight: '700', 
                    color: '#8b5cf6' 
                  }}>
                    {user.followersCount || 0}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    Followers
                  </div>
                </div>
                
                <div>
                  <div style={{ 
                    fontSize: '20px', 
                    fontWeight: '700', 
                    color: '#f59e0b' 
                  }}>
                    {user.totalLikes || 0}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {category === 'all' ? 'Likes' : `${category} Likes`}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}