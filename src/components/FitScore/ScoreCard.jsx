import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Grid,
  Chip,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  CheckCircle,
  Warning,
  Code,
  Psychology,
  WorkHistory,
  School,
  EmojiEvents,
} from "@mui/icons-material";
import { useParams } from "react-router-dom";
import { calculateSuitabilityScore } from "../../services/api";

function ScoreCard() {
  const { id } = useParams();
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadSuitabilityScore = async () => {
      try {
        const data = await calculateSuitabilityScore(Number(id));
        // Convert the score to a percentage
        const scoreData = {
          overallScore: Math.round(data * 100),
          keyStrengths: [
            "Teknik Yetkinlik",
            "İletişim Becerileri",
            "Problem Çözme",
          ],
          recommendations: [
            {
              type: "positive",
              text: "Aday pozisyon için uygun görünüyor.",
            },
          ],
          categories: [
            {
              name: "Teknik Yetkinlik",
              score: Math.round(data * 100),
              color: "#2196F3",
              details: ["Teknik beceriler pozisyona uygun."],
            },
            {
              name: "Kişilik Uyumu",
              score: Math.round(data * 90),
              color: "#4CAF50",
              details: ["Şirket kültürüne uyumlu."],
            },
            {
              name: "Deneyim",
              score: Math.round(data * 85),
              color: "#FF9800",
              details: ["Yeterli iş deneyimine sahip."],
            },
            {
              name: "Eğitim",
              score: Math.round(data * 95),
              color: "#9C27B0",
              details: ["Eğitim geçmişi uygun."],
            },
          ],
        };
        setScore(scoreData);
      } catch (error) {
        console.error("Error fetching suitability score:", error);
        setError("Uygunluk skoru hesaplanırken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    loadSuitabilityScore();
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

  if (!score) {
    return (
      <Box>
        <Typography>Uygunluk skoru verisi bulunamadı.</Typography>
      </Box>
    );
  }

  const getIcon = (categoryName) => {
    switch (categoryName) {
      case "Teknik Yetkinlik":
        return <Code />;
      case "Kişilik Uyumu":
        return <Psychology />;
      case "Deneyim":
        return <WorkHistory />;
      case "Eğitim":
        return <School />;
      default:
        return <EmojiEvents />;
    }
  };

  const getRecommendationIcon = (type) => {
    switch (type) {
      case "positive":
        return <CheckCircle color="success" />;
      case "warning":
        return <Warning color="warning" />;
      default:
        return <CheckCircle color="success" />;
    }
  };

  return (
    <Box>
      {/* Üst Kısım - Genel Skor */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: "center", position: "relative" }}>
            <Box
              sx={{
                position: "relative",
                display: "inline-flex",
                justifyContent: "center",
              }}
            >
              <CircularProgress
                variant="determinate"
                value={score.overallScore}
                size={200}
                thickness={4}
                sx={{
                  color: score.overallScore > 75 ? "#4caf50" : "#ff9800",
                }}
              />
              <Box
                sx={{
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  position: "absolute",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography variant="h2" component="div" color="text.secondary">
                  {score.overallScore}%
                </Typography>
              </Box>
            </Box>
            <Typography variant="h6" sx={{ mt: 2 }}>
              Genel Uygunluk Skoru
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: "100%" }}>
            <Typography variant="h6" gutterBottom>
              Güçlü Yönler
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
              {score.keyStrengths.map((strength, index) => (
                <Chip
                  key={index}
                  icon={<EmojiEvents />}
                  label={strength}
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Öneriler
            </Typography>
            <List>
              {score.recommendations.map((rec, index) => (
                <ListItem key={index}>
                  <ListItemIcon>{getRecommendationIcon(rec.type)}</ListItemIcon>
                  <ListItemText primary={rec.text} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Kategori Skorları */}
      <Grid container spacing={3}>
        {score.categories.map((category, index) => (
          <Grid item xs={12} md={6} key={index}>
            <Card>
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 2,
                  }}
                >
                  {getIcon(category.name)}
                  <Typography variant="h6">{category.name}</Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    mb: 2,
                  }}
                >
                  <CircularProgress
                    variant="determinate"
                    value={category.score}
                    size={60}
                    thickness={6}
                    sx={{ color: category.color }}
                  />
                  <Typography variant="h4">{category.score}%</Typography>
                </Box>
                <List dense>
                  {category.details.map((detail, idx) => (
                    <ListItem key={idx}>
                      <ListItemText primary={detail} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default ScoreCard;
