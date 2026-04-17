import React, { useState, useEffect } from "react";
import "../styles/PlagiarismCheck.css";
import { plagiarismAPI } from "../services/api";

export default function PlagiarismCheck() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFileObj, setSelectedFileObj] = useState(null);
  const [results, setResults] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const [pastResults, setPastResults] = useState([]);
  const [loadingResults, setLoadingResults] = useState(true);

  useEffect(() => {
    const fetchPastResults = async () => {
      try {
        setLoadingResults(true);
        const data = await plagiarismAPI.getPlagiarismResults();
        if (Array.isArray(data)) {
          setPastResults(data.slice(0, 10)); // Show last 10
        }
      } catch (err) {
        console.error("Error fetching past results:", err);
      } finally {
        setLoadingResults(false);
      }
    };

    fetchPastResults();
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file.name);
      setSelectedFileObj(file);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file.name);
      setSelectedFileObj(file);
    }
  };

  // Extract file content for plagiarism checking
  const extractFileContent = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          let content = e.target.result;

          // Check if content looks like binary data (has lots of non-printable chars)
          // This happens when reading .docx or .pdf as text
          const nonPrintableCount = (
            content.match(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g) || []
          ).length;
          const binaryRatio = nonPrintableCount / content.length;

          if (binaryRatio > 0.1) {
            // Content appears to be binary - try to extract readable text
            console.warn(
              `[Content] File appears to be binary format (${(binaryRatio * 100).toFixed(1)}% non-printable). Extracting readable text...`,
            );

            // Extract only printable ASCII and common Unicode text
            content = content
              .replace(/[^\x20-\x7E\xA0-\xFF\u0100-\uFFFF]/g, " ")
              .replace(/\s+/g, " ")
              .trim();

            console.log(
              `[Content] Extracted ${content.length} chars of readable text`,
            );
          }

          resolve(content);
        } catch (err) {
          reject(new Error("Failed to read file content"));
        }
      };

      reader.onerror = () => {
        reject(new Error("Error reading file"));
      };

      // Read as text for all formats
      reader.readAsText(file, "utf-8");
    });
  };

  const handleCheck = async () => {
    if (!selectedFileObj) {
      setError("Please select a file first");
      return;
    }

    setIsChecking(true);
    setError(null);

    try {
      // Extract file content
      const fileContent = await extractFileContent(selectedFileObj);

      if (!fileContent || fileContent.trim().length === 0) {
        setError("File content could not be extracted or is empty");
        setIsChecking(false);
        return;
      }

      // Call plagiarism check API with content
      const response = await plagiarismAPI.checkPlagiarism(
        selectedFile,
        fileContent,
      );

      if (response.data && response.data.success) {
        const result = response.data.result;
        setResults({
          fileName: selectedFile,
          similarity: result.similarity?.percentage || 0,
          status: result.similarity?.status || "good",
          totalSources: result.totalMatches || 0,
          matches: result.matchedSources?.length || 0,
          matchedSources: result.matchedSources || [],
          report: result,
        });
        setPastResults((prev) => [result, ...prev.slice(0, 9)]);
      } else {
        setError(response.data?.error || "Failed to check plagiarism");
      }
    } catch (err) {
      console.error("Plagiarism check error:", err);
      setError(err.message || "An error occurred during plagiarism check");
    } finally {
      setIsChecking(false);
    }
  };

  const getSimilarityColor = (similarity) => {
    if (similarity < 25) return "#10b981";
    if (similarity < 50) return "#f59e0b";
    return "#ef4444";
  };

  const getSimilarityStatus = (similarity) => {
    if (similarity < 25) return "Low";
    if (similarity < 50) return "Medium";
    return "High";
  };

  const getStatusColor = (similarity) => {
    if (similarity < 20) return "green";
    if (similarity < 50) return "orange";
    return "red";
  };

  const getStatusText = (similarity) => {
    if (similarity < 20) return "Low";
    if (similarity < 50) return "Medium";
    return "High";
  };

  return (
    <div className="plagiarism-content">
      {/* Header Section */}
      <section className="plagiarism-header">
        <div className="plagiarism-banner">
          <div className="plagiarism-banner-content">
            <h1>Plagiarism Detection Engine</h1>
            <p>
              Upload documents to check for originality. Our system compares
              your content against academic databases, web sources, and your
              repository to detect potential plagiarism.
            </p>
          </div>
          <div className="banner-icon">
            <i className="fas fa-search"></i>
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section className="upload-section">
        <h2 className="section-title">
          <i className="fas fa-upload"></i> Upload Documents for Analysis
        </h2>
        <p style={{ color: "var(--text-light)", marginBottom: "20px" }}>
          Supported formats: PDF, DOC, DOCX, TXT (Max file size: 10MB)
        </p>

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

        <div
          className={`upload-area ${dragActive ? "dragover" : ""}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="upload-icon">
            <i className="fas fa-cloud-upload-alt"></i>
          </div>
          <div className="upload-text">Upload Document</div>
          <div className="upload-subtext">
            Drag & drop your file here or click to browse
          </div>
          <label
            className="upload-btn"
            style={{ pointerEvents: isChecking ? "none" : "auto" }}
          >
            Browse Files
            <input
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.doc,.docx,.txt"
              style={{ display: "none" }}
              disabled={isChecking}
            />
          </label>
        </div>

        {selectedFile && (
          <div className="selected-info">
            <i className="fas fa-file"></i>
            <span>{selectedFile}</span>
            {!results && (
              <button
                className="btn btn-primary"
                onClick={handleCheck}
                disabled={isChecking}
              >
                {isChecking ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Checking...
                  </>
                ) : (
                  <>
                    <i className="fas fa-search"></i> Check Plagiarism
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </section>

      {/* Results Section */}
      {results && (
        <section className="results-section">
          <h2 className="section-title">
            <i className="fas fa-chart-pie"></i> Plagiarism Check Results
          </h2>

          <div className="result-card">
            <div className="result-header">
              <h3>{results.fileName}</h3>
              <span
                className={`status-badge`}
                style={{
                  backgroundColor:
                    getSimilarityStatus(results.similarity) === "Low"
                      ? "#d1fae5"
                      : getSimilarityStatus(results.similarity) === "Medium"
                        ? "#fef3c7"
                        : "#fee2e2",
                  color:
                    getSimilarityStatus(results.similarity) === "Low"
                      ? "#065f46"
                      : getSimilarityStatus(results.similarity) === "Medium"
                        ? "#78350f"
                        : "#7f1d1d",
                }}
              >
                {getSimilarityStatus(results.similarity)} Similarity
              </span>
            </div>

            <div className="similarity-score">
              <div className="score-circle">
                <div
                  className="score-value"
                  style={{ color: getSimilarityColor(results.similarity) }}
                >
                  {results.similarity}%
                </div>
              </div>
              <div
                className="score-bar"
                style={{
                  background: `linear-gradient(to right, ${getSimilarityColor(results.similarity)} 0%, ${getSimilarityColor(results.similarity)} ${results.similarity}%, #e5e7eb ${results.similarity}%, #e5e7eb 100%)`,
                }}
              ></div>
            </div>

            <div className="result-stats">
              <div className="stat-box">
                <div className="stat-value">{results.totalSources}</div>
                <div className="stat-label">Matching Sources</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{results.matches}</div>
                <div className="stat-label">Matched Snippets</div>
              </div>
            </div>

            <div className="result-actions">
              <button className="btn btn-secondary">
                <i className="fas fa-download"></i> Download Report
              </button>
              <button className="btn btn-primary">
                <i className="fas fa-check"></i> Accept Result
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Past Results */}
      {!loadingResults && pastResults.length > 0 && (
        <section className="past-results-section">
          <h2 className="section-title">
            <i className="fas fa-history"></i> Previous Checks
          </h2>

          <table className="results-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Similarity</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pastResults.map((result) => {
                const status = getStatusText(result.similarityScore || 0);
                const statusColor = getStatusColor(result.similarityScore || 0);
                return (
                  <tr key={result._id || result.id}>
                    <td>
                      <i className="fas fa-file"></i>{" "}
                      {result.fileName || "Document"}
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>
                        {result.similarityScore || 0}%
                      </span>
                    </td>
                    <td>
                      <span
                        className="status-badge"
                        style={{
                          backgroundColor:
                            statusColor === "green"
                              ? "#d1fae5"
                              : statusColor === "orange"
                                ? "#fef3c7"
                                : "#fee2e2",
                          color:
                            statusColor === "green"
                              ? "#065f46"
                              : statusColor === "orange"
                                ? "#78350f"
                                : "#7f1d1d",
                        }}
                      >
                        {status}
                      </span>
                    </td>
                    <td>{new Date(result.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="action-btn">
                        <i className="fas fa-eye"></i>
                      </button>
                      <button className="action-btn">
                        <i className="fas fa-download"></i>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {loadingResults && (
        <section className="past-results-section">
          <h2 className="section-title">
            <i className="fas fa-history"></i> Previous Checks
          </h2>
          <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
            <i
              className="fas fa-spinner fa-spin"
              style={{ fontSize: "24px", marginBottom: "10px" }}
            ></i>
            <p>Loading previous checks...</p>
          </div>
        </section>
      )}
    </div>
  );
}
