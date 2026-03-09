import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Divider,
  Chip,
  CircularProgress,
  Alert,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import {
  ArrowBack,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  Groups as GroupsIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ContentCopy as ContentCopyIcon,
  Share as ShareIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import {
  getJobPosting,
  getCompanyDepartments,
  getJobApplications,
  triggerCandidateEvaluation,
} from "../../services/api";

export default function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [applicationsLoading, setApplicationsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applicationsError, setApplicationsError] = useState(null);
  const [job, setJob] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [showCopySuccess, setShowCopySuccess] = useState(false);
  const [applications, setApplications] = useState([]);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    fetchJobDetails();
    fetchDepartments();
    fetchApplications();
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const jobData = await getJobPosting(jobId);
      setJob(jobData);
    } catch (err) {
      console.error("Error fetching job details:", err);
      setError(err.message || "Failed to load job details");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const companyId = localStorage.getItem("companyId");
      if (!companyId) {
        throw new Error("Company ID not found");
      }
      const data = await getCompanyDepartments(companyId);
      setDepartments(data);
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  };

  const fetchApplications = async () => {
    try {
      setApplicationsLoading(true);
      setApplicationsError(null);
      const data = await getJobApplications(jobId);
      setApplications(data);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setApplicationsError(err.message || "Failed to load applications");
    } finally {
      setApplicationsLoading(false);
    }
  };

  const handleEvaluate = async (candidateId) => {
    try {
      setEvaluating(true);
      await triggerCandidateEvaluation(candidateId);
      await fetchApplications(); // Refresh the applications list
    } catch (err) {
      console.error("Error evaluating candidate:", err);
    } finally {
      setEvaluating(false);
    }
  };

  const getDepartmentName = (departmentId) => {
    const department = departments.find(d => d.id === departmentId);
    return department ? department.name : "Unknown Department";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "success";
      case "draft":
        return "warning";
      case "closed":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "active":
        return "Active";
      case "draft":
        return "Draft";
      case "closed":
        return "Closed";
      default:
        return status;
    }
  };

  const getApplicationLink = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/apply/${jobId}`;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getApplicationLink());
    setShowCopySuccess(true);
    setTimeout(() => setShowCopySuccess(false), 2000);
  };

  const renderApplicationLinkSection = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Application Link
          </Typography>
          <Box>
            <Button
              variant="outlined"
              startIcon={<ContentCopyIcon />}
              onClick={handleCopyLink}
              sx={{ mr: 1 }}
            >
              Copy
            </Button>
            <Button
              variant="contained"
              startIcon={<ShareIcon />}
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: job.title,
                    text: `${job.company_name} company is hiring for ${job.title} position`,
                    url: getApplicationLink()
                  });
                }
              }}
              sx={{ display: navigator.share ? 'inline-flex' : 'none' }}
            >
              Share
            </Button>
          </Box>
        </Box>
        <TextField
          fullWidth
          value={getApplicationLink()}
          InputProps={{
            readOnly: true,
          }}
          sx={{ bgcolor: 'grey.50' }}
        />
        {showCopySuccess && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Link copied!
          </Alert>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!job) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        Job not found.
      </Alert>
    );
  }

  return (
    <Box>
      <Paper
        sx={{
          p: 2,
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
          color: "white",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Button
            color="inherit"
            startIcon={<ArrowBack />}
            onClick={() => navigate("/company/jobs")}
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          <Typography variant="h5">Job Details</Typography>
        </Box>
        <Box>
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/company/jobs/edit/${jobId}`)}
            sx={{
              mr: 1,
              backgroundColor: "white",
              color: "#2196F3",
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.8)",
              },
            }}
          >
            Edit
          </Button>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="h5" component="div">
                  {job.title}
                </Typography>
                <Chip
                  label={getStatusText(job.status)}
                  color={getStatusColor(job.status)}
                />
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <GroupsIcon sx={{ mr: 1, color: "text.secondary" }} />
                <Typography variant="body1" color="text.secondary">
                  {getDepartmentName(job.department_id)}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                    <LocationIcon sx={{ mr: 1, color: "text.secondary" }} />
                    <Typography variant="body1">{job.location}</Typography>
                  </Box>
                </Grid>
                {job.budget && (
                  <Grid item xs={12} md={6}>
                    <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                      <MoneyIcon sx={{ mr: 1, color: "text.secondary" }} />
                      <Typography variant="body1">{job.budget}</Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                Job Description
              </Typography>
              <Typography variant="body1" paragraph>
                {job.description}
              </Typography>

              <Typography variant="h6" gutterBottom>
                Required Qualifications
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {job.requirements.items.map((requirement, index) => (
                  <Chip
                    key={index}
                    label={requirement}
                    variant="outlined"
                    color="primary"
                  />
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  Posting Date: {new Date(job.created_at).toLocaleDateString("en-US")}
                </Typography>
                {job.expires_at && (
                  <Typography variant="body2" color="text.secondary">
                    Application Deadline: {new Date(job.expires_at).toLocaleDateString("en-US")}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Applications
              </Typography>
              {applicationsLoading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                  <CircularProgress />
                </Box>
              ) : applicationsError ? (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {applicationsError}
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={fetchApplications}
                    sx={{ ml: 2 }}
                  >
                    Try Again
                  </Button>
                </Alert>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Candidate</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Application Date</TableCell>
                        <TableCell>NLP Analysis Result</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {applications.map((application) => (
                        <TableRow key={application.id}>
                          <TableCell>
                            {application.candidate?.personalInfo?.name || "N/A"}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={application.status}
                              color={application.status === "applied" ? "primary" : "default"}
                            />
                          </TableCell>
                          <TableCell>
                            {new Date(application.created_at).toLocaleDateString("en-US")}
                          </TableCell>
                          <TableCell>
                            {application.candidate?.sentiment_analysis_status && application.candidate.sentiment_analysis_status !== "not_evaluated"
                              ? application.candidate.sentiment_analysis_status
                              : "Not evaluated"}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="contained"
                              size="small"
                              onClick={() => navigate(`/company/applications/${application.id}`)}
                            >
                              Details
                            </Button>
                            {application.candidate?.sentiment_analysis_status === "not_evaluated" && (
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<RefreshIcon />}
                                onClick={() => handleEvaluate(application.candidate_id)}
                                disabled={evaluating}
                                sx={{ ml: 1 }}
                              >
                                {evaluating ? "Evaluating..." : "Evaluate"}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      {applications.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} align="center">
                            No applications found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {renderApplicationLinkSection()}
    </Box>
  );
} 