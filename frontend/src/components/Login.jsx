import React, { useState } from "react";
import "../styles/Login.css";
import { useAuth } from "../context/AuthContext";

export default function Login({ onLoginSuccess, onRegisterClick }) {
  const { login, error: authError } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        if (formData.rememberMe) {
          localStorage.setItem("rememberEmail", formData.email);
        }
        if (onLoginSuccess) onLoginSuccess();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Left Panel - Branding */}
      <div className="login-left">
        <div className="logo">
          <img src="/logo.png" alt="USPT Logo" className="logo-icon" />
          <div className="logo-text">USPT</div>
        </div>

        <div className="welcome-title">Welcome Back!</div>
        <div className="welcome-text">
          Access the University Student Project Tracker to organize, upload, and
          track your academic projects seamlessly.
        </div>

        <div className="features-list">
          <div className="feature-item">
            <div className="feature-icon">
              <i className="fas fa-check"></i>
            </div>
            Secure project storage
          </div>
          <div className="feature-item">
            <div className="feature-icon">
              <i className="fas fa-check"></i>
            </div>
            Plagiarism detection
          </div>
          <div className="feature-item">
            <div className="feature-icon">
              <i className="fas fa-check"></i>
            </div>
            Project tracking & management
          </div>
          <div className="feature-item">
            <div className="feature-icon">
              <i className="fas fa-check"></i>
            </div>
            Academic project repository
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="login-right">
        <div className="login-header">
          <div className="login-title">Login</div>
          <div className="login-subtitle">
            Sign in to your account to continue
          </div>
        </div>

        {(error || authError) && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              color: "#991b1b",
              padding: "12px 16px",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "14px",
              border: "1px solid #fecaca",
            }}
          >
            <i
              className="fas fa-exclamation-circle"
              style={{ marginRight: "8px" }}
            ></i>
            {error || authError}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-group">
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
              />
              <i className="fas fa-envelope input-icon"></i>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-group">
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
              />
              <i className="fas fa-lock input-icon"></i>
            </div>
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input
                type="checkbox"
                name="rememberMe"
                className="remember-checkbox"
                checked={formData.rememberMe}
                onChange={handleChange}
                disabled={loading}
              />
              Remember me
            </label>
            <a href="#forgot" className="forgot-password">
              Forgot Password?
            </a>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            <i className="fas fa-sign-in-alt"></i>{" "}
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="divider">
          <span>Or continue with</span>
        </div>

        <div className="social-login">
          <button type="button" className="social-btn" disabled={loading}>
            <i className="fab fa-google"></i> Google
          </button>
          <button type="button" className="social-btn" disabled={loading}>
            <i className="fab fa-microsoft"></i> Microsoft
          </button>
        </div>

        <div className="register-link">
          Don't have an account?{" "}
          <a
            href="#signup"
            onClick={(e) => {
              e.preventDefault();
              if (onRegisterClick) onRegisterClick();
            }}
          >
            Create one <i className="fas fa-arrow-right"></i>
          </a>
        </div>
      </div>
    </div>
  );
}
