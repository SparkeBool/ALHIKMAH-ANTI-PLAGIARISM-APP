import React, { useState, useEffect } from "react";
import "../styles/Dashboard.css";
import { projectsAPI, plagiarismAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const [stats, setStats] = useState([
    {
      label: "Total Documents",
      value: "0",
      icon: "fa-file",
      color: "#3b82f6",
      bgColor: "#dbeafe",
    },
    {
      label: "Verified Documents",
      value: "0",
      icon: "fa-check-circle",
      color: "#10b981",
      bgColor: "#dcfce7",
    },
    {
      label: "Plagiarism Checks Today",
      value: "0",
      icon: "fa-search",
      color: "#f59e0b",
      bgColor: "#fef3c7",
    },
    {
      label: "Total Plagiarism Checks",
      value: "0",
      icon: "fa-chart-bar",
      color: "#8b5cf6",
      bgColor: "#edd5ff",
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchResults, setSearchResults] = useState([]); // For multiple matches
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch projects
        const projectsResponse = await projectsAPI.getProjects();
        const projects = Array.isArray(projectsResponse.data?.projects)
          ? projectsResponse.data.projects
          : Array.isArray(projectsResponse.data)
            ? projectsResponse.data
            : Array.isArray(projectsResponse)
              ? projectsResponse
              : [];

        const totalDocs = projects.length;
        const verifiedDocs = projects.filter((p) => p.isSubmitted).length;

        // Fetch plagiarism results
        let plagiarismCheckToday = 0;
        let totalPlagiarismChecks = 0;

        try {
          const plagiarismResponse = await plagiarismAPI.getPlagiarismResults();
          const plagiarismResults = Array.isArray(
            plagiarismResponse.data?.results,
          )
            ? plagiarismResponse.data.results
            : Array.isArray(plagiarismResponse.data)
              ? plagiarismResponse.data
              : Array.isArray(plagiarismResponse)
                ? plagiarismResponse
                : [];

          totalPlagiarismChecks = plagiarismResults.length;

          // Count checks from today
          const today = new Date().toDateString();
          plagiarismCheckToday = plagiarismResults.filter((check) => {
            const checkDate = new Date(check.createdAt).toDateString();
            return checkDate === today;
          }).length;
        } catch (plagiarismError) {
          console.log("Plagiarism data not available yet");
        }

        setStats((prevStats) => [
          { ...prevStats[0], value: String(totalDocs) },
          { ...prevStats[1], value: String(verifiedDocs) },
          { ...prevStats[2], value: String(plagiarismCheckToday) },
          { ...prevStats[3], value: String(totalPlagiarismChecks) },
        ]);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const quickAccessCards = [
    {
      id: "enter-project",
      title: "Enter New Project",
      desc: "Upload new documents, set metadata, and begin tracking",
      icon: "fa-plus",
      color: "blue",
      iconBg: "#dbeafe",
      borderColor: "#3b82f6",
      action: "upload",
    },
    {
      id: "view-repo",
      title: "View Repository",
      desc: "Browse, search, and manage all documents in your repository",
      icon: "fa-folder-open",
      color: "emerald",
      iconBg: "#d1fae5",
      borderColor: "#10b981",
      action: "repository",
    },
  ];

  const handleCardClick = (action) => {
    if (onNavigate) {
      onNavigate(action);
    }
  };

  const handleSearchTermChange = async (value) => {
    setSearchTerm(value);
    setSearchResult(null); // Clear previous search result

    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await projectsAPI.getProjects();
      const projects = Array.isArray(response.data?.projects)
        ? response.data.projects
        : Array.isArray(response.data)
          ? response.data
          : [];

      const filtered = projects
        .filter((proj) =>
          proj.projectTitle.toLowerCase().includes(value.toLowerCase()),
        )
        .slice(0, 6)
        .map((proj) => ({
          id: proj._id,
          title: proj.projectTitle,
          studentName: proj.studentName,
          registrationNumber: proj.registrationNumber,
          supervisorName: proj.supervisorName,
          degreeType: proj.degreeType,
        }));

      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setSearchTerm(suggestion.title);
    setShowSuggestions(false);
    setSuggestions([]);
    // Trigger search with the selected suggestion
    setSearchResult({
      found: true,
      message: `Project "${suggestion.title}" found.`,
      project: {
        projectTitle: suggestion.title,
        studentName: suggestion.studentName,
        registrationNumber: suggestion.registrationNumber,
        supervisorName: suggestion.supervisorName,
        degreeType: suggestion.degreeType,
      },
    });
  };

  const handleSearchProject = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setSearching(true);
    try {
      // Fetch all projects and filter locally
      const response = await projectsAPI.getProjects();
      const allProjects = Array.isArray(response.data?.projects)
        ? response.data.projects
        : Array.isArray(response.data)
          ? response.data
          : [];

      // Filter projects by title (case-insensitive partial match)
      const matches = allProjects.filter((proj) =>
        proj.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()),
      );

      if (matches.length === 0) {
        // No projects found - available to create
        setSearchResult({
          found: false,
          message: `No projects found with title containing "${searchTerm}".`,
        });
        setSearchResults([]);
      } else if (matches.length === 1) {
        // Exactly one match - show details
        const project = matches[0];
        setSearchResult({
          found: true,
          message: `Project "${project.projectTitle}" found.`,
          project: project,
        });
        setSearchResults([]);
      } else {
        // Multiple matches - show list for user to view
        setSearchResult({
          found: false,
          message: `Found ${matches.length} projects matching "${searchTerm}":`,
          multipleMatches: true,
        });
        setSearchResults(matches);
      }
    } catch (error) {
      console.error("Error searching project:", error);
      setSearchResult({
        success: false,
        error: "Error searching for project",
      });
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="dashboard-content">
      {/* Banner Section */}
      <section className="banner-section">
        <div className="banner">
          <div className="banner-content">
            <h1>Welcome, {user?.fullName || "User"}!</h1>
            <p>
              Upload, manage, and track your student projects with USPT. Use the
              plagiarism engine to ensure originality and maintain your project
              repository efficiently.
            </p>
          </div>
          <div className="banner-icon">
            <i className="fas fa-chart-line"></i>
          </div>
        </div>
      </section>

      {/* Project Search Section */}
      <section className="search-section" style={{ marginBottom: "40px" }}>
        <h2 className="section-title">Verify Project Availability</h2>
        <div
          style={{
            backgroundColor: "white",
            padding: "30px",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            border: "1px solid #e2e8f0",
            animation: "slideInUp 0.5s ease",
          }}
        >
          <p
            style={{ color: "#64748b", marginBottom: "20px", fontSize: "14px" }}
          >
            Search for a project title to verify if it already exists in our
            database
          </p>
          <form
            onSubmit={handleSearchProject}
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "20px",
              position: "relative",
            }}
          >
            <div style={{ position: "relative", flex: 1 }}>
              <input
                type="text"
                placeholder="Enter project title to search..."
                value={searchTerm}
                onChange={(e) => handleSearchTermChange(e.target.value)}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                onBlur={() => {
                  // Delay hiding to allow click on suggestion
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  border: "1.5px solid #d1d5db",
                  borderRadius: "10px",
                  fontSize: "14px",
                  outline: "none",
                  transition: "all 0.3s ease",
                  backgroundColor: "#f9fafb",
                }}
              />

              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    backgroundColor: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    marginTop: "4px",
                    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
                    zIndex: 1000,
                    maxHeight: "300px",
                    overflowY: "auto",
                  }}
                >
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={suggestion.id || index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      style={{
                        padding: "12px 16px",
                        cursor: "pointer",
                        borderBottom:
                          index < suggestions.length - 1
                            ? "1px solid #f1f5f9"
                            : "none",
                        transition: "background-color 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#f8fafc";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "white";
                      }}
                    >
                      <div
                        style={{
                          fontWeight: "600",
                          color: "#1e293b",
                          fontSize: "14px",
                          marginBottom: "4px",
                        }}
                      >
                        {suggestion.title}
                      </div>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>
                        <span style={{ marginRight: "12px" }}>
                          <i
                            className="fas fa-user"
                            style={{ marginRight: "4px", fontSize: "10px" }}
                          ></i>
                          {suggestion.studentName || "N/A"}
                        </span>
                        <span>
                          <i
                            className="fas fa-id-badge"
                            style={{ marginRight: "4px", fontSize: "10px" }}
                          ></i>
                          {suggestion.registrationNumber || "N/A"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={searching}
              style={{
                padding: "14px 28px",
                backgroundColor: searching ? "#d1d5db" : "#6b7280",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: searching ? "not-allowed" : "pointer",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                if (!searching) {
                  e.currentTarget.style.backgroundColor = "#4b5563";
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 16px rgba(107, 114, 128, 0.3)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#6b7280";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <i className="fas fa-search"></i>
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {searchResult && (
            <div
              style={{
                marginTop: "20px",
                padding: "20px",
                borderRadius: "10px",
                backgroundColor: searchResult.found ? "#fef2f2" : "#f3f4f6",
                border: `2px solid ${searchResult.found ? "#e5e7eb" : "#d1d5db"}`,
                color: searchResult.found ? "#7f1d1d" : "#374151",
                animation: "slideInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: "0 8px 16px rgba(0, 0, 0, 0.08)",
              }}
            >
              {searchResult.found ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "16px",
                  }}
                >
                  <div style={{ fontSize: "28px", marginTop: "4px" }}>⚠️</div>
                  <div style={{ flex: 1 }}>
                    <h3
                      style={{
                        margin: "0 0 8px 0",
                        fontSize: "18px",
                        fontWeight: "700",
                      }}
                    >
                      Project Already Exists
                    </h3>
                    <p
                      style={{
                        margin: "0 0 16px 0",
                        fontSize: "14px",
                        opacity: 0.9,
                      }}
                    >
                      {searchResult.message}
                    </p>
                    {searchResult.project && (
                      <div
                        style={{
                          backgroundColor: "rgba(0, 0, 0, 0.05)",
                          padding: "16px",
                          borderRadius: "8px",
                          marginTop: "12px",
                        }}
                      >
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "16px",
                          }}
                        >
                          <div>
                            <p
                              style={{
                                margin: "0 0 4px 0",
                                fontSize: "12px",
                                opacity: 0.8,
                                fontWeight: "600",
                              }}
                            >
                              STUDENT NAME
                            </p>
                            <p
                              style={{
                                margin: "0",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              {searchResult.project.studentName || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p
                              style={{
                                margin: "0 0 4px 0",
                                fontSize: "12px",
                                opacity: 0.8,
                                fontWeight: "600",
                              }}
                            >
                              REG. NO
                            </p>
                            <p
                              style={{
                                margin: "0",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              {searchResult.project.registrationNumber || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p
                              style={{
                                margin: "0 0 4px 0",
                                fontSize: "12px",
                                opacity: 0.8,
                                fontWeight: "600",
                              }}
                            >
                              SUPERVISOR
                            </p>
                            <p
                              style={{
                                margin: "0",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              {searchResult.project.supervisorName || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p
                              style={{
                                margin: "0 0 4px 0",
                                fontSize: "12px",
                                opacity: 0.8,
                                fontWeight: "600",
                              }}
                            >
                              DEGREE TYPE
                            </p>
                            <p
                              style={{
                                margin: "0",
                                fontSize: "14px",
                                fontWeight: "700",
                              }}
                            >
                              {searchResult.project.degreeType || "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : searchResult.multipleMatches && searchResults.length > 0 ? (
                <div>
                  <h3
                    style={{
                      margin: "0 0 16px 0",
                      fontSize: "16px",
                      fontWeight: "700",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <i className="fas fa-list"></i>
                    {searchResult.message}
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gap: "10px",
                      maxHeight: "400px",
                      overflowY: "auto",
                    }}
                  >
                    {searchResults.map((project) => (
                      <div
                        key={project._id}
                        style={{
                          padding: "12px",
                          backgroundColor: "white",
                          border: "1px solid #d1d5db",
                          borderRadius: "6px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#f9fafb";
                          e.currentTarget.style.borderColor = "#6b7280";
                          e.currentTarget.style.boxShadow =
                            "0 2px 8px rgba(0,0,0,0.1)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "white";
                          e.currentTarget.style.borderColor = "#d1d5db";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        <p
                          style={{
                            margin: "0 0 6px 0",
                            fontWeight: "600",
                            color: "#1e293b",
                            fontSize: "14px",
                          }}
                        >
                          {project.projectTitle}
                        </p>
                        <p
                          style={{
                            margin: "0 0 4px 0",
                            color: "#64748b",
                            fontSize: "12px",
                          }}
                        >
                          Student: {project.studentName || "N/A"}
                        </p>
                        <p
                          style={{
                            margin: "0",
                            color: "#64748b",
                            fontSize: "12px",
                          }}
                        >
                          Reg: {project.registrationNumber || "N/A"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "16px",
                  }}
                >
                  <div style={{ fontSize: "28px", marginTop: "4px" }}>✅</div>
                  <div style={{ flex: 1 }}>
                    <h3
                      style={{
                        margin: "0 0 8px 0",
                        fontSize: "18px",
                        fontWeight: "700",
                      }}
                    >
                      No Projects Found
                    </h3>
                    <p style={{ margin: "0", fontSize: "14px", opacity: 0.9 }}>
                      {searchResult.message}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Quick Access Section */}
      <section className="quick-access-section">
        <h2 className="section-title">Quick Access</h2>
        <div className="quick-access-cards">
          {quickAccessCards.map((card) => (
            <div
              key={card.id}
              className="access-card"
              onClick={() => handleCardClick(card.action)}
              style={{
                borderTopColor: card.borderColor,
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-8px)";
                e.currentTarget.style.boxShadow =
                  "0 15px 30px rgba(0, 0, 0, 0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 6px rgba(0, 0, 0, 0.1)";
              }}
            >
              <div
                className="card-icon"
                style={{
                  backgroundColor: card.iconBg,
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "15px",
                  fontSize: "28px",
                  color: card.borderColor,
                }}
              >
                <i className={`fas ${card.icon}`}></i>
              </div>
              <h3 className="card-title">{card.title}</h3>
              <p className="card-desc">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <h2 className="section-title">System Overview</h2>
        <div className="stats-cards">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="stat-card"
              style={{
                background: "white",
                borderRadius: "12px",
                padding: "24px",
                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                display: "flex",
                alignItems: "center",
                gap: "16px",
                transition: "all 0.3s ease",
                border: `2px solid ${stat.color}20`,
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow =
                  "0 12px 20px rgba(0, 0, 0, 0.15)";
                e.currentTarget.style.borderColor = stat.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 6px rgba(0, 0, 0, 0.1)";
                e.currentTarget.style.borderColor = `${stat.color}20`;
              }}
            >
              <div
                className="stat-icon"
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  color: stat.color,
                  backgroundColor: stat.bgColor,
                  flexShrink: 0,
                }}
              >
                <i className={`fas ${stat.icon}`}></i>
              </div>
              <div className="stat-info">
                <h3
                  style={{
                    fontSize: "28px",
                    margin: "0 0 5px 0",
                    color: "#1e293b",
                    fontWeight: "700",
                  }}
                >
                  {loading ? "-" : stat.value}
                </h3>
                <p style={{ color: "#64748b", fontSize: "14px", margin: "0" }}>
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
