import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  FormGroup,
  FormControlLabel,
  Checkbox,
  IconButton,
  Tooltip,
  Chip,
  Grid,
} from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { RefreshOutlined } from "@mui/icons-material";

const EMOTIONS = [
  { name: "happiness", color: "#4caf50", label: "Happiness" },
  { name: "confidence", color: "#2196f3", label: "Confidence" },
  { name: "engagement", color: "#9c27b0", label: "Engagement" },
  { name: "stress", color: "#f44336", label: "Stress" },
  { name: "fear", color: "#ff9800", label: "Fear" },
  { name: "surprise", color: "#00bcd4", label: "Surprise" },
  { name: "anger", color: "#e91e63", label: "Anger" },
  { name: "disgust", color: "#795548", label: "Disgust" },
];

// Emotion colors for the new format
const EMOTION_COLORS = {
  happy: "#4caf50",
  sad: "#2196f3", 
  angry: "#f44336",
  fearful: "#ff9800",
  surprised: "#00bcd4",
  disgusted: "#795548",
  neutral: "#9e9e9e",
  contempt: "#607d8b",
};

const EMOTION_LABELS = {
  happy: "Happy",
  sad: "Sad",
  angry: "Angry", 
  fearful: "Fearful",
  surprised: "Surprised",
  disgusted: "Disgusted",
  neutral: "Neutral",
  contempt: "Contemptuous",
};

export default function EmotionTimeline({ timelineData = [] }) {
  const [activeEmotions, setActiveEmotions] = useState(
    EMOTIONS.slice(0, 4).map((emotion) => emotion.name)
  );

  // Detect if this is the new format (simple timestamp + emotion)
  const isNewFormat = timelineData.length > 0 && timelineData[0].hasOwnProperty('emotion') && timelineData[0].hasOwnProperty('timestamp');

  const handleEmotionToggle = (emotion) => {
    setActiveEmotions((prev) => {
      if (prev.includes(emotion)) {
        return prev.filter((e) => e !== emotion);
      } else {
        return [...prev, emotion];
      }
    });
  };

  const resetEmotions = () => {
    setActiveEmotions(EMOTIONS.slice(0, 4).map((emotion) => emotion.name));
  };

  // Tooltip for old format
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, boxShadow: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Time: {label}
          </Typography>
          {payload.map((entry, index) => (
            <Box
              key={index}
              sx={{ display: "flex", alignItems: "center", mb: 0.5 }}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  mr: 1,
                  borderRadius: "50%",
                }}
              />
              <Typography variant="body2" sx={{ mr: 1 }}>
                {EMOTIONS.find((e) => e.name === entry.dataKey)?.label}:
              </Typography>
              <Typography variant="body2" fontWeight="bold">
                {entry.value}
              </Typography>
            </Box>
          ))}
        </Paper>
      );
    }
    return null;
  };

  // Tooltip for new format
  const NewFormatTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper sx={{ p: 2, boxShadow: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Time: {label}
          </Typography>
          {payload.map((entry, index) => (
            <Box
              key={index}
              sx={{ display: "flex", alignItems: "center", mb: 0.5 }}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  backgroundColor: entry.color,
                  mr: 1,
                  borderRadius: "50%",
                }}
              />
              <Typography variant="body2" fontWeight="bold">
                {EMOTION_LABELS[entry.value] || entry.value}
              </Typography>
            </Box>
          ))}
        </Paper>
      );
    }
    return null;
  };

  if (!timelineData || timelineData.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography>No emotion analysis data found.</Typography>
      </Box>
    );
  }

  // Render new format (simple emotion timeline)
  if (isNewFormat) {
    // Count emotions for bar chart
    const emotionCounts = {};
    timelineData.forEach(item => {
      const emotion = item.emotion;
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });

    const barData = Object.entries(emotionCounts).map(([emotion, count]) => ({
      emotion: EMOTION_LABELS[emotion] || emotion,
      count,
      color: EMOTION_COLORS[emotion] || "#9e9e9e"
    }));

    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Interview Emotion Analysis
        </Typography>
        
        {/* Emotion Distribution Chart */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Emotion Distribution
          </Typography>
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="emotion" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Paper>

        {/* Timeline of Emotions */}
        <Paper sx={{ p: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            Timeline
          </Typography>
          <Grid container spacing={1}>
            {timelineData.map((item, index) => (
              <Grid item key={index}>
                <Chip
                  label={EMOTION_LABELS[item.emotion] || item.emotion}
                  sx={{
                    backgroundColor: EMOTION_COLORS[item.emotion] || "#9e9e9e",
                    color: "white",
                    fontWeight: "bold",
                  }}
                  size="small"
                />
                <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                  {new Date(item.timestamp).toLocaleTimeString()}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Box>
    );
  }

  // Render old format (multiple emotions per time point)
  return (
    <Box sx={{ p: 2 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h6">Time/Emotion Intensity Chart</Typography>
        <Tooltip title="Reset to default emotions">
          <IconButton onClick={resetEmotions}>
            <RefreshOutlined />
          </IconButton>
        </Tooltip>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={timelineData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis
                domain={[0, 100]}
                label={{
                  value: "Emotion Intensity (%)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend />
              {EMOTIONS.map(
                (emotion) =>
                  activeEmotions.includes(emotion.name) && (
                    <Line
                      key={emotion.name}
                      type="monotone"
                      dataKey={emotion.name}
                      stroke={emotion.color}
                      activeDot={{ r: 8 }}
                      strokeWidth={2}
                      name={emotion.label}
                    />
                  )
              )}
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle1" gutterBottom>
          Select Emotions to Display
        </Typography>
        <FormGroup row sx={{ flexWrap: "wrap" }}>
          {EMOTIONS.map((emotion) => (
            <FormControlLabel
              key={emotion.name}
              control={
                <Checkbox
                  checked={activeEmotions.includes(emotion.name)}
                  onChange={() => handleEmotionToggle(emotion.name)}
                  sx={{
                    color: emotion.color,
                    "&.Mui-checked": {
                      color: emotion.color,
                    },
                  }}
                />
              }
              label={emotion.label}
              sx={{ width: { xs: "50%", md: "25%" } }}
            />
          ))}
        </FormGroup>
      </Paper>
    </Box>
  );
}
