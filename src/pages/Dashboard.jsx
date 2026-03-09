import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Grid,
  Typography,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Avatar,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  CircularProgress,
  Button,
  Tabs,
  Tab,
} from "@mui/material";
import { motion } from "framer-motion";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AddIcon from "@mui/icons-material/Add";
import BusinessIcon from "@mui/icons-material/Business";
import GroupIcon from "@mui/icons-material/Group";
import WorkIcon from "@mui/icons-material/Work";
import { 
  fetchCandidates, 
  calculateSuitabilityScore, 
  getCompanyById,
  getCompanyDepartments,
  getCompanyJobPostings,
  getCurrentUser,
  checkUserRole,
  isAdmin,
  isHrManager,
  isInterviewer
} from "../services/api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [company, setCompany] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [jobPostings, setJobPostings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [suitabilityScores, setSuitabilityScores] = useState({});
  const [activeTab, setActiveTab] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);

  const userRole = checkUserRole();
  const companyId = localStorage.getItem("companyId");

  useEffect(() => {
    const loadData = async () => {
      try {
        // Get current user info
        const userInfo = await getCurrentUser();
        setCurrentUser(userInfo);

        // Load company data for HR managers
        if (isHrManager() && userInfo.company_id) {
          const companyData = await getCompanyById(userInfo.company_id);
          setCompany(companyData);

          const [deptData, jobData] = await Promise.all([
            getCompanyDepartments(userInfo.company_id),
            getCompanyJobPostings(userInfo.company_id)
          ]);
          setDepartments(deptData);
          setJobPostings(jobData);
        }

        // Load candidates based on role
        const candidatesData = await fetchCandidates(userInfo.company_id);
        setCandidates(candidatesData);
        
        // Fetch suitability scores
        const scores = {};
        for (const candidate of candidatesData) {
          try {
            const score = await calculateSuitabilityScore(candidate.id);
            scores[candidate.id] = score;
          } catch (error) {
            console.error(`Error fetching score for candidate ${candidate.id}:`, error);
            scores[candidate.id] = null;
          }
        }
        setSuitabilityScores(scores);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("An error occurred while loading data.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter candidates based on search term
  const filteredCandidates = candidates.filter(
    (candidate) =>
      candidate.personalInfo.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      candidate.professionalInfo.currentPosition
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleCreateDepartment = () => {
    navigate('/company/departments/create');
  };

  const handleCreateJob = () => {
    navigate('/company/jobs/create');
  };

  const handleCreateCandidate = () => {
    navigate('/company/candidates/create');
  };

  const handleViewCandidate = (candidateId) => {
    if (isHrManager()) {
      navigate(`/company/jobs/view/${candidateId}`);
    } else if (isInterviewer()) {
      navigate(`/interviewer/candidates/${candidateId}`);
    } else {
      navigate(`/admin/candidates/${candidateId}`);
    }
  };

  const handleEditCompany = () => {
    navigate('/company/profile');
  };

  const CompanyOverview = () => (
    <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          <BusinessIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Company Information
        </Typography>
        {isHrManager() && (
          <Button
            variant="outlined"
            size="small"
            onClick={handleEditCompany}
          >
            Edit
          </Button>
        )}
      </Box>
      {company && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Company Name</Typography>
            <Typography variant="body1">{company.name}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Industry</Typography>
            <Typography variant="body1">{company.industry}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Location</Typography>
            <Typography variant="body1">{company.location}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Employee Count</Typography>
            <Typography variant="body1">{company.size}</Typography>
          </Grid>
        </Grid>
      )}
    </Paper>
  );

  const DashboardContent = () => {
    switch (activeTab) {
      case 0: // Candidates
        return (
          <Grid container spacing={3}>
            {filteredCandidates.map((candidate) => (
              <Grid item xs={12} sm={6} md={4} key={candidate.id}>
                <CandidateCard 
                  candidate={candidate} 
                  onClick={() => handleViewCandidate(candidate.id)}
                />
              </Grid>
            ))}
            {(isAdmin() || isHrManager()) && (
              <Grid item xs={12} sm={6} md={4}>
                <AddCard
                  title="New Candidate"
                  onClick={handleCreateCandidate}
                />
              </Grid>
            )}
          </Grid>
        );
      case 1: // Departments
        return (
          <Grid container spacing={3}>
            {departments.map((dept) => (
              <Grid item xs={12} sm={6} md={4} key={dept.id}>
                <DepartmentCard department={dept} />
              </Grid>
            ))}
            {isHrManager() && (
              <Grid item xs={12} sm={6} md={4}>
                <AddCard
                  title="New Department"
                  onClick={handleCreateDepartment}
                />
              </Grid>
            )}
          </Grid>
        );
      case 2: // Job Postings
        return (
          <Grid container spacing={3}>
            {jobPostings.map((job) => (
              <Grid item xs={12} sm={6} md={4} key={job.id}>
                <JobPostingCard jobPosting={job} />
              </Grid>
            ))}
            {isHrManager() && (
              <Grid item xs={12} sm={6} md={4}>
                <AddCard
                  title="New Job"
                  onClick={handleCreateJob}
                />
              </Grid>
            )}
          </Grid>
        );
      default:
        return null;
    }
  };

  const CandidateCard = ({ candidate, onClick }) => (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          cursor: "pointer",
          background: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(10px)",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          transition: "all 0.3s ease",
          "&:hover": {
            boxShadow: "0 8px 12px rgba(0, 0, 0, 0.15)",
          },
        }}
        onClick={onClick}
      >
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <Avatar
              src={candidate.personalInfo.avatar}
              sx={{ width: 56, height: 56, mr: 2 }}
            >
              {candidate.personalInfo.name.charAt(0)}
            </Avatar>
            <Box>
              <Typography variant="h6" gutterBottom>
                {candidate.personalInfo.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {candidate.professionalInfo.currentPosition}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Chip
              label={candidate.professionalInfo.status === "Mülakat Bekliyor" ? "Interview Pending" : "Hired"}
              color={
                candidate.professionalInfo.status === "Mülakat Bekliyor"
                  ? "primary"
                  : "success"
              }
              size="small"
              sx={{ mr: 1 }}
            />
          </Box>

          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Suitability Score
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Box sx={{ flex: 1, mr: 1 }}>
                {suitabilityScores[candidate.id] !== undefined ? (
                  <LinearProgress
                    variant="determinate"
                    value={suitabilityScores[candidate.id] * 100}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: "rgba(0, 0, 0, 0.1)",
                      "& .MuiLinearProgress-bar": {
                        borderRadius: 4,
                        background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
                      },
                    }}
                  />
                ) : (
                  <CircularProgress size={20} />
                )}
              </Box>
              <Typography variant="body2" color="text.secondary">
                {suitabilityScores[candidate.id] !== undefined
                  ? `${Math.round(suitabilityScores[candidate.id] * 100)}%`
                  : "..."}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              mt: 2,
              pt: 2,
              borderTop: "1px solid rgba(0, 0, 0, 0.1)",
            }}
          >
            <Tooltip title="Details">
              <IconButton
                size="small"
                color="primary"
                sx={{
                  backgroundColor: "rgba(33, 150, 243, 0.1)",
                  "&:hover": {
                    backgroundColor: "rgba(33, 150, 243, 0.2)",
                  },
                }}
              >
                <ArrowForwardIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );

  const DepartmentCard = ({ department }) => (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card sx={{ height: "100%" }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {department.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {department.description}
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );

  const JobPostingCard = ({ jobPosting }) => (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card sx={{ height: "100%" }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {jobPosting.title}
          </Typography>
          <Chip
            label={jobPosting.status}
            color={jobPosting.status === "active" ? "success" : "default"}
            size="small"
            sx={{ mb: 2 }}
          />
          <Typography variant="body2" color="text.secondary">
            {jobPosting.description.substring(0, 100)}...
          </Typography>
        </CardContent>
      </Card>
    </motion.div>
  );

  const AddCard = ({ title, onClick }) => (
    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <Card
        sx={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          border: "2px dashed rgba(0, 0, 0, 0.12)",
        }}
        onClick={onClick}
      >
        <CardContent>
          <Box sx={{ textAlign: "center" }}>
            <AddIcon sx={{ fontSize: 40, color: "text.secondary", mb: 1 }} />
            <Typography variant="h6" color="text.secondary">
              {title}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Paper sx={{ p: 2, bgcolor: "#ffebee" }}>
          <Typography color="error">{error}</Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {isHrManager() && <CompanyOverview />}
      
      <Paper sx={{ p: 2, mb: 3, background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)", color: "white" }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5">
            {activeTab === 0 ? "Candidate Management" : 
             activeTab === 1 ? "Departments" : 
             "Job Postings"}
          </Typography>
          {isHrManager() && activeTab === 0 && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateCandidate}
              sx={{ bgcolor: 'white', color: '#2196F3' }}
            >
              New Candidate
            </Button>
          )}
        </Box>
        
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            borderRadius: 1,
            "& .MuiOutlinedInput-root": {
              "& fieldset": { borderColor: "transparent" },
              "&:hover fieldset": { borderColor: "transparent" },
              "&.Mui-focused fieldset": { borderColor: "transparent" },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {(isAdmin() || isHrManager()) && (
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{ mb: 3 }}
          variant="fullWidth"
        >
          <Tab icon={<GroupIcon />} label="Candidates" />
          <Tab icon={<BusinessIcon />} label="Departments" />
          <Tab icon={<WorkIcon />} label="Job Postings" />
        </Tabs>
      )}

      <DashboardContent />
    </Box>
  );
};

export default Dashboard;
