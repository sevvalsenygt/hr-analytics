import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Grid,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon, 
  Psychology,
  VideoCall as VideoCallIcon,
  Link as LinkIcon,
  Schedule as ScheduleIcon,
} from "@mui/icons-material";
import {
  getJobApplication,
  fetchCandidateById,
  triggerCandidateEvaluation,
  calculateSuitabilityScore,
  updateApplicationStatusWithMeeting,
} from "../../services/api";
import CandidateInfoPanel from "../../components/CandidateInfo/CandidateInfoPanel";
import EmotionTimeline from '../../components/EmotionAnalysis/EmotionTimeline';

export default function ApplicationDetails() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [application, setApplication] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  useEffect(() => {
    fetchData();
  }, [applicationId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get application details
      const applicationData = await getJobApplication(applicationId);
      console.log("Application Data in ApplicationDetails:", applicationData);
      
      // Verify the structure of the data
      if (!applicationData.candidate) {
        throw new Error("No candidate data in application response");
      }
      if (!applicationData.company_id) {
        throw new Error("No company_id in application response");
      }
      if (!applicationData.job_posting_id) {
        throw new Error("No job_posting_id in application response");
      }
      
      setApplication(applicationData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.message || "Failed to load application details");
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async () => {
    try {
      setEvaluating(true);
      // Immediately update the status in the local state for instant UI feedback
      setApplication(prev => ({
        ...prev,
        candidate: {
          ...prev.candidate,
          sentiment_analysis_status: 'evaluating'
        }
      }));
      
      const result = await triggerCandidateEvaluation(application.candidate.id);

      // Show a success message
      setSnackbarMessage("Evaluation started. Results will be reflected shortly.");
      setSnackbarOpen(true);

      // The backend will update the status, so no need to refetch immediately.
      // The user can refresh later to see the result.
    } catch (err) {
      console.error("Error triggering evaluation:", err);
      setError("Evaluation could not be started. Please try again.");
      // Revert the status on failure
      fetchData();
    } finally {
      // Keep `evaluating` true to prevent re-clicking while in progress in the background
      // It will be reset on the next page load or refresh.
      // setEvaluating(false);
    }
  };

  const handleStatusChange = (newStatus) => {
    setSelectedStatus(newStatus);
    setStatusDialogOpen(true);
  };

  const handleUpdateStatus = async () => {
    try {
      setUpdatingStatus(true);
      const updatedApplication = await updateApplicationStatusWithMeeting(
        applicationId,
        selectedStatus,
        interviewDate || null
      );
      setApplication(updatedApplication);
      setStatusDialogOpen(false);
      setSnackbarMessage("Application status updated successfully!");
      setSnackbarOpen(true);
    } catch (err) {
      console.error("Error updating status:", err);
      setError("Failed to update application status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const copyMeetingUrl = () => {
    if (application.meeting_url) {
      navigator.clipboard.writeText(application.meeting_url);
      setSnackbarMessage("Meeting URL copied to clipboard!");
      setSnackbarOpen(true);
    }
  };

  const getNextStatus = (currentStatus) => {
    switch (currentStatus) {
      case "applied":
        return "in_review";
      case "in_review":
        return "interview_scheduled";
      case "interview_scheduled":
        return "hired";
      default:
        return null;
    }
  };

  const getStatusButtonText = (status) => {
    switch (status) {
      case "in_review":
        return "Move to Review";
      case "interview_scheduled":
        return "Schedule Interview";
      case "hired":
        return "Hire";
      case "rejected":
        return "Reject";
      default:
        return status;
    }
  };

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

  if (!application) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        Application not found.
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
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/company/jobs/view/${application.job_posting_id}`)}
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          <Typography variant="h5">Application Details</Typography>
        </Box>
        <Chip
          label={getStatusText(application.status)}
          color={getStatusColor(application.status)}
        />
      </Paper>

      {/* Status Management Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Status Management
        </Typography>
        <Divider sx={{ mb: 2 }} />
        
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography variant="body1" fontWeight="bold">
                Current Status:
                </Typography>
              <Chip
                label={getStatusText(application.status)}
                color={getStatusColor(application.status)}
                size="medium"
              />
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {getNextStatus(application.status) && (
                <Button
                  variant="contained"
                  color={getStatusColor(getNextStatus(application.status))}
                  onClick={() => handleStatusChange(getNextStatus(application.status))}
                  disabled={updatingStatus}
                >
                  {getStatusButtonText(getNextStatus(application.status))}
                </Button>
              )}
              
              {application.status !== "rejected" && (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => handleStatusChange("rejected")}
                  disabled={updatingStatus}
                >
                  Reject
                </Button>
                    )}
                  </Box>
          </Grid>
        </Grid>

        {/* Meeting URL Display */}
        {application.meeting_url && (
          <Box sx={{ mt: 3, p: 2, bgcolor: "#f5f5f5", borderRadius: 1 }}>
            <Typography variant="subtitle1" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <VideoCallIcon color="primary" />
              Meeting URL
                </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
              <Typography variant="body2" sx={{ flex: 1, wordBreak: "break-all" }}>
                {application.meeting_url}
                </Typography>
              <Button
                size="small"
                variant="contained"
                startIcon={<VideoCallIcon />}
                onClick={() => window.open(application.meeting_url, "_blank")}
                sx={{ mr: 1 }}
              >
                Join Meeting
              </Button>
              <Button
                      size="small"
                variant="outlined"
                startIcon={<LinkIcon />}
                onClick={copyMeetingUrl}
              >
                Copy URL
              </Button>
            </Box>
            {application.interview_date && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Interview Date: {new Date(application.interview_date).toLocaleDateString("en-US")}
                      </Typography>
            )}
          </Box>
        )}
                    </Paper>

      {/* Open-ended Questions and Sentiment Analysis Section */}
      {application.candidate && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Grid container spacing={3}>
            {/* Sentiment Analysis Score */}
            <Grid item xs={12}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  NLP Analysis Result
                </Typography>
                {(application.candidate.sentiment_analysis_status === "not_evaluated" || application.candidate.sentiment_analysis_status === 'evaluating') && (
                <Button
                  variant="contained"
                  color="primary"
                    startIcon={application.candidate.sentiment_analysis_status === 'evaluating' ? <CircularProgress size={20} color="inherit" /> : <Psychology />}
                    onClick={handleEvaluate}
                    disabled={evaluating || application.candidate.sentiment_analysis_status === 'evaluating'}
                  >
                    {application.candidate.sentiment_analysis_status === 'evaluating' ? "Evaluating..." : "Evaluate"}
                </Button>
                )}
              </Box>
              <Typography variant="body1" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                {application.candidate.sentiment_analysis_status && application.candidate.sentiment_analysis_status !== "not_evaluated" && application.candidate.sentiment_analysis_status !== "evaluating"
                  ? application.candidate.sentiment_analysis_status
                  : "Not evaluated yet"}
              </Typography>
            </Grid>

            {/* Interview Emotion Analysis Section */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Interview Emotion Analysis
              </Typography>
              <EmotionAnalysisSection candidateId={application.candidate.id} />
            </Grid>

            {/* Open-ended Questions */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Open-ended Questions
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {application.candidate.openEnded && (
              <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" color="primary" gutterBottom>
                          Why do you want to work at our company?
                        </Typography>
                        <Typography variant="body1">
                          {application.candidate.openEnded.question1 || "No answer provided"}
                        </Typography>
                      </CardContent>
                    </Card>
                      </Grid>
                  <Grid item xs={12}>
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" color="primary" gutterBottom>
                          Describe a past failure and how you overcame it.
                        </Typography>
                        <Typography variant="body1">
                          {application.candidate.openEnded.question2 || "No answer provided"}
                        </Typography>
                      </CardContent>
                    </Card>
                      </Grid>
                  <Grid item xs={12}>
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" color="primary" gutterBottom>
                          What makes you the most suitable candidate for this position?
                        </Typography>
                        <Typography variant="body1">
                          {application.candidate.openEnded.question3 || "No answer provided"}
                        </Typography>
                      </CardContent>
                    </Card>
                    </Grid>
                </Grid>
              )}
                </Grid>
              </Grid>
        </Paper>
      )}

      {application.candidate ? (
        <CandidateInfoPanel 
          candidateId={application.candidate.id} 
          applicationData={application}
        />
      ) : (
        <Alert severity="error">
          Candidate information not found.
        </Alert>
      )}

      {/* Status Change Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Update Application Status
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            New status: <strong>{getStatusText(selectedStatus)}</strong>
            </Typography>
          
          {selectedStatus === "interview_scheduled" && (
            <TextField
              fullWidth
              label="Interview Date"
              type="datetime-local"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ mt: 2 }}
            />
          )}
          
          {selectedStatus === "interview_scheduled" && (
            <Alert severity="info" sx={{ mt: 2 }}>
              This status change will automatically create a meeting link.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)} disabled={updatingStatus}>
            Cancel
              </Button>
              <Button
            onClick={handleUpdateStatus} 
            variant="contained" 
            disabled={updatingStatus}
            startIcon={updatingStatus ? <CircularProgress size={16} /> : null}
          >
            {updatingStatus ? "Updating..." : "Update"}
              </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
      />
    </Box>
  );
}

function EmotionAnalysisSection({ candidateId }) {
  const [timelineData, setTimelineData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const res = await import('../../services/api');
        const data = await res.getEmotionAnalysis(candidateId);
        if (isMounted) setTimelineData(data.timelineData || []);
      } catch (err) {
        if (isMounted) setError('Could not load emotion analysis data.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    if (candidateId) fetchData();
    return () => { isMounted = false; };
  }, [candidateId]);

  if (loading) return <CircularProgress size={28} sx={{ mt: 2 }} />;
  if (error) return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;
  if (!timelineData || timelineData.length === 0) return <Alert severity="info" sx={{ mt: 2 }}>No emotion analysis data available for this interview.</Alert>;
  return <EmotionTimeline timelineData={timelineData} />;
}
