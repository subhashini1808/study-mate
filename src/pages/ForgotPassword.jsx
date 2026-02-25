import React, { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { Link } from "react-router-dom";
import "../pages/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("✅ Password reset email sent! Check your inbox.");
    } catch (error) {
      setMessage(`❌ ${error.message}`);
    }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">
        <h2>Reset Your Password</h2>
        <p>Enter your registered email address to receive a reset link.</p>
        <form onSubmit={handleReset}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit">Send Reset Link</button>
        </form>
        {message && <p className="feedback-msg">{message}</p>}
        <div className="back-link">
          <Link to="/login">🔙 Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
