import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  IconButton,
  Tooltip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Card,
  CardContent,
  Tabs,
  Tab,
} from "@mui/material";
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Videocam as VideocamIcon,
  VideocamOff as VideocamOffIcon,
  ScreenShare as ScreenShareIcon,
  StopScreenShare as StopScreenShareIcon,
  Chat as ChatIcon,
  CallEnd as CallEndIcon,
  Settings as SettingsIcon,
  MoreVert as MoreVertIcon,
  QuestionAnswer as QuestionAnswerIcon,
  Person as PersonIcon,
  InsertChart as ChartIcon,
} from "@mui/icons-material";
import { applications, emotionAnalysis } from "../../data/mockData";
import EmotionTimeline from "../../components/EmotionAnalysis/EmotionTimeline";

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function MeetingRoom() {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [screenShareEnabled, setScreenShareEnabled] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [analyzeDialogOpen, setAnalyzeDialogOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(
    "Bu pozisyon için neden kendinizi uygun görüyorsunuz?"
  );
  const [interviewQuestions, setInterviewQuestions] = useState([
    "Bu pozisyon için neden kendinizi uygun görüyorsunuz?",
    "Daha önce benzer bir rolle ilgili deneyiminiz var mı?",
    "Ekip çalışması konusundaki yaklaşımınızı anlatır mısınız?",
    "Karşılaştığınız zor bir problemi nasıl çözdüğünüzü anlatır mısınız?",
    "Baskı altında çalışma konusunda ne düşünüyorsunuz?",
  ]);
  const [tabValue, setTabValue] = useState(0);
  const [applicationData, setApplicationData] = useState(null);
  const [emotionData, setEmotionData] = useState(null);
  const [interviewCompleted, setInterviewCompleted] = useState(false);

  useEffect(() => {
    // Kullanıcı bilgisini al
    const storedName = sessionStorage.getItem("meetingUserName");
    if (storedName) {
      setUserName(storedName);
    } else {
      setUserName("Kullanıcı");
    }

    // Meeting ID'ye göre başvuru bilgilerini bul
    const application = applications.find((app) => app.meetingId === meetingId);
    if (application) {
      setApplicationData(application);

      // Duygu analizi verilerini al
      const emotionInfo = emotionAnalysis[application.id];
      if (emotionInfo) {
        setEmotionData(emotionInfo);
      }
    }

    // Get camera and microphone permissions
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .catch((error) => {
        console.error("Error accessing media devices:", error);
      });

    // Set up warning before page unload
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "Görüşmeden ayrılmak istediğinize emin misiniz?";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [meetingId]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const toggleMic = () => {
    setMicEnabled(!micEnabled);
  };

  const toggleCamera = () => {
    setCameraEnabled(!cameraEnabled);
  };

  const toggleScreenShare = () => {
    setScreenShareEnabled(!screenShareEnabled);
    // In a real app, this would trigger screen sharing functionality
  };

  const handleEndCall = () => {
    setExitDialogOpen(true);
  };

  const confirmEndCall = () => {
    setExitDialogOpen(false);
    // Mülakatı tamamlandı olarak işaretle
    setInterviewCompleted(true);
    setAnalyzeDialogOpen(true);
  };

  const handleCloseAnalyzeDialog = () => {
    setAnalyzeDialogOpen(false);
    // Clear session storage
    sessionStorage.removeItem("meetingUserName");
    // Return to meeting entry
    navigate("/meeting");
  };

  const changeQuestion = (index) => {
    setCurrentQuestion(interviewQuestions[index]);
  };

  // Eğer analiz sayfası gösteriliyorsa
  if (interviewCompleted) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f5f5",
          p: { xs: 1, md: 3 },
        }}
      >
        <Paper
          sx={{
            p: 2,
            mb: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
            color: "white",
          }}
        >
          <Typography variant="h5">Mülakat Analizi</Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate("/meeting")}
            sx={{
              backgroundColor: "white",
              color: "#2196F3",
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.8)",
              },
            }}
          >
            Çıkış
          </Button>
        </Paper>

        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
        >
          <Tab label="Duygu Analizi" icon={<ChartIcon />} />
          <Tab label="Mülakat Özeti" icon={<QuestionAnswerIcon />} />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Duygu Analizi
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {emotionData ? (
                <EmotionTimeline timelineData={emotionData.timelineData} />
              ) : (
                <Box sx={{ textAlign: "center", p: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    Bu mülakat için duygu analizi verisi bulunamadı.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Mülakat Soruları ve Cevapları
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {interviewQuestions.map((question, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    mb: 2,
                    bgcolor: "#f9f9f9",
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    gutterBottom
                  >
                    Soru {index + 1}:
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {question}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Cevap:
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    (Bu demo sürümünde cevaplar kaydedilmemiştir)
                  </Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </TabPanel>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#121212",
        color: "white",
        p: { xs: 1, md: 3 },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100vh",
        }}
      >
        {/* Header */}
        <Paper
          sx={{
            p: 2,
            mb: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            bgcolor: "rgba(255, 255, 255, 0.1)",
            color: "white",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography variant="h6">Toplantı: {meetingId}</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography variant="body2" sx={{ mr: 2 }}>
              <PersonIcon
                sx={{ mr: 0.5, fontSize: 18, verticalAlign: "text-bottom" }}
              />
              {userName}
            </Typography>
            <Typography variant="body2" sx={{ color: "#4caf50" }}>
              Aktif •{" "}
              {new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Typography>
          </Box>
        </Paper>

        {/* Main Content */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
          }}
        >
          {/* Video Area */}
          <Box sx={{ flex: 2, display: "flex", flexDirection: "column" }}>
            <Box
              sx={{
                flex: 1,
                bgcolor: "rgba(0, 0, 0, 0.4)",
                borderRadius: 1,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                position: "relative",
                mb: 2,
                overflow: "hidden",
              }}
            >
              {/* Remote Video (Interviewer) - in a real app this would be an actual video */}
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundImage: "url(https://i.pravatar.cc/300?img=5)",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    position: "absolute",
                    bottom: 10,
                    left: 10,
                    bgcolor: "rgba(0,0,0,0.5)",
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                  }}
                >
                  Görüşmeci
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                height: 150,
                bgcolor: "rgba(0, 0, 0, 0.4)",
                borderRadius: 1,
                position: "relative",
              }}
            >
              {/* Local Video (User) - in a real app this would be camera feed */}
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  ...(cameraEnabled
                    ? {
                        backgroundImage:
                          "url(https://i.pravatar.cc/300?img=12)",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : {
                        bgcolor: "#263238",
                      }),
                }}
              >
                {!cameraEnabled && (
                  <PersonIcon sx={{ fontSize: 60, color: "grey" }} />
                )}
                <Typography
                  variant="body2"
                  sx={{
                    position: "absolute",
                    bottom: 10,
                    left: 10,
                    bgcolor: "rgba(0,0,0,0.5)",
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                  }}
                >
                  {userName} {!micEnabled && "(Sessize Alındı)"}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Interview Questions Panel */}
          <Card
            sx={{
              flex: 1,
              bgcolor: "rgba(255, 255, 255, 0.1)",
              color: "white",
            }}
          >
            <CardContent>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <QuestionAnswerIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Mülakat Soruları</Typography>
              </Box>
              <Divider
                sx={{ mb: 2, borderColor: "rgba(255, 255, 255, 0.1)" }}
              />

              <Box
                sx={{
                  p: 2,
                  bgcolor: "rgba(33, 150, 243, 0.1)",
                  borderRadius: 1,
                  mb: 2,
                }}
              >
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Mevcut Soru:
                </Typography>
                <Typography variant="body1">{currentQuestion}</Typography>
              </Box>

              <Typography variant="subtitle1" gutterBottom>
                Tüm Sorular:
              </Typography>

              <Box sx={{ maxHeight: 300, overflow: "auto" }}>
                {interviewQuestions.map((question, index) => (
                  <Box
                    key={index}
                    sx={{
                      p: 1,
                      mb: 1,
                      borderRadius: 1,
                      cursor: "pointer",
                      bgcolor:
                        currentQuestion === question
                          ? "rgba(255, 255, 255, 0.1)"
                          : "transparent",
                      "&:hover": {
                        bgcolor: "rgba(255, 255, 255, 0.05)",
                      },
                    }}
                    onClick={() => changeQuestion(index)}
                  >
                    <Typography variant="body2">
                      {index + 1}. {question}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Meeting Controls */}
        <Paper
          sx={{
            mt: 2,
            p: 2,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            bgcolor: "rgba(255, 255, 255, 0.1)",
            color: "white",
          }}
        >
          <Box
            sx={{
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <Tooltip title={micEnabled ? "Mikrofonu Kapat" : "Mikrofonu Aç"}>
              <IconButton
                size="large"
                onClick={toggleMic}
                sx={{
                  bgcolor: micEnabled
                    ? "rgba(255, 255, 255, 0.2)"
                    : "rgba(244, 67, 54, 0.5)",
                  color: "white",
                  "&:hover": {
                    bgcolor: micEnabled
                      ? "rgba(255, 255, 255, 0.3)"
                      : "rgba(244, 67, 54, 0.7)",
                  },
                }}
              >
                {micEnabled ? <MicIcon /> : <MicOffIcon />}
              </IconButton>
            </Tooltip>

            <Tooltip title={cameraEnabled ? "Kamerayı Kapat" : "Kamerayı Aç"}>
              <IconButton
                size="large"
                onClick={toggleCamera}
                sx={{
                  bgcolor: cameraEnabled
                    ? "rgba(255, 255, 255, 0.2)"
                    : "rgba(244, 67, 54, 0.5)",
                  color: "white",
                  "&:hover": {
                    bgcolor: cameraEnabled
                      ? "rgba(255, 255, 255, 0.3)"
                      : "rgba(244, 67, 54, 0.7)",
                  },
                }}
              >
                {cameraEnabled ? <VideocamIcon /> : <VideocamOffIcon />}
              </IconButton>
            </Tooltip>

            <Tooltip
              title={
                screenShareEnabled ? "Ekran Paylaşımını Durdur" : "Ekran Paylaş"
              }
            >
              <IconButton
                size="large"
                onClick={toggleScreenShare}
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.2)",
                  color: "white",
                  "&:hover": {
                    bgcolor: "rgba(255, 255, 255, 0.3)",
                  },
                }}
              >
                {screenShareEnabled ? (
                  <StopScreenShareIcon />
                ) : (
                  <ScreenShareIcon />
                )}
              </IconButton>
            </Tooltip>

            <Tooltip title="Mesajlar">
              <IconButton
                size="large"
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.2)",
                  color: "white",
                  "&:hover": {
                    bgcolor: "rgba(255, 255, 255, 0.3)",
                  },
                }}
              >
                <ChatIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Görüşmeden Ayrıl">
              <IconButton
                size="large"
                onClick={handleEndCall}
                sx={{
                  bgcolor: "rgba(244, 67, 54, 0.7)",
                  color: "white",
                  "&:hover": {
                    bgcolor: "rgba(244, 67, 54, 1)",
                  },
                }}
              >
                <CallEndIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Ayarlar">
              <IconButton
                size="large"
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.2)",
                  color: "white",
                  "&:hover": {
                    bgcolor: "rgba(255, 255, 255, 0.3)",
                  },
                }}
              >
                <SettingsIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Paper>
      </Box>

      {/* Exit Confirmation Dialog */}
      <Dialog
        open={exitDialogOpen}
        onClose={() => setExitDialogOpen(false)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Görüşmeden ayrılmak istediğinize emin misiniz?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Görüşmeden ayrılmak üzeresiniz. Çıkmadan önce mülakat analizini
            görüntülemek ister misiniz?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExitDialogOpen(false)}>İptal</Button>
          <Button onClick={confirmEndCall} color="primary" autoFocus>
            Analizi Görüntüle
          </Button>
        </DialogActions>
      </Dialog>

      {/* Analysis Dialog */}
      <Dialog
        open={analyzeDialogOpen}
        onClose={handleCloseAnalyzeDialog}
        aria-labelledby="analyze-dialog-title"
        aria-describedby="analyze-dialog-description"
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle id="analyze-dialog-title">Interview Analysis</DialogTitle>
        <DialogContent>
          <DialogContentText id="analyze-dialog-description">
            The interview was successfully completed and saved. Emotion analysis and interview summary are displayed.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAnalyzeDialog} color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
