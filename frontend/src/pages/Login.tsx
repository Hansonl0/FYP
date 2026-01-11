import { Container, Paper, Typography, Button, Box } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';

export default function Login() {
  const handleGitHubLogin = () => {
    window.location.href = `/api/auth/github`;
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8 }}>
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Welcome Back
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Sign in to access your courses and continue learning
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<GitHubIcon />}
            onClick={handleGitHubLogin}
            sx={{ mt: 2 }}
          >
            Sign in with GitHub
          </Button>
        </Paper>
      </Box>
    </Container>
  );
}
