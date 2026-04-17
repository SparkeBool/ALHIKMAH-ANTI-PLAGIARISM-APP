import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5119/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Only set Content-Type for JSON, not for FormData
    if (!(config.data instanceof FormData)) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// ===== AUTHENTICATION API =====
export const authAPI = {
  register: (userData) => api.post("/auth/register", userData),
  login: (email, password) => api.post("/auth/login", { email, password }),
  getProfile: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.post("/auth/change-password", data),
};

// ===== PROJECTS API =====
export const projectsAPI = {
  createProject: (projectData) => api.post("/projects", projectData),
  getProjects: () => api.get("/projects"),
  getProject: (id) => api.get(`/projects/${id}`),
  searchProject: (title) =>
    api.get("/projects/search/title", { params: { title } }),
  submitProject: (id) => api.post(`/projects/${id}/submit`),
  deleteProject: (id) => api.delete(`/projects/${id}`),
  updateProject: (id, data) => api.put(`/projects/${id}`, data),
};

// ===== PLAGIARISM API =====
export const plagiarismAPI = {
  checkPlagiarism: (fileName, fileContent, projectId = null, fileType = null) =>
    api.post("/plagiarism/check", {
      fileName,
      fileContent,
      projectId,
      fileType,
    }),
  checkBulkPlagiarism: (files, projectId = null) =>
    api.post("/plagiarism/check-bulk", { files, projectId }),
  getPlagiarismResults: () => api.get("/plagiarism"),
  getPlagiarismResult: (id) => api.get(`/plagiarism/${id}`),
  getProjectResults: (projectId) => api.get(`/plagiarism/project/${projectId}`),
  deletePlagiarismResult: (id) => api.delete(`/plagiarism/${id}`),
};

// ===== HEALTH CHECK =====
export const healthCheck = () => api.get("/health");

export default api;
