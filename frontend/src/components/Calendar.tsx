import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import {
  Box,
  Paper,
  Typography,
  Chip,
  List,
  ListItem,
  ListItemText,
  Badge,
  Alert,
  Divider,
  CircularProgress,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Assignment as AssignmentIcon,
  Event as EventIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Today as TodayIcon,
  Circle as CircleIcon,
} from '@mui/icons-material';
import { format, isSameDay, isPast, isToday, isFuture } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: 'assignment' | 'lecture' | 'tutorial';
  courseTitle?: string;
  moduleTitle?: string;
  status?: 'pending' | 'submitted' | 'graded' | 'overdue';
  dueDate?: string;
}

interface CalendarComponentProps {
  compact?: boolean;
}

export default function CalendarComponent({ compact = false }: CalendarComponentProps) {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch student assignments
      const assignmentsRes = await api.get('/assignments/student/me');
      const assignments = assignmentsRes.data.submissions || [];

      const calendarEvents: CalendarEvent[] = [];

      // Add assignments with due dates
      assignments.forEach((item: any) => {
        if (item.assignment?.dueDate) {
          const dueDate = new Date(item.assignment.dueDate);
          let status = 'pending';

          if (item.submission?.status === 'GRADED') {
            status = 'graded';
          } else if (item.submission?.status === 'SUBMITTED') {
            status = 'submitted';
          } else if (isPast(dueDate)) {
            status = 'overdue';
          }

          calendarEvents.push({
            id: item.assignment.id,
            title: item.assignment.title,
            date: dueDate,
            type: 'assignment',
            courseTitle: item.assignment.module?.course?.title,
            moduleTitle: item.assignment.module?.title,
            status: status as any,
            dueDate: item.assignment.dueDate,
          });
        }
      });

      // TODO: Fetch lectures and tutorials when schedule system is implemented
      // For now, we'll focus on assignments

      setEvents(calendarEvents);
    } catch (err: any) {
      console.error('Error fetching calendar events:', err);
      setError('Failed to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  const getEventsForDate = (date: Date) => {
    return events.filter((event) => isSameDay(new Date(event.date), date));
  };

  const getSelectedDateEvents = () => {
    return getEventsForDate(selectedDate);
  };

  const getTileContent = ({ date, view }: any) => {
    if (view === 'month') {
      const dayEvents = getEventsForDate(date);
      if (dayEvents.length > 0) {
        const hasOverdue = dayEvents.some((e) => e.status === 'overdue');
        const hasPending = dayEvents.some((e) => e.status === 'pending');
        const hasSubmitted = dayEvents.some((e) => e.status === 'submitted');

        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.3, mt: 0.5 }}>
            {hasOverdue && (
              <CircleIcon sx={{ fontSize: 6, color: 'error.main' }} />
            )}
            {hasPending && !hasOverdue && (
              <CircleIcon sx={{ fontSize: 6, color: 'warning.main' }} />
            )}
            {hasSubmitted && !hasOverdue && !hasPending && (
              <CircleIcon sx={{ fontSize: 6, color: 'info.main' }} />
            )}
          </Box>
        );
      }
    }
    return null;
  };

  const getTileClassName = ({ date, view }: any) => {
    if (view === 'month') {
      const dayEvents = getEventsForDate(date);
      if (dayEvents.length > 0) {
        const hasOverdue = dayEvents.some((e) => e.status === 'overdue');
        if (hasOverdue) return 'has-overdue';
        return 'has-events';
      }
    }
    return '';
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'overdue':
        return 'error';
      case 'pending':
        return 'warning';
      case 'submitted':
        return 'info';
      case 'graded':
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'overdue':
        return 'Overdue';
      case 'pending':
        return 'Pending';
      case 'submitted':
        return 'Submitted';
      case 'graded':
        return 'Graded';
      default:
        return 'Unknown';
    }
  };

  const getUpcomingEvents = () => {
    const today = new Date();
    return events
      .filter((event) => isFuture(new Date(event.date)) || isToday(new Date(event.date)))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);
  };

  if (loading) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Loading calendar...
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      <style>
        {`
          .react-calendar {
            width: 100%;
            border: none;
            font-family: inherit;
          }
          .react-calendar__tile--active {
            background: #1976d2 !important;
            color: white !important;
          }
          .react-calendar__tile--now {
            background: #e3f2fd;
          }
          .react-calendar__tile:enabled:hover {
            background: #f5f5f5;
          }
          .react-calendar__tile.has-events {
            background: #fff3e0;
          }
          .react-calendar__tile.has-overdue {
            background: #ffebee;
          }
          .react-calendar__navigation button {
            font-size: 1em;
            min-width: 44px;
          }
          .react-calendar__month-view__days__day--weekend {
            color: #d32f2f;
          }
        `}
      </style>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: compact ? 2 : 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            {format(selectedDate, 'MMMM yyyy')}
          </Typography>
          <Button
            size="small"
            startIcon={<TodayIcon />}
            onClick={() => setSelectedDate(new Date())}
          >
            Today
          </Button>
        </Box>

        <Calendar
          onChange={(value) => setSelectedDate(value as Date)}
          value={selectedDate}
          tileContent={getTileContent}
          tileClassName={getTileClassName}
          locale="en-US"
        />

        {/* Legend */}
        <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <CircleIcon sx={{ fontSize: 8, color: 'error.main' }} />
            <Typography variant="caption">Overdue</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <CircleIcon sx={{ fontSize: 8, color: 'warning.main' }} />
            <Typography variant="caption">Pending</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <CircleIcon sx={{ fontSize: 8, color: 'info.main' }} />
            <Typography variant="caption">Submitted</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <CircleIcon sx={{ fontSize: 8, color: 'success.main' }} />
            <Typography variant="caption">Graded</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Selected Date Events */}
      <Paper sx={{ p: compact ? 2 : 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {isToday(selectedDate)
            ? 'Today'
            : format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </Typography>

        {getSelectedDateEvents().length === 0 ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            No events scheduled for this day
          </Alert>
        ) : (
          <List>
            {getSelectedDateEvents().map((event, index) => (
              <Box key={event.id}>
                {index > 0 && <Divider />}
                <ListItem
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                  onClick={() => navigate('/my-assignments')}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', width: '100%', gap: 2 }}>
                    <AssignmentIcon color="primary" sx={{ mt: 0.5 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {event.title}
                      </Typography>
                      {event.courseTitle && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {event.courseTitle} • {event.moduleTitle}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        <Chip
                          label={getStatusText(event.status)}
                          size="small"
                          color={getStatusColor(event.status) as any}
                        />
                        <Chip
                          label={`Due ${format(new Date(event.date), 'h:mm a')}`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </Box>
                </ListItem>
              </Box>
            ))}
          </List>
        )}
      </Paper>

      {/* Upcoming Events */}
      {!compact && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Upcoming Deadlines
          </Typography>

          {getUpcomingEvents().length === 0 ? (
            <Alert severity="success">
              No upcoming deadlines! 🎉
            </Alert>
          ) : (
            <List>
              {getUpcomingEvents().map((event, index) => (
                <Box key={event.id}>
                  {index > 0 && <Divider />}
                  <ListItem
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                    onClick={() => navigate('/my-assignments')}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', width: '100%', gap: 2 }}>
                      <AssignmentIcon color="primary" sx={{ mt: 0.5 }} />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2">
                          {event.title}
                        </Typography>
                        {event.courseTitle && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {event.courseTitle}
                          </Typography>
                        )}
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5, alignItems: 'center' }}>
                          <Chip
                            label={format(new Date(event.date), 'MMM d, h:mm a')}
                            size="small"
                            variant="outlined"
                          />
                          <Chip
                            label={getStatusText(event.status)}
                            size="small"
                            color={getStatusColor(event.status) as any}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </ListItem>
                </Box>
              ))}
            </List>
          )}
        </Paper>
      )}
    </Box>
  );
}
