import axios from "axios";
import { USER_ROLES } from "../constants/roles";

// Base API URL - Production ortamında .env dosyasına taşınabilir
const BASE_API_URL = `https://${window.location.hostname}:8000`;  // Use HTTPS

// Axios instance oluşturma ve temel konfigürasyon
const api = axios.create({
  baseURL: BASE_API_URL,
  timeout: 30000, // 30 saniye timeout
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Her istekte token kontrolü
api.interceptors.request.use(
  (config) => {
    // Local storage'dan token'ı al
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear local storage and redirect to login
      localStorage.clear();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const login = async (credentials) => {
  try {
    const response = await api.post("/login", credentials);
    console.log("Login response:", response.data); // Debug log
    if (response.data.access_token) {
      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("userId", response.data.user_id);
      console.log("Company ID from response:", response.data.company_id); // Debug log
      if (response.data.company_id) {
        localStorage.setItem("companyId", response.data.company_id);
        console.log("Company ID set in localStorage:", localStorage.getItem("companyId")); // Debug log
      } else {
        console.log("No company_id in response"); // Debug log
      }
    }
    return response.data;
  } catch (error) {
    console.error("Login error:", error); // Debug log
    throw new Error(error.response?.data?.detail || "Login failed");
  }
};

export const register = async (userData) => {
  try {
    const response = await api.post("/register", userData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Registration failed");
  }
};

// User info
export const getCurrentUser = async () => {
  try {
    const response = await api.get("/me");
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch user info");
  }
};

// Candidate endpoints
export const fetchCandidates = async (companyId = null) => {
  try {
    const url = companyId ? `/companies/${companyId}/candidates` : "/candidates";
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch candidates");
  }
};

export const triggerCandidateEvaluation = async (candidateId) => {
  try {
    const response = await api.post(`/candidates/${candidateId}/evaluate`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to trigger evaluation");
  }
};

export const fetchCandidateById = async (id) => {
  try {
    const response = await api.get(`/candidates/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch candidate");
  }
};

export const createCandidate = async (candidateData) => {
  try {
    const response = await api.post("/candidates/create", candidateData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to create candidate");
  }
};

export const updateCandidate = async (id, updateData) => {
  try {
    const response = await api.put(`/candidates/update/${id}`, updateData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update candidate");
  }
};

export const submitApplication = async (applicationData) => {
  try {
    const response = await api.post("/public/submit-application", applicationData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to submit application");
  }
};

// Video Interview endpoints
export const getVideoInterview = async (candidateId) => {
  try {
    const response = await api.get(`/videos/${candidateId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch video interview");
  }
};

export const submitVideo = async (videoData) => {
  try {
    const response = await api.post("/submit-video", videoData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to submit video");
  }
};

// Emotion Analysis endpoints
export const getEmotionAnalysis = async (candidateId) => {
  try {
    const response = await api.get(`/emotion-analysis/${candidateId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch emotion analysis");
  }
};

export const submitEmotionAnalysis = async (analysisData) => {
  try {
    const response = await api.post("/submit-emotion-analysis", analysisData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to submit emotion analysis");
  }
};

// Suitability Score endpoint
export const calculateSuitabilityScore = async (candidateId) => {
  try {
    const response = await api.get(`/calculate-suitability-score/${candidateId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to calculate suitability score");
  }
};

// Company endpoints
export const createCompany = async (companyData) => {
  try {
    const response = await api.post("/companies", companyData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to create company");
  }
};

export const getCompanies = async (skip = 0, limit = 100) => {
  try {
    const response = await api.get(`/companies?skip=${skip}&limit=${limit}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch companies");
  }
};

export const getCompanyById = async (companyId) => {
  try {
    const response = await api.get(`/companies/${companyId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch company");
  }
};

// Department endpoints
export const createDepartment = async (companyId, departmentData) => {
  try {
    const response = await api.post(`/companies/${companyId}/departments`, departmentData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to create department");
  }
};

export const updateDepartment = async (departmentId, departmentData) => {
  try {
    const response = await api.put(`/departments/${departmentId}`, departmentData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update department");
  }
};

export const deleteDepartment = async (departmentId) => {
  try {
    const response = await api.delete(`/departments/${departmentId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to delete department");
  }
};

export const getCompanyDepartments = async (companyId) => {
  try {
    const response = await api.get(`/companies/${companyId}/departments`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch departments");
  }
};

// Job Posting endpoints
export const createJobPosting = async (companyId, jobPostingData) => {
  try {
    const response = await api.post(`/companies/${companyId}/job-postings`, jobPostingData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to create job posting");
  }
};

export const getCompanyJobPostings = async (companyId, status = null) => {
  try {
    const url = status 
      ? `/companies/${companyId}/job-postings?status=${status}`
      : `/companies/${companyId}/job-postings`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch job postings");
  }
};

// Enhanced User Management endpoints
export const getUsers = async (skip = 0, limit = 100, companyId = null) => {
  try {
    const url = companyId 
      ? `/users?skip=${skip}&limit=${limit}&company_id=${companyId}`
      : `/users?skip=${skip}&limit=${limit}`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch users");
  }
};

export const getUserById = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch user");
  }
};

export const updateUser = async (userId, userData) => {
  try {
    const response = await api.put(`/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update user");
  }
};

export const deleteUser = async (userId) => {
  try {
    const response = await api.delete(`/users/${userId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to delete user");
  }
};

// Role check helpers
export const checkUserRole = () => {
  return localStorage.getItem("role");
};

export const isAdmin = () => {
  return localStorage.getItem("role") === USER_ROLES.ADMIN;
};

export const isHrManager = () => {
  return localStorage.getItem("role") === USER_ROLES.HR_MANAGER;
};

export const isInterviewer = () => {
  return localStorage.getItem("role") === USER_ROLES.INTERVIEWER;
};

// Company Management Functions
export const getCompany = async (companyId) => {
  try {
    const response = await api.get(`/companies/${companyId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch company");
  }
};

export const updateCompany = async (companyId, companyData) => {
  try {
    const response = await api.put(`/companies/${companyId}`, companyData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update company");
  }
};

export const deleteCompany = async (companyId) => {
  try {
    const response = await api.delete(`/companies/${companyId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to delete company");
  }
};

// Enhanced Job Posting Management
export const getJobPosting = async (jobId) => {
  try {
    const response = await api.get(`/job-postings/${jobId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch job posting");
  }
};

export const updateJobPosting = async (jobId, jobData) => {
  try {
    const response = await api.put(`/job-postings/${jobId}`, jobData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update job posting");
  }
};

export const deleteJobPosting = async (jobId) => {
  try {
    const response = await api.delete(`/job-postings/${jobId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to delete job posting");
  }
};

export const getCompanyProfile = async (companyId) => {
  try {
    const response = await api.get(`/companies/${companyId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch company profile");
  }
};

export const updateCompanyProfile = async (companyId, profileData) => {
  try {
    const response = await api.put(`/companies/${companyId}`, profileData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update company profile");
  }
};

// Job Applications
export const getJobApplications = async (jobId) => {
  try {
    const response = await api.get(`/job-postings/${jobId}/applications`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch job applications");
  }
};

export const getJobApplication = async (applicationId) => {
  try {
    const response = await api.get(`/job-applications/${applicationId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch job application");
  }
};

export const updateJobApplicationStatus = async (applicationId, status) => {
  try {
    const response = await api.put(`/job-applications/${applicationId}`, { status });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update application status");
  }
};

export const updateApplicationStatusWithMeeting = async (applicationId, status, interviewDate = null) => {
  try {
    const response = await api.put(`/job-applications/${applicationId}/status`, { 
      status, 
      interview_date: interviewDate 
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to update application status");
  }
};

export const createJobApplication = async (jobId, applicationData) => {
  try {
    const response = await api.post(`/job-postings/${jobId}/applications`, applicationData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to create job application");
  }
};

// Public Job Posting endpoints
export const getPublicJobPosting = async (jobId) => {
  try {
    const response = await api.get(`/public/job-postings/${jobId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || "Failed to fetch job posting");
  }
};

// Emotion Analysis API (external Flask API)
export const analyzeEmotionFromImage = async (imageBlob) => {
  const formData = new FormData();
  formData.append('image', imageBlob, 'frame.jpg');
  try {
    // Use the correct port for the Flask API (adjust if needed)
    const response = await axios.post('https://192.168.1.179:8005/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 5000,
    });
    return response.data;
  } catch (error) {
    return { error: error.response?.data?.error || 'Emotion API error' };
  }
};

// Send emotion event to backend for a meeting
export const sendEmotionEvent = async (meetingId, event) => {
  try {
    await api.post(`/meeting/${meetingId}/emotion-event`, event);
  } catch (e) {
    console.error('Failed to send emotion event', e);
  }
};

// Send full emotion timeline to backend for a meeting
export const sendEmotionTimeline = async (meetingId, timeline) => {
  try {
    await api.post(`/meeting/${meetingId}/emotion-timeline`, { timeline });
  } catch (e) {
    console.error('Failed to send emotion timeline', e);
  }
};

export default api;
