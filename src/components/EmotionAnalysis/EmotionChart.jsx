import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
} from "@mui/material";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { getEmotionAnalysis } from "../../services/api";

function EmotionChart() {
  const { id } = useParams();
  const [chartType, setChartType] = useState("bar");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadEmotionAnalysis = async () => {
      try {
        const data = await getEmotionAnalysis(Number(id));
        setAnalysis(data);
      } catch (error) {
        console.error("Error fetching emotion analysis:", error);
        setError("Duygu analizi verisi yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    loadEmotionAnalysis();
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

  if (!analysis) {
    return (
      <Box>
        <Typography>Duygu analizi verisi bulunamadı.</Typography>
      </Box>
    );
  }

  // Pasta grafik için renkler
  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884d8",
    "#FF6B6B",
    "#4ECDC4",
  ];

  const handleChartTypeChange = (event, newType) => {
    if (newType !== null) {
      setChartType(newType);
    }
  };

  const renderChart = () => {
    switch (chartType) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={analysis.dominantEmotions}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "line":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={analysis.timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="happiness" stroke="#0088FE" />
              <Line type="monotone" dataKey="confidence" stroke="#00C49F" />
              <Line type="monotone" dataKey="engagement" stroke="#FFBB28" />
              <Line type="monotone" dataKey="stress" stroke="#FF8042" />
            </LineChart>
          </ResponsiveContainer>
        );

      case "pie":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={analysis.dominantEmotions}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={150}
                fill="#8884d8"
                dataKey="value"
              >
                {analysis.dominantEmotions.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      case "radar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart
              cx="50%"
              cy="50%"
              outerRadius="80%"
              data={analysis.dominantEmotions}
            >
              <PolarGrid />
              <PolarAngleAxis dataKey="name" />
              <PolarRadiusAxis />
              <Radar
                name="Duygular"
                dataKey="value"
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.6}
              />
            </RadarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      {/* Özet Kartları */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {Object.entries(analysis.summary).map(([key, value], index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  {key === "dominantEmotion"
                    ? "Baskın Duygu"
                    : key === "averageHappiness"
                    ? "Ortalama Mutluluk"
                    : key === "stressLevel"
                    ? "Stres Seviyesi"
                    : "Duygusal Denge"}
                </Typography>
                <Typography
                  variant="h5"
                  component="div"
                  sx={{ color: COLORS[index % COLORS.length] }}
                >
                  {value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Grafik Tipi Seçimi */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" sx={{ mb: 2 }}>
          Grafik Tipi
        </Typography>
        <ToggleButtonGroup
          value={chartType}
          exclusive
          onChange={handleChartTypeChange}
          aria-label="chart type"
        >
          <ToggleButton value="bar" aria-label="bar chart">
            Çubuk Grafik
          </ToggleButton>
          <ToggleButton value="line" aria-label="line chart">
            Çizgi Grafik
          </ToggleButton>
          <ToggleButton value="pie" aria-label="pie chart">
            Pasta Grafik
          </ToggleButton>
          <ToggleButton value="radar" aria-label="radar chart">
            Radar Grafik
          </ToggleButton>
        </ToggleButtonGroup>
      </Paper>

      {/* Grafik */}
      <Paper sx={{ p: 2 }}>{renderChart()}</Paper>
    </Box>
  );
}

export default EmotionChart;
