import { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Button,
  Divider,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  Business as BusinessIcon,
  Work as WorkIcon,
  Group as GroupIcon,
  Assignment as AssignmentIcon,
  Add as AddIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getCompanyById, getCompanyJobPostings, getCompanyProfile } from "../../services/api";
import { ResponsivePie } from "@nivo/pie";

export default function CompanyDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [companyData, setCompanyData] = useState(null);
  const [companyJobs, setCompanyJobs] = useState([]);
  const [applicationStats, setApplicationStats] = useState({
    total: 0,
    pending: 0,
    inReview: 0,
    completed: 0,
    hired: 0,
    rejected: 0,
  });

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    if (companyId) {
      fetchCompanyData(companyId);
    } else {
      setError("Company ID not found");
      setLoading(false);
    }
  }, []);

  const fetchCompanyData = async (companyId) => {
    try {
      setLoading(true);
      setError(null);

      // Fetch company details
      const companyDetails = await getCompanyById(companyId);
      setCompanyData(companyDetails);

      // Fetch company job postings
      const jobPostings = await getCompanyJobPostings(companyId);
      setCompanyJobs(jobPostings);

      // Calculate application statistics
      const stats = {
        total: 0,
        pending: 0,
        inReview: 0,
        completed: 0,
        hired: 0,
        rejected: 0,
      };

      jobPostings.forEach(job => {
        if (job.applications) {
          stats.total += job.applications.length;
          job.applications.forEach(app => {
            switch (app.status.toLowerCase()) {
              case 'applied':
                stats.pending++;
                break;
              case 'in_review':
                stats.inReview++;
                break;
              case 'completed':
                stats.completed++;
                break;
              case 'hired':
                stats.hired++;
                break;
              case 'rejected':
                stats.rejected++;
                break;
              default:
                break;
            }
          });
        }
      });

      setApplicationStats(stats);
    } catch (err) {
      console.error('Error fetching company data:', err);
      setError(err.message || 'Failed to load company data');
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
        Şirket bilgileri bulunamadı
      </Alert>
    );
  }

  const pieChartData = [
    {
      id: "Mülakat Bekliyor",
      label: "Bekleyen",
      value: applicationStats.pending,
      color: "#2196f3",
    },
    {
      id: "Değerlendirmede",
      label: "Değerlendirmede",
      value: applicationStats.inReview,
      color: "#ff9800",
    },
    {
      id: "Mülakat Tamamlandı",
      label: "Tamamlandı",
      value: applicationStats.completed,
      color: "#4caf50",
    },
    {
      id: "İşe Alındı",
      label: "İşe Alındı",
      value: applicationStats.hired,
      color: "#8bc34a",
    },
    {
      id: "Reddedildi",
      label: "Reddedildi",
      value: applicationStats.rejected,
      color: "#f44336",
    },
  ].filter((item) => item.value > 0);

  return (
    <Box>
      <Paper
        sx={{
          p: 2,
          mb: 3,
          background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
          color: "white",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <BusinessIcon sx={{ fontSize: 40, mr: 2 }} />
          <Typography variant="h4">{companyData.name}</Typography>
        </Box>
        <Typography variant="subtitle1" sx={{ mt: 1 }}>
          {companyData.industry} | {companyData.location}
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {/* Summary Cards */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <WorkIcon color="primary" sx={{ fontSize: 24, mr: 1 }} />
                <Typography variant="h6">Active Job Postings</Typography>
              </Box>
              <Typography variant="h3" sx={{ textAlign: "center", my: 2 }}>
                {companyJobs.filter((job) => job.status === "active").length}
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                onClick={() => navigate("/company/jobs")}
                fullWidth
              >
                View Job Postings
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <AssignmentIcon color="primary" sx={{ fontSize: 24, mr: 1 }} />
                <Typography variant="h6">Total Applications</Typography>
              </Box>
              <Typography variant="h3" sx={{ textAlign: "center", my: 2 }}>
                {applicationStats.total}
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                onClick={() => navigate("/company/jobs")}
                fullWidth
              >
                View Applications
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <GroupIcon color="primary" sx={{ fontSize: 24, mr: 1 }} />
                <Typography variant="h6">Pending Interviews</Typography>
              </Box>
              <Typography variant="h3" sx={{ textAlign: "center", my: 2 }}>
                {applicationStats.pending}
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                onClick={() => navigate("/company/jobs")}
                fullWidth
              >
                Schedule Interviews
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Başvuru İstatistikleri Grafiği */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Application Statistics
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {applicationStats.total > 0 ? (
                <Box sx={{ height: 300 }}>
                  <ResponsivePie
                    data={pieChartData}
                    margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
                    innerRadius={0.5}
                    padAngle={0.7}
                    cornerRadius={3}
                    activeOuterRadiusOffset={8}
                    colors={{ scheme: "nivo" }}
                    borderWidth={1}
                    borderColor={{
                      from: "color",
                      modifiers: [["darker", 0.2]],
                    }}
                    arcLinkLabelsSkipAngle={10}
                    arcLinkLabelsTextColor="#333333"
                    arcLinkLabelsThickness={2}
                    arcLinkLabelsColor={{ from: "color" }}
                    arcLabelsSkipAngle={10}
                    arcLabelsTextColor={{
                      from: "color",
                      modifiers: [["darker", 2]],
                    }}
                    enableArcLinkLabels={true}
                    enableArcLabels={true}
                    isInteractive={true}
                    defs={[]}
                    fill={[]}
                    legends={[
                      {
                        anchor: "bottom",
                        direction: "row",
                        justify: false,
                        translateX: 0,
                        translateY: 56,
                        itemsSpacing: 0,
                        itemWidth: 100,
                        itemHeight: 18,
                        itemTextColor: "#999",
                        itemDirection: "left-to-right",
                        itemOpacity: 1,
                        symbolSize: 18,
                        symbolShape: "circle",
                        effects: [],
                      },
                    ]}
                  />
                </Box>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: 300,
                  }}
                >
                  <Typography variant="body1" color="text.secondary">
                    No applications yet
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Son İlanlar */}
        <Grid item xs={12} md={6}>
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
                <Typography variant="h6">Recent Job Postings</Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => navigate("/company/jobs/create")}
                >
                  New Job Posting
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {companyJobs.length === 0 ? (
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ textAlign: "center", py: 4 }}
                >
                  No job postings yet
                </Typography>
              ) : (
                companyJobs.slice(0, 5).map((job) => (
                  <Paper
                    key={job.id}
                    sx={{
                      p: 2,
                      mb: 2,
                      "&:hover": { boxShadow: 3, cursor: "pointer" },
                    }}
                    onClick={() => navigate(`/company/jobs/${job.id}/applications`)}
                  >
                    <Grid container spacing={2}>
                      <Grid item xs={8}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {job.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {job.location}
                        </Typography>
                      </Grid>
                      <Grid item xs={4} sx={{ textAlign: "right" }}>
                        <Typography variant="body2" color="primary">
                          {job.applications ? job.applications.length : 0} Applications
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(job.created_at).toLocaleDateString('tr-TR')}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>
                ))
              )}

              {companyJobs.length > 5 && (
                <Box sx={{ textAlign: "center", mt: 2 }}>
                  <Button onClick={() => navigate("/company/jobs")}>View All Job Postings</Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
