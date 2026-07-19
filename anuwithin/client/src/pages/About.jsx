import { useNavigate } from "react-router-dom";

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="feed" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <button 
        onClick={() => navigate(-1)}
        style={{
          background: 'transparent',
          border: 'none',
          color: 'var(--text-primary)',
          fontSize: '24px',
          cursor: 'pointer',
          marginBottom: '20px',
          padding: '0'
        }}
      >
        ← Back
      </button>

      <div className="card" style={{ 
        padding: '32px', 
        textAlign: 'center',
        background: 'var(--bg-secondary)'
      }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>✨</div>
        
        <h1 style={{ 
          color: 'var(--text-primary)', 
          marginBottom: '24px',
          fontSize: '32px',
          fontWeight: '700'
        }}>
          Hi, I'm Anu
        </h1>

        <p style={{ 
          color: 'var(--text-secondary)', 
          lineHeight: '1.8',
          fontSize: '16px',
          marginBottom: '24px',
          textAlign: 'left'
        }}>
          I write poems to motivate people who feel stuck, depressed, or think their time has passed. 
          <b style={{ color: 'var(--text-primary)' }}> In any language</b> - Bengali, Hindi, English, or any language you speak.
          Because I've been there. I know what it feels like when everything seems dark and hopeless.
        </p>

        <p style={{ 
          color: 'var(--text-secondary)', 
          lineHeight: '1.8',
          fontSize: '16px',
          marginBottom: '24px',
          textAlign: 'left'
        }}>
          I know the time and situation when all things seem unseen. When depression whispers that it's over. 
          <b style={{ color: 'var(--text-primary)' }}> It's not.</b>
        </p>

        <p style={{ 
          color: 'var(--text-secondary)', 
          lineHeight: '1.8',
          fontSize: '16px',
          marginBottom: '24px',
          textAlign: 'left',
          fontStyle: 'italic'
        }}>
          I'm not just here to guide or motivate through poems. I learn from you too. 
          I want to understand how hard tough times really are, through your stories. 
          <b style={{ color: 'var(--text-primary)' }}> We heal together.</b>
        </p>

        {/* ✅ NEW WRITERS WELCOME SECTION */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.1), rgba(245, 158, 11, 0.1))',
          border: '2px solid rgba(251, 191, 36, 0.4)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <p style={{ 
            color: 'var(--text-primary)', 
            margin: 0,
            fontSize: '17px',
            fontWeight: '700',
            lineHeight: '1.6',
            textAlign: 'center',
            marginBottom: '12px'
          }}>
            ✍️ Welcome New Writers!
          </p>
          <p style={{ 
            color: 'var(--text-secondary)', 
            margin: 0,
            fontSize: '15px',
            lineHeight: '1.7',
            textAlign: 'center'
          }}>
            For those who love to write and want to share what's on their mind - this space is for you. 
            First time writing? No problem. Grammatical mistakes? Doesn't matter. 
            <b style={{ color: 'var(--text-primary)' }}> Write from your heart, I'll take care of the rest.</b>
          </p>
        </div>

        {/* ✅ STORY SECTION - 100% PRIVATE */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(124, 58, 237, 0.1))',
          border: '2px solid rgba(139, 92, 246, 0.4)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <p style={{ 
            color: 'var(--text-primary)', 
            margin: '0 0 12px 0',
            fontSize: '18px',
            fontWeight: '700',
            textAlign: 'center'
          }}>
            🔒 Story Section - 100% Private & Confidential
          </p>
          <p style={{ 
            color: 'var(--text-secondary)', 
            margin: '0 0 16px 0',
            fontSize: '15px',
            lineHeight: '1.7',
            textAlign: 'left'
          }}>
            <b style={{ color: 'var(--text-primary)' }}>Story means sharing your personal problems, struggles, or life experiences privately.</b>
            <br/><br/>
            Depression, Anxiety, Breakup, Family Issues, Career Confusion - anything that's hurting you, 
            you can write it here. <b style={{ color: 'var(--text-primary)' }}>100% Anonymous option available.</b>
          </p>

          {/* ✅ PRIVATE RULES */}
          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '16px'
          }}>
            <p style={{ 
              color: 'var(--text-primary)', 
              margin: '0 0 12px 0',
              fontSize: '14px',
              fontWeight: '700'
            }}>
              🔒 Complete Privacy Rules:
            </p>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
              <p style={{ margin: '6px 0' }}>🔐 <b>100% Private:</b> Only You & Admin can see your story</p>
              <p style={{ margin: '6px 0' }}>👁️ <b>Not Public:</b> Community cannot read your story</p>
              <p style={{ margin: '6px 0' }}>❌ <b>No Likes/Comments:</b> Stories have no likes or public comments</p>
              <p style={{ margin: '6px 0' }}>🤖 <b>AI + Admin:</b> You get private supportive replies</p>
              <p style={{ margin: '6px 0' }}>💙 <b>Confidential:</b> Your problems stay between you & me only</p>
            </div>
          </div>

          <p style={{ 
            color: 'var(--text-secondary)', 
            margin: '0 0 12px 0',
            fontSize: '14px',
            lineHeight: '1.6',
            textAlign: 'center',
            fontStyle: 'italic'
          }}>
            <b style={{ color: '#8b5cf6' }}>Important:</b> Your story is completely private. 
            No one else can see, like, or comment. 
            <b style={{ color: 'var(--text-primary)' }}>Safe space for your deepest struggles 💙</b>
          </p>
          
          <button
            onClick={() => navigate('/create-story')}
            style={{
              background: '#8b5cf6',
              color: 'white',
              border: 'none',
              padding: '12px 32px',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '15px',
              cursor: 'pointer',
              width: '100%',
              maxWidth: '400px',
              margin: '12px auto 0',
              display: 'block',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = '#7c3aed'}
            onMouseLeave={(e) => e.target.style.background = '#8b5cf6'}
          >
            🔒 Share Your Story Privately
          </button>
        </div>

        {/* ✅ LEADERBOARD SECTION - PUBLIC WITH LIKES */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(251, 191, 36, 0.1))',
          border: '2px solid rgba(245, 158, 11, 0.4)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <p style={{ 
            color: 'var(--text-primary)', 
            margin: '0 0 12px 0',
            fontSize: '18px',
            fontWeight: '700',
            textAlign: 'center'
          }}>
            🏆 Original Writers Leaderboard - Public
          </p>
          <p style={{ 
            color: 'var(--text-secondary)', 
            margin: '0 0 16px 0',
            fontSize: '15px',
            lineHeight: '1.7',
            textAlign: 'center'
          }}>
            Write your own quotes, poems, shayari. Everyone can read & like. 
            <b style={{ color: 'var(--text-primary)' }}> Rank up & get featured!</b>
            <br/>No copied lines - only your original voice 🌟
          </p>

          <div style={{
            background: 'var(--bg-primary)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '16px'
          }}>
            <p style={{ 
              color: 'var(--text-primary)', 
              margin: 0,
              fontSize: '13px',
              fontWeight: '600',
              textAlign: 'center'
            }}>
              🌍 Public Section: Everyone can read, like & rank | Stories are Private
            </p>
          </div>
          
          <button
            onClick={() => navigate('/leaderboard')}
            style={{
              background: '#f59e0b',
              color: 'white',
              border: 'none',
              padding: '12px 32px',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '15px',
              cursor: 'pointer',
              width: '100%',
              maxWidth: '400px',
              margin: '0 auto',
              display: 'block',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = '#d97706'}
            onMouseLeave={(e) => e.target.style.background = '#f59e0b'}
          >
            🏆 View Top Writers Leaderboard
          </button>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, rgba(29, 155, 240, 0.1), rgba(139, 92, 246, 0.1))',
          border: '2px solid rgba(29, 155, 240, 0.3)',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <p style={{ 
            color: 'var(--text-primary)', 
            margin: 0,
            fontSize: '18px',
            fontWeight: '700',
            lineHeight: '1.6',
            textAlign: 'center'
          }}>
            💬 You may share your story, your problem. I will guide you.
          </p>
          <p style={{ 
            color: 'var(--text-muted)', 
            margin: '12px 0 0 0',
            fontSize: '14px',
            textAlign: 'center'
          }}>
            In any language - Bengali, Hindi, English 🌍
          </p>
        </div>

        {/* ✅ UNIQUE FEATURES SECTION - FIXED */}
        <div style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px',
          textAlign: 'left'
        }}>
          <p style={{ 
            color: 'var(--text-primary)', 
            margin: '0 0 16px 0',
            fontSize: '16px',
            fontWeight: '700',
            textAlign: 'center'
          }}>
            🌟 What Makes AnuWithin Special?
          </p>
          
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
            <p style={{ margin: '8px 0' }}>🔒 <b>100% Private Stories:</b> Your problems stay between you & Admin only. No one else can see.</p>
            <p style={{ margin: '8px 0' }}>❌ <b>No Public Comments:</b> Stories have no likes/comments - Complete privacy & safety.</p>
            <p style={{ margin: '8px 0' }}>🔥 <b>Anonymous Healing:</b> Share without fear. Your identity stays safe.</p>
            <p style={{ margin: '8px 0' }}>💬 <b>Private Guidance:</b> Get AI + Admin support directly - Confidential conversation.</p>
            <p style={{ margin: '8px 0' }}>🏆 <b>Public Leaderboard:</b> Post quotes/poems - Everyone can read, like & rank.</p>
            <p style={{ margin: '8px 0' }}>❤️ <b>Likes Only for Quotes:</b> Support writers by liking their original quotes/poetry.</p>
            <p style={{ margin: '8px 0' }}>🎯 <b>Featured on YouTube:</b> Best lines get featured with your name.</p>
            <p style={{ margin: '8px 0' }}>🌙 <b>Dark Mode Writing:</b> Write peacefully at night. No eye strain.</p>
            <p style={{ margin: '8px 0' }}>✍️ <b>Beginner Friendly:</b> First poem? We'll celebrate it together.</p>
            <p style={{ margin: '8px 0' }}>🌍 <b>Multi-Language Support:</b> Write in any language - Bengali, Hindi, English, Urdu.</p>
            <p style={{ margin: '8px 0' }}>🤝 <b>Community Over Competition:</b> We rank to inspire, not to divide. Everyone grows together.</p>
          </div>
        </div>

        {/* ✅ TRANSLATION NOTE */}
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '24px'
        }}>
          <p style={{ 
            color: 'var(--text-primary)', 
            margin: 0,
            fontSize: '14px',
            fontWeight: '600',
            textAlign: 'center'
          }}>
            🌐 Translation Available
          </p>
          <p style={{ 
            color: 'var(--text-muted)', 
            margin: '8px 0 0 0',
            fontSize: '13px',
            textAlign: 'center'
          }}>
            Use your browser's translate feature to read in your preferred language
          </p>
        </div>

        <div style={{
          background: 'rgba(34, 197, 94, 0.1)',
          border: '1px solid rgba(34, 197, 94, 0.3)',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px'
        }}>
          <p style={{ 
            color: 'var(--text-primary)', 
            margin: 0,
            fontSize: '15px',
            fontWeight: '600',
            lineHeight: '1.6'
          }}>
            💚 This website is your space too. Share your motivation line here and be motivated through poems. 
            I'll feature it on my YouTube channel with your name.
          </p>
        </div>

        <p style={{ 
          color: 'var(--text-muted)', 
          fontSize: '15px',
          fontStyle: 'italic',
          marginBottom: '32px',
          lineHeight: '1.8',
          textAlign: 'left'
        }}>
          "While the world runs behind lifestyle blogs, I choose to speak about real days. 
          The tough ones. The quiet wins. The small hopes that keep us going."
        </p>

        <button
          onClick={() => window.open('https://youtube.com/@anuwithin?si=vaXXPMTiXqlete36', '_blank')}
          style={{
            background: '#ef4444',
            color: 'white',
            border: 'none',
            padding: '14px 40px',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '16px',
            cursor: 'pointer',
            width: '100%',
            maxWidth: '400px',
            marginBottom: '16px',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#dc2626'}
          onMouseLeave={(e) => e.target.style.background = '#ef4444'}
        >
          ▶️ Follow on YouTube for Daily Motivation
        </button>

        <button
          onClick={() => navigate('/create-story')}
          style={{
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            padding: '12px 40px',
            borderRadius: '8px',
            fontWeight: '600',
            fontSize: '15px',
            cursor: 'pointer',
            width: '100%',
            maxWidth: '400px'
          }}
        >
          🔒 Share Your Story Privately
        </button>

        <p style={{ 
          color: 'var(--text-muted)', 
          fontSize: '14px',
          marginTop: '32px',
          marginBottom: 0
        }}>
          Let's dream big, together 🌟
        </p>
      </div>
    </div>
  );
}