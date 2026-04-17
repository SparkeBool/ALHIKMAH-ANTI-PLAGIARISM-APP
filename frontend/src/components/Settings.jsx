import React, { useState } from "react";
import "../styles/Settings.css";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, updateProfile, changePassword } = useAuth();
  const [settings, setSettings] = useState({
    email: user?.email || "user@example.com",
    fullName: user?.fullName || "John Doe",
    phone: user?.phone || "",
    organization: user?.organization || "",
    notifications: true,
    emailUpdates: true,
    darkMode: false,
    language: "English",
    autoSave: true,
  });

  const [activeTab, setActiveTab] = useState("account");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    setPasswordError(null);
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const result = await updateProfile({
        fullName: settings.fullName,
        email: settings.email,
        phone: settings.phone,
        organization: settings.organization,
      });

      if (result.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(result.error || "Failed to save settings");
      }
    } catch (err) {
      setError(err.message || "An error occurred while saving settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordError(null);

    // Validation
    if (!passwordForm.currentPassword.trim()) {
      setPasswordError("Current password is required");
      setPasswordLoading(false);
      return;
    }

    if (!passwordForm.newPassword.trim()) {
      setPasswordError("New password is required");
      setPasswordLoading(false);
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      setPasswordLoading(false);
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Passwords do not match");
      setPasswordLoading(false);
      return;
    }

    try {
      const result = await changePassword(
        passwordForm.currentPassword,
        passwordForm.newPassword,
      );

      if (result.success) {
        setShowPasswordForm(false);
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setPasswordError(result.error || "Failed to change password");
      }
    } catch (err) {
      setPasswordError(err.message || "An error occurred");
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <h2>Settings</h2>

      {success && (
        <div
          style={{
            backgroundColor: "#dcfce7",
            color: "#166534",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "20px",
            fontSize: "14px",
            border: "1px solid #bbf7d0",
          }}
        >
          <i className="fas fa-check-circle" style={{ marginRight: "8px" }}></i>
          Changes saved successfully!
        </div>
      )}

      {error && (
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
          {error}
        </div>
      )}

      <div className="settings-layout">
        {/* Settings Menu */}
        <aside className="settings-menu">
          <button
            className={`menu-item ${activeTab === "account" ? "active" : ""}`}
            onClick={() => setActiveTab("account")}
          >
            <i className="fas fa-user"></i> Account
          </button>
          <button
            className={`menu-item ${activeTab === "notifications" ? "active" : ""}`}
            onClick={() => setActiveTab("notifications")}
          >
            <i className="fas fa-bell"></i> Notifications
          </button>
          <button
            className={`menu-item ${activeTab === "preferences" ? "active" : ""}`}
            onClick={() => setActiveTab("preferences")}
          >
            <i className="fas fa-sliders-h"></i> Preferences
          </button>
          <button
            className={`menu-item ${activeTab === "security" ? "active" : ""}`}
            onClick={() => setActiveTab("security")}
          >
            <i className="fas fa-lock"></i> Security
          </button>
          <button
            className={`menu-item ${activeTab === "storage" ? "active" : ""}`}
            onClick={() => setActiveTab("storage")}
          >
            <i className="fas fa-database"></i> Storage
          </button>
        </aside>

        {/* Settings Content */}
        <div className="settings-content">
          {/* Account Settings */}
          {activeTab === "account" && (
            <div className="settings-panel">
              <h3>Account Settings</h3>
              <form>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={settings.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={settings.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Organization</label>
                  <input
                    type="text"
                    value={settings.organization}
                    onChange={(e) =>
                      handleChange("organization", e.target.value)
                    }
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label>Change Password</label>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                    disabled={loading}
                  >
                    {showPasswordForm ? "Cancel" : "Change Password"}
                  </button>
                </div>

                {showPasswordForm && (
                  <div
                    style={{
                      backgroundColor: "#f9fafb",
                      padding: "16px",
                      borderRadius: "8px",
                      marginTop: "16px",
                      borderLeft: "4px solid #3b82f6",
                    }}
                  >
                    <h4 style={{ marginTop: 0, marginBottom: "12px" }}>
                      Change Password
                    </h4>
                    {passwordError && (
                      <div
                        style={{
                          backgroundColor: "#fee2e2",
                          color: "#991b1b",
                          padding: "8px 12px",
                          borderRadius: "4px",
                          marginBottom: "12px",
                          fontSize: "12px",
                        }}
                      >
                        {passwordError}
                      </div>
                    )}
                    <form onSubmit={handleChangePassword}>
                      <div
                        className="form-group"
                        style={{ marginBottom: "12px" }}
                      >
                        <label style={{ fontSize: "12px" }}>
                          Current Password
                        </label>
                        <input
                          type="password"
                          name="currentPassword"
                          value={passwordForm.currentPassword}
                          onChange={handlePasswordChange}
                          disabled={passwordLoading}
                          placeholder="Enter current password"
                        />
                      </div>
                      <div
                        className="form-group"
                        style={{ marginBottom: "12px" }}
                      >
                        <label style={{ fontSize: "12px" }}>New Password</label>
                        <input
                          type="password"
                          name="newPassword"
                          value={passwordForm.newPassword}
                          onChange={handlePasswordChange}
                          disabled={passwordLoading}
                          placeholder="Enter new password"
                        />
                      </div>
                      <div
                        className="form-group"
                        style={{ marginBottom: "12px" }}
                      >
                        <label style={{ fontSize: "12px" }}>
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          name="confirmPassword"
                          value={passwordForm.confirmPassword}
                          onChange={handlePasswordChange}
                          disabled={passwordLoading}
                          placeholder="Confirm new password"
                        />
                      </div>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={passwordLoading}
                        style={{ fontSize: "12px" }}
                      >
                        {passwordLoading ? "Updating..." : "Update Password"}
                      </button>
                    </form>
                  </div>
                )}

                <div className="form-group">
                  <label>Account Status</label>
                  <div className="status-display">
                    <span className="status-badge status-active">Active</span>
                    <small>
                      Member since {new Date(user?.createdAt).getFullYear()}
                    </small>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === "notifications" && (
            <div className="settings-panel">
              <h3>Notification Settings</h3>
              <div className="toggle-group">
                <div className="toggle-item">
                  <div className="toggle-label">
                    <h4>Email Notifications</h4>
                    <small>Receive notifications via email</small>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={settings.notifications}
                      onChange={(e) =>
                        handleChange("notifications", e.target.checked)
                      }
                      disabled={loading}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggle-item">
                  <div className="toggle-label">
                    <h4>Email Updates</h4>
                    <small>Get updates about new features</small>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={settings.emailUpdates}
                      onChange={(e) =>
                        handleChange("emailUpdates", e.target.checked)
                      }
                      disabled={loading}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Preferences */}
          {activeTab === "preferences" && (
            <div className="settings-panel">
              <h3>Preferences</h3>
              <form>
                <div className="form-group">
                  <label>Language</label>
                  <select
                    value={settings.language}
                    onChange={(e) => handleChange("language", e.target.value)}
                    disabled={loading}
                  >
                    <option>English</option>
                    <option>Spanish</option>
                    <option>French</option>
                    <option>German</option>
                    <option>Arabic</option>
                  </select>
                </div>

                <div className="toggle-item">
                  <div className="toggle-label">
                    <h4>Dark Mode</h4>
                    <small>Enable dark theme</small>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={settings.darkMode}
                      onChange={(e) =>
                        handleChange("darkMode", e.target.checked)
                      }
                      disabled={loading}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggle-item">
                  <div className="toggle-label">
                    <h4>Auto-Save</h4>
                    <small>Automatically save changes</small>
                  </div>
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={settings.autoSave}
                      onChange={(e) =>
                        handleChange("autoSave", e.target.checked)
                      }
                      disabled={loading}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
              </form>
            </div>
          )}

          {/* Security */}
          {activeTab === "security" && (
            <div className="settings-panel">
              <h3>Security</h3>
              <div className="security-section">
                <div className="security-item">
                  <h4>Two-Factor Authentication</h4>
                  <p>Add an extra layer of security to your account</p>
                  <button className="btn btn-secondary" disabled={loading}>
                    Enable 2FA
                  </button>
                </div>
                <div className="security-item">
                  <h4>Active Sessions</h4>
                  <p>Manage your active sessions</p>
                  <button className="btn btn-secondary" disabled={loading}>
                    View Sessions
                  </button>
                </div>
                <div className="security-item">
                  <h4>Connected Apps</h4>
                  <p>Manage third-party app access</p>
                  <button className="btn btn-secondary" disabled={loading}>
                    Manage Apps
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Storage */}
          {activeTab === "storage" && (
            <div className="settings-panel">
              <h3>Storage Usage</h3>
              <div className="storage-info">
                <div className="storage-bar">
                  <div className="storage-used" style={{ width: "65%" }}></div>
                </div>
                <div className="storage-stats">
                  <p>
                    <strong>6.5 GB</strong> used of <strong>10 GB</strong>
                  </p>
                  <small>65% storage used</small>
                </div>
              </div>
              <div className="storage-breakdown">
                <h4>Storage Breakdown</h4>
                <div className="breakdown-item">
                  <span>Documents</span>
                  <span>3.2 GB</span>
                </div>
                <div className="breakdown-item">
                  <span>Media</span>
                  <span>2.1 GB</span>
                </div>
                <div className="breakdown-item">
                  <span>Other</span>
                  <span>1.2 GB</span>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          {activeTab !== "security" && activeTab !== "storage" && (
            <div className="settings-actions">
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setSettings({
                    email: user?.email || "user@example.com",
                    fullName: user?.fullName || "John Doe",
                    phone: user?.phone || "",
                    organization: user?.organization || "",
                    notifications: true,
                    emailUpdates: true,
                    darkMode: false,
                    language: "English",
                    autoSave: true,
                  });
                  setError(null);
                }}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
