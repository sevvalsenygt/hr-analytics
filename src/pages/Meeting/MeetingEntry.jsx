import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Grid,
} from '@mui/material';
import {
  VideoCall as VideoCallIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import { useRole } from '../../contexts/RoleContext';

const MeetingEntry = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { setRole } = useRole();
  const [participantName, setParticipantName] = useState('');
  const [participantRole, setParticipantRole] = useState('interviewer'); // 'interviewer' or 'candidate'
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState('');

  const handleJoinMeeting = async () => {
    if (!participantName.trim()) {
      setError('Lütfen adınızı girin');
      return;
    }

    setIsJoining(true);
    setError('');

    try {
      // Store participant info in session storage
      sessionStorage.setItem('meetingParticipant', JSON.stringify({
        name: participantName,
        role: participantRole,
        meetingId: meetingId
      }));

      setRole(participantRole);

      // Navigate to the video interview
      navigate(`/interview/${meetingId}`);
    } catch (err) {
      setError('Mülakata katılırken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          p: 4,
          maxWidth: 500,
          width: '100%',
          borderRadius: 3,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Box textAlign="center" mb={4}>
          <VideoCallIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Video Mülakat
              </Typography>
          <Typography variant="body1" color="text.secondary">
            Mülakat odasına katılmak için bilgilerinizi girin
              </Typography>
            </Box>

        <Card sx={{ mb: 3, bgcolor: 'primary.light', color: 'white' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Toplantı Bilgileri
            </Typography>
            <Typography variant="body2">
              Toplantı ID: <strong>{meetingId}</strong>
            </Typography>
          </CardContent>
        </Card>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

        <Box component="form" onSubmit={(e) => { e.preventDefault(); handleJoinMeeting(); }}>
                  <TextField
                    fullWidth
                    label="Adınız"
            value={participantName}
            onChange={(e) => setParticipantName(e.target.value)}
            margin="normal"
                    required
            autoFocus
                  />

          <Box sx={{ mt: 3, mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Select your role:
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Button
                  fullWidth
                  variant={participantRole === 'interviewer' ? 'contained' : 'outlined'}
                  startIcon={<BusinessIcon />}
                  onClick={() => setParticipantRole('interviewer')}
                  sx={{ py: 2 }}
                >
                  Interviewer
                </Button>
              </Grid>
              <Grid item xs={6}>
                <Button
                  fullWidth
                  variant={participantRole === 'candidate' ? 'contained' : 'outlined'}
                  startIcon={<PersonIcon />}
                  onClick={() => setParticipantRole('candidate')}
                  sx={{ py: 2 }}
                >
                  Candidate
                </Button>
              </Grid>
                </Grid>
          </Box>

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
            disabled={isJoining}
            startIcon={isJoining ? <CircularProgress size={20} /> : <ArrowForwardIcon />}
            sx={{ py: 2, fontSize: '1.1rem' }}
                  >
            {isJoining ? 'Joining...' : 'Join Interview'}
                  </Button>
            </Box>

        <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                You will need to grant camera and microphone permissions to join the interview.
              </Typography>
            </Box>
      </Paper>
      </Box>
  );
};

export default MeetingEntry;
