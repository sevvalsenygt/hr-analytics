import { useState, useEffect } from "react";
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
import { useNavigate } from "react-router-dom";
import { USER_ROLES } from "../../constants/roles";
import { register, getCompanies } from "../../services/api";

export default function AddUser() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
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
    const fetchCompanies = async () => {
      try {
        const data = await getCompanies();
        setCompanies(data);
      } catch (err) {
        console.error('Error fetching companies:', err);
        setError('Şirket listesi yüklenirken bir hata oluştu.');
      }
    };

    fetchCompanies();
  }, []);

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
    if (!formData.first_name.trim()) newErrors.first_name = "Ad gerekli";
    if (!formData.last_name.trim()) newErrors.last_name = "Soyad gerekli";
    if (!formData.password.trim()) newErrors.password = "Şifre gerekli";
    if (!formData.email.trim()) {
      newErrors.email = "E-posta gerekli";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Geçerli bir e-posta adresi giriniz";
    }
    if (!formData.role) newErrors.role = "Kullanıcı türü seçmelisiniz";
    
    // Validate company_id for HR_MANAGER and INTERVIEWER roles
    if (formData.role === USER_ROLES.HR_MANAGER || formData.role === USER_ROLES.INTERVIEWER) {
      if (!formData.company_id) {
        newErrors.company_id = "HR Yöneticisi ve Mülakat Yetkilisi için şirket seçmelisiniz";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) {
      setLoading(true);
      try {
        // Prepare the data for submission
        const userData = {
          ...formData,
          company_id: formData.company_id ? parseInt(formData.company_id) : null // Convert to number or null
        };

        // Remove empty company_id if not HR_MANAGER or INTERVIEWER
        if (userData.role !== USER_ROLES.HR_MANAGER && userData.role !== USER_ROLES.INTERVIEWER) {
          userData.company_id = null;
        }

        await register(userData);
      setSuccessMessage("Kullanıcı başarıyla eklendi!");

        // Reset form
      setFormData({
          first_name: "",
          last_name: "",
          email: "",
        password: "",
        role: "",
          company_id: "",
      });

        // Navigate back to users list after 2 seconds
      setTimeout(() => {
          navigate("/admin/users");
        }, 2000);
      } catch (err) {
        console.error('Error creating user:', err);
        setError(err.message || 'Kullanıcı oluşturulurken bir hata oluştu.');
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
        <Typography variant="h5">Yeni Kullanıcı Ekle</Typography>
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
          Kullanıcı Listesine Dön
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
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                error={!!errors.password}
                helperText={errors.password}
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
