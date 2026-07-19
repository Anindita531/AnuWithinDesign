import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import API from "../services/api";

export default function Home() {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const isLoggedIn = !!user;
  const [prompt, setPrompt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [randomLoading, setRandomLoading] = useState(false); // ✅ NEW

  useEffect(() => {
    fetchTodaysPrompt();
  }, []);

  const fetchTodaysPrompt = async () => {
    try {
      const res = await API.get("/prompts/today");
      setPrompt(res.data);
    } catch (err) {
      console.error("Prompt fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW FUNCTION - Surprise Me
  const handleSurpriseMe = async () => {
    setRandomLoading(true);
    try {
      const res = await API.get("/prompts/random");
      setPrompt(res.data);
    } catch (err) {
      console.error("Random prompt error:", err);
      alert("Could not fetch random prompt. Add more prompts first!");
    } finally {
      setRandomLoading(false);
    }
  };

  const handleUsePrompt = () => {
    if (!isLoggedIn) {
      nav("/login");
      return;
    }
    nav('/post', { state: { prompt: prompt.text, promptId: prompt._id } });
  };

  return (
    <div style={{ 
      maxWidth: '600px', 
      margin: '0 auto', 
      padding: '20px',
      minHeight: '100vh'
    }}>
      {/* ✅ HEADER */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ 
          fontSize: '42px', 
          margin: '0 0 8px 0',
          background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: '800'
        }}>
          🧠 AnuWithin
        </h1>
        <p style={{ 
          color: 'var(--text-muted)', 
          margin: 0,
          fontSize: '15px',
          fontStyle: 'italic'
        }}>
        "Turn Your Scars into Stars" ⭐
        </p>
      </div>

      {/* ✅ DAILY PROMPT BANNER - GLOW UP */}
      {!loading && prompt && (
        <div className="card" style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(236, 72, 153, 0.15))',
          border: '2px solid rgba(139, 92, 246, 0.5)',
          borderRadius: '20px',
          padding: '28px',
          marginBottom: '32px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(139, 92, 246, 0.15)',
          animation: 'fadeIn 0.5s ease-in'
        }}>
          {/* Decorative Glow */}
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '150px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.3), transparent)',
            borderRadius: '50%',
            filter: 'blur(40px)'
          }} />
          
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
              <div style={{
                fontSize: '36px',
                animation: 'pulse 2s infinite'
              }}>✨</div>
              <div>
                <p style={{ 
                  color: '#8b5cf6', 
                  margin: 0, 
                  fontSize: '13px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px'
                }}>
                  Writing Prompt
                </p>
                <p style={{ 
                  color: 'var(--text-muted)', 
                  margin: '4px 0 0 0', 
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  {new Date().toLocaleDateString('en-IN', { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long' 
                  })}
                </p>
              </div>
            </div>

            <h2 style={{ 
              color: 'var(--text-primary)', 
              margin: '20px 0',
              fontSize: '22px',
              fontWeight: '700',
              lineHeight: '1.5',
              fontStyle: 'italic'
            }}>
              "{prompt.text}"
            </h2>

            <button
              onClick={handleUsePrompt}
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: 'white',
                border: 'none',
                padding: '14px 32px',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '16px',
                cursor: 'pointer',
                width: '100%',
                transition: 'all 0.3s',
                boxShadow: '0 4px 16px rgba(139, 92, 246, 0.4)',
                transform: 'translateY(0)',
                marginBottom: '12px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(139, 92, 246, 0.6)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 16px rgba(139, 92, 246, 0.4)';
              }}
            >
              ✍️ Write on This Topic
            </button>

            {/* ✅ SURPRISE ME BUTTON - NEW */}
            <button
              onClick={handleSurpriseMe}
              disabled={randomLoading}
              style={{
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                border: '2px solid var(--border)',
                padding: '12px 28px',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '15px',
                cursor: randomLoading ? 'not-allowed' : 'pointer',
                width: '100%',
                transition: 'all 0.2s',
                opacity: randomLoading ? 0.6 : 1
              }}
              onMouseEnter={(e) => {
                if (!randomLoading) {
                  e.target.style.borderColor = '#8b5cf6';
                  e.target.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = 'var(--border)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              {randomLoading ? '🎲 Loading...' : '🎲 Surprise Me'}
            </button>

            {prompt.usedBy && prompt.usedBy.length > 0 && (
              <div style={{
                marginTop: '16px',
                padding: '12px',
                background: 'var(--bg-primary)',
                borderRadius: '10px',
                textAlign: 'center',
                border: '1px solid var(--border)'
              }}>
                <p style={{ 
                  color: 'var(--text-secondary)', 
                  margin: 0,
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  👥 {prompt.usedBy.length} writers already inspired
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ✅ WELCOME CARD */}
      {isLoggedIn ? (
        <div className="card" style={{
          background: 'var(--bg-secondary)',
          borderRadius: '20px',
          padding: '32px',
          border: '1px solid var(--border)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.05)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>👋</div>
            <h3 style={{ 
              color: 'var(--text-primary)', 
              margin: 0,
              fontSize: '24px',
              fontWeight: '700'
            }}>
              Welcome {user?.name || user?.role || "User"}!
            </h3>
            <p style={{ 
              color: 'var(--text-muted)', 
              margin: '8px 0 0 0',
              fontSize: '14px'
            }}>
              Ready to share your thoughts today?
            </p>
          </div>

          {/* BUTTON GRID */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '12px',
            marginBottom: '16px'
          }}>
            <button 
              onClick={() => nav("/post")}
              style={{
                padding: '16px',
                background: 'linear-gradient(135deg, #1d9bf0, #0ea5e9)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(29, 155, 240, 0.3)'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              ✍️ Create Post
            </button>

            <button 
              onClick={() => nav("/create-story")}
              style={{
                padding: '16px',
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              💙 Share Story
            </button>

            <button 
              onClick={() => nav("/stories")}
              style={{
                padding: '16px',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                border: '2px solid var(--border)',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#8b5cf6';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = 'var(--border)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              🔒 My Stories
            </button>

            <button 
              onClick={() => nav("/feed")}
              style={{
                padding: '16px',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                border: '2px solid var(--border)',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#1d9bf0';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = 'var(--border)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              🌍 Feed
            </button>
          </div>

          <button 
            onClick={logout}
            style={{
              width: '100%',
              padding: '14px',
              background: 'transparent',
              color: '#ef4444',
              border: '2px solid #ef4444',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '15px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#ef4444';
              e.target.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#ef4444';
            }}
          >
            🚪 Logout
          </button>
        </div>
      ) : (
        <div className="card" style={{
          background: 'var(--bg-secondary)',
          borderRadius: '20px',
          padding: '40px 32px',
          border: '1px solid var(--border)',
          textAlign: 'center',
          boxShadow: '0 4px 16px rgba(0,0,0,0.05)'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>🌟</div>
          <h3 style={{ 
            color: 'var(--text-primary)', 
            margin: '0 0 12px 0',
            fontSize: '24px',
            fontWeight: '700'
          }}>
            Join AnuWithin
          </h3>
          <p style={{ 
            color: 'var(--text-muted)', 
            margin: '0 0 28px 0',
            fontSize: '15px',
            lineHeight: '1.6'
          }}>
            Share your stories, poems, and thoughts with a community that cares
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              onClick={() => nav("/create-story")}
              style={{
                padding: '16px',
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '16px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              💙 Share Your Story
            </button>

            <button 
              onClick={() => nav("/login")}
              style={{
                padding: '16px',
                background: 'linear-gradient(135deg, #1d9bf0, #0ea5e9)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '16px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(29, 155, 240, 0.3)'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
            >
              Login
            </button>
           
            <button 
              onClick={() => nav("/feed")}
              style={{
                padding: '16px',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                border: '2px solid var(--border)',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '16px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#1d9bf0';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = 'var(--border)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              🌍 Explore Feed
            </button>
          </div>
        </div>
      )}

      {/* ✅ ANIMATIONS */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
}