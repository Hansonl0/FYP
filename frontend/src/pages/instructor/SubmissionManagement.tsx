import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Tab,
  Tabs,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Grade as GradeIcon,
  CheckCircle as CheckCircleIcon,
  HourglassEmpty as PendingIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';

interface Submission {
  id: string;
  student: {
    name: string;
    username: string;
    email: string;
  };
  assignment: {
    id: string;
    title: string;
    module: {
      title: string;
      course: {
        title: string;
      };
    };
  };
  status: 'PENDING' | 'SUBMITTED' | 'GRADED';
  gradingStatus?: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  grade?: number;
  finalScore?: number;
  autoGradeScore?: number;
  submittedAt?: string;
  gradedAt?: string;
}

export default function SubmissionManagement() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabValue, setTabValue] = useState(0); // 0: All, 1: Pending, 2: Graded

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch all courses taught by instructor
      const coursesResponse = await api.get('/courses');
      const instructorCourses = coursesResponse.data.courses.filter(
        (course: any) => course.instructor.id === user?.id
      );

      // Fetch all assignments from instructor's courses
      const allSubmissions: Submission[] = [];
      
      for (const course of instructorCourses) {
        const modulesResponse = await api.get(`/courses/${course.id}/modules`);
        
        for (const module of modulesResponse.data.modules) {
          const assignmentsResponse = await api.get(`/modules/${module.id}/assignments`);
          
          for (const assignment of assignmentsResponse.data.assignments) {
            try {
              const submissionsResponse = await api.get(`/assignments/${assignment.id}/submissions`);
              
              const enrichedSubmissions = submissionsResponse.data.submissions.map((sub: any) => ({
                ...sub,
                assignment: {
                  id: assignment.id,
                  title: assignment.title,
                  module: {
                    title: module.title,
                    course: {
                      title: course.title,
                    },
                  },
                },
              }));
              
              allSubmissions.push(...enrichedSubmissions);
            } catch (err) {
              console.error(`Failed to fetch submissions for assignment ${assignment.id}`, err);
            }
          }
        }
      }

      // Sort by submission date (most recent first)
      allSubmissions.sort((a, b) => {
        if (!a.submittedAt) return 1;
        if (!b.submittedAt) return -1;
        return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
      });

      setSubmissions(allSubmissions);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch submissions');
      console.error('Fetch submissions error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string, gradingStatus?: string) => {
    if (status === 'GRADED') return 'success';
    if (gradingStatus === 'COMPLETED') return 'info';
    if (gradingStatus === 'RUNNING') return 'warning';
    if (status === 'SUBMITTED') return 'primary';
    return 'default';
  };

  const getStatusText = (status: string, gradingStatus?: string) => {
    if (status === 'GRADED') return 'Graded';
    if (gradingStatus === 'COMPLETED') return 'Auto-Graded';
    if (gradingStatus === 'RUNNING') return 'Grading...';
    if (status === 'SUBMITTED') return 'Needs Grading';
    return 'Pending';
  };

  const filteredSubmissions = submissions.filter((sub) => {
    if (tabValue === 0) return true; // All
    if (tabValue === 1) return sub.status === 'SUBMITTED' && sub.status !== 'GRADED'; // Pending
    if (tabValue === 2) return sub.status === 'GRADED' || sub.gradingStatus === 'COMPLETED'; // Graded
    return true;
  });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Submission Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View and grade student submissions across all your courses
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Stats Cards */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Paper sx={{ p: 2, flex: 1 }}>
          <Typography variant="h4" color="primary">
            {submissions.length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Total Submissions
          </Typography>
        </Paper>
        <Paper sx={{ p: 2, flex: 1 }}>
          <Typography variant="h4" color="warning.main">
            {submissions.filter(s => s.status === 'SUBMITTED' && s.status !== 'GRADED').length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Needs Grading
          </Typography>
        </Paper>
        <Paper sx={{ p: 2, flex: 1 }}>
          <Typography variant="h4" color="success.main">
            {submissions.filter(s => s.status === 'GRADED' || s.gradingStatus === 'COMPLETED').length}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Graded
          </Typography>
        </Paper>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label={`All (${submissions.length})`} />
          <Tab label={`Needs Grading (${submissions.filter(s => s.status === 'SUBMITTED' && s.status !== 'GRADED').length})`} />
          <Tab label={`Graded (${submissions.filter(s => s.status === 'GRADED' || s.gradingStatus === 'COMPLETED').length})`} />
        </Tabs>
      </Box>

      {/* Submissions Table */}
      {filteredSubmissions.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Submissions
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {tabValue === 1 ? 'All submissions have been graded!' : 'No submissions found.'}
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Student</TableCell>
                <TableCell>Assignment</TableCell>
                <TableCell>Course</TableCell>
                <TableCell>Submitted</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Score</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredSubmissions.map((submission) => (
                <TableRow key={submission.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      {submission.student.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {submission.student.username}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {submission.assignment.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {submission.assignment.module.title}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {submission.assignment.module.course.title}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {submission.submittedAt ? (
                      <Typography variant="body2">
                        {new Date(submission.submittedAt).toLocaleDateString()}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Not submitted
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusText(submission.status, submission.gradingStatus)}
                      color={getStatusColor(submission.status, submission.gradingStatus) as any}
                      size="small"
                      icon={
                        submission.status === 'GRADED' || submission.gradingStatus === 'COMPLETED' ? 
                        <CheckCircleIcon /> : <PendingIcon />
                      }
                    />
                  </TableCell>
                  <TableCell>
                    {submission.finalScore !== undefined && submission.finalScore !== null ? (
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {submission.finalScore.toFixed(1)}%
                      </Typography>
                    ) : submission.autoGradeScore !== undefined && submission.autoGradeScore !== null ? (
                      <Typography variant="body2" color="info.main">
                        {submission.autoGradeScore.toFixed(1)}% (auto)
                      </Typography>
                    ) : submission.grade !== undefined && submission.grade !== null ? (
                      <Typography variant="body2">
                        {submission.grade}/100
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        —
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="View Submission">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/submissions/${submission.id}/details`)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    {submission.status !== 'GRADED' && (
                      <Tooltip title="Grade Now">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => navigate(`/submissions/${submission.id}/details`)}
                        >
                          <GradeIcon />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
