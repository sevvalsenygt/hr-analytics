import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Grid,
  Typography,
  Avatar,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Rating,
  CircularProgress,
  Button,
} from "@mui/material";
import {
  Email,
  Phone,
  LinkedIn,
  Language,
  School,
  Work,
  LocationOn,
  CalendarToday,
  Business,
  Assignment,
} from "@mui/icons-material";
import { fetchCandidateById, getCompanyById, getCompanyJobPostings } from "../../services/api";

function CandidateInfoPanel({ candidateId, applicationData }) {
  const [candidate, setCandidate] = useState(null);
  const [company, setCompany] = useState(null);
  const [jobPosting, setJobPosting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        console.log("Loading data for candidateId:", candidateId);
        console.log("Application data:", applicationData);
        
        const candidateData = await fetchCandidateById(Number(candidateId));
        console.log("Candidate data:", candidateData);
        setCandidate(candidateData);

        // If we have applicationData, use it for company and job posting info
        if (applicationData) {
          console.log("Fetching company data for company_id:", applicationData.company_id);
          const companyData = await getCompanyById(applicationData.company_id);
          console.log("Company data:", companyData);
          setCompany(companyData);
          
          console.log("Fetching job postings for company_id:", applicationData.company_id);
          const jobPostings = await getCompanyJobPostings(applicationData.company_id);
          console.log("Job postings:", jobPostings);
          const relevantPosting = jobPostings.find(posting => posting.id === applicationData.job_posting_id);
          console.log("Relevant job posting:", relevantPosting);
          setJobPosting(relevantPosting);
        }
      } catch (error) {
        console.error("Detailed error in loadData:", error);
        setError(`Bilgiler yüklenirken bir hata oluştu: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    if (candidateId) {
      loadData();
    }
  }, [candidateId, applicationData]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!candidate) {
    return (
      <Box>
        <Typography>Candidate information not found.</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Üst Kısım - Temel Bilgiler */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3} sx={{ textAlign: "center" }}>
            <Avatar
              src={candidate.personalInfo.avatar}
              sx={{ width: 150, height: 150, mx: "auto", mb: 2 }}
            >
              {candidate.personalInfo.name.charAt(0)}
            </Avatar>
          </Grid>
          <Grid item xs={12} md={9}>
            <Typography variant="h4" gutterBottom>
              {candidate.personalInfo.name}
            </Typography>
            <Typography variant="h6" color="primary" gutterBottom>
              {candidate.professionalInfo.currentPosition}
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 1,
                mb: 2,
                flexWrap: "wrap",
                "& .MuiChip-root": {
                  mb: 1,
                },
              }}
            >
              <Chip
                icon={<Email />}
                label={candidate.personalInfo.email}
                sx={{ maxWidth: { xs: "100%", sm: "auto" } }}
              />
              <Chip
                icon={<Phone />}
                label={candidate.personalInfo.phone}
                sx={{ maxWidth: { xs: "100%", sm: "auto" } }}
              />
              <Chip
                icon={<LocationOn />}
                label={candidate.personalInfo.location}
                sx={{ maxWidth: { xs: "100%", sm: "auto" } }}
              />
            </Box>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                "& .MuiChip-root": {
                  mb: 1,
                },
              }}
            >
              {candidate.personalInfo.linkedin && (
                <Chip
                  icon={<LinkedIn />}
                  label={candidate.personalInfo.linkedin}
                  component="a"
                  href={`https://${candidate.personalInfo.linkedin}`}
                  target="_blank"
                  clickable
                  sx={{ maxWidth: { xs: "100%", sm: "auto" } }}
                />
              )}
              {candidate.personalInfo.website && (
                <Chip
                  icon={<Language />}
                  label={candidate.personalInfo.website}
                  component="a"
                  href={`https://${candidate.personalInfo.website}`}
                  target="_blank"
                  clickable
                  sx={{ maxWidth: { xs: "100%", sm: "auto" } }}
                />
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {/* Şirket ve Pozisyon Bilgileri */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Application Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List>
              {company && (
                <>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Business />
                          <Typography>Company</Typography>
                        </Box>
                      }
                      secondary={company.name}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Industry"
                      secondary={company.industry}
                    />
                  </ListItem>
                </>
              )}
              {jobPosting && (
                <>
                  <ListItem>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Assignment />
                          <Typography>Position</Typography>
                        </Box>
                      }
                      secondary={jobPosting.title}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Application Status"
                      secondary={
                        <Chip
                          label={candidate.status}
                          color={getStatusColor(candidate.status)}
                          size="small"
                        />
                      }
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Application Date"
                      secondary={new Date(candidate.created_at).toLocaleDateString('en-US')}
                    />
                  </ListItem>
                </>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Profesyonel Bilgiler */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Professional Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List>
              <ListItem>
                <ListItemText
                  primary="Position"
                  secondary={candidate.professionalInfo.currentPosition}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Experience"
                  secondary={candidate.professionalInfo.experience}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Department"
                  secondary={candidate.professionalInfo.department}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Expected Salary"
                  secondary={candidate.professionalInfo.expectedSalary}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Start Date"
                  secondary={candidate.professionalInfo.availableFrom}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Preferred Work Type"
                  secondary={candidate.professionalInfo.preferredWorkType}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Eğitim Bilgileri */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3, height: "100%" }}>
            <Typography variant="h6" gutterBottom>
              Education Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {candidate.education.map((edu, index) => (
              <Box key={index} sx={{ mb: 2 }}>
                <Typography variant="subtitle1" color="primary">
                  {edu.degree}
                </Typography>
                <Typography variant="body2">
                  <School sx={{ mr: 1, verticalAlign: "middle" }} />
                  {edu.school}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  <CalendarToday
                    sx={{ mr: 1, verticalAlign: "middle", fontSize: "small" }}
                  />
                  {edu.year} • GPA: {edu.gpa}
                </Typography>
                {index < candidate.education.length - 1 && (
                  <Divider sx={{ my: 2 }} />
                )}
              </Box>
            ))}
          </Paper>
        </Grid>

        {/* Yetenekler */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Skills
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {candidate.skills.map((skill, index) => (
                <Chip
                  key={index}
                  label={`${skill.name} - ${skill.level}/5`}
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Diller */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Language Skills
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List>
              {candidate.languages.map((lang, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={lang.name}
                    secondary={lang.level}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Sertifikalar */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Certificates
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              {candidate.certificates.map((cert, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Paper
                    elevation={1}
                    sx={{
                      p: 2,
                      height: "100%",
                      backgroundColor: "rgba(0, 0, 0, 0.02)",
                    }}
                  >
                    <Typography variant="subtitle1" gutterBottom>
                      {cert.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {cert.issuer}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {cert.date}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

// Helper function to determine chip color based on status
const getStatusColor = (status) => {
  switch (status) {
    case 'applied':
      return 'default';
    case 'screening':
      return 'info';
    case 'interviewing':
      return 'primary';
    case 'offered':
      return 'success';
    case 'rejected':
      return 'error';
    case 'hired':
      return 'success';
    default:
      return 'default';
  }
};

export default CandidateInfoPanel;
