import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Box, Paper, Typography, Chip, CircularProgress, Button } from '@mui/material';
import { format, isSameDay, isPast, isToday } from 'date-fns';
import { Circle as CircleIcon, Today as TodayIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: 'assignment' | 'lecture' | 'tutorial';
  status?: 'pending' | 'submitted' | 'graded' | 'overdue';
}

export default function CompactCalendar() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const assignmentsRes = await api.get('/assignments/student/me');
      const assignments = assignmentsRes.data.submissions || [];

      const calendarEvents: CalendarEvent[] = assignments
        .filter((item: any) => item.assignment?.dueDate)
        .map((item: any) => {
          const dueDate = new Date(item.assignment.dueDate);
          let status = 'pending';

          if (item.submission?.status === 'GRADED') status = 'graded';
          else if (item.submission?.status === 'SUBMITTED') status = 'submitted';
          else if (isPast(dueDate)) status = 'overdue';

          return {
            id: item.assignment.id,
            title: item.assignment.title,
            date: dueDate,
            type: 'assignment',
            status: status as any,
          };
        });

      setEvents(calendarEvents);
    } catch (err) {
      console.error('Error fetching calendar events:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => isSameDay(new Date(event.date), date));
  };

  const getTileContent = ({ date, view }: any) => {
    if (view === 'month') {
      const dayEvents = getEventsForDate(date);
      if (dayEvents.length > 0) {
        const hasOverdue = dayEvents.some((e) => e.status === 'overdue');
        const hasPending = dayEvents.some((e) => e.status === 'pending');

        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 0.3 }}>
            <CircleIcon 
              sx={{ 
                fontSize: 5, 
                color: hasOverdue ? 'error.main' : hasPending ? 'warning.main' : 'info.main' 
              }} 
            />
          </Box>
        );
      }
    }
    return null;
  };

  const upcomingCount = events.filter((e) => 
    new Date(e.date) >= new Date() && e.status === 'pending'
  ).length;

  if (loading) {
    return (
      <Paper sx={{ p: 2, textAlign: 'center' }}>
        <CircularProgress size={24} />
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" fontSize="1rem">
          {format(selectedDate, 'MMM yyyy')}
        </Typography>
        {upcomingCount > 0 && (
          <Chip 
            label={`${upcomingCount} upcoming`} 
            size="small" 
            color="warning"
          />
        )}
      </Box>

      <style>
        {`
          .compact-calendar .react-calendar {
            width: 100%;
            border: none;
            font-family: inherit;
            font-size: 0.75rem;
          }
          .compact-calendar .react-calendar__tile {
            padding: 0.4em 0.2em;
            font-size: 0.75rem;
          }
          .compact-calendar .react-calendar__navigation {
            height: 32px;
            margin-bottom: 0.5em;
          }
          .compact-calendar .react-calendar__navigation button {
            min-width: 32px;
            font-size: 0.875rem;
          }
          .compact-calendar .react-calendar__tile--active {
            background: #1976d2 !important;
            color: white !important;
          }
          .compact-calendar .react-calendar__tile--now {
            background: #e3f2fd;
          }
          .compact-calendar .react-calendar__tile:enabled:hover {
            background: #f5f5f5;
          }
          .compact-calendar .react-calendar__month-view__days__day--weekend {
            color: #d32f2f;
          }
        `}
      </style>

      <Box className="compact-calendar">
        <Calendar
          onChange={(value) => setSelectedDate(value as Date)}
          value={selectedDate}
          tileContent={getTileContent}
          locale="en-US"
          showNavigation={true}
          showNeighboringMonth={false}
        />
      </Box>

      <Button
        fullWidth
        size="small"
        onClick={() => navigate('/calendar')}
        sx={{ mt: 1 }}
        startIcon={<TodayIcon />}
      >
        View Full Calendar
      </Button>
    </Paper>
  );
}
