import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import PostCard from '../../components/PostCard';
import Avatar from '../../components/Avatar';
import FollowModal from '../../components/FollowModal';

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({ totalPosts: 0, totalLikes: 0, rank: 0 });
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [showFollowModal, setShowFollowModal] = useState(false);
  const [modalType, setModalType] = useState('followers');

  // ✅ FIX 1: currentUser.id dependency Add কর - এটা Important
  useEffect(() => {
    if (userId && userId!== 'undefined' && userId!== 'null') {
      fetchProfile();
    } else {
      console.error('Invalid userId:', userId);
      setLoading(false);
      setProfile(null);
    }
  }, [userId, currentUser?.id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      // ✅ 1. User Info আন - Populate সহ
      const userRes = await API.get(`/auth/user/${userId}`);
      const userInfo = userRes?.data;

      if (!userInfo) {
        setProfile(null);
        return;
      }

      // ✅ 2. Posts আন
      const res = await API.get(`/posts/user/${userId}`).catch(() => ({ data: { posts: [] } }));
      const userPosts = res.data.posts || [];

      const totalLikes = userPosts.reduce((sum, p) => sum + (p.likes || 0), 0);

      // ✅ 3. Rank শুধু Non-Admin এর জন্য
      let userRank = 0;
      if (userInfo.role!== 'admin') {
        const leaderboardRes = await API.get('/users/leaderboard?limit=100').catch(() => null);
        const allUsers = leaderboardRes?.data?.users || [];
        const rankIndex = allUsers.findIndex(u => u._id === userId);
        userRank = rankIndex >= 0? rankIndex + 1 : 0;
      }

      // ✅ 4. Follow Status Check - currentUser.id Use কর
      if (currentUser && String(currentUser.id)!== String(userId)) {
        const followersList = userInfo.followers || [];
        console.log('🔥 Followers List:', followersList);
        console.log('🔥 Current User ID:', currentUser.id);
        
        const isFollowed = followersList.some(f => {
          const followerId = String(typeof f === 'object' && f!== null? f._id : f);
          console.log('🔥 Comparing:', followerId, '===', currentUser.id);
          return followerId === String(currentUser.id);
        });
        
        console.log('🔥 Is Following:', isFollowed);
        setIsFollowing(isFollowed);
      } else {
        setIsFollowing(false);
      }

      setProfile(userInfo);
      setPosts(userPosts);
      setStats({
        totalPosts: userPosts.length,
        totalLikes,
        rank: userRank
      });

    } catch (err) {
      console.error('Profile fetch error:', err);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FIX 2: Follow Handler - currentUser.id Use কর
  const handleFollow = async () => {
    if (!currentUser) {
      alert('Please login to follow');
      navigate('/login');
      return;
    }

    console.log('🔥 Frontend userId:', userId);
    console.log('🔥 Frontend currentUser:', currentUser?.id);

    setFollowLoading(true);
    try {
      const res = await API.post(`/users/${userId}/follow`);

      // ✅ Backend থেকে Updated Target User Data Use কর
      if (res.data.targetUser) {
        setProfile(res.data.targetUser);
        const updatedFollowers = res.data.targetUser.followers || [];
        const stillFollowing = updatedFollowers.some(f => {
          const followerId = String(typeof f === 'object' && f!== null? f._id : f);
          return followerId === String(currentUser.id);
        });
        setIsFollowing(stillFollowing);
      } else {
        // ✅ Fallback: Manual Update
        setIsFollowing(res.data.following);
        setProfile(prev => ({
        ...prev,
          followers: res.data.following
          ? [...(prev.followers || []), currentUser.id]
            : (prev.followers || []).filter(id => {
                const followerId = String(typeof id === 'object'? id._id : id);
                return followerId!== String(currentUser.id);
              })
        }));
      }

      // ✅ Global Event Fire কর - Feed Refresh এর জন্য
      window.dispatchEvent(new Event('follow-updated'));

    } catch (err) {
      console.error('Follow error:', err);
      console.log('🔥 Full Error:', err.response?.data);
      alert(err.response?.data?.msg || 'Failed to follow/unfollow');
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏳</div>
        Loading profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>👤</div>
        <p>User not found</p>
        <button onClick={() => navigate('/')} style={{
          marginTop: '16px',
          padding: '10px 20px',
          background: '#8b5cf6',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: '600'
        }}>
          Go Home
        </button>
      </div>
    );
  }

  const isAdmin = profile.role === 'admin';
  // ✅ FIX 3: currentUser.id Use কর + String() Wrap
  const isOwnProfile = String(currentUser?.id) === String(userId);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      <button onClick={() => navigate(-1)} style={{
        background: 'transparent',
        border: 'none',
        fontSize: '24px',
        marginBottom: '16px',
        cursor: 'pointer',
        color: 'var(--text-primary)'
      }}>
        ← Back
      </button>

      {isAdmin && (
        <div style={{
          background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
          padding: '14px',
          borderRadius: '12px',
          marginBottom: '16px',
          textAlign: 'center',
          color: 'white',
          fontWeight: '700',
          boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
        }}>
          👑 Community Admin - Inspiring the Community
        </div>
      )}

      <div style={{
        background: 'var(--bg-secondary)',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '24px',
        border: '1px solid var(--border)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <Avatar name={profile.name} photo={profile.avatar} size={80} />
          <div style={{ flex: 1 }}>
            <h1 style={{
              margin: 0,
              fontSize: '28px',
              fontWeight: '700',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              {profile.name}
              {isAdmin && <span style={{ fontSize: '20px' }}>👑</span>}
            </h1>
            {profile.city && (
              <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0', fontSize: '15px' }}>
                📍 {profile.city}
              </p>
            )}
          </div>

          {!isOwnProfile && currentUser && (
            <button
              onClick={handleFollow}
              disabled={followLoading}
              style={{
                background: isFollowing? 'var(--border)' : '#8b5cf6',
                color: isFollowing? 'var(--text-primary)' : 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: followLoading? 'not-allowed' : 'pointer',
                opacity: followLoading? 0.6 : 1
              }}
            >
              {followLoading? '...' : isFollowing? '✓ Following' : '+ Follow'}
            </button>
          )}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isAdmin? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
          gap: '16px',
          textAlign: 'center'
        }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6' }}>{stats.totalPosts}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>Posts</div>
          </div>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', padding: '16px' }}>
            <div style={{ fontSize: '28px', fontWeight: '700', color: '#f59e0b' }}>{stats.totalLikes}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>Likes</div>
          </div>

          {!isAdmin && stats.rank > 0 && (
            <div style={{ background: 'rgba(34, 197, 94, 0.1)', borderRadius: '12px', padding: '16px' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#22c55e' }}>
                #{stats.rank}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>Rank</div>
            </div>
          )}
        </div>

        <div style={{
          display: 'flex',
          gap: '24px',
          marginTop: '16px',
          paddingTop: '16px',
          borderTop: '1px solid var(--border)',
          justifyContent: 'center'
        }}>
          <div
            onClick={() => {
              setModalType('followers');
              setShowFollowModal(true);
            }}
            style={{
              textAlign: 'center',
              cursor: 'pointer',
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)' }}>
              {profile.followers?.length || 0}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Followers</div>
          </div>

          <div
            onClick={() => {
              setModalType('following');
              setShowFollowModal(true);
            }}
            style={{
              textAlign: 'center',
              cursor: 'pointer',
              padding: '8px 16px',
              borderRadius: '8px',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)' }}>
              {profile.following?.length || 0}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Following</div>
          </div>
        </div>
      </div>

      <h2 style={{ marginBottom: '16px', fontSize: '20px', fontWeight: '700', color: 'var(--text-primary)' }}>
        Posts ({posts.length})
      </h2>

      <div style={{ display: 'grid', gap: '16px' }}>
        {posts.map(post => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>

      {posts.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: 'var(--text-muted)',
          background: 'var(--bg-secondary)',
          borderRadius: '12px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📝</div>
          <p style={{ fontSize: '16px' }}>No posts yet</p>
        </div>
      )}

      {showFollowModal && (
        <FollowModal
          userId={userId}
          type={modalType}
          onClose={() => setShowFollowModal(false)}
        />
      )}
    </div>
  );
}