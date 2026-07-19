import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const [count, setCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  // Body scroll lock
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!user) {
      setCount(0);
      return;
    }

    let isMounted = true;
    const controller = new AbortController();
    let intervalId = null;

    const fetchNotifications = async () => {
      try {
        const res = await API.get("/notifications", {
          signal: controller.signal
        });
        if (isMounted) {
          const unread = res.data.filter(n =>!n.isRead).length;
          setCount(unread);
        }
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        if (err.response?.status === 403 || err.response?.status === 401) {
          if (isMounted) setCount(0);
          if (intervalId) clearInterval(intervalId);
          return;
        }
      }
    };

    fetchNotifications();
    intervalId = setInterval(fetchNotifications, 10000);

    return () => {
      isMounted = false;
      controller.abort();
      if (intervalId) clearInterval(intervalId);
    };
  }, [user]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="nav">
        <h2>AnuWithin</h2>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen? '✕' : '☰'}
        </button>

        {/* Desktop Links */}
        <div className="links desktop-only">
          <button onClick={toggleTheme} className="theme-btn">
            {theme === 'dark'? '☀️' : '🌙'}
          </button>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/feed">Feed</Link>
          <Link to="/anu-didi" className="anu-didi-btn">💙 Anu Didi</Link>
          {user && <Link to="/feed?type=funny" className="fun-zone-btn">😂 Fun Zone</Link>}
          <Link to="/leaderboard">🏆 Leaderboard</Link>
          <Link to="/post">Create Post</Link>
          {user && (
            <>
              <Link to="/my-posts">My Posts</Link>
              <Link to="/stories">My Stories</Link>
              <Link to="/notifications" className="notif">
                🔔
                {count > 0 && <span className="badge">{count}</span>}
              </Link>
            </>
          )}
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <div
        className={`mobile-menu-overlay ${menuOpen? 'open' : ''}`}
        onClick={closeMenu}
      />

      {/* Mobile Sidebar */}
      <div className={`mobile-menu ${menuOpen? 'open' : ''}`}>
        <div className="mobile-menu-header">
          <h3>Menu</h3>
          <button onClick={closeMenu} className="close-btn">✕</button>
        </div>

        <div className="mobile-menu-links">
          <button onClick={() => {toggleTheme(); closeMenu();}} className="mobile-link">
            {theme === 'dark'? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>

          <Link to="/" onClick={closeMenu} className="mobile-link">🏠 Home</Link>
          <Link to="/about" onClick={closeMenu} className="mobile-link">ℹ️ About</Link>
          <Link to="/feed" onClick={closeMenu} className="mobile-link">📰 Feed</Link>
          <Link to="/anu-didi" onClick={closeMenu} className="mobile-link anu-didi-mobile">💙 Anu Didi</Link>

          {user && (
            <Link to="/feed?type=funny" onClick={closeMenu} className="mobile-link fun-zone">
              😂 Fun Zone
            </Link>
          )}

          <Link to="/leaderboard" onClick={closeMenu} className="mobile-link">🏆 Leaderboard</Link>
          <Link to="/post" onClick={closeMenu} className="mobile-link">✍️ Create Post</Link>

          {user && (
            <>
              <div className="mobile-divider" />
              <Link to="/my-posts" onClick={closeMenu} className="mobile-link">📝 My Posts</Link>
              <Link to="/stories" onClick={closeMenu} className="mobile-link">📖 My Stories</Link>
              <Link to="/notifications" onClick={closeMenu} className="mobile-link">
                🔔 Notifications {count > 0 && <span className="mobile-badge">{count}</span>}
              </Link>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <div className="mobile-divider" />
              <Link to="/admin" onClick={closeMenu} className="mobile-link">⚙️ Admin</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}