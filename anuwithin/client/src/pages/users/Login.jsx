import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorType, setErrorType] = useState("");
  const [showResendModal, setShowResendModal] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("");
  const [resendLoading, setResendLoading] = useState(false);

  const nav = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setErrorType("");

    try {
      const res = await API.post("/auth/login", { email, password, rememberMe });
      login(res.data);
      nav("/");
    } catch (err) {
      const data = err.response?.data;
      if (data?.banned) {
        setErrorType("banned");
        setError(`Account Banned: ${data.reason}`);
      } else if (data?.needVerification) {
        setErrorType("verify");
        setError("Please verify your email first. Check your inbox!");
      } else {
        setErrorType("normal");
        setError(data?.msg || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      await API.post('/auth/resend-verification', { email });
      setModalType("success");
      setModalMessage("Verification email sent successfully! Please check your inbox.");
      setShowResendModal(true);
    } catch (err) {
      setModalType("error");
      setModalMessage(err.response?.data?.msg || "Error sending verification email.");
      setShowResendModal(true);
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="auth-container" style={{ maxWidth: '400px', margin: '60px auto', padding: '24px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>Login</h2>

      <button
        type="button"
        onClick={() => window.location.href = 'http://localhost:5000/api/auth/google'}
        style={{
          width: '100%', padding: '12px', background: '#fff', color: '#333',
          border: '1px solid #ddd', borderRadius: '8px', fontWeight: '600',
          cursor: 'pointer', marginBottom: '16px', display: 'flex',
          alignItems: 'center', justifyContent: 'center', gap: '8px'
        }}
      >
        <img src="https://www.google.com/favicon.ico" width="18" height="18" />
        Continue with Google
      </button>

      <div style={{ textAlign: 'center', margin: '16px 0', color: 'var(--text-muted)' }}>OR</div>

      {error && (
        <div style={{
          background: errorType === 'banned'? '#ffebee' : errorType === 'verify'? '#fff3cd' : '#ffebee',
          padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px',
          border: `1px solid ${errorType === 'banned'? '#ef5350' : errorType === 'verify'? '#ffc107' : '#ef5350'}`
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{errorType === 'banned'? '🚫' : errorType === 'verify'? '📧' : '❌'}</span>
            <span>{error}</span>
          </div>
          {errorType === 'verify' && (
            <button onClick={handleResend} disabled={resendLoading} style={{
              marginTop: '12px', padding: '8px 16px', background: resendLoading? '#ccc' : '#ffc107',
              color: '#000', border: 'none', borderRadius: '6px', cursor: resendLoading? 'not-allowed' : 'pointer'
            }}>
              {resendLoading? "Sending..." : "Resend Email"}
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <div style={{ position: 'relative' }}>
          <input placeholder="Password" type={showPassword? "text" : "password"} value={password}
            onChange={(e) => setPassword(e.target.value)} required style={{ paddingRight: '40px', width: '100%' }} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
            position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
            background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '18px'
          }}>
            {showPassword? '🙈' : '👁️'}
          </button>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
          <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
          Remember me
        </label>

        <button type="submit" disabled={loading}>{loading? "Logging in..." : "Login"}</button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <p onClick={() => nav("/signup")} style={{ cursor: 'pointer', color: '#1279da' }}>New user? Signup</p>
        <p onClick={() => nav("/forgot")} style={{ cursor: 'pointer', color: '#666' }}>Forgot password?</p>
      </div>

      {showResendModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowResendModal(false)}>
          <div style={{ background: 'var(--bg-primary)', borderRadius: '12px', padding: '24px', maxWidth: '400px', width: '90%', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>{modalType === "success"? "✅" : "❌"}</div>
            <h3 style={{ margin: '0 0 12px 0', color: modalType === "success"? '#22c55e' : '#ef4444' }}>
              {modalType === "success"? "Email Sent!" : "Error"}
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>{modalMessage}</p>
            <button onClick={() => setShowResendModal(false)} style={{
              padding: '10px 24px', background: modalType === "success"? '#22c55e' : '#ef4444',
              color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'
            }}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
}