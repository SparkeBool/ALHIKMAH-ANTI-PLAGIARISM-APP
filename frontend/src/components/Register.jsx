import React, { useState } from "react";
import "../styles/Register.css";
import { useAuth } from "../context/AuthContext";

export default function Register({ onRegisterSuccess, onLoginClick }) {
  const { register, error: authError } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validation
    if (!formData.fullName.trim()) {
      setError("Full name is required");
      setLoading(false);
      return;
    }
    if (!formData.email.trim()) {
      setError("Email is required");
      setLoading(false);
      return;
    }
    if (!formData.password.trim()) {
      setError("Password is required");
      setLoading(false);
      return;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const result = await register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
      });

      if (result.success) {
        if (onRegisterSuccess) onRegisterSuccess();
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
    <div className="register-container">
      {/* Left Panel - Branding */}
      <div className="register-left">
        <div className="logo">
          <img src="/logo.png" alt="USPT Logo" className="logo-icon" />
          <div className="logo-text">USPT</div>
        </div>

        <div className="welcome-title">Join Us Today!</div>
        <div className="welcome-text">
          Create an account to access the University Student Project Tracker and
          start managing your academic projects.
        </div>

        <div className="features-list">
          <div className="feature-item">
            <div className="feature-icon">
              <i className="fas fa-check"></i>
            </div>
            Easy project management
          </div>
          <div className="feature-item">
            <div className="feature-icon">
              <i className="fas fa-check"></i>
            </div>
            Advanced plagiarism detection
          </div>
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
            Academic project tracking
          </div>
        </div>

        <div className="signin-link">
          Already have an account?{" "}
          <button className="link-btn" onClick={onLoginClick}>
            Sign In
          </button>
        </div>
      </div>

      {/* Right Panel - Register Form */}
      <div className="register-right">
        <div className="register-header-right">
          <h2>Create Account</h2>
          <p>Quick Sign Up</p>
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

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="fullName"
              className="form-control"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Create a strong password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> Creating...
              </>
            ) : (
              <>
                <i className="fas fa-check"></i> Create Account
              </>
            )}
          </button>
        </form>

        <div
          className="signin-link"
          style={{ marginTop: "20px", textAlign: "center" }}
        >
          Already have an account?{" "}
          <button className="link-btn" onClick={onLoginClick}>
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
