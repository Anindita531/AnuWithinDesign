import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api'; // ✅ Add কর

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      console.log('🔥 User restored from localStorage:', JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // ✅ Google + Normal Login দুটোই Handle করবে
  const login = async (dataOrToken) => {
    console.log('🔥 AuthContext login:', dataOrToken);
    
    let token, userData;

    // ✅ Case 1: Google Login - Token String আসবে
    if (typeof dataOrToken === 'string') {
      token = dataOrToken;
      localStorage.setItem('token', token);

      // Backend থেকে User Fetch কর
      try {
        const res = await API.get('/auth/me');
        userData = {
          id: res.data.user._id,
          name: res.data.user.name,
          email: res.data.user.email,
          role: res.data.user.role,
          city: res.data.user.city || '',
          avatar: res.data.user.avatar || ''
        };
      } catch (err) {
        console.log('Fetch user error:', err);
        logout();
        return;
      }
    } 
    // ✅ Case 2: Normal Login - {token, user} Object আসবে
    else {
      token = dataOrToken.token;
      userData = {
        id: dataOrToken.user.id || dataOrToken.user._id,
        name: dataOrToken.user.name,
        email: dataOrToken.user.email,
        role: dataOrToken.user.role,
        city: dataOrToken.user.city || ''
      };
      localStorage.setItem('token', token);
    }
    
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    console.log('🔥 User set, role:', userData.role);
    
    // ✅ 100ms delay দিয়ে navigate কর
    setTimeout(() => {
      if (userData.role === 'admin') {
        console.log('🔥 Redirecting to /admin');
        navigate('/admin', { replace: true });
      } else {
        console.log('🔥 Redirecting to /');
        navigate('/', { replace: true });
      }
    }, 100);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login', { replace: true });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};