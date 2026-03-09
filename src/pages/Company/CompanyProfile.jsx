import { useState, useEffect } from "react";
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
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  Save as SaveIcon,
  Business as BusinessIcon,
  Language as LanguageIcon,
  LocationOn as LocationOnIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import { getCompanyProfile, updateCompanyProfile } from "../../services/api";

export default function CompanyProfile() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [companyData, setCompanyData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    industry: "",
    description: "",
    location: "",
    size: "",
    website: "",
  });
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      setError(null);
      const companyId = localStorage.getItem("companyId");
      if (!companyId) {
        throw new Error("Company ID not found");
      }
      const company = await getCompanyProfile(companyId);
      setCompanyData(company);
      setFormData({
        name: company.name,
        industry: company.industry,
        description: company.description || "",
        location: company.location,
        size: company.size,
        website: company.website || "",
      });
    } catch (err) {
      console.error("Error fetching company data:", err);
      setError(err.message || "Failed to load company data");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleEditToggle = () => {
    setEditMode(!editMode);
    if (!editMode) {
      // Reset form data when entering edit mode
      setFormData({
        name: companyData.name,
        industry: companyData.industry,
        description: companyData.description || "",
        location: companyData.location,
        size: companyData.size,
        website: companyData.website || "",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const companyId = localStorage.getItem("companyId");
      if (!companyId) {
        throw new Error("Company ID not found");
      }

      const updatedCompany = await updateCompanyProfile(companyId, formData);
      setCompanyData(updatedCompany);
      setEditMode(false);
      setSuccessMessage("Company information updated successfully!");

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (err) {
      console.error("Error updating company:", err);
      setError(err.message || "Failed to update company data");
    } finally {
      setLoading(false);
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

  if (!companyData) {
    return (
      <Alert severity="warning" sx={{ mt: 2 }}>
        Company information not found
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
          <BusinessIcon sx={{ fontSize: 32, mr: 2 }} />
          <Typography variant="h5">Company Information</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={editMode ? <SaveIcon /> : <EditIcon />}
          onClick={editMode ? handleSubmit : handleEditToggle}
          sx={{
            backgroundColor: "white",
            color: "#2196F3",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.8)",
            },
          }}
        >
          {editMode ? "Save" : "Edit"}
        </Button>
      </Paper>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  General Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Company Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!editMode}
                  required
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  disabled={!editMode}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Company Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={!editMode}
                  multiline
                  rows={4}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  disabled={!editMode}
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOnIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Employee Count"
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  disabled={!editMode}
                  required
                  placeholder="e.g., 1-50, 51-200, 201-1000, 1000+"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Website"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  disabled={!editMode}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LanguageIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
