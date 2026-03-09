import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Divider,
  Card,
  CardContent,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  Save as SaveIcon,
  ArrowBack,
  Add as AddIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import { 
  createJobPosting, 
  getJobPosting, 
  updateJobPosting, 
  getCompanyDepartments 
} from "../../services/api";

export default function CreateJobPosting() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!jobId);
  const [error, setError] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [applicationLink, setApplicationLink] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    requirements: [],
    department_id: "",
    status: "active",
    budget: "",
  });

  const [newRequirement, setNewRequirement] = useState("");
  const [errors, setErrors] = useState({});
  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
    };

    checkAuth();
    
    if (jobId) {
      fetchJobDetails();
    }
    fetchDepartments();
  }, [jobId, navigate]);

  const fetchJobDetails = async () => {
    try {
      setInitialLoading(true);
      setError(null);
      const job = await getJobPosting(jobId);
      if (job) {
        setIsEdit(true);
        setFormData({
          title: job.title,
          description: job.description,
          location: job.location,
          requirements: job.requirements?.items || [],
          department_id: job.department_id,
          status: job.status,
          budget: job.budget || "",
        });
      }
    } catch (err) {
      console.error("Error fetching job details:", err);
      if (err.message.includes("Could not validate credentials")) {
        navigate("/login");
      } else {
        setError(err.message || "Failed to load job details");
      }
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      setDepartmentsLoading(true);
      const companyId = localStorage.getItem("companyId");
      if (!companyId) {
        throw new Error("Company ID not found");
      }
      const data = await getCompanyDepartments(companyId);
      setDepartments(data);
    } catch (err) {
      console.error("Error fetching departments:", err);
      setError(err.message || "Failed to load departments");
    } finally {
      setDepartmentsLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleAddRequirement = () => {
    if (newRequirement.trim()) {
      setFormData({
        ...formData,
        requirements: [...formData.requirements, newRequirement.trim()],
      });
      setNewRequirement("");
    }
  };

  const handleDeleteRequirement = (index) => {
    const updatedRequirements = [...formData.requirements];
    updatedRequirements.splice(index, 1);
    setFormData({
      ...formData,
      requirements: updatedRequirements,
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Position name is required";
    if (!formData.description.trim())
      newErrors.description = "Job description is required";
    if (!formData.location.trim()) newErrors.location = "Location is required";
    if (!formData.department_id) newErrors.department_id = "Department selection is required";
    if (formData.requirements.length === 0)
      newErrors.requirements = "Add at least one qualification";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setError(null);
    try {
      // Format the requirements as expected by the backend
      const formattedData = {
        ...formData,
        requirements: { items: formData.requirements }
      };

      const companyId = localStorage.getItem("companyId");
      if (!companyId) {
        throw new Error("Company ID not found");
      }

      const jobData = isEdit
        ? await updateJobPosting(jobId, formattedData)
        : await createJobPosting(companyId, formattedData);

      // Generate application link
      const baseUrl = window.location.origin;
      const link = `${baseUrl}/apply/${jobData.id}`;
      setApplicationLink(link);
      
      setSuccessMessage(
        isEdit
          ? "Job posting updated successfully!"
          : "Job posting created successfully!"
      );

      if (!isEdit) {
        setTimeout(() => {
          navigate(`/company/jobs/${jobData.id}`);
        }, 2000);
      }
    } catch (err) {
      console.error("Error saving job posting:", err);
      setError(err.message || "Failed to save job posting");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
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
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton
            color="inherit"
            onClick={() => navigate("/company/jobs")}
            sx={{ mr: 1 }}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h5">
            {isEdit ? "Edit Job Posting" : "Create New Job Posting"}
          </Typography>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      {applicationLink && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Application Link
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                fullWidth
                value={applicationLink}
                InputProps={{
                  readOnly: true,
                }}
                sx={{ bgcolor: 'grey.50' }}
              />
              <Button
                variant="contained"
                onClick={() => {
                  navigator.clipboard.writeText(applicationLink);
                  setSuccessMessage("Link copied!");
                  setTimeout(() => setSuccessMessage(""), 2000);
                }}
              >
                Copy
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              You can start receiving applications by sharing this link with candidates.
            </Typography>
          </CardContent>
        </Card>
      )}

      {departments.length === 0 && !departmentsLoading ? (
        <Alert severity="warning" sx={{ mb: 3 }}>
          No department found. Please create a department first.
          <Button
            color="inherit"
            size="small"
            onClick={() => navigate("/company/departments")}
            sx={{ ml: 2 }}
          >
            Go to Department Management
          </Button>
        </Alert>
      ) : null}

      <Card>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  Job Posting Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Position"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  error={!!errors.title}
                  helperText={errors.title}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth error={!!errors.department_id} required>
                  <InputLabel>Department</InputLabel>
                  <Select
                    name="department_id"
                    value={formData.department_id}
                    onChange={handleChange}
                    label="Department"
                  >
                    {departmentsLoading ? (
                      <MenuItem disabled>Loading...</MenuItem>
                    ) : (
                      departments.map((dept) => (
                        <MenuItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {errors.department_id && (
                    <Typography color="error" variant="caption" sx={{ mt: 1, ml: 2 }}>
                      {errors.department_id}
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  error={!!errors.location}
                  helperText={errors.location}
                  required
                  placeholder="e.g. Istanbul (Hybrid)"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Budget"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  placeholder="e.g. 20,000 - 30,000 TL/month"
                  helperText="Optional"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel id="status-label">Status</InputLabel>
                  <Select
                    labelId="status-label"
                    name="status"
                    value={formData.status}
                    label="Status"
                    onChange={handleChange}
                  >
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="draft">Draft</MenuItem>
                    <MenuItem value="closed">Closed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Job Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  error={!!errors.description}
                  helperText={errors.description}
                  required
                  multiline
                  rows={4}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Required Qualifications
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    label="New Qualification"
                    value={newRequirement}
                    onChange={(e) => setNewRequirement(e.target.value)}
                    placeholder="e.g. At least 3 years of React experience"
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleAddRequirement}
                    startIcon={<AddIcon />}
                    sx={{ whiteSpace: "nowrap" }}
                  >
                    Add
                  </Button>
                </Box>
                {errors.requirements && (
                  <Typography color="error" variant="body2">
                    {errors.requirements}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {formData.requirements.map((req, index) => (
                    <Chip
                      key={index}
                      label={req}
                      onDelete={() => handleDeleteRequirement(index)}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    type="submit"
                    startIcon={<SaveIcon />}
                    size="large"
                    disabled={loading || (departments.length === 0 && !departmentsLoading)}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : isEdit ? (
                      "Update Job Posting"
                    ) : (
                      "Create Job Posting"
                    )}
                  </Button>
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={() => navigate("/company/jobs")}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
