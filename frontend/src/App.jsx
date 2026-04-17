import { useState } from "react";
import "./App.css";
import Layout from "./components/Layout";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import Upload from "./components/Upload";
import Repository from "./components/Repository";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [authPage, setAuthPage] = useState("login"); // login or register

  const handleNavigation = (pageId) => {
    const pageMap = {
      dashboard: "dashboard",
      upload: "upload",
      repository: "repository",
    };
    setCurrentPage(pageMap[pageId] || "dashboard");
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={handleNavigation} />;
      case "upload":
        return <Upload />;
      case "repository":
        return <Repository />;
      default:
        return <Dashboard onNavigate={handleNavigation} />;
    }
  };

  // Loading state
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          backgroundColor: "#f8fafc",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              border: "4px solid #e2e8f0",
              borderTop: "4px solid #2563eb",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 20px",
            }}
          ></div>
          <p style={{ color: "#64748b", fontSize: "14px" }}>Loading...</p>
        </div>
      </div>
    );
  }

  // Authentication Pages
  if (!isAuthenticated) {
    if (authPage === "register") {
      return (
        <Register
          onRegisterSuccess={() => setAuthPage("login")}
          onLoginClick={() => setAuthPage("login")}
        />
      );
    }
    return (
      <Login
        onLoginSuccess={() => setCurrentPage("dashboard")}
        onRegisterClick={() => setAuthPage("register")}
      />
    );
  }

  // Authenticated Pages with Layout
  return (
    <Layout
      currentPage={currentPage}
      onNavigation={handleNavigation}
      onLogout={() => {
        logout();
        setAuthPage("login");
      }}
      userName={user?.fullName || "User"}
      userRole={user?.role === "admin" ? "Administrator" : "Student"}
    >
      {renderPage()}
    </Layout>
  );
}

export default App;
