import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const nav = useNavigate();

  const getPasswordStrength = (pass) => {
    if (pass.length < 6) return { text: 'Too Short', color: '#ef4444' };
    if (pass.length < 8) return { text: 'Weak', color: '#f59e0b' };
    if (!/[A-Z]/.test(pass) ||!/[0-9]/.test(pass)) return { text: 'Medium', color: '#3b82f6' };
    return { text: 'Strong', color: '#22c55e' };
  };

  const passwordStrength = password? getPasswordStrength(password) : null;

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Please enter your name");
    if (!city.trim()) return setError("Please enter your city");
    if (password.length < 6) return setError("Password must be at least 6 characters");
    if (password!== confirmPassword) return setError("Passwords do not match");
    if (!agreedToTerms) return setError("Please agree to Terms & Conditions");

    setLoading(true);
    try {
      await API.post("/auth/signup", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        city: city.trim(),
        password,
        confirmPassword
      });
      setShowSuccessModal(true);
    } catch (err) {
      setError(err.response?.data?.msg || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container" style={{ maxWidth: '450px', margin: '60px auto', padding: '24px' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>Create Account</h2>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '14px' }}>
        Join our community of writers
      </p>

      <button type="button" onClick={() => window.location.href = 'http://localhost:5000/api/auth/google'}
        style={{ width: '100%', padding: '12px', background: '#fff', color: '#333', border: '1px solid #ddd',
          borderRadius: '8px', fontWeight: '600', cursor: 'pointer', marginBottom: '16px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <img src="https://www.google.com/favicon.ico" width="18" height="18" />
        Sign up with Google
      </button>

      <div style={{ textAlign: 'center', margin: '16px 0', color: 'var(--text-muted)' }}>OR</div>

      {error && (
        <div style={{ background: '#ffebee', padding: '12px', borderRadius: '8px', marginBottom: '16px',
          color: '#c62828', fontSize: '14px', border: '1px solid #ef5350', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>❌</span><span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <input placeholder="Full Name *" value={name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Email *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input placeholder="City *" value={city} onChange={(e) => setCity(e.target.value)} required />

        <div style={{ position: 'relative' }}>
          <input placeholder="Password * (min 6 chars)" type={showPassword? "text" : "password"} value={password}
            onChange={(e) => setPassword(e.target.value)} required style={{ paddingRight: '40px', width: '100%' }} />
          <button type="button" onClick={() => setShowPassword(!showPassword)}
            style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
              background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '18px' }}>
            {showPassword? '🙈' : '👁️'}
          </button>
        </div>

        {password && (
          <div style={{ marginTop: '-8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Strength:</span>
              <span style={{ color: passwordStrength.color, fontWeight: '600' }}>{passwordStrength.text}</span>
            </div>
            <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: passwordStrength.text === 'Strong'? '100%' : passwordStrength.text === 'Medium'? '66%' : passwordStrength.text === 'Weak'? '33%' : '10%',
                background: passwordStrength.color, transition: 'width 0.3s' }} />
            </div>
          </div>
        )}

        <div style={{ position: 'relative' }}>
          <input placeholder="Confirm Password *" type={showConfirmPassword? "text" : "password"} value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)} required style={{ paddingRight: '40px', width: '100%' }} />
          <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
              background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '18px' }}>
            {showConfirmPassword? '🙈' : '👁️'}
          </button>
        </div>

        <label style={{ display: 'flex', alignItems: 'start', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
          <input type="checkbox" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} style={{ marginTop: '2px' }} />
          <span style={{ color: 'var(--text-secondary)' }}>
            I agree to the <span style={{ color: '#1279da', textDecoration: 'underline' }}>Terms & Conditions</span> and <span style={{ color: '#1279da', textDecoration: 'underline' }}>Privacy Policy</span>
          </span>
        </label>

        <button type="submit" disabled={loading} style={{
          padding: '14px', background: loading? '#ccc' : 'linear-gradient(135deg, #f59e0b, #d97706)',
          color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '16px',
          cursor: loading? 'not-allowed' : 'pointer', opacity: loading? 0.6 : 1
        }}>
          {loading? "Creating Account..." : "Create Account"}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <p onClick={() => nav("/login")} style={{ cursor: 'pointer', color: '#1279da', fontSize: '14px' }}>
          Already have an account? Login
        </p>
      </div>

      {showSuccessModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-primary)', borderRadius: '16px', padding: '32px', maxWidth: '400px', width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📧</div>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '22px' }}>Check Your Email!</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>We've sent a verification link to:</p>
            <p style={{ color: '#1279da', fontWeight: '600', marginBottom: '20px' }}>{email}</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>
              Click the link in your email to verify your account and start writing!
            </p>
            <button onClick={() => { setShowSuccessModal(false); nav("/login"); }} style={{
              padding: '12px 32px', background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '15px', width: '100%'
            }}>Go to Login</button>
          </div>
        </div>
      )}
    </div>
  );
}