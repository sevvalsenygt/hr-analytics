import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { theme } from "./theme";
import { useState, useEffect } from "react";
import { USER_ROLES } from "./constants/roles";

// Layout Components
import MainLayout from "./components/Layout/MainLayout";
import AdminLayout from "./components/Layout/AdminLayout";
import CompanyLayout from "./components/Layout/CompanyLayout";
import CandidateLayout from "./components/Layout/CandidateLayout";

// Auth Components
import LoginPage from "./components/Login/LoginPage";

// Admin Pages
import UsersManagement from "./pages/Admin/UsersManagement";
import AddUser from "./pages/Admin/AddUser";
import EditUser from "./pages/Admin/EditUser";
import AddCompany from "./pages/Admin/AddCompany";
import CompaniesManagement from "./pages/Admin/CompaniesManagement";
import EditCompany from "./pages/Admin/EditCompany";

// HR Manager Pages
import CompanyDashboard from "./pages/Company/CompanyDashboard";
import CompanyProfile from "./pages/Company/CompanyProfile";
import JobPostings from "./pages/Company/JobPostings";
import CreateJobPosting from "./pages/Company/CreateJobPosting";
import JobApplications from "./pages/Company/JobApplications";
import ApplicationDetails from "./pages/Company/ApplicationDetails";
import CreateCandidate from "./pages/Company/CreateCandidate";
import CreateDepartment from "./pages/Company/CreateDepartment";
import DepartmentManagement from "./pages/Company/DepartmentManagement";
import JobDetails from "./pages/Company/JobDetails";

// Candidate Pages
import CandidateApplications from "./pages/Candidate/CandidateApplications";
import CandidateApplicationView from "./pages/Candidate/CandidateApplicationView";
import CandidateDetails from "./pages/CandidateDetails";

// Meeting Pages
import MeetingEntry from "./pages/Meeting/MeetingEntry";
import MeetingRoom from "./pages/Meeting/MeetingRoom";

// Video Interview Component
import WebRTCVideoInterview from "./components/VideoInterview/WebRTCVideoInterview";

// Public Pages
import JobApplication from "./pages/Public/JobApplication";
import ApplicationSuccess from "./pages/Public/ApplicationSuccess";

// Template Pages
import EmptyTemplate from "./pages/Templates/EmptyTemplate";
import ComponentsShowcase from "./pages/Templates/ComponentsShowcase";

// Dashboard
import Dashboard from "./pages/Dashboard";

// Meetinge direkt yönlendirme için yardımcı komponent
function MeetingEntryRedirect() {
  const { meetingId } = useParams();
  return <Navigate to={`/meeting?meetingId=${meetingId}`} replace />;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const auth = localStorage.getItem("isAuthenticated") === "true";
      const role = localStorage.getItem("role");
      setIsAuthenticated(auth);
      setUserRole(role);
      setIsLoading(false);
    };

    checkAuth();

    const handleStorageChange = (e) => {
      if (e.key === "isAuthenticated" || e.key === "role" || e.key === null) {
        checkAuth();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (isLoading) {
      return <div>Yükleniyor...</div>;
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(userRole)) {
      const redirectPath = getDefaultPathForRole(userRole);
      return <Navigate to={redirectPath} replace />;
      }

    return children;
  };

  const LoginRoute = () => {
    if (isLoading) {
      return <div>Yükleniyor...</div>;
    }

    if (isAuthenticated) {
      const redirectPath = getDefaultPathForRole(userRole);
      return <Navigate to={redirectPath} replace />;
      }
    
    return <LoginPage setIsAuthenticated={setIsAuthenticated} />;
  };

  const getDefaultPathForRole = (role) => {
    switch (role) {
      case USER_ROLES.ADMIN:
        return "/admin/users";
      case USER_ROLES.HR_MANAGER:
        return "/company/dashboard";
      case USER_ROLES.INTERVIEWER:
        return "/interviewer/dashboard";
      default:
        return "/dashboard";
    }
  };

  return (
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes>
          {/* Home Route */}
          <Route
            path="/"
            element={
              isLoading ? (
                <div>Yükleniyor...</div>
              ) : isAuthenticated ? (
                <Navigate to={getDefaultPathForRole(userRole)} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Public Application Routes */}
          <Route path="/apply/:jobId" element={<JobApplication />} />
          <Route path="/application-success" element={<ApplicationSuccess />} />

          {/* Video Interview Route - Public access for candidates */}
          <Route path="/interview/:meetingId" element={<WebRTCVideoInterview />} />

          {/* Meeting Entry Route - Entry point for interviews */}
          <Route path="/meeting/:meetingId" element={<MeetingEntry />} />

          {/* Login Route */}
          <Route path="/login" element={<LoginRoute />} />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="users" element={<UsersManagement />} />
            <Route path="users/add" element={<AddUser />} />
            <Route path="users/edit/:userId" element={<EditUser />} />
            <Route path="companies" element={<CompaniesManagement />} />
            <Route path="companies/add" element={<AddCompany />} />
            <Route path="companies/edit/:companyId" element={<EditCompany />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="*" element={<Navigate to="users" replace />} />
          </Route>

          {/* HR Manager Routes */}
          <Route
            path="/company"
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.HR_MANAGER]}>
                <CompanyLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<CompanyDashboard />} />
            <Route path="profile" element={<CompanyProfile />} />
            <Route path="departments/create" element={<CreateDepartment />} />
            <Route path="jobs" element={<JobPostings />} />
            <Route path="jobs/create" element={<CreateJobPosting />} />
            <Route path="jobs/edit/:jobId" element={<CreateJobPosting />} />
            <Route path="jobs/view/:jobId" element={<JobDetails />} />
            <Route path="jobs/:jobId/applications" element={<JobApplications />} />
            <Route path="applications/:applicationId" element={<ApplicationDetails />} />
            <Route path="candidates/create" element={<CreateCandidate />} />
            <Route path="departments" element={<DepartmentManagement />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Interviewer Routes */}
          <Route
            path="/interviewer"
            element={
              <ProtectedRoute allowedRoles={[USER_ROLES.INTERVIEWER]}>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="candidates/:id" element={<CandidateDetails />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
