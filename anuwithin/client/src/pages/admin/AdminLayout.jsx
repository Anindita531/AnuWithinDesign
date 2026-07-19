import { Outlet, Link, useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { useState } from "react";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // ✅ STOP PROPAGATION - Click Fix
  const handleLinkClick = (e) => {
    e.stopPropagation();
    closeSidebar();
  };

  return (
    <div className="admin-wrapper">
      
      {/* MOBILE HAMBURGER - Only when closed */}
      {!sidebarOpen && (
        <button 
          className="mobile-admin-toggle" 
          onClick={toggleSidebar}
          aria-label="Toggle Menu"
        >
          ☰
        </button>
      )}

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div 
          className="admin-overlay show"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* HEADER - Theme + Close Button */}
        <div className="sidebar-header">
          <button onClick={toggleTheme} className="theme-toggle-btn">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          
          {/* CLOSE BUTTON - INSIDE SIDEBAR */}
          <button 
            onClick={closeSidebar}
            className="close-sidebar-btn"
          >
            ✕
          </button>
        </div>
        
        <div className="logo">🧠 AnuAdmin</div>

        <nav className="menu">
          <Link to="/admin" onClick={handleLinkClick}>
            🏠 Dashboard
          </Link>
          <Link to="/admin/posts" onClick={handleLinkClick}>
            📝 Posts
          </Link>
          <Link to="/admin/guest-posts" onClick={handleLinkClick}>
            👤 Guest Posts
          </Link>
          <Link to="/admin/stories" onClick={handleLinkClick}>
            📖 Stories
          </Link>
          <Link to="/admin/users" onClick={handleLinkClick}>
            👥 Users
          </Link>
        </nav>

        <button className="logout-btn" onClick={logout}>
          🚪 Logout
        </button>
      </div>

      {/* MAIN AREA */}
      <div className="main-area">
        <div className="topbar">
          <h3>Admin Panel</h3>
        </div>

        <div className="content">
          <Outlet />
        </div>
      </div>

    </div>
  );
}