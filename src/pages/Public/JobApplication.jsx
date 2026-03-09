import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Divider,
  Stepper,
  Step,
  StepLabel,
  MenuItem,
} from '@mui/material';
import { getPublicJobPosting, submitApplication } from '../../services/api';

const steps = ['Personal Information', 'Professional Information', 'Education and Skills', 'Open-Ended Questions'];

export default function JobApplication() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [job, setJob] = useState(null);
  const [formData, setFormData] = useState({
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      website: '',
      birthDate: new Date().toISOString().split('T')[0],
      avatar: null
    },
    professionalInfo: {
      currentPosition: '',
      experience: '',
      department: '',
      expectedSalary: '',
      availableFrom: '',
      preferredWorkType: 'Full-time'
    },
    education: [{
      degree: '',
      school: '',
      year: '',
      gpa: ''
    }],
    skills: [{
      name: '',
      level: 3
    }],
    languages: [{
      name: '',
      level: 'Intermediate'
    }],
    certificates: [{
      name: '',
      issuer: '',
      date: new Date().toISOString().split('T')[0]
    }],
    openEnded: {
      question1: '',
      question2: '',
      question3: ''
    }
  });

  useEffect(() => {
    fetchJobDetails();
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const jobData = await getPublicJobPosting(jobId);
      setJob(jobData);
    } catch (err) {
      console.error('Error fetching job details:', err);
      setError(err.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (section, field, value, index = null) => {
    setFormData(prev => {
      if (index !== null && Array.isArray(prev[section])) {
        // Handle array fields (education, skills, languages, certificates)
        const newArray = [...prev[section]];
        newArray[index] = { ...newArray[index], [field]: value };
        return { ...prev, [section]: newArray };
      }
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value,
        },
      };
    });
  };

  const addArrayField = (section) => {
    setFormData(prev => ({
      ...prev,
      [section]: [...prev[section], getEmptyObject(section)]
    }));
  };

  const removeArrayField = (section, index) => {
    setFormData(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index)
    }));
  };

  const getEmptyObject = (section) => {
    switch (section) {
      case 'education':
        return { degree: '', school: '', year: '', gpa: '' };
      case 'skills':
        return { name: '', level: 3 };
      case 'languages':
        return { name: '', level: 'Intermediate' };
      case 'certificates':
        return { name: '', issuer: '', date: new Date().toISOString().split('T')[0] };
      default:
        return {};
    }
  };

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const applicationData = {
        ...formData,
        company_id: job.company_id,
        job_posting_id: parseInt(jobId)
      };
      await submitApplication(applicationData);
      navigate('/application-success');
    } catch (error) {
      console.error('Error submitting application:', error);
      setError('An error occurred while submitting the application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Name"
                value={formData.personalInfo.name}
                onChange={(e) => handleChange('personalInfo', 'name', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.personalInfo.email}
                onChange={(e) => handleChange('personalInfo', 'email', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone"
                value={formData.personalInfo.phone}
                onChange={(e) => handleChange('personalInfo', 'phone', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Location"
                value={formData.personalInfo.location}
                onChange={(e) => handleChange('personalInfo', 'location', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="LinkedIn"
                value={formData.personalInfo.linkedin}
                onChange={(e) => handleChange('personalInfo', 'linkedin', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Website"
                value={formData.personalInfo.website}
                onChange={(e) => handleChange('personalInfo', 'website', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Birth Date"
                type="date"
                value={formData.personalInfo.birthDate}
                onChange={(e) => handleChange('personalInfo', 'birthDate', e.target.value)}
                required
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
          </Grid>
        );
      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Current Position"
                value={formData.professionalInfo.currentPosition}
                onChange={(e) => handleChange('professionalInfo', 'currentPosition', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Experience (Years)"
                type="number"
                value={formData.professionalInfo.experience}
                onChange={(e) => handleChange('professionalInfo', 'experience', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Department"
                value={formData.professionalInfo.department}
                onChange={(e) => handleChange('professionalInfo', 'department', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Expected Salary"
                value={formData.professionalInfo.expectedSalary}
                onChange={(e) => handleChange('professionalInfo', 'expectedSalary', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Available From"
                type="date"
                value={formData.professionalInfo.availableFrom}
                onChange={(e) => handleChange('professionalInfo', 'availableFrom', e.target.value)}
                required
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Preferred Work Type"
                value={formData.professionalInfo.preferredWorkType}
                onChange={(e) => handleChange('professionalInfo', 'preferredWorkType', e.target.value)}
                required
              >
                <MenuItem value="Full-time">Full Time</MenuItem>
                <MenuItem value="Part-time">Part Time</MenuItem>
                <MenuItem value="Remote">Remote</MenuItem>
                <MenuItem value="Hybrid">Hybrid</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        );
      case 2:
        return (
          <Grid container spacing={2}>
            {/* Education Section */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Education Details
              </Typography>
              {formData.education.map((edu, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Degree"
                        value={edu.degree}
                        onChange={(e) => handleChange('education', 'degree', e.target.value, index)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="School"
                        value={edu.school}
                        onChange={(e) => handleChange('education', 'school', e.target.value, index)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Year"
                        value={edu.year}
                        onChange={(e) => handleChange('education', 'year', e.target.value, index)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="GPA"
                        value={edu.gpa}
                        onChange={(e) => handleChange('education', 'gpa', e.target.value, index)}
                        required
                      />
                    </Grid>
                  </Grid>
                  {formData.education.length > 1 && (
                    <Button
                      color="error"
                      onClick={() => removeArrayField('education', index)}
                      sx={{ mt: 1 }}
                    >
                      Delete Education
                    </Button>
                  )}
                </Box>
              ))}
              <Button
                variant="outlined"
                onClick={() => addArrayField('education')}
                sx={{ mt: 1 }}
              >
                Add Education
              </Button>
            </Grid>

            {/* Skills Section */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Skills
              </Typography>
              {formData.skills.map((skill, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Skill"
                        value={skill.name}
                        onChange={(e) => handleChange('skills', 'name', e.target.value, index)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        select
                        fullWidth
                        label="Level"
                        value={skill.level}
                        onChange={(e) => handleChange('skills', 'level', e.target.value, index)}
                        required
                      >
                        {[1, 2, 3, 4, 5].map((level) => (
                          <MenuItem key={level} value={level}>
                            {level}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  </Grid>
                  {formData.skills.length > 1 && (
                    <Button
                      color="error"
                      onClick={() => removeArrayField('skills', index)}
                      sx={{ mt: 1 }}
                    >
                      Delete Skill
                    </Button>
                  )}
                </Box>
              ))}
              <Button
                variant="outlined"
                onClick={() => addArrayField('skills')}
                sx={{ mt: 1 }}
              >
                Add Skill
              </Button>
            </Grid>

            {/* Languages Section */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Languages
              </Typography>
              {formData.languages.map((lang, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Language"
                        value={lang.name}
                        onChange={(e) => handleChange('languages', 'name', e.target.value, index)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        select
                        fullWidth
                        label="Level"
                        value={lang.level}
                        onChange={(e) => handleChange('languages', 'level', e.target.value, index)}
                        required
                      >
                        {['Beginner', 'Intermediate', 'Advanced', 'Native'].map((level) => (
                          <MenuItem key={level} value={level}>
                            {level}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  </Grid>
                  {formData.languages.length > 1 && (
                    <Button
                      color="error"
                      onClick={() => removeArrayField('languages', index)}
                      sx={{ mt: 1 }}
                    >
                      Delete Language
                    </Button>
                  )}
                </Box>
              ))}
              <Button
                variant="outlined"
                onClick={() => addArrayField('languages')}
                sx={{ mt: 1 }}
              >
                Add Language
              </Button>
            </Grid>

            {/* Certificates Section */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Certificates
              </Typography>
              {formData.certificates.map((cert, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Certificate Name"
                        value={cert.name}
                        onChange={(e) => handleChange('certificates', 'name', e.target.value, index)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(e) => handleChange('certificates', 'issuer', e.target.value, index)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Date"
                        type="date"
                        value={cert.date}
                        onChange={(e) => handleChange('certificates', 'date', e.target.value, index)}
                        required
                        InputLabelProps={{
                          shrink: true,
                        }}
                      />
                    </Grid>
                  </Grid>
                  {formData.certificates.length > 1 && (
                    <Button
                      color="error"
                      onClick={() => removeArrayField('certificates', index)}
                      sx={{ mt: 1 }}
                    >
                      Delete Certificate
                    </Button>
                  )}
                </Box>
              ))}
              <Button
                variant="outlined"
                onClick={() => addArrayField('certificates')}
                sx={{ mt: 1 }}
              >
                Add Certificate
              </Button>
            </Grid>
          </Grid>
        );
      case 3:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Why do you want to work at our company?"
                value={formData.openEnded.question1}
                onChange={(e) => handleChange('openEnded', 'question1', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Describe a past failure experience and how you learned from it."
                value={formData.openEnded.question2}
                onChange={(e) => handleChange('openEnded', 'question2', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="What makes you the most suitable candidate for this position?"
                value={formData.openEnded.question3}
                onChange={(e) => handleChange('openEnded', 'question3', e.target.value)}
                required
              />
            </Grid>
          </Grid>
        );
      default:
        return null;
    }
  };

  if (loading && !job) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!job) {
    return (
      <Box p={3}>
        <Alert severity="error">Job posting not found.</Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          {job.title}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" paragraph>
          {job.description}
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleSubmit}>
          {renderStepContent(activeStep)}

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0}
            >
              Back
            </Button>
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </form>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>
    </Box>
  );
} 