import { useEffect, useState } from "react";
import API from "../../services/api";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get("/admin/stats");
      console.log("Stats:", res.data);
      setStats(res.data);
    } catch (err) {
      console.log("Stats error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-home">
        <h2>Loading dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="admin-home">
      <h1>Admin Home</h1>
      <p className="subtitle">Welcome to control center</p>
      
      <div className="stats-grid">
        {/* POSTS - User + Guest Combined */}
        <div className="stat-card">
          <h3>📝 Posts</h3>
          <div className="stat-numbers">
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-value">{stats?.posts?.total || 0}</span>
            </div>
            <div className="stat-item pending">
              <span className="stat-label">Pending</span>
              <span className="stat-value">{stats?.posts?.pending || 0}</span>
            </div>
            <div className="stat-item approved">
              <span className="stat-label">Approved</span>
              <span className="stat-value">{stats?.posts?.approved || 0}</span>
            </div>
            <div className="stat-item rejected">
              <span className="stat-label">Rejected</span>
              <span className="stat-value">{stats?.posts?.rejected || 0}</span>
            </div>
          </div>
          <div className="stat-breakdown">
            <small>User: {stats?.posts?.userPosts || 0} | Guest: {stats?.posts?.guestPosts || 0}</small>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            <Link to="/admin/posts" className="stat-link">User Posts →</Link>
            <Link to="/admin/guest-posts" className="stat-link">Guest Posts →</Link>
          </div>
        </div>

        {/* STORIES */}
        <div className="stat-card">
          <h3>📖 Stories</h3>
          <div className="stat-numbers">
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-value">{stats?.stories?.total || 0}</span>
            </div>
            <div className="stat-item pending">
              <span className="stat-label">Pending</span>
              <span className="stat-value">{stats?.stories?.pending || 0}</span>
            </div>
            <div className="stat-item approved">
              <span className="stat-label">Approved</span>
              <span className="stat-value">{stats?.stories?.approved || 0}</span>
            </div>
          </div>
          <Link to="/admin/stories" className="stat-link">Manage →</Link>
        </div>

        {/* USERS */}
        <div className="stat-card">
          <h3>👥 Users</h3>
          <div className="stat-numbers">
            <div className="stat-item">
              <span className="stat-label">Total</span>
              <span className="stat-value">{stats?.users || 0}</span>
            </div>
          </div>
          <Link to="/admin/users" className="stat-link">Manage →</Link>
        </div>
      </div>
    </div>
  );
}