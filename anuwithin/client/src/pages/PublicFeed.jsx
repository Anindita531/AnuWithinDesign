import { useEffect, useState, useRef } from "react";
import API from "../services/api";
import { isLoggedIn } from "../utils/auth";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useInView } from 'react-intersection-observer';
import Avatar from "../components/Avatar";

export default function PublicFeed() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('following');
  const [selectedImage, setSelectedImage] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const tabsRef = useRef(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 480);
  const [dailyPost, setDailyPost] = useState(null);

  const { ref: loadMoreRef, inView } = useInView({ threshold: 0, rootMargin: '100px' });

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const [following, setFollowing] = useState([]);
  const [followingPage, setFollowingPage] = useState(1);
  const [followingHasMore, setFollowingHasMore] = useState(true);
  const [followingLoading, setFollowingLoading] = useState(false);

  const [quotes, setQuotes] = useState([]);
  const [quotesPage, setQuotesPage] = useState(1);
  const [quotesHasMore, setQuotesHasMore] = useState(true);
  const [quotesLoading, setQuotesLoading] = useState(false);

  const [poems, setPoems] = useState([]);
  const [poemsPage, setPoemsPage] = useState(1);
  const [poemsHasMore, setPoemsHasMore] = useState(true);
  const [poemsLoading, setPoemsLoading] = useState(false);

  const [shayeris, setShayeris] = useState([]);
  const [shayerisPage, setShayerisPage] = useState(1);
  const [shayerisHasMore, setShayerisHasMore] = useState(true);
  const [shayerisLoading, setShayerisLoading] = useState(false);

  const [funny, setFunny] = useState([]);
  const [funnyPage, setFunnyPage] = useState(1);
  const [funnyHasMore, setFunnyHasMore] = useState(true);
  const [funnyLoading, setFunnyLoading] = useState(false);

  const [meme, setMeme] = useState([]);
  const [memePage, setMemePage] = useState(1);
  const [memeHasMore, setMemeHasMore] = useState(true);
  const [memeLoading, setMemeLoading] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 480);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ✅ Fetch Daily Motivation
  useEffect(() => {
    const fetchDailyPost = async () => {
      try {
        const res = await API.get('/posts/public?isDailyMotivation=true&limit=1&sort=-publishedAt');
        if (res.data.posts.length > 0) {
          setDailyPost(res.data.posts[0]);
        }
      } catch (err) {
        console.log('Daily post fetch error:', err);
      }
    };
    fetchDailyPost();
  }, []);

  useEffect(() => {
    const typeFromUrl = searchParams.get('type');
    if (typeFromUrl && ['following', 'quotes', 'poems', 'shayeris', 'funny', 'meme'].includes(typeFromUrl)) {
      setActiveTab(typeFromUrl);
    } else if (user) {
      setActiveTab('following');
      setSearchParams({ type: 'following' });
    } else {
      setActiveTab('quotes');
    }
  }, [searchParams, user]);

  useEffect(() => {
    if (tabsRef.current) {
      const activeBtn = tabsRef.current.querySelector(`button[data-tab="${activeTab}"]`);
      if (activeBtn) {
        activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        handleSearch();
      } else if (isSearching) {
        setIsSearching(false);
        resetAndFetch(activeTab);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const { hasMore, loading } = getCurrentData();
    if (inView && hasMore &&!loading &&!isSearching) {
      loadMore();
    }
  }, [inView]);

  useEffect(() => {
    const handleFollowUpdate = () => {
      console.log('🔄 Follow updated, refreshing Following feed...');
      setFollowingPage(1);
      fetchPostsByType('following', 1);
    };

    window.addEventListener('follow-updated', handleFollowUpdate);
    return () => window.removeEventListener('follow-updated', handleFollowUpdate);
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setIsSearching(false);
      resetAndFetch(activeTab);
      return;
    }

    try {
      setIsSearching(true);
      setActiveLoading(true);

      const endpoint = activeTab === 'following'? '/posts/following' : `/posts/public?type=${activeTab}`;
      const res = await API.get(`${endpoint}&q=${searchQuery}`);

      const setters = {
        following: [setFollowing, setFollowingHasMore],
        quotes: [setQuotes, setQuotesHasMore],
        poems: [setPoems, setPoemsHasMore],
        shayeris: [setShayeris, setShayerisHasMore],
        funny: [setFunny, setFunnyHasMore],
        meme: [setMeme, setMemeHasMore]
      };

      const [setData, setHasMore] = setters[activeTab];
      setData(res.data.posts);
      setHasMore(false);
    } catch (err) {
      console.log('Search error:', err);
    } finally {
      setActiveLoading(false);
    }
  };

  const fetchPostsByType = async (type, pageNum) => {
    const setters = {
      following: [setFollowing, setFollowingHasMore, setFollowingLoading, followingLoading],
      quotes: [setQuotes, setQuotesHasMore, setQuotesLoading, quotesLoading],
      poems: [setPoems, setPoemsHasMore, setPoemsLoading, poemsLoading],
      shayeris: [setShayeris, setShayerisHasMore, setShayerisLoading, shayerisLoading],
      funny: [setFunny, setFunnyHasMore, setFunnyLoading, funnyLoading],
      meme: [setMeme, setMemeHasMore, setMemeLoading, memeLoading]
    };

    const [setData, setHasMore, setLoadingState, currentLoading] = setters[type];

    if (currentLoading) return;

    try {
      setLoadingState(true);

      const endpoint = type === 'following'
      ? `/posts/following?page=${pageNum}&limit=5`
        : `/posts/public?type=${type}&page=${pageNum}&limit=5`;

      const res = await API.get(endpoint);
      console.log(`✅ ${type} loaded:`, res.data.posts.length, 'posts');

      if (pageNum === 1) {
        setData(res.data.posts);
      } else {
        setData(prev => [...prev,...res.data.posts]);
      }
      setHasMore(res.data.hasMore);
    } catch (err) {
      console.log(`${type} feed error:`, err);
      if (type === 'following' && err.response?.status === 401) {
        setShowLoginModal(true);
      }
    } finally {
      setLoadingState(false);
    }
  };

  const resetAndFetch = (type) => {
    const pages = {
      following: setFollowingPage,
      quotes: setQuotesPage,
      poems: setPoemsPage,
      shayeris: setShayerisPage,
      funny: setFunnyPage,
      meme: setMemePage
    };
    pages[type](1);
    fetchPostsByType(type, 1);
  };

  useEffect(() => {
    if (isSearching) return;

    const dataMap = {
      following: following,
      quotes: quotes,
      poems: poems,
      shayeris: shayeris,
      funny: funny,
      meme: meme
    };

    if (dataMap[activeTab].length === 0) {
      fetchPostsByType(activeTab, 1);
    }
  }, [activeTab]);

  const loadMore = () => {
    if (isSearching) return;

    const pages = {
      following: [followingPage, setFollowingPage],
      quotes: [quotesPage, setQuotesPage],
      poems: [poemsPage, setPoemsPage],
      shayeris: [shayerisPage, setShayerisPage],
      funny: [funnyPage, setFunnyPage],
      meme: [memePage, setMemePage]
    };

    const [currentPage, setPage] = pages[activeTab];
    const nextPage = currentPage + 1;
    setPage(nextPage);
    fetchPostsByType(activeTab, nextPage);
  };

  const handlePostUpdate = (type, data) => {
    if (type === 'refresh-following') {
      setFollowingPage(1);
      fetchPostsByType('following', 1);
    } else {
      const updatePostData = (posts) =>
        posts.map(p => p._id === type? {...p,...data } : p);

      setFollowing(prev => updatePostData(prev));
      setQuotes(prev => updatePostData(prev));
      setPoems(prev => updatePostData(prev));
      setShayeris(prev => updatePostData(prev));
      setFunny(prev => updatePostData(prev));
      setMeme(prev => updatePostData(prev));

      if (dailyPost?._id === type) {
        setDailyPost(prev => ({...prev,...data }));
      }
    }
  };

  const handleReaction = async (postId, action, isGuest = false) => {
    if (!isLoggedIn()) {
      setShowLoginModal(true);
      return;
    }

    const posts = getCurrentData().posts;
    const post = posts.find(p => p._id === postId) || (dailyPost?._id === postId? dailyPost : null);
    if (!post) return;

    const oldReaction = post.userReaction;
    const oldLikes = post.likes || 0;
    const oldDislikes = post.dislikes || 0;

    let newLikes = oldLikes;
    let newDislikes = oldDislikes;
    let newReaction = action;

    if (oldReaction === action) {
      newReaction = null;
      if (action === 'like') newLikes--;
      if (action === 'dislike') newDislikes--;
    } else {
      if (oldReaction === 'like') newLikes--;
      if (oldReaction === 'dislike') newDislikes--;
      if (action === 'like') newLikes++;
      if (action === 'dislike') newDislikes++;
    }

    handlePostUpdate(postId, {
      likes: newLikes,
      dislikes: newDislikes,
      userReaction: newReaction
    });

    try {
      const endpoint = isGuest? `/posts/guest/${postId}/react` : `/posts/${postId}/react`;
      const res = await API.post(endpoint, { action });
      handlePostUpdate(postId, res.data);
    } catch (err) {
      console.log('Reaction error:', err);
      handlePostUpdate(postId, {
        likes: oldLikes,
        dislikes: oldDislikes,
        userReaction: oldReaction
      });
    }
  };

  const setActiveLoading = (state) => {
    const loaders = {
      following: setFollowingLoading,
      quotes: setQuotesLoading,
      poems: setPoemsLoading,
      shayeris: setShayerisLoading,
      funny: setFunnyLoading,
      meme: setMemeLoading
    };
    loaders[activeTab](state);
  };

  const PostSkeleton = () => (
    <div style={{
      border: '1px solid var(--border)',
      padding: isMobile? '16px' : '20px',
      borderRadius: '12px',
      background: 'var(--bg-secondary)',
      marginBottom: isMobile? '12px' : '16px'
    }}>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-tertiary)' }} className="shimmer" />
        <div style={{ flex: 1 }}>
          <div style={{ width: '120px', height: '16px', background: 'var(--bg-tertiary)', borderRadius: '4px', marginBottom: '8px' }} className="shimmer" />
          <div style={{ width: '80px', height: '12px', background: 'var(--bg-tertiary)', borderRadius: '4px' }} className="shimmer" />
        </div>
      </div>
      <div style={{ width: '70%', height: '20px', background: 'var(--bg-tertiary)', borderRadius: '4px', marginBottom: '12px' }} className="shimmer" />
      <div style={{ width: '100%', height: '60px', background: 'var(--bg-tertiary)', borderRadius: '4px', marginBottom: '16px' }} className="shimmer" />
      <div style={{ display: 'flex', gap: '12px' }}>
        <div style={{ width: '80px', height: '36px', background: 'var(--bg-tertiary)', borderRadius: '8px' }} className="shimmer" />
        <div style={{ width: '80px', height: '36px', background: 'var(--bg-tertiary)', borderRadius: '8px' }} className="shimmer" />
      </div>
    </div>
  );

  const PostCard = ({ post, onUpdate }) => {
    const [isFollowingAuthor, setIsFollowingAuthor] = useState(false);
    const [followLoading, setFollowLoading] = useState(false);

    const getUserId = (userObj) => {
      if (!userObj) return null;
      if (typeof userObj === 'object') return userObj._id || userObj.id;
      return userObj;
    };

    const currentUserId = getUserId(user);
    const postUserId = getUserId(post.userId) || getUserId(post.author);
    const author = post.isGuest
    ? { name: post.name || post.guestName || 'Anonymous', city: post.city }
      : post.author?.userId || post.author;

    const authorId = post.isGuest
    ? null
      : post.author?.userId?._id || post.author?.userId || post.author?._id || post.author;

    const isAuthorAdmin = author?.role === 'admin';
    const isOwnPost = currentUserId && postUserId && currentUserId.toString() === postUserId.toString();

    useEffect(() => {
      if (user && authorId &&!post.isGuest &&!isOwnPost) {
        const fetchFollowStatus = async () => {
          try {
            const res = await API.get(`/auth/user/${authorId}`);
            const followersList = res.data.followers || [];

            const isFollowed = followersList.some(f => {
              const followerId = String(typeof f === 'object' && f!== null? f._id : f);
              return followerId === String(user.id);
            });

            setIsFollowingAuthor(isFollowed);
          } catch {
            setIsFollowingAuthor(false);
          }
        };
        fetchFollowStatus();
      }
    }, [authorId, user?.id, isOwnPost, post.isGuest]);

    const handleFollowAuthor = async (e) => {
      e.stopPropagation();
      if (!user) {
        navigate('/login');
        return;
      }

      setFollowLoading(true);
      try {
        const res = await API.post(`/users/${authorId}/follow`);

        if (res.data.targetUser) {
          const updatedFollowers = res.data.targetUser.followers || [];
          const stillFollowing = updatedFollowers.some(f => {
            const followerId = String(typeof f === 'object' && f!== null? f._id : f);
            return followerId === String(user.id);
          });
          setIsFollowingAuthor(stillFollowing);
        } else {
          setIsFollowingAuthor(res.data.following);
        }

        if (onUpdate) onUpdate('refresh-following');
        window.dispatchEvent(new Event('follow-updated'));

      } catch (err) {
        console.error('Follow error:', err);
      } finally {
        setFollowLoading(false);
      }
    };

    const goToProfile = (e) => {
      e.stopPropagation();
      if (authorId &&!post.isGuest) {
        navigate(`/profile/${authorId}`);
      }
    };

    return (
      <div style={{
        border: '1px solid var(--border)',
        padding: isMobile? '16px' : '20px',
        borderRadius: '12px',
        background: 'var(--bg-secondary)',
        marginBottom: isMobile? '12px' : '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div onClick={goToProfile} style={{ cursor: authorId &&!post.isGuest? 'pointer' : 'default' }}>
            <Avatar name={author?.name} photo={author?.avatar} size={isMobile? 36 : 40} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <p onClick={goToProfile} style={{
              fontWeight: '600',
              margin: 0,
              color: 'var(--text-primary)',
              cursor: authorId &&!post.isGuest? 'pointer' : 'default',
              textDecoration: authorId &&!post.isGuest? 'underline' : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              flexWrap: 'wrap',
              fontSize: isMobile? '14px' : '15px'
            }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {author?.name || 'Anonymous'}
              </span>
              {isAuthorAdmin && <span title="Community Admin" style={{ fontSize: '13px' }}>👑</span>}

              {user &&!post.isGuest &&!isOwnPost && (
                <button
                  onClick={handleFollowAuthor}
                  disabled={followLoading}
                  style={{
                    background: isFollowingAuthor? 'var(--bg-tertiary)' : '#8b5cf6',
                    color: isFollowingAuthor? 'var(--text-primary)' : 'white',
                    border: 'none',
                    padding: isMobile? '3px 10px' : '4px 12px',
                    borderRadius: '12px',
                    fontSize: isMobile? '11px' : '12px',
                    fontWeight: '600',
                    cursor: followLoading? 'not-allowed' : 'pointer',
                    opacity: followLoading? 0.6 : 1,
                    transition: 'all 0.2s',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {followLoading? '...' : isFollowingAuthor? '✓' : '+'}
                </button>
              )}
            </p>
            <p style={{ fontSize: isMobile? '11px' : '12px', color: 'var(--text-muted)', margin: 0 }}>
              {new Date(post.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
              {isAuthorAdmin && <span style={{ marginLeft: '6px', color: '#f59e0b', fontWeight: '600' }}>• Admin</span>}
              {post.isDailyMotivation && <span style={{ marginLeft: '6px', color: '#8b5cf6', fontWeight: '600' }}>• Daily</span>}
            </p>
          </div>

          <span style={{
            padding: isMobile? '3px 10px' : '4px 12px',
            borderRadius: '12px',
            fontSize: isMobile? '11px' : '12px',
            fontWeight: '600',
            background: '#8b5cf6',
            color: 'white',
            whiteSpace: 'nowrap'
          }}>
            {post.type}
          </span>
        </div>

        <h3 style={{
          margin: '0 0 12px 0',
          color: 'var(--text-primary)',
          fontSize: isMobile? '16px' : '18px',
          lineHeight: '1.4'
        }}>
          {post.title}
        </h3>

        {post.image && (
          <div style={{ marginBottom: '16px' }}>
            <img
              src={`${import.meta.env.VITE_API_URL || 'https://anu-within.onrender.com/api'}${post.image}`}
              alt={post.title}
              onClick={() => setSelectedImage(post.image)}
              style={{
                width: '100%',
                maxHeight: isMobile? '200px' : '250px',
                objectFit: 'cover',
                borderRadius: '12px',
                cursor: 'pointer',
                border: '1px solid var(--border)'
              }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        )}

        {post.content!== "Image Post" && (
          <p style={{
            margin: '0 0 16px 0',
            color: 'var(--text-secondary)',
            whiteSpace: 'pre-wrap',
            lineHeight: '1.6',
            fontSize: isMobile? '14px' : '15px'
          }}>
            {post.content}
          </p>
        )}

        {post.explanation && (
          <p style={{
            margin: '0 0 16px 0',
            color: 'var(--text-muted)',
            fontSize: isMobile? '12px' : '13px',
            fontStyle: 'italic',
            lineHeight: '1.5',
            paddingLeft: '12px',
            borderLeft: '3px solid var(--border)'
          }}>
            {post.explanation}
          </p>
        )}

        {post.tags && post.tags.length > 0 && (
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
            {post.tags.map((tag, idx) => (
              <span
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/feed?search=${tag}`);
                }}
                style={{
                  background: 'rgba(139, 92, 246, 0.1)',
                  color: '#8b5cf6',
                  padding: isMobile? '3px 8px' : '4px 10px',
                  borderRadius: '12px',
                  fontSize: isMobile? '11px' : '12px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '16px',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--border)'
        }}>
          <button
            onClick={() => handleReaction(post._id, 'like', post.isGuest)}
            style={{
              background: post.userReaction === 'like'? 'rgba(34, 197, 94, 0.2)' : 'transparent',
              border: `1px solid ${post.userReaction === 'like'? '#22c55e' : 'var(--border)'}`,
              color: post.userReaction === 'like'? '#22c55e' : 'var(--text-secondary)',
              padding: isMobile? '6px 14px' : '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: isMobile? '13px' : '14px',
              fontWeight: '600',
              transition: 'all 0.2s'
            }}
          >
            👍 {post.likes || 0}
          </button>

          <button
            onClick={() => handleReaction(post._id, 'dislike', post.isGuest)}
            style={{
              background: post.userReaction === 'dislike'? 'rgba(239, 68, 68, 0.2)' : 'transparent',
              border: `1px solid ${post.userReaction === 'dislike'? '#ef4444' : 'var(--border)'}`,
              color: post.userReaction === 'dislike'? '#ef4444' : 'var(--text-secondary)',
              padding: isMobile? '6px 14px' : '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: isMobile? '13px' : '14px',
              fontWeight: '600',
              transition: 'all 0.2s'
            }}
          >
            👎 {post.dislikes || 0}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <small style={{ color: 'var(--text-muted)', fontSize: isMobile? '11px' : '12px' }}>
            By: {isOwnPost? (
              <span style={{ color: '#22c55e', fontWeight: '700' }}>You ✨</span>
            ) : (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  const userId = getUserId(post.author?.userId || post.author);
                  if (userId) navigate(`/profile/${userId}`);
                }}
                style={{
                  color: '#1279da',
                  cursor: post.author?.userId? 'pointer' : 'default',
                  textDecoration: post.author?.userId? 'underline' : 'none'
                }}
              >
                {post.name || post.author?.name || "Anonymous"}
              </span>
            )}
            {post.city && `, ${post.city}`}
          </small>
        </div>
      </div>
    );
  };

  const ImageModal = () => {
    if (!selectedImage) return null;
    return (
      <div
        onClick={() => setSelectedImage(null)}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}
      >
        <button
          onClick={() => setSelectedImage(null)}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            border: '2px solid white',
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            cursor: 'pointer',
            fontSize: '28px'
          }}
        >
          ×
        </button>
        <img
          src={`${import.meta.env.VITE_API_URL || 'https://anu-within.onrender.com/api'}${selectedImage}`}
          alt="Full view"
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: '90%',
            maxHeight: '90vh',
            objectFit: 'contain',
            borderRadius: '12px'
          }}
        />
      </div>
    );
  };

  const LoginModal = () => {
    if (!showLoginModal) return null;
    return (
      <div
        onClick={() => setShowLoginModal(false)}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: 'var(--bg-primary)',
            borderRadius: '16px',
            padding: isMobile? '24px' : '32px',
            maxWidth: '400px',
            width: '100%',
            border: '1px solid var(--border)',
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: isMobile? '40px' : '48px', marginBottom: '16px' }}>🔒</div>
          <h3 style={{ margin: '0 0 12px 0', fontSize: isMobile? '18px' : '20px' }}>Login Required</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: isMobile? '14px' : '15px' }}>
            Please login to view Following feed!
          </p>
          <button
            onClick={() => {
              setShowLoginModal(false);
              navigate('/login');
            }}
            style={{
              padding: isMobile? '10px 20px' : '12px 24px',
              background: '#22c55e',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: isMobile? '14px' : '15px'
            }}
          >
            Login Now
          </button>
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'following', label: '👥 Following', color: '#22c55e', requireAuth: true },
    { id: 'quotes', label: '💬 Quotes', color: '#f59e0b' },
    { id: 'poems', label: '📝 Poems', color: '#8b5cf6' },
    { id: 'shayeris', label: '✨ Shayeris', color: '#ec4899' },
    { id: 'funny', label: '😂 Funny', color: '#f59e0b' },
    { id: 'meme', label: '🤣 Meme', color: '#ef4444' }
  ];

  const getCurrentData = () => {
    const data = {
      following: { posts: following, hasMore: followingHasMore, loading: followingLoading },
      quotes: { posts: quotes, hasMore: quotesHasMore, loading: quotesLoading },
      poems: { posts: poems, hasMore: poemsHasMore, loading: poemsLoading },
      shayeris: { posts: shayeris, hasMore: shayerisHasMore, loading: shayerisLoading },
      funny: { posts: funny, hasMore: funnyHasMore, loading: funnyLoading },
      meme: { posts: meme, hasMore: memeHasMore, loading: memeLoading }
    };
    return data[activeTab];
  };

  const { posts, hasMore, loading } = getCurrentData();

  return (
    <>
      <div style={{
        padding: isMobile? '16px 12px' : '24px',
        maxWidth: '900px',
        margin: '0 auto'
      }}>

        {/* ✅ Daily Motivation Banner */}
        {dailyPost && (
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: isMobile? '16px' : '20px',
            borderRadius: '12px',
            marginBottom: '20px',
            color: 'white',
            boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
          }}>
            <div style={{
              fontSize: '11px',
              opacity: 0.9,
              marginBottom: '8px',
              fontWeight: '600',
              letterSpacing: '1px'
            }}>
              ✨ TODAY'S MOTIVATION • {dailyPost.type.toUpperCase()}
            </div>
            <h3 style={{
              margin: '0 0 8px 0',
              fontSize: isMobile? '18px' : '20px',
              fontWeight: '700'
            }}>
              {dailyPost.title}
            </h3>
            <p style={{
              margin: 0,
              fontSize: isMobile? '14px' : '15px',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              opacity: 0.95
            }}>
              {dailyPost.content}
            </p>
            {dailyPost.explanation && (
              <p style={{
                margin: '12px 0 0 0',
                fontSize: '13px',
                fontStyle: 'italic',
                opacity: 0.85,
                paddingTop: '12px',
                borderTop: '1px solid rgba(255,255,255,0.2)'
              }}>
                {dailyPost.explanation}
              </p>
            )}
            <div style={{
              marginTop: '12px',
              display: 'flex',
              gap: '10px'
            }}>
              <button
                onClick={() => handleReaction(dailyPost._id, 'like', dailyPost.isGuest)}
                style={{
                  background: dailyPost.userReaction === 'like'? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '600'
                }}
              >
                👍 {dailyPost.likes || 0}
              </button>
            </div>
          </div>
        )}

        <h2 style={{
          marginBottom: isMobile? '16px' : '20px',
          textAlign: 'center',
          fontSize: isMobile? '20px' : '24px'
        }}>
          Public Posts
        </h2>

        {/* ✅ Search Bar */}
        <div style={{
          marginBottom: isMobile? '12px' : '20px',
          display: 'flex',
          gap: '8px',
          flexDirection: isMobile? 'column' : 'row'
        }}>
          <input
            type="text"
            placeholder="Search posts... 🔍"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              minWidth: '200px',
              padding: isMobile? '10px 14px' : '12px 16px',
              borderRadius: '12px',
              border: '2px solid var(--border)',
              fontSize: '15px',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              width: '100%'
            }}
          />
          {isSearching && (
            <button
              onClick={() => {
                setSearchQuery('');
                setIsSearching(false);
                resetAndFetch(activeTab);
              }}
              style={{
                padding: isMobile? '10px 20px' : '12px 24px',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',                color: 'var(--text-primary)',
                fontWeight: '600',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Clear
            </button>
          )}
        </div>

        {/* ✅ Scrollable Tabs */}
        <div style={{
          marginBottom: isMobile? '16px' : '24px',
          position: 'sticky',
          top: isMobile? '56px' : '60px',
          zIndex: 100,
          background: 'var(--bg-primary)',
          paddingTop: '8px',
          paddingBottom: '4px',
          marginLeft: isMobile? '-12px' : '0',
          marginRight: isMobile? '-12px' : '0',
          paddingLeft: isMobile? '12px' : '0',
          paddingRight: isMobile? '12px' : '0'
        }}>
          <div
            ref={tabsRef}
            style={{
              display: 'flex',
              gap: isMobile? '6px' : '10px',
              overflowX: 'auto',
              padding: isMobile? '6px 4px 10px 4px' : '8px 4px 12px 4px',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch',
              scrollSnapType: 'x proximity'
            }}
            className="hide-scrollbar"
          >
            {tabs.map(tab => {
              if (tab.requireAuth &&!user) return null;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  data-tab={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchParams({ type: tab.id });
                    setIsSearching(false);
                    setSearchQuery('');
                  }}
                  style={{
                    padding: isMobile? '8px 14px' : '10px 18px',
                    border: `2px solid ${isActive? tab.color : 'var(--border)'}`,
                    background: isActive? tab.color : 'var(--bg-secondary)',
                    color: isActive? 'white' : 'var(--text-primary)',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: isMobile? '12px' : '14px',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease',
                    boxShadow: isActive? `0 2px 8px ${tab.color}40` : 'none',
                    transform: isActive? 'scale(1.02)' : 'scale(1)',
                    flexShrink: 0,
                    scrollSnapAlign: 'center',
                    minWidth: 'fit-content'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{
            position: 'absolute',
            right: 0,
            top: '8px',
            bottom: isMobile? '10px' : '12px',
            width: isMobile? '40px' : '60px',
            background: 'linear-gradient(to left, var(--bg-primary) 20%, transparent)',
            pointerEvents: 'none'
          }} />
        </div>

        <style>{`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
          .shimmer {
            background: linear-gradient(90deg, var(--bg-tertiary) 25%, var(--bg-secondary) 50%, var(--bg-tertiary) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
          }
        `}</style>

        {posts.length ===0 &&!loading? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📭</div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>
              {isSearching? 'No posts found' : activeTab === 'following'? 'Follow People to See Posts' : `No ${activeTab} Yet`}
            </h3>
            <p style={{ color: 'var(--text-muted)' }}>
              {isSearching? 'Try different keywords' : activeTab === 'following'? 'Start following creators to see their posts here' : 'Be the first to post!'}
            </p>
          </div>
        ) : (
          <>
            <div>
              {loading && posts.length === 0? (
                <>
                  <PostSkeleton />
                  <PostSkeleton />
                  <PostSkeleton />
                </>
              ) : (
                posts.map(post => (
                  <PostCard key={post._id} post={post} onUpdate={handlePostUpdate} />
                ))
              )}
            </div>

            {hasMore &&!isSearching && <div ref={loadMoreRef} style={{ height: '20px' }} />}
            {loading && posts.length > 0 && <PostSkeleton />}
          </>
        )}
      </div>

      <ImageModal />
      <LoginModal />
    </>
  );
}