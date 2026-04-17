import React, { useState, useEffect } from "react";
import "../styles/Repository.css";
import { projectsAPI } from "../services/api";

export default function Repository() {
  const [viewMode, setViewMode] = useState("list");
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await projectsAPI.getProjects();

      // Handle axios response object
      const projects = Array.isArray(response.data?.projects)
        ? response.data.projects
        : Array.isArray(response.data)
          ? response.data
          : [];

      if (Array.isArray(projects) && projects.length > 0) {
        const transformedDocs = projects.map((proj) => {
          // Calculate average similarity from all uploaded files
          const similarities = [];
          if (proj.abstract?.similarityScore)
            similarities.push(proj.abstract.similarityScore);
          Object.values(proj.chapters || {}).forEach((chapter) => {
            if (chapter?.similarityScore)
              similarities.push(chapter.similarityScore);
          });

          const avgSimilarity = similarities.length
            ? Math.round(
                similarities.reduce((a, b) => a + b) / similarities.length,
              )
            : null;

          // Determine highest plagiarism status
          const allStatuses = [];
          if (proj.abstract?.similarityStatus)
            allStatuses.push(proj.abstract.similarityStatus);
          Object.values(proj.chapters || {}).forEach((chapter) => {
            if (chapter?.similarityStatus)
              allStatuses.push(chapter.similarityStatus);
          });

          const worstStatus = allStatuses.includes("critical")
            ? "critical"
            : allStatuses.includes("warning")
              ? "warning"
              : allStatuses.length > 0
                ? "good"
                : null;

          // Count files that either have fileName or have been checked (have similarityScore)
          const abstractCount =
            proj.abstract?.fileName || proj.abstract?.similarityScore ? 1 : 0;
          const chaptersCount = Object.values(proj.chapters || {}).filter(
            (c) => c?.fileName || c?.similarityScore,
          ).length;
          const fileCount = abstractCount + chaptersCount;

          return {
            id: proj._id,
            projectTitle: proj.projectTitle,
            studentName: proj.studentName,
            registrationNumber: proj.registrationNumber,
            supervisorName: proj.supervisorName,
            degreeType: proj.degreeType,
            status: proj.status,
            createdAt: new Date(proj.createdAt).toLocaleDateString(),
            hasAbstract: !!proj.abstract?.fileName,
            hasChapters: Object.values(proj.chapters || {}).some(
              (c) => c?.fileName,
            ),
            similarity: avgSimilarity,
            plagiarismStatus: worstStatus,
            fileCount,
            rawProject: proj,
          };
        });
        setDocuments(transformedDocs);
      }
    } catch (err) {
      setError("Failed to load projects");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Listen for storage changes to refetch when upload is complete
  useEffect(() => {
    const handleStorageChange = () => {
      console.log("[Repository] Upload complete event received, refreshing...");
      fetchProjects();
    };
    window.addEventListener("storage", handleStorageChange);
    // Also listen to a custom event
    window.addEventListener("projectUploadComplete", handleStorageChange);
    console.log("[Repository] Event listeners attached");
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("projectUploadComplete", handleStorageChange);
    };
  }, []);

  const getSimilarityColor = (similarity) => {
    if (similarity === null) return "#999";
    if (similarity < 20) return "#10b981"; // Good - green
    if (similarity < 50) return "#f59e0b"; // Warning - orange
    return "#ef4444"; // Critical - red
  };

  const getSimilarityLabel = (similarity) => {
    if (similarity === null) return "Not Checked";
    if (similarity < 20) return "Low";
    if (similarity < 50) return "Medium";
    return "High";
  };

  // Get file icon based on file extension
  const getFileIcon = (fileName) => {
    if (!fileName) return { className: "fa-file", color: "#64748b" };
    const lowerName = fileName.toLowerCase();
    if (lowerName.endsWith(".pdf"))
      return { className: "fa-file-pdf", color: "#ef4444" };
    if (lowerName.endsWith(".docx") || lowerName.endsWith(".doc"))
      return { className: "fa-file-word", color: "#3b82f6" };
    if (lowerName.endsWith(".txt"))
      return { className: "fa-file-alt", color: "#64748b" };
    return { className: "fa-file", color: "#64748b" };
  };

  const filteredDocuments = documents.filter(
    (doc) =>
      doc.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.studentName &&
        doc.studentName.toLowerCase().includes(searchTerm.toLowerCase())),
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedDocuments = filteredDocuments.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, currentPage + 2);

      if (startPage > 1) {
        pages.push(1);
        if (startPage > 2) pages.push("...");
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="repository-container">
      <div className="repo-header">
        <h2>
          <i className="fas fa-folder-open" style={{ marginRight: "10px" }}></i>
          Project Repository
        </h2>
        <div className="repo-controls">
          <input
            type="text"
            placeholder="Search projects by title or student name..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="view-toggle">
            <button
              className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Grid view"
            >
              <i className="fas fa-th"></i>
            </button>
            <button
              className={`view-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
              title="List view"
            >
              <i className="fas fa-list"></i>
            </button>
          </div>
        </div>
      </div>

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

      {loading && (
        <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
          <i
            className="fas fa-spinner fa-spin"
            style={{ fontSize: "24px", marginBottom: "10px" }}
          ></i>
          <p>Loading projects...</p>
        </div>
      )}

      {!loading && filteredDocuments.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
          <i
            className="fas fa-folder-open"
            style={{ fontSize: "48px", marginBottom: "10px", opacity: 0.5 }}
          ></i>
          <p>
            {searchTerm
              ? "No projects match your search"
              : "No projects yet. Start by uploading a new project!"}
          </p>
        </div>
      )}

      {!loading && viewMode === "grid" && filteredDocuments.length > 0 && (
        <div className="documents-grid">
          {filteredDocuments.map((doc) => (
            <div key={doc.id} className="document-card">
              <div className="card-header">
                <span className={`status-badge status-${doc.status}`}>
                  {doc.status === "draft" ? "Draft" : "Submitted"}
                </span>
                {doc.plagiarismStatus && (
                  <span
                    className="plagiarism-badge"
                    style={{
                      backgroundColor: `${getSimilarityColor(doc.similarity)}20`,
                      color: getSimilarityColor(doc.similarity),
                    }}
                  >
                    <i className="fas fa-shield-alt"></i>
                    {getSimilarityLabel(doc.similarity)}
                  </span>
                )}
              </div>

              <div className="card-content">
                <h4 title={doc.projectTitle}>{doc.projectTitle}</h4>
                <div className="card-details">
                  {doc.studentName && (
                    <small>
                      <i className="fas fa-user"></i>
                      {doc.studentName}
                    </small>
                  )}
                  {doc.registrationNumber && (
                    <small>
                      <i className="fas fa-id-card"></i>
                      {doc.registrationNumber}
                    </small>
                  )}
                </div>

                <div className="card-files">
                  <span>
                    <i className="fas fa-files"></i>
                    {doc.fileCount} file{doc.fileCount !== 1 ? "s" : ""}
                  </span>
                </div>

                <small className="date">Uploaded: {doc.createdAt}</small>

                {doc.similarity !== null && (
                  <div className="similarity-indicator">
                    <div className="similarity-label">
                      Plagiarism:{" "}
                      <span
                        style={{ color: getSimilarityColor(doc.similarity) }}
                      >
                        {doc.similarity}%
                      </span>
                    </div>
                    <div className="similarity-bar">
                      <div
                        className="similarity-fill"
                        style={{
                          width: `${Math.min(doc.similarity, 100)}%`,
                          backgroundColor: getSimilarityColor(doc.similarity),
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="card-actions">
                <button
                  className="action-btn"
                  title="View details"
                  onClick={async () => {
                    setSelectedProject(doc);
                    setShowDetailModal(true);
                    // Fetch fresh data when modal opens
                    try {
                      const response = await projectsAPI.getProjects();
                      const freshProject = response.data.projects.find(
                        (p) =>
                          p._id === doc.id || p._id === doc.rawProject?._id,
                      );
                      if (freshProject) {
                        setSelectedProject({
                          ...doc,
                          rawProject: freshProject,
                          status: freshProject.status,
                        });
                      }
                    } catch (err) {
                      console.error("Failed to refresh project data", err);
                    }
                  }}
                >
                  <i className="fas fa-eye"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && viewMode === "list" && filteredDocuments.length > 0 && (
        <div className="documents-list">
          <table className="docs-table">
            <thead>
              <tr>
                <th>Project Title</th>
                <th>Student</th>
                <th>Reg. No.</th>
                <th>Status</th>
                <th>Files</th>
                <th>Plagiarism</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedDocuments.map((doc) => (
                <tr key={doc.id}>
                  <td className="project-name">{doc.projectTitle}</td>
                  <td>{doc.studentName || "-"}</td>
                  <td>{doc.registrationNumber || "-"}</td>
                  <td>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        backgroundColor:
                          doc.status === "draft" ? "#f3f4f6" : "#d1fae5",
                        color: doc.status === "draft" ? "#666" : "#10b981",
                        fontSize: "12px",
                        fontWeight: "500",
                      }}
                    >
                      {doc.status === "draft" ? "Draft" : "Submitted"}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: "12px", color: "#666" }}>
                      {doc.fileCount} file{doc.fileCount !== 1 ? "s" : ""}
                      {doc.hasAbstract && (
                        <div>
                          <i
                            className="fas fa-check"
                            style={{ color: "#10b981", marginRight: "4px" }}
                          ></i>
                          Abstract
                        </div>
                      )}
                      {doc.hasChapters && (
                        <div>
                          <i
                            className="fas fa-check"
                            style={{ color: "#10b981", marginRight: "4px" }}
                          ></i>
                          Chapters
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    {doc.similarity !== null ? (
                      <span
                        style={{
                          color: getSimilarityColor(doc.similarity),
                          fontWeight: "600",
                        }}
                      >
                        <i
                          className="fas fa-circle"
                          style={{
                            fontSize: "8px",
                            marginRight: "4px",
                            color: getSimilarityColor(doc.similarity),
                          }}
                        ></i>
                        {doc.similarity}%
                      </span>
                    ) : (
                      <span style={{ color: "#999", fontSize: "12px" }}>
                        Not checked
                      </span>
                    )}
                  </td>
                  <td style={{ fontSize: "12px" }}>{doc.createdAt}</td>
                  <td>
                    <button
                      className="action-btn"
                      title="View details"
                      onClick={async () => {
                        setSelectedProject(doc);
                        setShowDetailModal(true);
                        // Fetch fresh data when modal opens
                        try {
                          const response = await projectsAPI.getProjects();
                          const freshProject = response.data.projects.find(
                            (p) =>
                              p._id === doc.id || p._id === doc.rawProject?._id,
                          );
                          if (freshProject) {
                            setSelectedProject({
                              ...doc,
                              rawProject: freshProject,
                              status: freshProject.status,
                            });
                          }
                        } catch (err) {
                          console.error("Failed to refresh project data", err);
                        }
                      }}
                    >
                      <i className="fas fa-eye"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "16px 20px",
                backgroundColor: "#f8fafc",
                borderTop: "1px solid #e2e8f0",
                borderRadius: "0 0 12px 12px",
              }}
            >
              <div style={{ fontSize: "14px", color: "#64748b" }}>
                Showing {startIndex + 1} -{" "}
                {Math.min(endIndex, filteredDocuments.length)} of{" "}
                {filteredDocuments.length} projects
              </div>

              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                {/* Previous Button */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: "8px 12px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "6px",
                    backgroundColor: currentPage === 1 ? "#f1f5f9" : "white",
                    color: currentPage === 1 ? "#94a3b8" : "#374151",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    fontWeight: "500",
                    fontSize: "13px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    transition: "all 0.2s",
                  }}
                >
                  <i
                    className="fas fa-chevron-left"
                    style={{ fontSize: "10px" }}
                  ></i>
                  Prev
                </button>

                {/* Page Numbers */}
                {getPageNumbers().map((page, index) => (
                  <button
                    key={index}
                    onClick={() =>
                      typeof page === "number" && handlePageChange(page)
                    }
                    disabled={page === "..."}
                    style={{
                      padding: "8px 14px",
                      border:
                        page === currentPage ? "none" : "1px solid #e2e8f0",
                      borderRadius: "6px",
                      backgroundColor:
                        page === currentPage
                          ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                          : page === "..."
                            ? "transparent"
                            : "white",
                      background:
                        page === currentPage
                          ? "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                          : page === "..."
                            ? "transparent"
                            : "white",
                      color:
                        page === currentPage
                          ? "white"
                          : page === "..."
                            ? "#94a3b8"
                            : "#374151",
                      cursor: page === "..." ? "default" : "pointer",
                      fontWeight: page === currentPage ? "600" : "500",
                      fontSize: "13px",
                      minWidth: "36px",
                      transition: "all 0.2s",
                    }}
                  >
                    {page}
                  </button>
                ))}

                {/* Next Button */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: "8px 12px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "6px",
                    backgroundColor:
                      currentPage === totalPages ? "#f1f5f9" : "white",
                    color: currentPage === totalPages ? "#94a3b8" : "#374151",
                    cursor:
                      currentPage === totalPages ? "not-allowed" : "pointer",
                    fontWeight: "500",
                    fontSize: "13px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    transition: "all 0.2s",
                  }}
                >
                  Next
                  <i
                    className="fas fa-chevron-right"
                    style={{ fontSize: "10px" }}
                  ></i>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Details Modal */}
      {showDetailModal && selectedProject && (
        <div
          className="modal-overlay"
          onClick={() => setShowDetailModal(false)}
          style={{
            background: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(4px)",
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: "800px",
              maxHeight: "90vh",
              overflowY: "auto",
              borderRadius: "16px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              background: "#ffffff",
            }}
          >
            <div
              className="modal-header"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                padding: "24px 28px",
                borderRadius: "16px 16px 0 0",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "none",
                position: "sticky",
                top: 0,
                zIndex: 10,
              }}
            >
              <div
                style={{ display: "flex", flexDirection: "column", gap: "6px" }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "12px" }}
                >
                  <div
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "10px",
                      background: "rgba(255, 255, 255, 0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <i className="fas fa-book" style={{ fontSize: "18px" }}></i>
                  </div>
                  <div>
                    <h2
                      style={{
                        margin: "0",
                        fontSize: "20px",
                        fontWeight: "700",
                        lineHeight: "1.3",
                        maxWidth: "500px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {selectedProject.projectTitle}
                    </h2>
                    <p
                      style={{
                        margin: "2px 0 0 0",
                        fontSize: "13px",
                        opacity: 0.85,
                        fontWeight: "500",
                      }}
                    >
                      Project Details & Analysis
                    </p>
                  </div>
                </div>
              </div>
              <button
                className="modal-close"
                onClick={() => setShowDetailModal(false)}
                style={{
                  background: "rgba(255, 255, 255, 0.2)",
                  border: "none",
                  color: "white",
                  fontSize: "18px",
                  cursor: "pointer",
                  padding: "0",
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = "rgba(255, 255, 255, 0.35)";
                  e.target.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "rgba(255, 255, 255, 0.2)";
                  e.target.style.transform = "scale(1)";
                }}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="modal-body" style={{ padding: "32px" }}>
              {/* Project Info Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                  marginBottom: "28px",
                }}
              >
                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "12px",
                    borderLeft: "4px solid #667eea",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 6px 0",
                      fontSize: "12px",
                      color: "#64748b",
                      fontWeight: "600",
                      textTransform: "uppercase",
                    }}
                  >
                    Student Name
                  </p>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "15px",
                      color: "#1e293b",
                      fontWeight: "600",
                    }}
                  >
                    {selectedProject.studentName || "N/A"}
                  </p>
                </div>

                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "12px",
                    borderLeft: "4px solid #667eea",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 6px 0",
                      fontSize: "12px",
                      color: "#64748b",
                      fontWeight: "600",
                      textTransform: "uppercase",
                    }}
                  >
                    Registration Number
                  </p>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "15px",
                      color: "#1e293b",
                      fontWeight: "600",
                    }}
                  >
                    {selectedProject.registrationNumber || "N/A"}
                  </p>
                </div>

                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "12px",
                    borderLeft: "4px solid #667eea",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 6px 0",
                      fontSize: "12px",
                      color: "#64748b",
                      fontWeight: "600",
                      textTransform: "uppercase",
                    }}
                  >
                    Supervisor
                  </p>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "15px",
                      color: "#1e293b",
                      fontWeight: "600",
                    }}
                  >
                    {selectedProject.supervisorName || "N/A"}
                  </p>
                </div>

                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#f8fafc",
                    borderRadius: "12px",
                    borderLeft: "4px solid #667eea",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 6px 0",
                      fontSize: "12px",
                      color: "#64748b",
                      fontWeight: "600",
                      textTransform: "uppercase",
                    }}
                  >
                    Degree Type
                  </p>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "15px",
                      color: "#1e293b",
                      fontWeight: "600",
                      textTransform: "capitalize",
                    }}
                  >
                    {selectedProject.degreeType || "N/A"}
                  </p>
                </div>
              </div>

              {/* Status & Date */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                  marginBottom: "28px",
                  paddingBottom: "28px",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <div>
                  <p
                    style={{
                      margin: "0 0 8px 0",
                      fontSize: "12px",
                      color: "#64748b",
                      fontWeight: "600",
                      textTransform: "uppercase",
                    }}
                  >
                    Upload Status
                  </p>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 16px",
                      borderRadius: "8px",
                      backgroundColor:
                        selectedProject.status === "draft"
                          ? "#f1f5f9"
                          : selectedProject.status === "submitted"
                            ? "#d1fae5"
                            : "#fef3c7",
                      color:
                        selectedProject.status === "draft"
                          ? "#64748b"
                          : selectedProject.status === "submitted"
                            ? "#10b981"
                            : "#92400e",
                      fontWeight: "600",
                      fontSize: "13px",
                    }}
                  >
                    <i
                      className={`fas ${selectedProject.status === "draft" ? "fa-clock" : selectedProject.status === "submitted" ? "fa-check-circle" : "fa-exclamation-circle"}`}
                    ></i>
                    {selectedProject.status === "draft"
                      ? "Draft"
                      : selectedProject.status === "submitted"
                        ? "Files Uploaded"
                        : selectedProject.status}
                  </span>
                </div>

                <div>
                  <p
                    style={{
                      margin: "0 0 8px 0",
                      fontSize: "12px",
                      color: "#64748b",
                      fontWeight: "600",
                      textTransform: "uppercase",
                    }}
                  >
                    Upload Date
                  </p>
                  <p
                    style={{
                      margin: "0",
                      fontSize: "14px",
                      color: "#1e293b",
                      fontWeight: "500",
                    }}
                  >
                    📅 {selectedProject.createdAt}
                  </p>
                </div>
              </div>

              {/* Files Information */}
              <div className="detail-section">
                <h3
                  style={{
                    marginTop: "20px",
                    marginBottom: "15px",
                    color: "#1e293b",
                    fontSize: "16px",
                    fontWeight: "600",
                  }}
                >
                  <i
                    className="fas fa-file-check"
                    style={{ marginRight: "8px", color: "#3b82f6" }}
                  ></i>
                  Document Analysis
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px",
                  }}
                >
                  {/* Abstract File */}
                  <div
                    style={{
                      padding: "15px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      backgroundColor: selectedProject.rawProject?.abstract
                        ?.similarityScore
                        ? "#f0f9ff"
                        : "#f8fafc",
                      transition: "all 0.2s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "8px",
                        gap: "8px",
                      }}
                    >
                      <i
                        className={`fas ${getFileIcon(selectedProject.rawProject?.abstract?.fileName).className}`}
                        style={{
                          color: getFileIcon(
                            selectedProject.rawProject?.abstract?.fileName,
                          ).color,
                          fontSize: "18px",
                        }}
                      ></i>
                      <span style={{ fontWeight: "600", color: "#1e293b" }}>
                        Abstract
                      </span>
                    </div>
                    {selectedProject.rawProject?.abstract?.fileName ||
                    selectedProject.rawProject?.abstract?.similarityScore !==
                      undefined ? (
                      <div>
                        {selectedProject.rawProject?.abstract?.fileName && (
                          <p
                            style={{
                              margin: "4px 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            📄 {selectedProject.rawProject.abstract.fileName}
                          </p>
                        )}
                        {selectedProject.rawProject?.abstract
                          ?.similarityScore !== undefined && (
                          <div
                            style={{
                              marginTop: "8px",
                              padding: "8px",
                              backgroundColor: "white",
                              borderRadius: "6px",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{ fontSize: "12px", color: "#64748b" }}
                            >
                              Plagiarism:
                            </span>
                            <span
                              style={{
                                padding: "2px 8px",
                                borderRadius: "4px",
                                backgroundColor:
                                  getSimilarityColor(
                                    selectedProject.rawProject.abstract
                                      .similarityScore,
                                  ) + "20",
                                color: getSimilarityColor(
                                  selectedProject.rawProject.abstract
                                    .similarityScore,
                                ),
                                fontWeight: "600",
                                fontSize: "12px",
                              }}
                            >
                              {
                                selectedProject.rawProject.abstract
                                  .similarityScore
                              }
                              %
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p
                        style={{
                          margin: "0",
                          fontSize: "12px",
                          color: "#94a3b8",
                        }}
                      >
                        ✗ Not checked
                      </p>
                    )}
                  </div>

                  {/* Chapter 1 File */}
                  <div
                    style={{
                      padding: "15px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      backgroundColor:
                        selectedProject.rawProject?.chapters?.chapter1
                          ?.similarityScore !== undefined
                          ? "#fef3c7"
                          : "#f8fafc",
                      transition: "all 0.2s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "8px",
                        gap: "8px",
                      }}
                    >
                      <i
                        className={`fas ${getFileIcon(selectedProject.rawProject?.chapters?.chapter1?.fileName).className}`}
                        style={{
                          color: getFileIcon(
                            selectedProject.rawProject?.chapters?.chapter1
                              ?.fileName,
                          ).color,
                          fontSize: "18px",
                        }}
                      ></i>
                      <span style={{ fontWeight: "600", color: "#1e293b" }}>
                        Chapter 1
                      </span>
                    </div>
                    {selectedProject.rawProject?.chapters?.chapter1?.fileName ||
                    selectedProject.rawProject?.chapters?.chapter1
                      ?.similarityScore !== undefined ? (
                      <div>
                        {selectedProject.rawProject?.chapters?.chapter1
                          ?.fileName && (
                          <p
                            style={{
                              margin: "4px 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            📄{" "}
                            {
                              selectedProject.rawProject.chapters.chapter1
                                .fileName
                            }
                          </p>
                        )}
                        {selectedProject.rawProject?.chapters?.chapter1
                          ?.similarityScore !== undefined && (
                          <div
                            style={{
                              marginTop: "8px",
                              padding: "8px",
                              backgroundColor: "white",
                              borderRadius: "6px",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{ fontSize: "12px", color: "#64748b" }}
                            >
                              Plagiarism:
                            </span>
                            <span
                              style={{
                                padding: "2px 8px",
                                borderRadius: "4px",
                                backgroundColor:
                                  getSimilarityColor(
                                    selectedProject.rawProject.chapters.chapter1
                                      .similarityScore,
                                  ) + "20",
                                color: getSimilarityColor(
                                  selectedProject.rawProject.chapters.chapter1
                                    .similarityScore,
                                ),
                                fontWeight: "600",
                                fontSize: "12px",
                              }}
                            >
                              {
                                selectedProject.rawProject.chapters.chapter1
                                  .similarityScore
                              }
                              %
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p
                        style={{
                          margin: "0",
                          fontSize: "12px",
                          color: "#94a3b8",
                        }}
                      >
                        ✗ Not checked
                      </p>
                    )}
                  </div>

                  {/* Chapter 2 File */}
                  <div
                    style={{
                      padding: "15px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      backgroundColor:
                        selectedProject.rawProject?.chapters?.chapter2
                          ?.similarityScore !== undefined
                          ? "#fef3c7"
                          : "#f8fafc",
                      transition: "all 0.2s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "8px",
                        gap: "8px",
                      }}
                    >
                      <i
                        className={`fas ${getFileIcon(selectedProject.rawProject?.chapters?.chapter2?.fileName).className}`}
                        style={{
                          color: getFileIcon(
                            selectedProject.rawProject?.chapters?.chapter2
                              ?.fileName,
                          ).color,
                          fontSize: "18px",
                        }}
                      ></i>
                      <span style={{ fontWeight: "600", color: "#1e293b" }}>
                        Chapter 2
                      </span>
                    </div>
                    {selectedProject.rawProject?.chapters?.chapter2?.fileName ||
                    selectedProject.rawProject?.chapters?.chapter2
                      ?.similarityScore !== undefined ? (
                      <div>
                        {selectedProject.rawProject?.chapters?.chapter2
                          ?.fileName && (
                          <p
                            style={{
                              margin: "4px 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            📄{" "}
                            {
                              selectedProject.rawProject.chapters.chapter2
                                .fileName
                            }
                          </p>
                        )}
                        {selectedProject.rawProject?.chapters?.chapter2
                          ?.similarityScore !== undefined && (
                          <div
                            style={{
                              marginTop: "8px",
                              padding: "8px",
                              backgroundColor: "white",
                              borderRadius: "6px",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{ fontSize: "12px", color: "#64748b" }}
                            >
                              Plagiarism:
                            </span>
                            <span
                              style={{
                                padding: "2px 8px",
                                borderRadius: "4px",
                                backgroundColor:
                                  getSimilarityColor(
                                    selectedProject.rawProject.chapters.chapter2
                                      .similarityScore,
                                  ) + "20",
                                color: getSimilarityColor(
                                  selectedProject.rawProject.chapters.chapter2
                                    .similarityScore,
                                ),
                                fontWeight: "600",
                                fontSize: "12px",
                              }}
                            >
                              {
                                selectedProject.rawProject.chapters.chapter2
                                  .similarityScore
                              }
                              %
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p
                        style={{
                          margin: "0",
                          fontSize: "12px",
                          color: "#94a3b8",
                        }}
                      >
                        ✗ Not checked
                      </p>
                    )}
                  </div>

                  {/* Chapter 3 File */}
                  <div
                    style={{
                      padding: "15px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      backgroundColor:
                        selectedProject.rawProject?.chapters?.chapter3
                          ?.similarityScore !== undefined
                          ? "#fef3c7"
                          : "#f8fafc",
                      transition: "all 0.2s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "8px",
                        gap: "8px",
                      }}
                    >
                      <i
                        className={`fas ${getFileIcon(selectedProject.rawProject?.chapters?.chapter3?.fileName).className}`}
                        style={{
                          color: getFileIcon(
                            selectedProject.rawProject?.chapters?.chapter3
                              ?.fileName,
                          ).color,
                          fontSize: "18px",
                        }}
                      ></i>
                      <span style={{ fontWeight: "600", color: "#1e293b" }}>
                        Chapter 3
                      </span>
                    </div>
                    {selectedProject.rawProject?.chapters?.chapter3?.fileName ||
                    selectedProject.rawProject?.chapters?.chapter3
                      ?.similarityScore !== undefined ? (
                      <div>
                        {selectedProject.rawProject?.chapters?.chapter3
                          ?.fileName && (
                          <p
                            style={{
                              margin: "4px 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            📄{" "}
                            {
                              selectedProject.rawProject.chapters.chapter3
                                .fileName
                            }
                          </p>
                        )}
                        {selectedProject.rawProject?.chapters?.chapter3
                          ?.similarityScore !== undefined && (
                          <div
                            style={{
                              marginTop: "8px",
                              padding: "8px",
                              backgroundColor: "white",
                              borderRadius: "6px",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{ fontSize: "12px", color: "#64748b" }}
                            >
                              Plagiarism:
                            </span>
                            <span
                              style={{
                                padding: "2px 8px",
                                borderRadius: "4px",
                                backgroundColor:
                                  getSimilarityColor(
                                    selectedProject.rawProject.chapters.chapter3
                                      .similarityScore,
                                  ) + "20",
                                color: getSimilarityColor(
                                  selectedProject.rawProject.chapters.chapter3
                                    .similarityScore,
                                ),
                                fontWeight: "600",
                                fontSize: "12px",
                              }}
                            >
                              {
                                selectedProject.rawProject.chapters.chapter3
                                  .similarityScore
                              }
                              %
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p
                        style={{
                          margin: "0",
                          fontSize: "12px",
                          color: "#94a3b8",
                        }}
                      >
                        ✗ Not checked
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Plagiarism Information */}
              {selectedProject.similarity !== null && (
                <div style={{ marginTop: "28px" }}>
                  <h3
                    style={{
                      marginBottom: "16px",
                      color: "#1e293b",
                      fontSize: "16px",
                      fontWeight: "600",
                    }}
                  >
                    <i
                      className="fas fa-shield-alt"
                      style={{ marginRight: "8px", color: "#667eea" }}
                    ></i>
                    Plagiarism Summary
                  </h3>
                  <div
                    style={{
                      padding: "20px",
                      backgroundColor: `${getSimilarityColor(selectedProject.similarity)}10`,
                      borderRadius: "12px",
                      border: `2px solid ${getSimilarityColor(selectedProject.similarity)}40`,
                      background:
                        "linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "16px",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: "600",
                          color: "#1e293b",
                          fontSize: "14px",
                        }}
                      >
                        Overall Similarity
                      </span>
                      <span
                        style={{
                          color: getSimilarityColor(selectedProject.similarity),
                          fontWeight: "700",
                          fontSize: "32px",
                        }}
                      >
                        {selectedProject.similarity}%
                      </span>
                    </div>
                    <div
                      style={{
                        width: "100%",
                        height: "12px",
                        backgroundColor: "#e2e8f0",
                        borderRadius: "6px",
                        overflow: "hidden",
                        marginBottom: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.min(selectedProject.similarity, 100)}%`,
                          height: "100%",
                          backgroundColor: getSimilarityColor(
                            selectedProject.similarity,
                          ),
                          borderRadius: "6px",
                          transition: "width 0.3s ease",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        justifyContent: "space-between",
                        fontSize: "12px",
                        color: "#64748b",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <i
                          className={`fas ${selectedProject.plagiarismStatus === "good" ? "fa-check-circle" : selectedProject.plagiarismStatus === "warning" ? "fa-exclamation-triangle" : "fa-times-circle"}`}
                          style={{
                            color: getSimilarityColor(
                              selectedProject.similarity,
                            ),
                          }}
                        ></i>
                        Status:{" "}
                        <strong>
                          {selectedProject.plagiarismStatus?.toUpperCase() ||
                            "UNCHECKED"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowDetailModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
