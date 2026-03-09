import { Box, Paper, Typography, Button } from '@mui/material';
import { CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function ApplicationSuccess() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        p: 3,
      }}
    >
      <Paper
        sx={{
          p: 4,
          textAlign: 'center',
          maxWidth: 600,
          width: '100%',
        }}
      >
        <CheckCircleIcon
          sx={{ fontSize: 64, color: 'success.main', mb: 2 }}
        />
        <Typography variant="h4" gutterBottom>
          Your Application Has Been Received!
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Your application has been successfully received. You will be informed via email during the review process.
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          You can log in to your account to check the status of your application.
        </Typography>
        <Box sx={{ mt: 3 }}>
          <Button
            variant="contained"
            onClick={() => navigate('/')}
            sx={{ mr: 2 }}
          >
            Home
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate('/login')}
          >
            Login
          </Button>
        </Box>
      </Paper>
    </Box>
  );
} 