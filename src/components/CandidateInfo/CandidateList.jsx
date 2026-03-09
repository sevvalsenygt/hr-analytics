import { Card, Box, Typography, Avatar, Chip, IconButton } from "@mui/material";
import { VideoCall, Assessment, Score } from "@mui/icons-material";
import { motion } from "framer-motion";

const CandidateList = () => {
  const candidates = [
    {
      id: 1,
      name: "Ahmet Yılmaz",
      position: "Frontend Developer",
      status: "Değerlendirmede",
      emotionScore: 85,
      technicalScore: 92,
    },
    // ... diğer adaylar
  ];

  return (
    <Card sx={{ p: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Aday Listesi
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {candidates.map((candidate) => (
          <motion.div
            key={candidate.id}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <Card
              variant="outlined"
              sx={{
                p: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Avatar sx={{ width: 50, height: 50 }}>
                  {candidate.name.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1">{candidate.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {candidate.position}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Chip label={candidate.status} color="primary" size="small" />
                <IconButton size="small">
                  <VideoCall />
                </IconButton>
                <IconButton size="small">
                  <Assessment />
                </IconButton>
                <IconButton size="small">
                  <Score />
                </IconButton>
              </Box>
            </Card>
          </motion.div>
        ))}
      </Box>
    </Card>
  );
};

export default CandidateList;
