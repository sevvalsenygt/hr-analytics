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
  IconButton,
  Tooltip,
  Tabs,
  Tab,
} from "@mui/material";
import {
  ArrowBack,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  AssignmentInd as AssignmentIcon,
  VideoCall as VideoCallIcon,
  DocumentScanner as DocumentIcon,
  Assessment as AssessmentIcon,
} from "@mui/icons-material";
import {
  applications,
  jobPostings,
  companies,
  videoInterviews,
  emotionAnalysis,
} from "../../data/mockData";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`app-tabpanel-${index}`}
      aria-labelledby={`app-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function CandidateApplicationView() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [job, setJob] = useState(null);
  const [company, setCompany] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [interview, setInterview] = useState(null);

  useEffect(() => {
    // Başvuru detaylarını al
    const app = applications.find((a) => a.id === parseInt(applicationId));
    if (app) {
      setApplication(app);

      // İş ilanı detaylarını al
      const jobPosting = jobPostings.find((j) => j.id === app.jobId);
      if (jobPosting) {
        setJob(jobPosting);

        // Şirket detaylarını al
        const comp = companies.find((c) => c.id === jobPosting.companyId);
        if (comp) {
          setCompany(comp);
        }
      }

      // Mülakat bilgilerini al (eğer varsa)
      const interviewData = videoInterviews[app.id];
      if (interviewData) {
        setInterview(interviewData);
      }
    }
  }, [applicationId]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Interview Pending":
        return "primary";
      case "In Review":
        return "warning";
      case "Interview Completed":
        return "info";
      case "Hired":
        return "success";
      case "Rejected":
        return "error";
      default:
        return "default";
    }
  };

  if (!application || !job || !company) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography>Loading application details...</Typography>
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
            onClick={() => navigate("/candidate/applications")}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h5" sx={{ ml: 2 }}>
            Application Detail - ID: {application.id}
          </Typography>
        </Box>
        <Chip
          label={application.status}
          color={getStatusColor(application.status)}
          sx={{ color: "white" }}
        />
      </Paper>

      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="Application Details" icon={<AssignmentIcon />} />
        {interview && (
          <Tab label="Interview Information" icon={<VideoCallIcon />} />
        )}
        {interview && <Tab label="Evaluation" icon={<AssessmentIcon />} />}
        <Tab label="Documents" icon={<DocumentIcon />} />
      </Tabs>

      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <BusinessIcon sx={{ mr: 1 }} />
                  <Typography variant="h6">Company Information</Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />

                <Typography variant="subtitle1" gutterBottom>
                  {company.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  {company.industry}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  <LocationIcon
                    fontSize="small"
                    sx={{ mr: 0.5, verticalAlign: "text-bottom" }}
                  />
                  {company.location}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Employee Count: {company.employeeCount}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <AssignmentIcon sx={{ mr: 1 }} />
                  <Typography variant="h6">Job Position Information</Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />

                <Typography variant="subtitle1" gutterBottom>
                  {job.position}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  <LocationIcon
                    fontSize="small"
                    sx={{ mr: 0.5, verticalAlign: "text-bottom" }}
                  />
                  {job.location}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  <MoneyIcon
                    fontSize="small"
                    sx={{ mr: 0.5, verticalAlign: "text-bottom" }}
                  />
                  {job.salary}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Job Posting Date: {job.postedDate}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Job Description and Requirements
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Typography variant="body1" paragraph>
                  {job.description}
                </Typography>

                <Typography variant="subtitle1" gutterBottom>
                  Required Qualifications:
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  {job.requirements.map((req, index) => (
                    <Typography
                      component="li"
                      key={index}
                      variant="body2"
                      sx={{ mb: 0.5 }}
                    >
                      {req}
                    </Typography>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Application Information
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="body2" color="text.secondary">
                      Application Date:
                    </Typography>
                    <Typography variant="body1">{application.date}</Typography>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="body2" color="text.secondary">
                      Status:
                    </Typography>
                    <Chip
                      label={application.status}
                      color={getStatusColor(application.status)}
                      size="small"
                    />
                  </Grid>

                  {application.interviewDate && (
                    <Grid item xs={12} sm={6} md={4}>
                      <Typography variant="body2" color="text.secondary">
                        Interview Date:
                      </Typography>
                      <Typography variant="body1">
                        {application.interviewDate}
                      </Typography>
                    </Grid>
                  )}

                  <Grid item xs={12}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Application Note:
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: "#f9f9f9" }}>
                      <Typography variant="body2">
                        {application.applicationNote}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {interview && (
        <TabPanel value={tabValue} index={1}>
          <Card>
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h6" gutterBottom>
                  Interview Details
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<VideoCallIcon />}
                  onClick={() => navigate(`/meeting/${application.meetingId}`)}
                  disabled={!application.meetingId}
                >
                  Join Interview
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Interview Date:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {interview.date}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      Total Duration:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {interview.duration}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      Interviewer:
                    </Typography>
                    <Typography variant="body1">
                      {interview.interviewer}
                    </Typography>

                    {application.meetingId && (
                      <>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 2 }}
                        >
                          Meeting ID:
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {application.meetingId}
                        </Typography>
                      </>
                    )}
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Box
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <Typography variant="subtitle1" gutterBottom>
                      Interview Recording
                    </Typography>
                    <Box
                      sx={{
                        position: "relative",
                        paddingBottom: "56.25%",
                        height: 0,
                        overflow: "hidden",
                      }}
                    >
                      <iframe
                        src={interview.videoUrl}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          border: "none",
                        }}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title="Interview Video"
                      />
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Interview Questions
                  </Typography>
                  <Divider sx={{ mb: 2 }} />

                  {interview.questions.map((q, index) => (
                    <Box
                      key={index}
                      sx={{ mb: 2, p: 2, bgcolor: "#f9f9f9", borderRadius: 1 }}
                    >
                      <Typography variant="body1" gutterBottom>
                        {index + 1}. {q.question}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography variant="body2" color="text.secondary">
                          Timestamp: {q.timestamp}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </TabPanel>
      )}

      {interview && (
        <TabPanel value={tabValue} index={2}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Interview Evaluation
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Typography variant="body1" paragraph>
                {interview.notes}
              </Typography>

              {emotionAnalysis[application.id] && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Overall Evaluation Scores
                  </Typography>
                  <Divider sx={{ mb: 2 }} />

                  <Grid container spacing={2}>
                    {Object.entries(
                      emotionAnalysis[application.id].overallScore
                    ).map(([key, value]) => (
                      <Grid item xs={6} sm={3} key={key}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            textAlign: "center",
                            bgcolor: "#f9f9f9",
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            gutterBottom
                          >
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                          </Typography>
                          <Typography
                            variant="h5"
                            color="primary"
                            fontWeight="bold"
                          >
                            {value}%
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}
            </CardContent>
          </Card>
        </TabPanel>
      )}

      <TabPanel value={tabValue} index={interview ? 3 : 1}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Application Documents
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ p: 2, bgcolor: "#f9f9f9", borderRadius: 1, mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Resume
              </Typography>
              <Typography variant="body2" color="text.secondary">
                File: {application.resumeUrl}
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                startIcon={<DocumentIcon />}
                sx={{ mt: 1 }}
                disabled
              >
                View
              </Button>
            </Box>

            <Box sx={{ p: 2, bgcolor: "#f9f9f9", borderRadius: 1 }}>
              <Typography variant="subtitle1" gutterBottom>
                Application Form
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Application ID: {application.id}
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                startIcon={<DocumentIcon />}
                sx={{ mt: 1 }}
                disabled
              >
                View
              </Button>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>
    </Box>
  );
}
