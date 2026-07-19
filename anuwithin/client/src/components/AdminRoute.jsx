// components/AdminRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  console.log('🔥 AdminRoute check:', { user, loading }); // ✅ Debug log

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
  }
  
  // ✅ Token না থাকলে Login এ পাঠা
  if (!user) {
    console.log('❌ No user, redirecting to /login');
    return <Navigate to="/login" replace />;
  }

  // ✅ Admin না হলে Home এ পাঠা
  if (user.role !== 'admin') {
    console.log('❌ Not admin, redirecting to /');
    return <Navigate to="/" replace />;
  }

  console.log('✅ Admin verified, showing admin panel');
  return children;
}