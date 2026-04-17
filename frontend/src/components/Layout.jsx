import React, { useState } from "react";
import "../styles/Layout.css";
import { useAuth } from "../context/AuthContext";

export default function Layout({
  children,
  currentPage,
  onNavigation,
  onLogout,
  userName = "John Smith",
  userRole = "Administrator",
}) {
  const { changePassword } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const navItems = [
    { id: "dashboard", label: "Home", icon: "fa-home", href: "#" },
    { id: "upload", label: "New (Upload)", icon: "fa-upload", href: "#" },
    {
      id: "repository",
      label: "View (Repository)",
      icon: "fa-database",
      href: "#",
    },
  ];

  const handleNavClick = (pageId) => {
    onNavigation(pageId);
  };

  const handleLogoutClick = (e) => {
    console.log("Logout clicked", e);
    setProfileDropdownOpen(false);
    onLogout();
  };

  const handleChangePasswordClick = (e) => {
    setProfileDropdownOpen(false);
    setShowPasswordModal(true);
    setPasswordError("");
    setPasswordSuccess("");
  };

  const handlePasswordFormChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    setPasswordError("");
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      setPasswordError("All fields are required");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });

      if (response.success) {
        setPasswordSuccess("Password changed successfully");
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordForm({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
          });
          setPasswordSuccess("");
        }, 1500);
      } else {
        setPasswordError(response.message || "Failed to change password");
      }
    } catch (error) {
      setPasswordError(
        error.message || "An error occurred while changing password",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const getPageTitle = () => {
    const page = navItems.find((item) => item.id === currentPage);
    return page ? page.label : "Dashboard";
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <nav
        className={`sidebar ${sidebarCollapsed ? "collapsed" : ""}`}
        id="sidebar"
      >
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">
              <img className="logo-icon" src="/logo.png" alt="USPT" />
            </div>
            <div className="logo-text">USPT</div>
          </div>
        </div>

        <div className="nav-menu">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${currentPage === item.id ? "active" : ""}`}
              onClick={() => handleNavClick(item.id)}
            >
              <i className={`fas ${item.icon} nav-icon`}></i>
              <span className="nav-text">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <button
            className="toggle-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? "Expand" : "Collapse"}
          >
            <i
              className={`fas ${sidebarCollapsed ? "fa-chevron-right" : "fa-chevron-left"}`}
            ></i>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div className="page-title">{getPageTitle()}</div>
          <div className="header-right">
            <div
              className="user-profile"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            >
              <div className="avatar">
                {userName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="user-info">
                <div className="user-name">{userName}</div>
                <div className="user-role">{userRole}</div>
              </div>
            </div>

            {/* Profile Dropdown */}
            {profileDropdownOpen && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    {userName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="dropdown-user-info">
                    <div className="dropdown-user-name">{userName}</div>
                    <div className="dropdown-user-role">{userRole}</div>
                    <div className="dropdown-user-email">
                      user@university.edu
                    </div>
                  </div>
                </div>

                <div className="dropdown-menu">
                  <span
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      setShowPasswordModal(true);
                      setPasswordError("");
                      setPasswordSuccess("");
                    }}
                    rel="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "12px 20px",
                      cursor: "pointer",
                      width: "100%",
                    }}
                  >
                    <i className="fas fa-key dropdown-icon"></i>
                    <span className="dropdown-text">Change Password</span>
                  </span>

                  <div className="dropdown-divider"></div>

                  <span
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      onLogout();
                    }}
                    rel="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "12px 20px",
                      cursor: "pointer",
                      width: "100%",
                    }}
                  >
                    <i className="fas fa-sign-out-alt dropdown-icon"></i>
                    <span className="dropdown-text">Logout</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div className="page-content">{children}</div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "32px",
              width: "90%",
              maxWidth: "400px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
              animation: "slideInDown 0.3s ease",
            }}
          >
            <h2
              style={{
                margin: "0 0 8px 0",
                fontSize: "24px",
                fontWeight: "700",
                color: "#1e293b",
              }}
            >
              Change Password
            </h2>
            <p
              style={{
                margin: "0 0 24px 0",
                fontSize: "14px",
                color: "#64748b",
              }}
            >
              Enter your current password and set a new one
            </p>

            {passwordError && (
              <div
                style={{
                  padding: "12px",
                  borderRadius: "6px",
                  backgroundColor: "#fee2e2",
                  color: "#dc2626",
                  marginBottom: "16px",
                  fontSize: "14px",
                  border: "1px solid #fecaca",
                }}
              >
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div
                style={{
                  padding: "12px",
                  borderRadius: "6px",
                  backgroundColor: "#dcfce7",
                  color: "#16a34a",
                  marginBottom: "16px",
                  fontSize: "14px",
                  border: "1px solid #bbf7d0",
                }}
              >
                {passwordSuccess}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit}>
              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  Current Password
                </label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordFormChange}
                  placeholder="Enter your current password"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              <div style={{ marginBottom: "24px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  New Password
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordFormChange}
                  placeholder="Enter your new password"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              <div style={{ marginBottom: "24px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordFormChange}
                  placeholder="Confirm your new password"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#6b7280")}
                  onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordForm({
                      currentPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                    setPasswordError("");
                    setPasswordSuccess("");
                  }}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    border: "1px solid #d1d5db",
                    backgroundColor: "white",
                    color: "#374151",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = "#f3f4f6";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = "white";
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  style={{
                    flex: 1,
                    padding: "10px 16px",
                    border: "none",
                    backgroundColor: isChangingPassword ? "#9ca3af" : "#6b7280",
                    color: "white",
                    borderRadius: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: isChangingPassword ? "not-allowed" : "pointer",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    if (!isChangingPassword) {
                      e.target.style.backgroundColor = "#4b5563";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isChangingPassword) {
                      e.target.style.backgroundColor = "#6b7280";
                    }
                  }}
                >
                  {isChangingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Overlay for dropdown */}
      {profileDropdownOpen && (
        <div
          className="overlay"
          onClick={() => setProfileDropdownOpen(false)}
          style={{ zIndex: 100, pointerEvents: "none" }}
        ></div>
      )}
    </div>
  );
}
