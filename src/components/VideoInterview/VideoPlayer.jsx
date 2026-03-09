import { useState, useEffect } from "react";
import { Box, Typography, Paper, CircularProgress } from "@mui/material";
import { useParams } from "react-router-dom";
import { getVideoInterview, fetchCandidateById } from "../../services/api";

function VideoPlayer() {
  const { id } = useParams();
  const [interview, setInterview] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [interviewData, candidateData] = await Promise.all([
          getVideoInterview(Number(id)),
          fetchCandidateById(Number(id))
        ]);
        setInterview(interviewData);
        setCandidate(candidateData);
      } catch (error) {
        console.error("Error fetching video interview data:", error);
        setError("Mülakat verisi yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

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

  if (!interview || !candidate) {
    return (
      <Box>
        <Typography>Mülakat verisi bulunamadı.</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Aday Bilgileri Özeti */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: "flex", gap: 4 }}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Ad Soyad
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {candidate.personalInfo.name}
            </Typography>
          </Box>
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Pozisyon
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {candidate.professionalInfo.currentPosition}
            </Typography>
          </Box>
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Mülakat Tarihi
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              {interview.date}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Video Player */}
      <Box sx={{ width: "100%", aspectRatio: "16/9" }}>
        <video
          width="100%"
          height="100%"
          controls
          src={interview.videoPath}
          poster={interview.referenceImagePath}
          style={{ backgroundColor: "#000" }}
        >
          Your browser does not support the video tag.
        </video>
      </Box>

      {/* Video Notları */}
      <Paper sx={{ p: 2, mt: 3 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Mülakat Notları
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {interview.notes || "Mülakat notu bulunmuyor."}
        </Typography>
      </Paper>
    </Box>
  );
}

export default VideoPlayer;
