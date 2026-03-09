import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Grid,
  TextField,
  InputAdornment,
  Divider,
} from "@mui/material";
import {
  Search as SearchIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { applications, jobPostings } from "../../data/mockData";

export default function CandidateApplications() {
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const [searchTerm, setSearchTerm] = useState("");
  const [userApplications, setUserApplications] = useState([]);

  useEffect(() => {
    if (userData.applicationIds && userData.applicationIds.length > 0) {
      // Kullanıcının başvurularını al
      const userApps = applications.filter((app) =>
        userData.applicationIds.includes(app.id)
      );

      // İş ilanı detaylarını ekle
      const appsWithJobs = userApps.map((app) => {
        const job = jobPostings.find((j) => j.id === app.jobId);
        return {
          ...app,
          job,
        };
      });

      setUserApplications(appsWithJobs);
    }
  }, [userData]);

  // Arama fonksiyonu
  const filteredApplications = userApplications.filter(
    (app) =>
      app.job?.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.job?.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <Typography variant="h5">My Applications</Typography>
        <Typography variant="subtitle2" sx={{ mt: 1 }}>
          View your applications and track their status
        </Typography>
      </Paper>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search your applications..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <Box sx={{ mt: 2 }}>
          <Grid container spacing={3}>
            {filteredApplications.length === 0 ? (
              <Grid item xs={12}>
                <Box
                  sx={{
                    textAlign: "center",
                    p: 4,
                    backgroundColor: "#f5f5f5",
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="body1" color="text.secondary">
                    You have not applied yet or no applications match your search criteria.
                  </Typography>
                </Box>
              </Grid>
            ) : (
              filteredApplications.map((application) => (
                <Grid item xs={12} md={6} key={application.id}>
                  <Card>
                    <CardContent>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 2,
                        }}
                      >
                        <Typography variant="h6">
                          {application.job?.position}
                        </Typography>
                        <Chip
                          label={application.status}
                          color={getStatusColor(application.status)}
                          size="small"
                        />
                      </Box>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 1 }}
                      >
                        {application.job?.location} | {application.job?.salary}
                      </Typography>

                      <Divider sx={{ my: 1 }} />

                      <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" fontWeight="bold">
                          Application Details:
                        </Typography>
                        <Grid container spacing={1} sx={{ mt: 0.5 }}>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              Application ID:
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2">
                              {application.id}
                            </Typography>
                          </Grid>

                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              Application Date:
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2">
                              {application.date}
                            </Typography>
                          </Grid>

                          <Grid item xs={6}>
                            <Typography variant="body2" color="text.secondary">
                              Status:
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2">
                              {application.status}
                            </Typography>
                          </Grid>

                          {application.interviewDate && (
                            <>
                              <Grid item xs={6}>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  Interview Date:
                                </Typography>
                              </Grid>
                              <Grid item xs={6}>
                                <Typography variant="body2">
                                  {application.interviewDate}
                                </Typography>
                              </Grid>
                            </>
                          )}
                        </Grid>
                      </Box>
                    </CardContent>
                    <CardActions sx={{ justifyContent: "flex-end", p: 2 }}>
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        startIcon={<VisibilityIcon />}
                        onClick={() =>
                          navigate(`/candidate/applications/${application.id}`)
                        }
                      >
                        Details
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))
            )}
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
}
