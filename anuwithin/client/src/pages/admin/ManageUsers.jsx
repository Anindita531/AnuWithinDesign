import { useEffect, useState } from "react";
import API from "../../services/api";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // ✅ Modal States
  const [showBanModal, setShowBanModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUnbanModal, setShowUnbanModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [banReason, setBanReason] = useState("");
  const [banError, setBanError] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await API.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Fetch users error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ DELETE MODAL
  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const handleDeleteUser = async () => {
    try {
      await API.delete(`/admin/users/${selectedUser._id}`);
      fetchUsers();
      setShowDeleteModal(false);
      setSelectedUser(null);
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      await API.put(`/admin/users/${userId}/role`, { role: newRole });
      fetchUsers();
    } catch (err) {
      alert("Failed to change role");
    }
  };

  // ✅ BAN MODAL
  const openBanModal = (user) => {
    setSelectedUser(user);
    setBanReason("");
    setBanError("");
    setShowBanModal(true);
  };

  const handleBanUser = async () => {
    if (!banReason.trim()) {
      setBanError("Reason is required");
      return;
    }

    try {
      await API.put(`/admin/ban-user/${selectedUser._id}`, { reason: banReason.trim() });
      fetchUsers();
      setShowBanModal(false);
      setSelectedUser(null);
      setBanReason("");
    } catch (err) {
      setBanError(err.response?.data?.msg || "Failed to ban user");
    }
  };

  // ✅ UNBAN MODAL
  const openUnbanModal = (user) => {
    setSelectedUser(user);
    setShowUnbanModal(true);
  };

  const handleUnbanUser = async () => {
    try {
      await API.put(`/admin/unban-user/${selectedUser._id}`);
      fetchUsers();
      setShowUnbanModal(false);
      setSelectedUser(null);
    } catch (err) {
      alert(err.response?.data?.msg || "Failed to unban user");
    }
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(search.toLowerCase()) ||
    user.name?.toLowerCase().includes(search.toLowerCase())
  );

  const admins = filteredUsers.filter(u => u.role === 'admin');
  const normalUsers = filteredUsers.filter(u => u.role !== 'admin');

  const UserCard = ({ user }) => (
    <div 
      key={user._id} 
      style={{
        border: user.isBanned ? '2px solid #ef4444' : '1px solid var(--border)',
        padding: '16px',
        borderRadius: '8px',
        background: user.isBanned ? '#fef2f2' : 'var(--bg-secondary)',
        marginBottom: '12px',
        opacity: user.isBanned ? 0.7 : 1
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <p style={{ margin: 0, fontWeight: '600', color: 'var(--text-primary)' }}>
              {user.name || 'No Name'}
            </p>
            {user.isBanned && (
              <span style={{
                background: '#ef4444',
                color: 'white',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: '700'
              }}>
                🚫 BANNED
              </span>
            )}
          </div>
          
          <p style={{ margin: '0 0 4px 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
            {user.email}
          </p>
          
          <small style={{ color: 'var(--text-muted)' }}>
            Joined: {new Date(user.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </small>

          {user.isBanned && user.banReason && (
            <div style={{
              marginTop: '8px',
              padding: '8px',
              background: '#fee2e2',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#991b1b'
            }}>
              <b>Reason:</b> {user.banReason}
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={user.role}
            onChange={(e) => handleChangeRole(user._id, e.target.value)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              background: user.role === 'admin' ? '#22c55e' : '#8b5cf6',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '600'
            }}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          {user.role !== 'admin' && (
            user.isBanned ? (
              <button
                onClick={() => openUnbanModal(user)}
                style={{
                  padding: '6px 12px',
                  background: '#22c55e',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '600'
                }}
              >
                ✅ Unban
              </button>
            ) : (
              <button
                onClick={() => openBanModal(user)}
                style={{
                  padding: '6px 12px',
                  background: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '600'
                }}
              >
                🚫 Ban
              </button>
            )
          )}

          {user.role !== 'admin' && (
            <button
              onClick={() => openDeleteModal(user)}
              style={{
                padding: '6px 12px',
                background: '#ef4444',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '600'
              }}
            >
              🗑️ Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // ✅ Modal Component
  const Modal = ({ show, onClose, title, children, onConfirm, confirmText, confirmColor }) => {
    if (!show) return null;

    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }} onClick={onClose}>
        <div style={{
          background: 'var(--bg-primary)',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '500px',
          width: '90%',
          border: '1px solid var(--border)'
        }} onClick={(e) => e.stopPropagation()}>
          <h3 style={{ margin: '0 0 16px 0', color: 'var(--text-primary)' }}>{title}</h3>
          {children}
          <div style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
            <button
              onClick={onClose}
              style={{
                padding: '10px 20px',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              style={{
                padding: '10px 20px',
                background: confirmColor,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ padding: '24px' }}>
        <h2>Manage Users</h2>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '20px' }}>Manage Users</h2>
      
      <input
        type="text"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: '100%',
          padding: '12px 16px',
          marginBottom: '30px',
          borderRadius: '8px',
          border: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          fontSize: '14px'
        }}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        <div style={{
          border: '2px solid #22c55e',
          borderRadius: '12px',
          padding: '20px',
          background: 'var(--bg-primary)'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px', 
            marginBottom: '20px',
            paddingBottom: '15px',
            borderBottom: '2px solid #22c55e'
          }}>
            <h3 style={{ margin: 0, color: '#22c55e' }}>👑 Admins</h3>
            <span style={{
              background: '#22c55e',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              {admins.length}
            </span>
          </div>

          {admins.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              No admins found
            </p>
          ) : (
            <div>
              {admins.map(user => <UserCard key={user._id} user={user} />)}
            </div>
          )}
        </div>

        <div style={{
          border: '2px solid #8b5cf6',
          borderRadius: '12px',
          padding: '20px',
          background: 'var(--bg-primary)'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px', 
            marginBottom: '20px',
            paddingBottom: '15px',
            borderBottom: '2px solid #8b5cf6'
          }}>
            <h3 style={{ margin: 0, color: '#8b5cf6' }}>👥 Users</h3>
            <span style={{
              background: '#8b5cf6',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              {normalUsers.length}
            </span>
          </div>

          {normalUsers.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              No users found
            </p>
          ) : (
            <div>
              {normalUsers.map(user => <UserCard key={user._id} user={user} />)}
            </div>
          )}
        </div>

      </div>

      {/* ✅ BAN MODAL */}
      <Modal
        show={showBanModal}
        onClose={() => setShowBanModal(false)}
        title={`Ban ${selectedUser?.name}?`}
        onConfirm={handleBanUser}
        confirmText="🚫 Ban User"
        confirmColor="#f59e0b"
      >
        <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
          This user will not be able to login or access the platform.
        </p>
        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-primary)', fontWeight: '600' }}>
          Reason for Ban: *
        </label>
        <textarea
          value={banReason}
          onChange={(e) => {
            setBanReason(e.target.value);
            setBanError("");
          }}
          placeholder="Enter reason for banning this user..."
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: `1px solid ${banError ? '#ef4444' : 'var(--border)'}`,
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            minHeight: '100px',
            resize: 'vertical',
            fontFamily: 'inherit'
          }}
        />
        {banError && (
          <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '8px' }}>{banError}</p>
        )}
      </Modal>

      {/* ✅ DELETE MODAL */}
      <Modal
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete User?"
        onConfirm={handleDeleteUser}
        confirmText="🗑️ Delete"
        confirmColor="#ef4444"
      >
        <p style={{ color: 'var(--text-secondary)' }}>
          Are you sure you want to permanently delete <b>{selectedUser?.name}</b>? 
          This action cannot be undone.
        </p>
      </Modal>

      {/* ✅ UNBAN MODAL */}
      <Modal
        show={showUnbanModal}
        onClose={() => setShowUnbanModal(false)}
        title="Unban User?"
        onConfirm={handleUnbanUser}
        confirmText="✅ Unban"
        confirmColor="#22c55e"
      >
        <p style={{ color: 'var(--text-secondary)' }}>
          Are you sure you want to unban <b>{selectedUser?.name}</b>? 
          They will be able to login and access the platform again.
        </p>
      </Modal>
    </div>
  );
}