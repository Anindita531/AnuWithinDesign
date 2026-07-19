import React, { useState } from 'react';

function AnuDidiWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Pure CSS Styles
  const styles = {
    floatingBtn: {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '64px',
      height: '64px',
      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899)',
      borderRadius: '50%',
      border: 'none',
      cursor: 'pointer',
      boxShadow: '0 10px 25px rgba(59, 130, 246, 0.5)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '32px',
      animation: 'bounce 2s infinite',
      transition: 'transform 0.3s',
    },
    onlineDot: {
      position: 'absolute',
      top: '2px',
      right: '2px',
      width: '16px',
      height: '16px',
      background: '#22c55e',
      borderRadius: '50%',
      border: '2px solid white',
      animation: 'pulse 2s infinite',
    },
    chatWindow: {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '380px',
      height: '600px',
      maxWidth: 'calc(100vw - 48px)',
      maxHeight: 'calc(100vh - 48px)',
      background: '#111827',
      borderRadius: '16px',
      boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
      border: '1px solid #374151',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      animation: 'slideUp 0.3s ease-out',
    },
    header: {
      background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
      padding: '12px 16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0,
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    avatar: {
      width: '40px',
      height: '40px',
      background: 'rgba(255,255,255,0.2)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px',
      backdropFilter: 'blur(10px)',
    },
    headerText: {
      color: 'white',
    },
    title: {
      fontSize: '16px',
      fontWeight: 'bold',
      margin: 0,
      lineHeight: 1.2,
    },
    subtitle: {
      fontSize: '12px',
      color: '#dbeafe',
      margin: 0,
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      lineHeight: 1.2,
    },
    liveDot: {
      width: '8px',
      height: '8px',
      background: '#4ade80',
      borderRadius: '50%',
      animation: 'pulse 2s infinite',
    },
    closeBtn: {
      background: 'rgba(255,255,255,0.2)',
      border: 'none',
      color: 'white',
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      cursor: 'pointer',
      fontSize: '18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    chatBody: {
      flex: 1,
      position: 'relative',
      background: '#111827',
    },
    loader: {
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#111827',
      zIndex: 10,
    },
    spinner: {
      width: '48px',
      height: '48px',
      border: '4px solid #3b82f6',
      borderTopColor: 'transparent',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    },
    iframe: {
      width: '100%',
      height: '100%',
      border: 'none',
      display: 'block',
    },
  };

  // Animation Keyframes
  const keyframes = `
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(20px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;

  return (
    <>
      <style>{keyframes}</style>
      
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={styles.floatingBtn}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <span style={styles.onlineDot}></span>
          💙
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div style={styles.chatWindow}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <div style={styles.avatar}>💙</div>
              <div style={styles.headerText}>
                <h1 style={styles.title}>Anu Didi AI</h1>
                <p style={styles.subtitle}>
                  <span style={styles.liveDot}></span>
                  Always Online
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={styles.closeBtn}
            >
              ✕
            </button>
          </div>

          {/* Chat Body */}
          <div style={styles.chatBody}>
            {isLoading && (
              <div style={styles.loader}>
                <div style={{textAlign: 'center'}}>
                  <div style={styles.spinner}></div>
                  <p style={{color: 'white', marginTop: '12px', fontSize: '14px'}}>
                    💙 Didi আসছে...
                  </p>
                </div>
              </div>
            )}
            
            <iframe
              src="https://anindita2004-anuguiderai.hf.space"
              style={styles.iframe}
              title="Anu Didi AI Chatbot"
              onLoad={() => setIsLoading(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default AnuDidiWidget;