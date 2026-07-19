import { useState } from "react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [resetPasswordModal,setResetPasswordEmail]=useState("");
  const sendLink = () => {
    alert("Reset link sent (backend needed)");
  };

  return (
    <div className="auth-container">
      <h2>Reset Password</h2>

      <input
        placeholder="Enter email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <button onClick={sendLink}>Send Reset Link</button>
    </div>
  );
}