import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Alert,
  IconButton,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import {
  Save as SaveIcon,
  ArrowBack,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { USER_ROLES } from "../../constants/roles";
import { getUserById, updateUser, getCompanies } from "../../services/api";

export default function EditUser() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    role: "",
    company_id: "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userData, companiesData] = await Promise.all([
          getUserById(userId),
          getCompanies()
        ]);
        
      setFormData({
          first_name: userData.first_name,
          last_name: userData.last_name,
          email: userData.email,
          password: "", // Password field is empty by default, only filled if changing
          role: userData.role,
          company_id: userData.company_id || "",
        });
        setCompanies(companiesData);
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError(err.message || 'An error occurred while loading user data.');
      } finally {
      setLoading(false);
    }
    };

    fetchData();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    // Clear error when field is edited
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.first_name.trim()) newErrors.first_name = "First name is required";
    if (!formData.last_name.trim()) newErrors.last_name = "Last name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.role) newErrors.role = "You must select a user type";
    if ((formData.role === USER_ROLES.HR_MANAGER || formData.role === USER_ROLES.INTERVIEWER) && !formData.company_id) {
      newErrors.company_id = "You must select a company for HR Manager or Interviewer";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      setLoading(true);
      try {
        // Only include password if it was changed
        const updateData = {
          ...formData,
          password: formData.password.trim() || undefined,
          company_id: formData.company_id || null // Ensure null if empty string
        };

        // Remove undefined fields
        Object.keys(updateData).forEach(key => 
          updateData[key] === undefined && delete updateData[key]
        );

        await updateUser(userId, updateData);
      setSuccessMessage("User updated successfully!");

        // Navigate back to users list after 2 seconds
      setTimeout(() => {
          navigate("/admin/users");
        }, 2000);
      } catch (err) {
        console.error('Error updating user:', err);
        setError(err.message || 'An error occurred while updating user.');
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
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
        <Typography variant="h5">Edit User</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<ArrowBack />}
          onClick={() => navigate("/admin/users")}
          sx={{
            backgroundColor: "white",
            color: "#2196F3",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.8)",
            },
          }}
        >
          Return to Users List
        </Button>
      </Paper>

      <Paper sx={{ p: 3 }}>
        {successMessage && (
          <Alert severity="success" sx={{ mb: 3 }}>
            {successMessage}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="First Name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                error={!!errors.first_name}
                helperText={errors.first_name}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Last Name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                error={!!errors.last_name}
                helperText={errors.last_name}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Password (Fill to change)"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                error={!!errors.password}
                helperText={errors.password || "If left blank, password will not change"}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.role}>
                <InputLabel>User Type</InputLabel>
                <Select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  label="User Type"
                >
                  <MenuItem value={USER_ROLES.ADMIN}>System Administrator</MenuItem>
                  <MenuItem value={USER_ROLES.HR_MANAGER}>HR Manager</MenuItem>
                  <MenuItem value={USER_ROLES.INTERVIEWER}>Interviewer</MenuItem>
                </Select>
                {errors.role && <FormHelperText>{errors.role}</FormHelperText>}
              </FormControl>
            </Grid>

            {(formData.role === USER_ROLES.HR_MANAGER || formData.role === USER_ROLES.INTERVIEWER) && (
            <Grid item xs={12} md={6}>
                <FormControl fullWidth error={!!errors.company_id}>
                  <InputLabel>Company</InputLabel>
                  <Select
                    name="company_id"
                    value={formData.company_id}
                    onChange={handleChange}
                    label="Company"
                  >
                    {companies.map((company) => (
                      <MenuItem key={company.id} value={company.id}>
                        {company.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.company_id && (
                    <FormHelperText>{errors.company_id}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              )}

            <Grid item xs={12}>
              <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate("/admin/users")}
                >
                  Cancel
                </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                  disabled={loading}
              >
                  {loading ? "Saving..." : "Save"}
              </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
}
