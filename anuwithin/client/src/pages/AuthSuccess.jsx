import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleGoogleAuth = async () => {
      try {
        const token = searchParams.get('token');

        if (!token) {
          setError('No token received');
          setTimeout(() => navigate('/login'), 2000);
          return;
        }

        // ✅ শুধু Token Pass কর
        await login(token);

      } catch (err) {
        console.log('Google auth error:', err);
        setError('Login failed. Redirecting...');
        setTimeout(() => navigate('/login'), 2000);
      }
    };

    handleGoogleAuth();
  }, );

  if (error) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{ fontSize: '50px' }}>❌</div>
        <h2 style={{ color: 'var(--text-primary)' }}>{error}</h2>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      flexDirection: 'column',
      gap: '20px'
    }}>
      <div style={{ fontSize: '50px' }}>🔄</div>
      <h2 style={{ color: 'var(--text-primary)' }}>Logging you in...</h2>
      <p style={{ color: 'var(--text-muted)' }}>Please wait</p>
    </div>
  );
}