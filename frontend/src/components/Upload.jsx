import React, { useState } from "react";
import "../styles/Upload.css";
import { projectsAPI, plagiarismAPI } from "../services/api";

export default function Upload() {
  const [formData, setFormData] = useState({
    projectTitle: "",
    studentName: "",
    registrationNumber: "",
    supervisorName: "",
    degreeType: "",
    submissionDate: "",
  });

  const [uploadedFiles, setUploadedFiles] = useState({
    abstract: null,
    chapter1: null,
    chapter2: null,
    chapter3: null,
  });

  const [dragActive, setDragActive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [savedProject, setSavedProject] = useState(null);
  const [plagiarismResults, setPlagiarismResults] = useState({});
  const [checkingPlagiarism, setCheckingPlagiarism] = useState(false);
  const [showPlagiarismModal, setShowPlagiarismModal] = useState(false);
  const [plagiarismReport, setPlagiarismReport] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' or 'error'
  const [progressLogs, setProgressLogs] = useState([]);
  const [currentStep, setCurrentStep] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchResults, setSearchResults] = useState([]); // For multiple matches
  const [existingFiles, setExistingFiles] = useState({
    abstract: false,
    chapter1: false,
    chapter2: false,
    chapter3: false,
  });
  const [projectCompleted, setProjectCompleted] = useState(false);

  // Helper to add progress log entries
  const addProgressLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setProgressLogs((prev) => [...prev, { message, type, timestamp }]);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
  };

  const handleSearchTermChange = async (value) => {
    setSearchTerm(value);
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
        .slice(0, 8)
        .map((proj) => ({
          id: proj._id,
          title: proj.projectTitle,
          studentName: proj.studentName,
          supervisorName: proj.supervisorName,
          registrationNumber: proj.registrationNumber,
          degreeType: proj.degreeType,
        }));

      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = async (suggestion) => {
    setSearchTerm(suggestion.title);
    setShowSuggestions(false);
    setSuggestions([]);

    try {
      const response = await projectsAPI.searchProject(suggestion.title);
      setSearchResult(response.data);
      if (response.data.found && response.data.project) {
        setSelectedProject(response.data.project);
        // Check which files already exist
        const project = response.data.project;
        setExistingFiles({
          abstract: !!(
            project.abstract?.fileName || project.abstract?.similarityScore
          ),
          chapter1: !!(
            project.chapters?.chapter1?.fileName ||
            project.chapters?.chapter1?.similarityScore
          ),
          chapter2: !!(
            project.chapters?.chapter2?.fileName ||
            project.chapters?.chapter2?.similarityScore
          ),
          chapter3: !!(
            project.chapters?.chapter3?.fileName ||
            project.chapters?.chapter3?.similarityScore
          ),
        });
        // Check if project is completed
        const { isCompleted } = checkIfProjectCompleted(project);
        setProjectCompleted(isCompleted);
      }
    } catch (error) {
      console.error("Error searching project:", error);
      setSearchResult({
        success: false,
        error: "Error searching for project",
      });
    }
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
          message: `No projects found with title containing "${searchTerm}". You can create a new project.`,
        });
        setSearchResults([]);
        setSelectedProject(null);
      } else if (matches.length === 1) {
        // Exactly one match - auto-select
        const project = matches[0];
        setSearchResult({
          found: true,
          message: `Project "${project.projectTitle}" found.`,
          project: project,
        });
        setSelectedProject(project);
        setSearchResults([]);
        // Check which files already exist
        setExistingFiles({
          abstract: !!(
            project.abstract?.fileName || project.abstract?.similarityScore
          ),
          chapter1: !!(
            project.chapters?.chapter1?.fileName ||
            project.chapters?.chapter1?.similarityScore
          ),
          chapter2: !!(
            project.chapters?.chapter2?.fileName ||
            project.chapters?.chapter2?.similarityScore
          ),
          chapter3: !!(
            project.chapters?.chapter3?.fileName ||
            project.chapters?.chapter3?.similarityScore
          ),
        });
      } else {
        // Multiple matches - show list for user to choose
        setSearchResult({
          found: false,
          message: `Found ${matches.length} projects matching "${searchTerm}". Please select one below:`,
          multipleMatches: true,
        });
        setSearchResults(matches);
        setSelectedProject(null);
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

  const handleNewProjectClick = () => {
    setSearchTerm("");
    setSearchResult(null);
    setSearchResults([]);
    setSelectedProject(null);
    setProjectCompleted(false);
    setExistingFiles({
      abstract: false,
      chapter1: false,
      chapter2: false,
      chapter3: false,
    });
  };

  const checkIfProjectCompleted = (project) => {
    // Check if all uploaded files in the project have passed plagiarism checks
    // (similarity score <= 15, which means "good" status)
    const fileStatuses = [];

    if (project.abstract?.fileName) {
      const abstractScore = project.abstract?.similarityScore;
      fileStatuses.push({
        type: "abstract",
        hasFile: true,
        passed: abstractScore !== undefined && abstractScore <= 15,
        score: abstractScore,
      });
    }

    Object.entries(project.chapters || {}).forEach(([key, chapter]) => {
      if (chapter?.fileName) {
        const score = chapter?.similarityScore;
        fileStatuses.push({
          type: key,
          hasFile: true,
          passed: score !== undefined && score <= 15,
          score: score,
        });
      }
    });

    // Project is completed if it has files and all files have passed plagiarism checks
    const isCompleted =
      fileStatuses.length > 0 && fileStatuses.every((f) => f.passed);

    return { isCompleted, fileStatuses };
  };

  // Check if there are any remaining files to upload
  const hasFilesToUpload = () => {
    // If abstract is not uploaded, there are files to upload
    if (!existingFiles.abstract) return true;
    // Check if any chapter is not uploaded but selected for upload
    return false;
  };

  // Get similarity color for display
  const getSimilarityColor = (score) => {
    if (score === undefined || score === null) return "#64748b";
    if (score <= 15) return "#10b981"; // Green - Good
    if (score <= 40) return "#f59e0b"; // Yellow - Moderate
    return "#ef4444"; // Red - High
  };

  // Get similarity label
  const getSimilarityLabel = (score) => {
    if (score === undefined || score === null) return "Not Checked";
    if (score <= 15) return "Good";
    if (score <= 40) return "Moderate";
    return "High";
  };

  const handleSelectFromResults = (project) => {
    setSelectedProject(project);
    setSearchResult({
      found: true,
      message: `Project "${project.projectTitle}" selected.`,
      project: project,
    });
    setSearchResults([]);
    // Check which files already exist
    setExistingFiles({
      abstract: !!(
        project.abstract?.fileName || project.abstract?.similarityScore
      ),
      chapter1: !!(
        project.chapters?.chapter1?.fileName ||
        project.chapters?.chapter1?.similarityScore
      ),
      chapter2: !!(
        project.chapters?.chapter2?.fileName ||
        project.chapters?.chapter2?.similarityScore
      ),
      chapter3: !!(
        project.chapters?.chapter3?.fileName ||
        project.chapters?.chapter3?.similarityScore
      ),
    });
    // Check if project is completed
    const { isCompleted } = checkIfProjectCompleted(project);
    setProjectCompleted(isCompleted);
  };

  // Extract file content as text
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
      reader.readAsText(file, "utf-8");
    });
  };

  const checkFilePlagiarism = async (fileType, fileName, fileObj) => {
    const fileTypeLabel =
      fileType === "abstract"
        ? "Abstract"
        : fileType === "chapter1"
          ? "Chapter 1"
          : fileType === "chapter2"
            ? "Chapter 2"
            : "Chapter 3";
    try {
      console.log(`[Plagiarism] Starting check for ${fileType}:`, fileName);
      addProgressLog(`📄 Processing ${fileTypeLabel}: ${fileName}`, "info");
      setCurrentStep(`Analyzing ${fileTypeLabel}`);

      // Extract file content
      if (!fileObj) {
        throw new Error("File object is missing");
      }

      addProgressLog(`📖 Extracting content from ${fileName}...`, "info");
      const fileContent = await extractFileContent(fileObj);
      if (!fileContent || fileContent.trim().length === 0) {
        throw new Error("File content is empty");
      }
      addProgressLog(
        `✓ Extracted ${fileContent.length.toLocaleString()} characters`,
        "success",
      );

      const projectId = selectedProject?._id || savedProject?._id || null;
      console.log(`[Plagiarism] Project ID:`, projectId);
      console.log(`[Plagiarism] File Type:`, fileType);
      console.log(`[Plagiarism] File Content Length:`, fileContent.length);

      addProgressLog(
        `🔍 Comparing ${fileTypeLabel} against database...`,
        "info",
      );
      setCurrentStep(`Comparing ${fileTypeLabel} with existing documents`);

      const response = await plagiarismAPI.checkPlagiarism(
        fileName,
        fileContent,
        projectId,
        fileType,
      );
      console.log(`[Plagiarism] Response received:`, response);
      console.log(
        `[Plagiarism] Result for ${fileType}:`,
        response.data?.result,
      );

      const result = response.data?.result;
      if (result) {
        const score = result.similarityScore || 0;
        const status =
          score >= 70 ? "error" : score >= 40 ? "warning" : "success";
        addProgressLog(
          `✓ ${fileTypeLabel}: ${score.toFixed(1)}% similarity detected`,
          status,
        );
      }

      return result;
    } catch (error) {
      console.error(
        `[Plagiarism] Error checking plagiarism for ${fileType}:`,
        error.response?.data || error.message,
      );
      addProgressLog(
        `✗ Error checking ${fileTypeLabel}: ${error.message}`,
        "error",
      );
      setError(
        `Plagiarism check failed for ${fileType}: ${error.response?.data?.error || error.message}`,
      );
      return null;
    }
  };

  const handleCheckPlagiarism = async () => {
    console.log("[Upload] Starting plagiarism checks...");
    setCheckingPlagiarism(true);
    setPlagiarismResults({});
    setProgressLogs([]); // Clear previous logs
    setCurrentStep("Initializing plagiarism check");

    // Count files to check
    const filesToCheck = [
      uploadedFiles.abstract?.file ? "Abstract" : null,
      uploadedFiles.chapter1?.file ? "Chapter 1" : null,
      uploadedFiles.chapter2?.file ? "Chapter 2" : null,
      uploadedFiles.chapter3?.file ? "Chapter 3" : null,
    ].filter(Boolean);

    addProgressLog(
      `🚀 Starting plagiarism check for ${filesToCheck.length} file(s)`,
      "info",
    );
    addProgressLog(`📋 Files to check: ${filesToCheck.join(", ")}`, "info");

    const newResults = {};

    try {
      // Check plagiarism for abstract (required)
      if (uploadedFiles.abstract?.file) {
        console.log("Checking plagiarism for abstract...");
        const abstractResult = await checkFilePlagiarism(
          "abstract",
          uploadedFiles.abstract.name,
          uploadedFiles.abstract.file,
        );
        console.log("[Upload] Abstract check result:", abstractResult);
        if (abstractResult) {
          newResults.abstract = abstractResult;
        }
      }

      // Check plagiarism for chapters (optional)
      if (uploadedFiles.chapter1?.file) {
        console.log("[Upload] Checking plagiarism for chapter1...");
        const chapter1Result = await checkFilePlagiarism(
          "chapter1",
          uploadedFiles.chapter1.name,
          uploadedFiles.chapter1.file,
        );
        console.log("[Upload] Chapter1 result:", chapter1Result);
        if (chapter1Result) {
          newResults.chapter1 = chapter1Result;
        }
      }

      if (uploadedFiles.chapter2?.file) {
        console.log("[Upload] Checking plagiarism for chapter2...");
        const chapter2Result = await checkFilePlagiarism(
          "chapter2",
          uploadedFiles.chapter2.name,
          uploadedFiles.chapter2.file,
        );
        console.log("[Upload] Chapter2 result:", chapter2Result);
        if (chapter2Result) {
          newResults.chapter2 = chapter2Result;
        }
      }

      if (uploadedFiles.chapter3?.file) {
        console.log("[Upload] Checking plagiarism for chapter3...");
        const chapter3Result = await checkFilePlagiarism(
          "chapter3",
          uploadedFiles.chapter3.name,
          uploadedFiles.chapter3.file,
        );
        console.log("[Upload] Chapter3 result:", chapter3Result);
        if (chapter3Result) {
          newResults.chapter3 = chapter3Result;
        }
      }

      console.log("[Upload] All plagiarism checks completed:", newResults);
      addProgressLog(`✅ Plagiarism check completed for all files!`, "success");
      setCurrentStep("Complete");
      setPlagiarismResults(newResults);
      return newResults;
    } catch (error) {
      console.error("Error during plagiarism check:", error);
      addProgressLog(
        `❌ Error: ${error.message || "Failed to check plagiarism"}`,
        "error",
      );
      setError("Failed to check plagiarism");
      return null;
    } finally {
      setCheckingPlagiarism(false);
    }
  };

  const handleSaveProjectDetails = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.projectTitle.trim()) {
        setError("Project title is required");
        setLoading(false);
        return;
      }
      if (!formData.studentName.trim()) {
        setError("Student name is required");
        setLoading(false);
        return;
      }
      if (!formData.registrationNumber.trim()) {
        setError("Registration number is required");
        setLoading(false);
        return;
      }
      if (!formData.supervisorName.trim()) {
        setError("Supervisor name is required");
        setLoading(false);
        return;
      }
      if (!formData.degreeType) {
        setError("Degree type is required");
        setLoading(false);
        return;
      }

      // Create form data for API (without files)
      const projectData = {
        projectTitle: formData.projectTitle,
        studentName: formData.studentName,
        registrationNumber: formData.registrationNumber,
        supervisorName: formData.supervisorName,
        degreeType: formData.degreeType,
      };

      const result = await projectsAPI.createProject(projectData);
      if (result.data.success) {
        setSavedProject(result.data.project);
        setSuccess(true);
        setError(null);
        setTimeout(() => {
          setSuccess(false);
        }, 3000);
      } else {
        setError(result.data.error || "Failed to save project details");
      }
    } catch (err) {
      console.error("Error:", err);
      setError(
        err.response?.data?.error ||
          err.message ||
          "An unexpected error occurred. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e, fileType) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(fileType);
    } else if (e.type === "dragleave") {
      setDragActive(null);
    }
  };

  const handleDrop = (e, fileType) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(null);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFiles((prev) => ({
        ...prev,
        [fileType]: {
          file: file,
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2) + " MB",
        },
      }));
    }
  };

  const handleFileSelect = (e, fileType) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFiles((prev) => ({
        ...prev,
        [fileType]: {
          file: file,
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2) + " MB",
        },
      }));
    }
  };

  const removeFile = (fileType) => {
    setUploadedFiles((prev) => ({
      ...prev,
      [fileType]: null,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      // Validate required files
      if (!uploadedFiles.abstract?.file) {
        setError("Project abstract is required");
        setLoading(false);
        return;
      }

      // Step 1: Check plagiarism for all files
      console.log("Starting plagiarism check...");
      const plagiarismChecks = await handleCheckPlagiarism();

      if (!plagiarismChecks) {
        setError("Failed to complete plagiarism check. Please try again.");
        setLoading(false);
        return;
      }

      // Step 2: Check if any file has critical plagiarism
      const criticalPlagiarism = Object.values(plagiarismChecks).some(
        (result) => result.similarity?.status === "critical",
      );

      if (criticalPlagiarism) {
        setError(
          "Cannot upload: Critical plagiarism detected in one or more files. Please review and revise your content.",
        );
        setLoading(false);
        return;
      }

      // Step 3: If no critical plagiarism, proceed with upload
      // Create form data for API
      const projectFormData = new FormData();

      if (selectedProject) {
        // If editing existing searched project, use those details
        projectFormData.append("projectId", selectedProject._id);
        projectFormData.append("projectTitle", selectedProject.projectTitle);
        projectFormData.append("studentName", selectedProject.studentName);
        projectFormData.append(
          "registrationNumber",
          selectedProject.registrationNumber,
        );
        projectFormData.append(
          "supervisorName",
          selectedProject.supervisorName,
        );
        projectFormData.append("degreeType", selectedProject.degreeType);
      } else if (savedProject) {
        // If uploading to a recently saved project, use those details
        projectFormData.append("projectId", savedProject._id);
        projectFormData.append("projectTitle", savedProject.projectTitle);
        projectFormData.append("studentName", savedProject.studentName);
        projectFormData.append(
          "registrationNumber",
          savedProject.registrationNumber,
        );
        projectFormData.append("supervisorName", savedProject.supervisorName);
        projectFormData.append("degreeType", savedProject.degreeType);
      } else {
        // Creating new project with files in one go
        projectFormData.append("projectTitle", formData.projectTitle);
        projectFormData.append("studentName", formData.studentName);
        projectFormData.append(
          "registrationNumber",
          formData.registrationNumber,
        );
        projectFormData.append("supervisorName", formData.supervisorName);
        projectFormData.append("degreeType", formData.degreeType);
      }

      projectFormData.append("abstract", uploadedFiles.abstract.file);
      if (uploadedFiles.chapter1?.file)
        projectFormData.append("chapter1", uploadedFiles.chapter1.file);
      if (uploadedFiles.chapter2?.file)
        projectFormData.append("chapter2", uploadedFiles.chapter2.file);
      if (uploadedFiles.chapter3?.file)
        projectFormData.append("chapter3", uploadedFiles.chapter3.file);

      const result = await projectsAPI.createProject(projectFormData);
      if (result.data.success) {
        console.log(
          "[Upload] Project uploaded successfully, dispatching event...",
        );
        setSuccess(true);
        setUploadStatus("success");

        // Mark uploaded files as existing to prevent re-upload
        setExistingFiles({
          abstract: uploadedFiles.abstract?.file
            ? true
            : existingFiles.abstract,
          chapter1: uploadedFiles.chapter1?.file
            ? true
            : existingFiles.chapter1,
          chapter2: uploadedFiles.chapter2?.file
            ? true
            : existingFiles.chapter2,
          chapter3: uploadedFiles.chapter3?.file
            ? true
            : existingFiles.chapter3,
        });

        // Show plagiarism report modal
        setPlagiarismReport(plagiarismChecks);
        setShowPlagiarismModal(true);
        // Trigger Repository refresh
        window.dispatchEvent(new Event("projectUploadComplete"));
        console.log("[Upload] projectUploadComplete event dispatched");
        // Reset form and close modal after 5 seconds
        setTimeout(() => {
          setFormData({
            projectTitle: "",
            studentName: "",
            registrationNumber: "",
            supervisorName: "",
            degreeType: "",
            submissionDate: "",
          });
          setUploadedFiles({
            abstract: null,
            chapter1: null,
            chapter2: null,
            chapter3: null,
          });
          setExistingFiles({
            abstract: false,
            chapter1: false,
            chapter2: false,
            chapter3: false,
          });
          setPlagiarismResults({});
          setSearchTerm("");
          setSearchResult(null);
          setSelectedProject(null);
          setSavedProject(null);
          setSuccess(false);
          setProjectCompleted(false);
        }, 5000);
      } else {
        setError(result.data.error || "Failed to upload project");
        setUploadStatus("error");
      }
    } catch (err) {
      console.error("Upload error:", err);
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "An unexpected error occurred. Please try again.";
      setError(errorMessage);
      setUploadStatus("error");
    } finally {
      setLoading(false);
    }
  };

  const FileUploadArea = ({
    fileType,
    label,
    info,
    icon = "fa-file-alt",
    required = false,
  }) => {
    const isAlreadyUploaded =
      (selectedProject || savedProject) && existingFiles[fileType];

    return (
      <div className="form-group">
        <label className={required ? "required" : ""}>{label}</label>
        <div className="field-info">{info}</div>

        {isAlreadyUploaded ? (
          <div
            style={{
              padding: "16px",
              backgroundColor: "#f3f4f6",
              border: "2px solid #d1d5db",
              borderRadius: "8px",
              textAlign: "center",
              color: "#374151",
            }}
          >
            <i
              className="fas fa-check-circle"
              style={{ color: "#6b7280", marginRight: "8px", fontSize: "18px" }}
            ></i>
            <p style={{ margin: "0", fontWeight: "600" }}>
              ✓ File Already Uploaded
            </p>
            <p
              style={{
                margin: "6px 0 0 0",
                fontSize: "13px",
                color: "#6b7280",
              }}
            >
              This file has already been processed and checked for plagiarism
            </p>
          </div>
        ) : !uploadedFiles[fileType] ? (
          <div
            className={`file-upload-area ${dragActive === fileType ? "dragover" : ""}`}
            onDragEnter={(e) => handleDrag(e, fileType)}
            onDragLeave={(e) => handleDrag(e, fileType)}
            onDragOver={(e) => handleDrag(e, fileType)}
            onDrop={(e) => handleDrop(e, fileType)}
          >
            <div className="upload-icon">
              <i className={`fas ${icon}`}></i>
            </div>
            <div className="upload-text">Upload File</div>
            <div className="upload-subtext">
              Drag & drop your file here or click to browse
            </div>
            <label
              className="browse-btn"
              style={{ pointerEvents: loading ? "none" : "auto" }}
            >
              Browse Files
              <input
                type="file"
                className="file-input"
                onChange={(e) => handleFileSelect(e, fileType)}
                accept=".doc,.docx,.pdf,.txt"
                style={{ display: "none" }}
                disabled={loading}
              />
            </label>
          </div>
        ) : (
          <div className="selected-file">
            <div className="file-icon">
              <i className={`fas ${icon}`}></i>
            </div>
            <div className="file-info">
              <div className="file-name">{uploadedFiles[fileType].name}</div>
              <div className="file-size">{uploadedFiles[fileType].size}</div>
            </div>
            <button
              type="button"
              className="remove-file"
              onClick={() => removeFile(fileType)}
              disabled={loading}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="upload-content">
      {/* Loading Overlay with Progress Logs */}
      {(loading || checkingPlagiarism) && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            backdropFilter: "blur(2px)",
          }}
        >
          <div
            style={{
              backgroundColor: "white",
              padding: "30px",
              borderRadius: "16px",
              textAlign: "center",
              boxShadow: "0 25px 80px rgba(0, 0, 0, 0.4)",
              minWidth: "450px",
              maxWidth: "550px",
              maxHeight: "80vh",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div style={{ marginBottom: "20px" }}>
              <i
                className="fas fa-spinner fa-spin"
                style={{
                  fontSize: "40px",
                  color: "#2563eb",
                  marginBottom: "15px",
                  display: "block",
                }}
              ></i>
              <h3
                style={{
                  margin: "0 0 8px 0",
                  color: "#1e293b",
                  fontSize: "20px",
                }}
              >
                {checkingPlagiarism
                  ? "Checking Plagiarism"
                  : "Uploading Project"}
              </h3>
              <p style={{ margin: "0", color: "#64748b", fontSize: "14px" }}>
                {currentStep || "Processing your files..."}
              </p>
            </div>

            {/* Progress Logs */}
            {progressLogs.length > 0 && (
              <div
                style={{
                  backgroundColor: "#1e293b",
                  borderRadius: "10px",
                  padding: "15px",
                  textAlign: "left",
                  maxHeight: "280px",
                  overflowY: "auto",
                  fontFamily: "'Consolas', 'Monaco', monospace",
                  fontSize: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "10px",
                    paddingBottom: "8px",
                    borderBottom: "1px solid #374151",
                  }}
                >
                  <i
                    className="fas fa-terminal"
                    style={{ color: "#10b981", fontSize: "14px" }}
                  ></i>
                  <span style={{ color: "#9ca3af", fontWeight: "600" }}>
                    Process Log
                  </span>
                </div>
                {progressLogs.map((log, index) => (
                  <div
                    key={index}
                    style={{
                      padding: "6px 0",
                      borderBottom:
                        index < progressLogs.length - 1
                          ? "1px solid #374151"
                          : "none",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      animation: "fadeIn 0.3s ease",
                    }}
                  >
                    <span
                      style={{
                        color: "#64748b",
                        fontSize: "10px",
                        minWidth: "60px",
                        flexShrink: 0,
                      }}
                    >
                      {log.timestamp}
                    </span>
                    <span
                      style={{
                        color:
                          log.type === "success"
                            ? "#10b981"
                            : log.type === "error"
                              ? "#ef4444"
                              : log.type === "warning"
                                ? "#f59e0b"
                                : "#e2e8f0",
                        wordBreak: "break-word",
                      }}
                    >
                      {log.message}
                    </span>
                  </div>
                ))}
                {/* Blinking cursor effect */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginTop: "8px",
                    color: "#10b981",
                  }}
                >
                  <span style={{ marginRight: "5px" }}>❯</span>
                  <span
                    style={{
                      animation: "blink 1s infinite",
                      width: "8px",
                      height: "16px",
                      backgroundColor: "#10b981",
                    }}
                  ></span>
                </div>
              </div>
            )}

            {/* Progress Bar */}
            <div style={{ marginTop: "20px" }}>
              <div
                style={{
                  height: "4px",
                  backgroundColor: "#e2e8f0",
                  borderRadius: "2px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    backgroundColor: "#2563eb",
                    borderRadius: "2px",
                    animation: "progress 2s ease-in-out infinite",
                    width: "40%",
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSS Animation for cursor blink and progress */}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes progress {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(150%); }
          100% { transform: translateX(150%); }
        }
      `}</style>
      {/* Form Header */}
      <div className="form-header">
        <h1>Upload New Project</h1>
        <p>
          Complete all required fields and upload project content. All uploaded
          files will be processed through the plagiarism engine.
        </p>
      </div>

      {/* Project Search Section */}
      {!selectedProject && (
        <div
          style={{
            backgroundColor: "white",
            padding: "20px",
            borderRadius: "10px",
            marginBottom: "30px",
            border: "1px solid #e2e8f0",
          }}
        >
          <h3 style={{ marginBottom: "15px", color: "#1e293b" }}>
            Search Existing Project or Create New
          </h3>
          <form
            onSubmit={handleSearchProject}
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "15px",
              position: "relative",
            }}
          >
            <div style={{ position: "relative", flex: 1 }}>
              <input
                type="text"
                placeholder="Enter project title to search..."
                value={searchTerm}
                onChange={(e) => handleSearchTermChange(e.target.value)}
                onFocus={() =>
                  searchTerm && setShowSuggestions(suggestions.length > 0)
                }
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1.5px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  transition: "all 0.3s ease",
                }}
              />
              {showSuggestions && suggestions.length > 0 && (
                <div
                  className="search-suggestions-dropdown"
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    backgroundColor: "white",
                    border: "1px solid #e2e8f0",
                    borderTop: "none",
                    borderRadius: "0 0 8px 8px",
                    maxHeight: "300px",
                    overflowY: "auto",
                    zIndex: 1000,
                    boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                  }}
                >
                  {suggestions.map((suggestion) => (
                    <div
                      key={suggestion.id}
                      onClick={() => handleSuggestionClick(suggestion)}
                      style={{
                        padding: "12px 16px",
                        borderBottom: "1px solid #f3f4f6",
                        cursor: "pointer",
                        transition: "all 0.2s ease",
                        backgroundColor: "white",
                      }}
                      className="suggestion-item"
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#f3f4f6";
                        e.currentTarget.style.borderLeftColor = "#6b7280";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "white";
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          gap: "12px",
                          alignItems: "flex-start",
                        }}
                      >
                        <div style={{ color: "#6b7280", marginTop: "2px" }}>
                          <i
                            className="fas fa-folder"
                            style={{ fontSize: "14px" }}
                          ></i>
                        </div>
                        <div style={{ flex: 1 }}>
                          <p
                            style={{
                              margin: "0 0 4px 0",
                              fontWeight: "600",
                              color: "#1e293b",
                              fontSize: "14px",
                            }}
                          >
                            {suggestion.title}
                          </p>
                          <p
                            style={{
                              margin: "0",
                              color: "#64748b",
                              fontSize: "12px",
                            }}
                          >
                            {suggestion.studentName || "N/A"} •{" "}
                            {suggestion.registrationNumber || "N/A"}
                          </p>
                        </div>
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
                padding: "10px 16px",
                backgroundColor: searching ? "#d1d5db" : "#6b7280",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: searching ? "not-allowed" : "pointer",
                fontWeight: "600",
                transition: "all 0.3s ease",
              }}
            >
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          {searchResult && (
            <div
              style={{
                padding: "16px",
                borderRadius: "8px",
                backgroundColor: searchResult.found ? "#fef2f2" : "#f3f4f6",
                border: `2px solid ${searchResult.found ? "#e5e7eb" : "#d1d5db"}`,
                color: searchResult.found ? "#7f1d1d" : "#374151",
                marginBottom: "15px",
                fontSize: "13px",
                animation: "slideInUp 0.3s ease",
              }}
            >
              {searchResult.found ? (
                <>
                  <p
                    style={{
                      fontWeight: "600",
                      marginBottom: "8px",
                      fontSize: "14px",
                    }}
                  >
                    <i
                      className="fas fa-exclamation-circle"
                      style={{ marginRight: "8px" }}
                    ></i>
                    Project Already Exists
                  </p>
                  <p style={{ margin: "0 0 12px 0" }}>{searchResult.message}</p>
                  {searchResult.project && (
                    <div
                      style={{
                        backgroundColor: "rgba(0,0,0,0.05)",
                        padding: "10px",
                        borderRadius: "6px",
                        marginBottom: "10px",
                      }}
                    >
                      <p style={{ margin: "4px 0" }}>
                        <strong>Owner:</strong>{" "}
                        {searchResult.project.studentName || "N/A"}
                      </p>
                      <p style={{ margin: "4px 0" }}>
                        <strong>Supervisor:</strong>{" "}
                        {searchResult.project.supervisorName || "N/A"}
                      </p>
                      {/* Display Files with Plagiarism Reports */}
                      {(searchResult.project.abstract?.fileName ||
                        Object.values(searchResult.project.chapters || {}).some(
                          (c) => c?.fileName,
                        )) && (
                        <div
                          style={{
                            marginTop: "12px",
                            paddingTop: "12px",
                            borderTop: "1px solid rgba(0,0,0,0.1)",
                          }}
                        >
                          <p
                            style={{
                              margin: "0 0 8px 0",
                              fontWeight: "600",
                              fontSize: "12px",
                            }}
                          >
                            📁 Uploaded Files:
                          </p>
                          {searchResult.project.abstract?.fileName && (
                            <div
                              style={{
                                fontSize: "12px",
                                margin: "6px 0",
                                paddingLeft: "20px",
                              }}
                            >
                              <p style={{ margin: "0" }}>
                                📄 Abstract
                                {searchResult.project.abstract
                                  ?.similarityScore && (
                                  <span
                                    style={{
                                      marginLeft: "8px",
                                      padding: "2px 8px",
                                      borderRadius: "4px",
                                      backgroundColor:
                                        searchResult.project.abstract
                                          .similarityScore > 50
                                          ? "#fee2e2"
                                          : searchResult.project.abstract
                                                .similarityScore > 20
                                            ? "#fef3c7"
                                            : "rgba(16, 185, 129, 0.1)",
                                      color:
                                        searchResult.project.abstract
                                          .similarityScore > 50
                                          ? "#7f1d1d"
                                          : searchResult.project.abstract
                                                .similarityScore > 20
                                            ? "#92400e"
                                            : "#065f46",
                                      fontWeight: "600",
                                    }}
                                  >
                                    {
                                      searchResult.project.abstract
                                        .similarityScore
                                    }
                                    % match
                                  </span>
                                )}
                              </p>
                            </div>
                          )}
                          {Object.entries(
                            searchResult.project.chapters || {},
                          ).map(
                            ([key, chapter]) =>
                              chapter?.fileName && (
                                <div
                                  key={key}
                                  style={{
                                    fontSize: "12px",
                                    margin: "6px 0",
                                    paddingLeft: "20px",
                                  }}
                                >
                                  <p style={{ margin: "0" }}>
                                    📄{" "}
                                    {key.charAt(0).toUpperCase() + key.slice(1)}
                                    {chapter?.similarityScore && (
                                      <span
                                        style={{
                                          marginLeft: "8px",
                                          padding: "2px 8px",
                                          borderRadius: "4px",
                                          backgroundColor:
                                            chapter.similarityScore > 50
                                              ? "#fee2e2"
                                              : chapter.similarityScore > 20
                                                ? "#fef3c7"
                                                : "rgba(16, 185, 129, 0.1)",
                                          color:
                                            chapter.similarityScore > 50
                                              ? "#7f1d1d"
                                              : chapter.similarityScore > 20
                                                ? "#92400e"
                                                : "#065f46",
                                          fontWeight: "600",
                                        }}
                                      >
                                        {chapter.similarityScore}% match
                                      </span>
                                    )}
                                  </p>
                                </div>
                              ),
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : searchResult.multipleMatches && searchResults.length > 0 ? (
                <>
                  <p
                    style={{
                      fontWeight: "600",
                      marginBottom: "12px",
                      fontSize: "14px",
                    }}
                  >
                    <i
                      className="fas fa-list"
                      style={{ marginRight: "8px" }}
                    ></i>
                    {searchResult.message}
                  </p>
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
                        onClick={() => handleSelectFromResults(project)}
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
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "start",
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <p
                              style={{
                                margin: "0 0 4px 0",
                                fontWeight: "600",
                                color: "#1e293b",
                                fontSize: "14px",
                              }}
                            >
                              {project.projectTitle}
                            </p>
                            <p
                              style={{
                                margin: "0 0 6px 0",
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
                          <button
                            onClick={() => handleSelectFromResults(project)}
                            style={{
                              padding: "6px 12px",
                              backgroundColor: "#6b7280",
                              color: "white",
                              border: "none",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: "600",
                              whiteSpace: "nowrap",
                              marginLeft: "12px",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#4b5563";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "#6b7280";
                            }}
                          >
                            Select
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <p
                    style={{
                      fontWeight: "600",
                      marginBottom: "8px",
                      fontSize: "14px",
                    }}
                  >
                    <i
                      className="fas fa-check-circle"
                      style={{ marginRight: "8px" }}
                    ></i>
                    Available to Create
                  </p>
                  <p>{searchResult.message}</p>
                  <button
                    onClick={handleNewProjectClick}
                    style={{
                      marginTop: "10px",
                      padding: "8px 12px",
                      backgroundColor: "#6b7280",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "600",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#4b5563";
                      e.currentTarget.style.transform = "scale(1.05)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#6b7280";
                      e.currentTarget.style.transform = "scale(1)";
                    }}
                  >
                    Create This Project
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected Project Info */}
      {selectedProject && (
        <div className="project-details-card">
          <div className="project-card-header">
            <div className="project-header-left">
              <div className="project-icon-badge">
                <i className="fas fa-folder-open"></i>
              </div>
              <div>
                <div className="project-status-badge">📋 Existing Project</div>
                <h3 className="project-title-display">
                  {selectedProject.projectTitle}
                </h3>
              </div>
            </div>
            <button
              onClick={() => setSelectedProject(null)}
              className="btn-change-project"
            >
              <i className="fas fa-search"></i> Search Different
            </button>
          </div>

          <div className="project-details-grid">
            <div className="detail-field">
              <div className="field-label">
                <i className="fas fa-user"></i>
                Student Name
              </div>
              <div className="field-value">
                {selectedProject.studentName || "Not provided"}
              </div>
            </div>

            <div className="detail-field">
              <div className="field-label">
                <i className="fas fa-id-card"></i>
                Registration Number
              </div>
              <div className="field-value">
                {selectedProject.registrationNumber || "Not provided"}
              </div>
            </div>

            <div className="detail-field">
              <div className="field-label">
                <i className="fas fa-chalkboard-user"></i>
                Supervisor
              </div>
              <div className="field-value">
                {selectedProject.supervisorName || "Not assigned"}
              </div>
            </div>

            <div className="detail-field">
              <div className="field-label">
                <i className="fas fa-graduation-cap"></i>
                Degree Type
              </div>
              <div className="field-value">
                {selectedProject.degreeType || "Not specified"}
              </div>
            </div>
          </div>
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

      {success && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            backgroundColor: "white",
            padding: "40px",
            borderRadius: "12px",
            zIndex: 9999,
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
            textAlign: "center",
            minWidth: "350px",
          }}
        >
          <i
            className="fas fa-check-circle"
            style={{
              fontSize: "48px",
              color: "#10b981",
              marginBottom: "20px",
              display: "block",
            }}
          ></i>
          <h3 style={{ margin: "0 0 10px 0", color: "#1e293b" }}>
            Project Uploaded Successfully!
          </h3>
          <p
            style={{ margin: "0 0 20px 0", color: "#64748b", fontSize: "14px" }}
          >
            Your project has been uploaded and plagiarism checks are complete.
          </p>
          <button
            onClick={() => setSuccess(false)}
            style={{
              padding: "10px 20px",
              backgroundColor: "#10b981",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            Close
          </button>
        </div>
      )}
      {success && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            zIndex: 9998,
          }}
          onClick={() => setSuccess(false)}
        />
      )}

      {/* Plagiarism Report Modal */}
      {showPlagiarismModal && plagiarismReport && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            backgroundColor: "white",
            padding: "40px",
            borderRadius: "12px",
            zIndex: 9999,
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
            maxHeight: "80vh",
            overflowY: "auto",
            minWidth: "500px",
            maxWidth: "700px",
          }}
        >
          <button
            onClick={() => setShowPlagiarismModal(false)}
            style={{
              position: "absolute",
              top: "15px",
              right: "15px",
              backgroundColor: "transparent",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "#64748b",
            }}
          >
            ×
          </button>

          <h2
            style={{
              margin: "0 0 20px 0",
              color: "#1e293b",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <i className="fas fa-file-check" style={{ color: "#3b82f6" }}></i>
            Plagiarism Report
          </h2>

          <div
            style={{
              backgroundColor: "#f8fafc",
              padding: "15px",
              borderRadius: "8px",
              marginBottom: "20px",
              borderLeft: "4px solid #3b82f6",
            }}
          >
            <p style={{ margin: "0", color: "#475569", fontSize: "14px" }}>
              <strong>Upload Status:</strong>{" "}
              {uploadStatus === "success" ? (
                <span style={{ color: "#10b981" }}>
                  <i className="fas fa-check-circle"></i> Successfully Uploaded
                </span>
              ) : (
                <span style={{ color: "#ef4444" }}>
                  <i className="fas fa-times-circle"></i> Upload Failed
                </span>
              )}
            </p>
          </div>

          <h3
            style={{
              marginTop: "20px",
              marginBottom: "15px",
              color: "#1e293b",
            }}
          >
            File Analysis:
          </h3>

          {Object.entries(plagiarismReport).map(([fileType, report]) => (
            <div
              key={fileType}
              style={{
                marginBottom: "15px",
                padding: "15px",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                backgroundColor: "#f8fafc",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <h4
                  style={{
                    margin: "0 0 10px 0",
                    color: "#1e293b",
                    textTransform: "capitalize",
                  }}
                >
                  {fileType}
                </h4>
                <div
                  style={{
                    padding: "4px 12px",
                    borderRadius: "6px",
                    backgroundColor:
                      report.similarity?.status === "good"
                        ? "#d1fae5"
                        : report.similarity?.status === "warning"
                          ? "#fef3c7"
                          : "#fee2e2",
                    color:
                      report.similarity?.status === "good"
                        ? "#10b981"
                        : report.similarity?.status === "warning"
                          ? "#f59e0b"
                          : "#ef4444",
                    fontWeight: "600",
                    fontSize: "13px",
                  }}
                >
                  {report.similarity?.percentage}%
                </div>
              </div>
              <p
                style={{ margin: "5px 0", color: "#64748b", fontSize: "13px" }}
              >
                Status:{" "}
                <strong>{report.similarity?.status?.toUpperCase()}</strong>
              </p>
              {report.matchedSources && report.matchedSources.length > 0 && (
                <div
                  style={{
                    marginTop: "10px",
                    paddingTop: "10px",
                    borderTop: "1px solid #e2e8f0",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 8px 0",
                      color: "#475569",
                      fontSize: "12px",
                    }}
                  >
                    <strong>Matched Sources:</strong>
                  </p>
                  {report.matchedSources.map((source, idx) => (
                    <p
                      key={idx}
                      style={{
                        margin: "4px 0",
                        color: "#64748b",
                        fontSize: "12px",
                        marginLeft: "10px",
                      }}
                    >
                      • {source.source}: {source.percentage}%
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div
            style={{
              marginTop: "30px",
              padding: "15px",
              backgroundColor: "#eff6ff",
              borderLeft: "4px solid #3b82f6",
              borderRadius: "6px",
            }}
          >
            <p style={{ margin: "0", color: "#475569", fontSize: "13px" }}>
              <strong>Note:</strong> All files have been checked for plagiarism,
              and your project is ready for evaluation. You can view detailed
              reports in the Repository.
            </p>
          </div>

          <button
            onClick={() => setShowPlagiarismModal(false)}
            style={{
              marginTop: "20px",
              width: "100%",
              padding: "12px",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            Close Report
          </button>
        </div>
      )}

      {showPlagiarismModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            zIndex: 9998,
          }}
          onClick={() => setShowPlagiarismModal(false)}
        />
      )}

      {!selectedProject && !savedProject && (
        <form onSubmit={handleSaveProjectDetails}>
          {/* Project Metadata Section */}
          <div className="form-section">
            <h2 className="section-title">
              <i className="fas fa-info-circle"></i> Project Metadata
            </h2>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="projectTitle" className="required">
                  Project Title
                </label>
                <input
                  type="text"
                  id="projectTitle"
                  name="projectTitle"
                  placeholder="Enter project title"
                  value={formData.projectTitle}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                />
                <div className="field-info">
                  Provide a clear, descriptive title
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="studentName" className="required">
                  Student's Name
                </label>
                <input
                  type="text"
                  id="studentName"
                  name="studentName"
                  placeholder="Enter student's full name"
                  value={formData.studentName}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="registrationNumber" className="required">
                  Registration Number
                </label>
                <input
                  type="text"
                  id="registrationNumber"
                  name="registrationNumber"
                  placeholder="Enter registration number"
                  value={formData.registrationNumber}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="supervisorName" className="required">
                  Supervisor's Name
                </label>
                <input
                  type="text"
                  id="supervisorName"
                  name="supervisorName"
                  placeholder="Enter supervisor's full name"
                  value={formData.supervisorName}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="degreeType" className="required">
                  Degree/Project Type
                </label>
                <select
                  id="degreeType"
                  name="degreeType"
                  value={formData.degreeType}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                >
                  <option value="">Select degree type</option>
                  <option value="bachelors">Bachelor's Thesis</option>
                  <option value="masters">Master's Thesis</option>
                  <option value="phd">PhD Dissertation</option>
                  <option value="capstone">Capstone Project</option>
                  <option value="research">Research Paper</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="submissionDate">Submission Date</label>
                <input
                  type="date"
                  id="submissionDate"
                  name="submissionDate"
                  value={formData.submissionDate}
                  onChange={handleInputChange}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* File Upload Section - Only show after project details are saved */}
          {savedProject && (
            <>
              <div className="saved-project-card">
                <div className="saved-project-header">
                  <div className="saved-project-icon">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div>
                    <div className="saved-badge">✓ Project Saved</div>
                    <h3 className="saved-project-title">
                      {savedProject.projectTitle}
                    </h3>
                    <p className="saved-project-subtitle">
                      Ready to upload content
                    </p>
                  </div>
                </div>

                <div className="saved-details-mini">
                  <span className="mini-detail">
                    <i className="fas fa-user-circle"></i>
                    {savedProject.studentName}
                  </span>
                  <span className="mini-detail">
                    <i className="fas fa-barcode"></i>
                    {savedProject.registrationNumber}
                  </span>
                </div>
              </div>

              <div className="form-section">
                <h2 className="section-title">
                  <i className="fas fa-file-upload"></i> Upload Content
                </h2>
                <p
                  style={{
                    color: "#64748b",
                    marginBottom: "20px",
                    fontSize: "14px",
                  }}
                >
                  Upload your project files below
                </p>

                <FileUploadArea
                  fileType="abstract"
                  label="Project Abstract"
                  info="Upload the project abstract document"
                  icon="fa-file-alt"
                  required={true}
                />

                <FileUploadArea
                  fileType="chapter1"
                  label="Chapter 1: Introduction"
                  info="Upload the introduction chapter"
                  icon="fa-file-word"
                  required={false}
                />

                <FileUploadArea
                  fileType="chapter2"
                  label="Chapter 2: Literature Review"
                  info="Upload the literature review chapter"
                  icon="fa-file-word"
                  required={false}
                />

                <FileUploadArea
                  fileType="chapter3"
                  label="Chapter 3: Methodology"
                  info="Upload the methodology chapter"
                  icon="fa-file-word"
                  required={false}
                />
              </div>
            </>
          )}

          {/* File Upload Section - Original full upload in one step */}
          {!savedProject && (
            <div className="form-section">
              <h2 className="section-title">
                <i className="fas fa-file-upload"></i> Upload Content
              </h2>
              <p
                style={{
                  color: "#64748b",
                  marginBottom: "20px",
                  fontSize: "13px",
                  fontStyle: "italic",
                }}
              >
                Optional: You can upload files now or save project details first
                and upload files later
              </p>

              <FileUploadArea
                fileType="abstract"
                label="Project Abstract"
                info="Upload the project abstract document"
                icon="fa-file-alt"
                required={false}
              />

              <FileUploadArea
                fileType="chapter1"
                label="Chapter 1: Introduction"
                info="Upload the introduction chapter"
                icon="fa-file-word"
                required={false}
              />

              <FileUploadArea
                fileType="chapter2"
                label="Chapter 2: Literature Review"
                info="Upload the literature review chapter"
                icon="fa-file-word"
                required={false}
              />

              <FileUploadArea
                fileType="chapter3"
                label="Chapter 3: Methodology"
                info="Upload the methodology chapter"
                icon="fa-file-word"
                required={false}
              />
            </div>
          )}

          {/* Plagiarism Results Display */}
          {Object.keys(plagiarismResults).length > 0 && (
            <div className="form-section">
              <h2 className="section-title">
                <i className="fas fa-shield-alt"></i> Plagiarism Check Results
              </h2>
              <div style={{ marginTop: "15px" }}>
                {Object.entries(plagiarismResults).map(([fileType, result]) => {
                  const statusColor =
                    result.similarity?.status === "good"
                      ? "#10b981"
                      : result.similarity?.status === "warning"
                        ? "#f59e0b"
                        : "#ef4444";
                  const statusLabel =
                    result.similarity?.status === "good"
                      ? "Good"
                      : result.similarity?.status === "warning"
                        ? "Warning"
                        : "Critical";
                  const fileLabel = fileType
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str) => str.toUpperCase());

                  return (
                    <div
                      key={fileType}
                      style={{
                        padding: "12px",
                        borderRadius: "6px",
                        backgroundColor: `${statusColor}15`,
                        border: `1px solid ${statusColor}40`,
                        marginBottom: "12px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "8px",
                        }}
                      >
                        <span style={{ fontWeight: "600", fontSize: "14px" }}>
                          {fileLabel}
                        </span>
                        <span
                          style={{
                            color: statusColor,
                            fontWeight: "600",
                            fontSize: "14px",
                          }}
                        >
                          {result.similarity?.percentage}% - {statusLabel}
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: "6px",
                          backgroundColor: `${statusColor}30`,
                          borderRadius: "3px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${result.similarity?.percentage}%`,
                            height: "100%",
                            backgroundColor: statusColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="reset"
              className="btn btn-secondary"
              disabled={loading}
              onClick={() => {
                setSavedProject(null);
                setUploadedFiles({
                  abstract: null,
                  chapter1: null,
                  chapter2: null,
                  chapter3: null,
                });
              }}
            >
              {savedProject ? "Back to Edit" : "Clear Form"}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || checkingPlagiarism}
            >
              <i
                className={`fas ${savedProject ? "fa-file-upload" : "fa-save"}`}
              ></i>{" "}
              {checkingPlagiarism
                ? "Checking plagiarism..."
                : loading
                  ? savedProject
                    ? "Uploading..."
                    : "Saving..."
                  : savedProject
                    ? "Upload Files"
                    : "Save Project Details"}
            </button>
          </div>
        </form>
      )}

      {/* Upload Files for Selected Project */}
      {selectedProject && !savedProject && (
        <>
          {projectCompleted && (
            <div
              style={{
                backgroundColor: "#dbeafe",
                border: "2px solid #3b82f6",
                borderRadius: "10px",
                padding: "20px",
                marginBottom: "30px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "15px",
                  alignItems: "flex-start",
                }}
              >
                <i
                  className="fas fa-check-circle"
                  style={{
                    color: "#3b82f6",
                    fontSize: "24px",
                    marginTop: "2px",
                  }}
                ></i>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: "0 0 8px 0", color: "#1e40af" }}>
                    Project Already Completed
                  </h3>
                  <p
                    style={{
                      margin: "0 0 12px 0",
                      color: "#1e3a8a",
                      fontSize: "14px",
                    }}
                  >
                    All files in this project have successfully passed
                    plagiarism checks with low similarity scores (≤15%).
                    Re-uploading is not allowed to maintain data integrity.
                  </p>
                  <p
                    style={{
                      margin: "0",
                      color: "#1e3a8a",
                      fontSize: "13px",
                      fontStyle: "italic",
                    }}
                  >
                    If you need to update this project, please create a new
                    project or contact administration.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="selected-project-card">
              <div className="selected-project-header">
                <div className="selected-project-icon">
                  <i className="fas fa-file-export"></i>
                </div>
                <div>
                  <div
                    className="upload-ready-badge"
                    style={{
                      backgroundColor: existingFiles.abstract
                        ? "#dcfce7"
                        : "#dbeafe",
                      color: existingFiles.abstract ? "#166534" : "#1e40af",
                    }}
                  >
                    {existingFiles.abstract
                      ? "Files Uploaded"
                      : "Ready to Upload"}
                  </div>
                  <h3 className="selected-project-title">
                    {selectedProject.projectTitle}
                  </h3>
                  <p className="selected-project-subtitle">
                    {existingFiles.abstract
                      ? "View uploaded files and plagiarism status"
                      : "Upload chapters and content"}
                  </p>
                </div>
              </div>

              <div className="selected-details-mini">
                <span className="mini-detail-item">
                  <i className="fas fa-user"></i>
                  <span>{selectedProject.studentName || "N/A"}</span>
                </span>
                <span className="mini-detail-item">
                  <i className="fas fa-id-card"></i>
                  <span>{selectedProject.registrationNumber || "N/A"}</span>
                </span>
                <span className="mini-detail-item">
                  <i className="fas fa-graduation-cap"></i>
                  <span>{selectedProject.degreeType || "N/A"}</span>
                </span>
              </div>
            </div>

            {/* Show uploaded files list when abstract is already uploaded */}
            {existingFiles.abstract && (
              <div className="form-section" style={{ marginBottom: "30px" }}>
                <h2 className="section-title">
                  <i className="fas fa-folder-open"></i> Uploaded Files
                </h2>
                <p style={{ color: "#64748b", marginBottom: "20px" }}>
                  This project already has files uploaded. Below is a summary of
                  the uploaded files and their plagiarism status.
                </p>

                <div style={{ display: "grid", gap: "12px" }}>
                  {/* Abstract */}
                  {existingFiles.abstract && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "16px 20px",
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        borderLeft: `4px solid ${getSimilarityColor(selectedProject.abstract?.similarityScore)}`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <i
                          className="fas fa-file-pdf"
                          style={{ color: "#ef4444", fontSize: "20px" }}
                        ></i>
                        <div>
                          <p
                            style={{
                              margin: "0",
                              fontWeight: "600",
                              color: "#1e293b",
                            }}
                          >
                            Abstract
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            {selectedProject.abstract?.fileName ||
                              "File uploaded"}
                          </p>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "600",
                            backgroundColor:
                              getSimilarityColor(
                                selectedProject.abstract?.similarityScore,
                              ) + "20",
                            color: getSimilarityColor(
                              selectedProject.abstract?.similarityScore,
                            ),
                          }}
                        >
                          {selectedProject.abstract?.similarityScore !==
                          undefined
                            ? `${selectedProject.abstract.similarityScore.toFixed(1)}% - ${getSimilarityLabel(selectedProject.abstract.similarityScore)}`
                            : "Not Checked"}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Chapter 1 */}
                  {existingFiles.chapter1 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "16px 20px",
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        borderLeft: `4px solid ${getSimilarityColor(selectedProject.chapters?.chapter1?.similarityScore)}`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <i
                          className="fas fa-file-alt"
                          style={{ color: "#3b82f6", fontSize: "20px" }}
                        ></i>
                        <div>
                          <p
                            style={{
                              margin: "0",
                              fontWeight: "600",
                              color: "#1e293b",
                            }}
                          >
                            Chapter 1
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            {selectedProject.chapters?.chapter1?.fileName ||
                              "File uploaded"}
                          </p>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "600",
                            backgroundColor:
                              getSimilarityColor(
                                selectedProject.chapters?.chapter1
                                  ?.similarityScore,
                              ) + "20",
                            color: getSimilarityColor(
                              selectedProject.chapters?.chapter1
                                ?.similarityScore,
                            ),
                          }}
                        >
                          {selectedProject.chapters?.chapter1
                            ?.similarityScore !== undefined
                            ? `${selectedProject.chapters.chapter1.similarityScore.toFixed(1)}% - ${getSimilarityLabel(selectedProject.chapters.chapter1.similarityScore)}`
                            : "Not Checked"}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Chapter 2 */}
                  {existingFiles.chapter2 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "16px 20px",
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        borderLeft: `4px solid ${getSimilarityColor(selectedProject.chapters?.chapter2?.similarityScore)}`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <i
                          className="fas fa-file-alt"
                          style={{ color: "#8b5cf6", fontSize: "20px" }}
                        ></i>
                        <div>
                          <p
                            style={{
                              margin: "0",
                              fontWeight: "600",
                              color: "#1e293b",
                            }}
                          >
                            Chapter 2
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            {selectedProject.chapters?.chapter2?.fileName ||
                              "File uploaded"}
                          </p>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "600",
                            backgroundColor:
                              getSimilarityColor(
                                selectedProject.chapters?.chapter2
                                  ?.similarityScore,
                              ) + "20",
                            color: getSimilarityColor(
                              selectedProject.chapters?.chapter2
                                ?.similarityScore,
                            ),
                          }}
                        >
                          {selectedProject.chapters?.chapter2
                            ?.similarityScore !== undefined
                            ? `${selectedProject.chapters.chapter2.similarityScore.toFixed(1)}% - ${getSimilarityLabel(selectedProject.chapters.chapter2.similarityScore)}`
                            : "Not Checked"}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Chapter 3 */}
                  {existingFiles.chapter3 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "16px 20px",
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        borderLeft: `4px solid ${getSimilarityColor(selectedProject.chapters?.chapter3?.similarityScore)}`,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <i
                          className="fas fa-file-alt"
                          style={{ color: "#f59e0b", fontSize: "20px" }}
                        ></i>
                        <div>
                          <p
                            style={{
                              margin: "0",
                              fontWeight: "600",
                              color: "#1e293b",
                            }}
                          >
                            Chapter 3
                          </p>
                          <p
                            style={{
                              margin: "2px 0 0 0",
                              fontSize: "12px",
                              color: "#64748b",
                            }}
                          >
                            {selectedProject.chapters?.chapter3?.fileName ||
                              "File uploaded"}
                          </p>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "600",
                            backgroundColor:
                              getSimilarityColor(
                                selectedProject.chapters?.chapter3
                                  ?.similarityScore,
                              ) + "20",
                            color: getSimilarityColor(
                              selectedProject.chapters?.chapter3
                                ?.similarityScore,
                            ),
                          }}
                        >
                          {selectedProject.chapters?.chapter3
                            ?.similarityScore !== undefined
                            ? `${selectedProject.chapters.chapter3.similarityScore.toFixed(1)}% - ${getSimilarityLabel(selectedProject.chapters.chapter3.similarityScore)}`
                            : "Not Checked"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Info message */}
                <div
                  style={{
                    marginTop: "20px",
                    padding: "16px",
                    backgroundColor: "#fef3c7",
                    border: "1px solid #fcd34d",
                    borderRadius: "10px",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "12px",
                  }}
                >
                  <i
                    className="fas fa-info-circle"
                    style={{
                      color: "#d97706",
                      fontSize: "18px",
                      marginTop: "2px",
                    }}
                  ></i>
                  <div>
                    <p
                      style={{
                        margin: "0",
                        fontWeight: "600",
                        color: "#92400e",
                      }}
                    >
                      Files Already Uploaded
                    </p>
                    <p
                      style={{
                        margin: "4px 0 0 0",
                        fontSize: "13px",
                        color: "#a16207",
                      }}
                    >
                      This project already has files uploaded and checked for
                      plagiarism. Re-uploading the same files is not allowed. If
                      you need to upload different files, please create a new
                      project.
                    </p>
                  </div>
                </div>

                {/* Back button */}
                <div
                  style={{
                    marginTop: "20px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setSelectedProject(null);
                      setSearchResult(null);
                      setSearchTerm("");
                      setExistingFiles({
                        abstract: false,
                        chapter1: false,
                        chapter2: false,
                        chapter3: false,
                      });
                    }}
                    style={{
                      padding: "12px 30px",
                      backgroundColor: "#6b7280",
                      color: "white",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <i className="fas fa-arrow-left"></i>
                    Back to Search
                  </button>
                </div>
              </div>
            )}

            {!projectCompleted && !existingFiles.abstract && (
              <>
                <div className="form-section">
                  <h2 className="section-title">
                    <i className="fas fa-file-upload"></i> Upload Project
                    Chapters
                  </h2>
                  <p style={{ color: "#64748b", marginBottom: "20px" }}>
                    Upload your chapters and content files
                  </p>

                  {/* File Upload Areas */}
                  {FileUploadArea({
                    fileType: "abstract",
                    label: "Project Abstract",
                    info: "PDF or Word document (Max 10 MB)",
                    icon: "fa-file-pdf",
                    required: true,
                  })}

                  {FileUploadArea({
                    fileType: "chapter1",
                    label: "Chapter 1",
                    info: "PDF or Word document (Max 10 MB)",
                    icon: "fa-file-alt",
                  })}

                  {FileUploadArea({
                    fileType: "chapter2",
                    label: "Chapter 2",
                    info: "PDF or Word document (Max 10 MB)",
                    icon: "fa-file-alt",
                  })}

                  {FileUploadArea({
                    fileType: "chapter3",
                    label: "Chapter 3",
                    info: "PDF or Word document (Max 10 MB)",
                    icon: "fa-file-alt",
                  })}
                </div>

                {/* Plagiarism Results Display */}
                {Object.keys(plagiarismResults).length > 0 && (
                  <div className="form-section">
                    <h2 className="section-title">
                      <i className="fas fa-shield-alt"></i> Plagiarism Check
                      Results
                    </h2>
                    <div style={{ marginTop: "15px" }}>
                      {Object.entries(plagiarismResults).map(
                        ([fileType, result]) => {
                          const statusColor =
                            result.similarity?.status === "good"
                              ? "#10b981"
                              : result.similarity?.status === "warning"
                                ? "#f59e0b"
                                : "#ef4444";
                          const statusLabel =
                            result.similarity?.status === "good"
                              ? "✓ Good"
                              : result.similarity?.status === "warning"
                                ? "⚠ Warning"
                                : "✗ Critical";
                          const fileLabel = fileType
                            .replace(/([A-Z])/g, " $1")
                            .replace(/^./, (str) => str.toUpperCase());

                          return (
                            <div
                              key={fileType}
                              style={{
                                padding: "12px",
                                borderRadius: "6px",
                                backgroundColor: `${statusColor}15`,
                                border: `1px solid ${statusColor}40`,
                                marginBottom: "12px",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginBottom: "8px",
                                }}
                              >
                                <span
                                  style={{
                                    fontWeight: "600",
                                    fontSize: "14px",
                                  }}
                                >
                                  {fileLabel}
                                </span>
                                <span
                                  style={{
                                    color: statusColor,
                                    fontWeight: "600",
                                    fontSize: "14px",
                                  }}
                                >
                                  {result.similarity?.percentage}% -{" "}
                                  {statusLabel}
                                </span>
                              </div>
                              <div
                                style={{
                                  width: "100%",
                                  height: "6px",
                                  backgroundColor: `${statusColor}30`,
                                  borderRadius: "3px",
                                  overflow: "hidden",
                                }}
                              >
                                <div
                                  style={{
                                    width: `${result.similarity?.percentage}%`,
                                    height: "100%",
                                    backgroundColor: statusColor,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedProject(null)}
                    disabled={loading}
                  >
                    Back to Search
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading || checkingPlagiarism}
                  >
                    <i className="fas fa-check"></i>{" "}
                    {checkingPlagiarism
                      ? "Checking plagiarism..."
                      : loading
                        ? "Uploading..."
                        : "Submit Chapters"}
                  </button>
                </div>
              </>
            )}

            {projectCompleted && (
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedProject(null);
                    setProjectCompleted(false);
                  }}
                >
                  Back to Search
                </button>
              </div>
            )}
          </form>
        </>
      )}
    </div>
  );
}
