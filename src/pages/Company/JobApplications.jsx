import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  TextField,
  InputAdornment,
  IconButton,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  ArrowBack,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  Link as LinkIcon,
  VideoCall as VideoCallIcon,
} from "@mui/icons-material";
import {
  getJobPosting,
  getJobApplications,
} from "../../services/api";

export default function JobApplications() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData();
  }, [jobId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get job details
      const jobData = await getJobPosting(jobId);
      setJob(jobData);

      // Get applications for this job (includes candidate data)
      const applicationsData = await getJobApplications(jobId);
      setApplications(applicationsData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // Search functionality
  const filteredApplications = applications.filter((app) => {
    return (
      app.candidate?.personalInfo?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (app.interview_date && app.interview_date.includes(searchTerm))
    );
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "applied":
        return "primary";
      case "in_review":
        return "warning";
      case "interview_scheduled":
        return "info";
      case "hired":
        return "success";
      case "rejected":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "applied":
        return "Applied";
      case "in_review":
        return "In Review";
      case "interview_scheduled":
        return "Interview Scheduled";
      case "hired":
        return "Hired";
      case "rejected":
        return "Rejected";
      default:
        return status;
    }
  };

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
        Job posting not found.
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
          <IconButton
            color="inherit"
            onClick={() => navigate("/company/jobs")}
            sx={{ mr: 1 }}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h5">{job.title} - Applications</Typography>
        </Box>
        <Chip
          label={job.status === "active" ? "Active Job" : "Inactive Job"}
          color={job.status === "active" ? "success" : "default"}
          sx={{ color: "white" }}
        />
      </Paper>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Job Information
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Location:
              </Typography>
              <Typography variant="body1">{job.location}</Typography>
            </Box>

            {job.budget && (
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Budget:
                </Typography>
                <Typography variant="body1">{job.budget}</Typography>
              </Box>
            )}

            <Box>
              <Typography variant="body2" color="text.secondary">
                Job Posting Date:
              </Typography>
              <Typography variant="body1">
                {new Date(job.created_at).toLocaleDateString("tr-TR")}
              </Typography>
            </Box>

            <Box>
              <Typography variant="body2" color="text.secondary">
                Total Applications:
              </Typography>
              <Typography variant="body1" fontWeight="bold" color="primary">
                {applications.length}
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <TextField
            variant="outlined"
            placeholder="Application search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ width: "50%" }}
          />
        </Box>

        {filteredApplications.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              p: 4,
              bgcolor: "#f5f5f5",
              borderRadius: 1,
            }}
          >
            <Typography variant="body1" color="text.secondary">
              No applications have been made for this job posting or no results match the search criteria.
            </Typography>
          </Box>
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                  <TableCell sx={{ fontWeight: "bold" }}>Candidate</TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>
                    Application Date
                  </TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>
                    Interview Date
                  </TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>
                    Interview Link
                  </TableCell>
                  <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredApplications.map((app) => (
                  <TableRow key={app.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <PersonIcon sx={{ mr: 1, color: "primary.main" }} />
                        <Typography variant="body2">
                          {app.candidate?.personalInfo?.name || "Unknown Candidate"}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {new Date(app.created_at).toLocaleDateString("tr-TR")}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusText(app.status)}
                        color={getStatusColor(app.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {app.interview_date ? (
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <CalendarIcon
                            fontSize="small"
                            sx={{ mr: 1, color: "primary.main" }}
                          />
                          {new Date(app.interview_date).toLocaleDateString("tr-TR")}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not scheduled yet
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {app.meeting_url ? (
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<VideoCallIcon />}
                          onClick={() => window.open(app.meeting_url, "_blank")}
                        >
                          Join Interview
                        </Button>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not added yet
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<VisibilityIcon />}
                        onClick={() =>
                          navigate(`/company/applications/${app.id}`)
                        }
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
