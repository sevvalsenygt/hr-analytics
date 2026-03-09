import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  Grid,
  IconButton,
  Tooltip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  InputAdornment,
  Divider,
  Badge,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  AssignmentInd as AssignmentIndIcon,
  Groups as GroupsIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getCompanyJobPostings, deleteJobPosting, updateJobPosting, getCompanyDepartments } from "../../services/api";

export default function JobPostings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [companyJobs, setCompanyJobs] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetchJobs();
    fetchDepartments();
  }, []);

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

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const companyId = localStorage.getItem("companyId");
      if (!companyId) {
        throw new Error("Company ID not found");
      }
      const jobs = await getCompanyJobPostings(companyId);
      setCompanyJobs(jobs);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError(err.message || "Failed to load job postings");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (job) => {
    setSelectedJob(job);
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
  };

  const handleDeleteJob = async () => {
    if (!selectedJob) return;

    try {
      await deleteJobPosting(selectedJob.id);
      setSuccessMessage("Job posting deleted successfully");
      setCompanyJobs(companyJobs.filter((job) => job.id !== selectedJob.id));
      setOpenDeleteDialog(false);
      setSelectedJob(null);
    } catch (err) {
      console.error("Error deleting job:", err);
      setError(err.message || "An error occurred while deleting the job");
    }
  };

  const handleStatusClick = (job) => {
    setSelectedJob(job);
    setOpenStatusDialog(true);
  };

  const handleCloseStatusDialog = () => {
    setOpenStatusDialog(false);
    setSelectedJob(null);
  };

  const handleChangeStatus = async (newStatus) => {
    if (!selectedJob) return;

    try {
      const updatedJob = await updateJobPosting(selectedJob.id, {
        ...selectedJob,
        status: newStatus,
      });

      setCompanyJobs(
        companyJobs.map((job) =>
          job.id === selectedJob.id ? updatedJob : job
        )
      );
      setSuccessMessage(`Job posting status updated to "${newStatus}"`);
      setOpenStatusDialog(false);
      setSelectedJob(null);
    } catch (err) {
      console.error("Error updating job status:", err);
      setError(err.message || "An error occurred while updating the job status");
    }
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

  const getDepartmentName = (departmentId) => {
    const department = departments.find(d => d.id === departmentId);
    return department ? department.name : "Unknown Department";
  };

  const filteredJobs = companyJobs.filter(
    (job) =>
      (statusFilter === "all" || job.status === statusFilter) &&
      (job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getDepartmentName(job.department_id).toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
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
        <Typography variant="h5">Job Postings</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/company/jobs/create")}
          sx={{
            backgroundColor: "white",
            color: "#2196F3",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.8)",
            },
          }}
        >
          New Job Posting
        </Button>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage("")}>
          {successMessage}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search job posting..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth variant="outlined">
              <InputLabel>Status Filter</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Status Filter"
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {filteredJobs.length === 0 ? (
          <Grid item xs={12}>
            <Paper sx={{ p: 3, textAlign: "center" }}>
              <Typography color="textSecondary">
                {searchTerm
                  ? "No job posting found matching your search."
                  : "No job postings yet."}
              </Typography>
            </Paper>
          </Grid>
        ) : (
          filteredJobs.map((job) => (
            <Grid item xs={12} md={6} lg={4} key={job.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                    <Typography variant="h6" component="div">
                      {job.title}
                    </Typography>
                    <Chip
                      label={getStatusText(job.status)}
                      color={getStatusColor(job.status)}
                      size="small"
                    />
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <GroupsIcon sx={{ mr: 1, color: "text.secondary" }} />
                    <Typography variant="body2" color="text.secondary">
                      {getDepartmentName(job.department_id)}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mb: 2,
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {job.description}
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    <Chip
                      size="small"
                      label={job.location}
                      variant="outlined"
                    />
                    {job.budget && (
                      <Chip
                        size="small"
                        label={job.budget}
                        variant="outlined"
                        color="primary"
                      />
                    )}
                    <Chip
                      size="small"
                      label={`${job.requirements?.items?.length || 0} requirement`}
                      variant="outlined"
                    />
                  </Box>
                </CardContent>
                <Divider />
                <CardActions>
                  <Button
                    size="small"
                    startIcon={<VisibilityIcon />}
                    onClick={() => navigate(`/company/jobs/view/${job.id}`)}
                  >
                    View
                  </Button>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => navigate(`/company/jobs/edit/${job.id}`)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    startIcon={<DeleteIcon />}
                    color="error"
                    onClick={() => handleDeleteClick(job)}
                  >
                    Delete
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))
        )}
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Delete Job Posting</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the job posting {selectedJob?.title}?
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancel</Button>
          <Button onClick={handleDeleteJob} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Status Change Dialog */}
      <Dialog open={openStatusDialog} onClose={handleCloseStatusDialog}>
        <DialogTitle>Change Job Posting Status</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Select the new status for the job posting {selectedJob?.title}:
          </DialogContentText>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <Button
                  fullWidth
                  variant={selectedJob?.status === "active" ? "contained" : "outlined"}
                  color="success"
                  onClick={() => handleChangeStatus("active")}
                >
                  Active
                </Button>
              </Grid>
              <Grid item xs={4}>
                <Button
                  fullWidth
                  variant={selectedJob?.status === "draft" ? "contained" : "outlined"}
                  color="warning"
                  onClick={() => handleChangeStatus("draft")}
                >
                  Draft
                </Button>
              </Grid>
              <Grid item xs={4}>
                <Button
                  fullWidth
                  variant={selectedJob?.status === "closed" ? "contained" : "outlined"}
                  color="error"
                  onClick={() => handleChangeStatus("closed")}
                >
                  Closed
                </Button>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseStatusDialog}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
