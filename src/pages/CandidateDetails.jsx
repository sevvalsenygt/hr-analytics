import { useState, useEffect } from "react";
import {
  Box,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
  IconButton,
  Stack,
} from "@mui/material";
import { KeyboardArrowLeft, KeyboardArrowRight } from "@mui/icons-material";
import VideoPlayer from "../components/VideoInterview/VideoPlayer";
import EmotionChart from "../components/EmotionAnalysis/EmotionChart";
import ScoreCard from "../components/FitScore/ScoreCard";
import { useParams } from "react-router-dom";
import CandidateInfoPanel from "../components/CandidateInfo/CandidateInfoPanel";

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      {...other}
      style={{
        transition: "opacity 0.3s ease",
        opacity: value === index ? 1 : 0,
        height: value === index ? "auto" : 0,
        overflow: "hidden",
      }}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
}

function CandidateDetails() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleNext = () => {
    setActiveTab((prev) => (prev < 3 ? prev + 1 : prev));
  };

  const handlePrev = () => {
    setActiveTab((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const tabs = [
    { label: "Aday Bilgileri", component: <CandidateInfoPanel /> },
    { label: "Video Mülakat", component: <VideoPlayer /> },
    { label: "Duygu Analizi", component: <EmotionChart /> },
    { label: "Uygunluk Skoru", component: <ScoreCard /> },
  ];

  return (
    <Box sx={{ width: "100%" }}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          maxWidth: "100vw",
          overflow: "auto",
        }}
      >
        <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
          {tabs.map((tab, index) => (
            <Tab key={index} label={tab.label} />
          ))}
        </Tabs>
      </Box>

      {/* Mobil için navigasyon butonları */}
      {isMobile && (
        <Stack
          direction="row"
          justifyContent="space-between"
          sx={{ mt: 1, px: 1 }}
        >
          <IconButton onClick={handlePrev} disabled={activeTab === 0}>
            <KeyboardArrowLeft />
          </IconButton>
          <IconButton
            onClick={handleNext}
            disabled={activeTab === tabs.length - 1}
          >
            <KeyboardArrowRight />
          </IconButton>
        </Stack>
      )}

      {/* Tab Panelleri */}
      {tabs.map((tab, index) => (
        <TabPanel key={index} value={activeTab} index={index}>
          <Box
            sx={{
              p: { xs: 1, sm: 2, md: 3 },
              // Video mülakat sekmesi için özel stil
              ...(index === 1 && {
                maxWidth: "80%",
                mx: "auto", // yatayda ortalamak için
              }),
            }}
          >
            {tab.component}
          </Box>
        </TabPanel>
      ))}
    </Box>
  );
}

export default CandidateDetails;
