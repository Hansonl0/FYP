import { Box, Typography, Container } from '@mui/material';
import CalendarComponent from '../components/Calendar';

export default function CalendarPage() {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          My Calendar
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Track your assignments, lectures, and tutorials
        </Typography>
        
        <CalendarComponent />
      </Box>
    </Container>
  );
}
