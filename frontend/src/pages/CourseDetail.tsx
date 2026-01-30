import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  Grid,
} from '@mui/material';
import {
  PeopleAlt as PeopleIcon,
  Edit as EditIcon,
  School as SchoolIcon,
  Assignment as AssignmentIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useViewMode } from '../context/ViewModeContext';
import api from '../services/api';

interface Course {
  id: string;
  title: string;
  description: string;
  published: boolean;
  instructor: {
    id: string;
    name: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { viewMode, canSwitchViews } = useViewMode();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [modulesCount, setModulesCount] = useState(0);
  const [modules, setModules] = useState<any[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const isInstructorOrAdmin = user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';
  const isAdmin = user?.role === 'ADMIN';
  const isOwner = course?.instructor.id === user?.id || user?.role === 'ADMIN';

  // Treat course detail as an instructor/admin-only view. If a student (or an
  // instructor viewing as student) navigates here, show an informational message.
  const isInstructorView = canSwitchViews
    ? viewMode === 'instructor' || viewMode === 'admin'
    : isInstructorOrAdmin;

  useEffect(() => {
    fetchCourseDetails();
    if (isInstructorOrAdmin) {
      fetchEnrolledCount();
      fetchModulesCount();
    }
    if (isAdmin) {
      checkEnrollmentStatus();
    }
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data.course);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch course details');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledCount = async () => {
    try {
      const response = await api.get(`/courses/${id}/students`);
      setEnrolledCount(response.data.totalStudents || response.data.students.length);
    } catch (error) {
      console.error('Error fetching enrolled students:', error);
    }
  };

  const fetchModulesCount = async () => {
    try {
      const response = await api.get(`/courses/${id}/modules`);
      const fetchedModules = response.data.modules || [];
      setModulesCount(fetchedModules.length);
      setModules(fetchedModules);
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  };

  const checkEnrollmentStatus = async () => {
    try {
      const response = await api.get(`/courses/${id}/students`);
      const students = response.data.students || [];
      const enrolled = students.some((student: any) => student.id === user?.id);
      setIsEnrolled(enrolled);
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  };

  const handleSelfEnroll = async () => {
    if (!user?.id || !id) return;
    
    setEnrolling(true);
    try {
      await api.post(`/courses/${id}/students`, {
        studentIds: [user.id],
      });
      setIsEnrolled(true);
      setSuccess('Successfully enrolled! You can now view assignments in "My Assignments".');
      setError('');
      // Refresh enrolled count
      fetchEnrolledCount();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isInstructorView) {
    return (
      <Alert severity="info">
        Course details are only available to instructors and admins. As a student, you can access your work via the dashboard and "My Assignments".
      </Alert>
    );
  }

  if (error || !course) {
    return (
      <Alert severity="error">{error || 'Course not found'}</Alert>
    );
  }

  return (
    <Box>
      {/* Success/Error Messages */}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            {course.title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            <Chip
              icon={<SchoolIcon />}
              label={`Instructor: ${course.instructor.name}`}
              size="small"
            />
            <Chip
              label={course.published ? 'Published' : 'Draft'}
              color={course.published ? 'success' : 'default'}
              size="small"
            />
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {/* Self-Enrollment for Admin */}
          {isAdmin && !isEnrolled && (
            <Button
              variant="contained"
              color="success"
              startIcon={<PersonAddIcon />}
              onClick={handleSelfEnroll}
              disabled={enrolling}
            >
              {enrolling ? 'Enrolling...' : 'Enroll Myself (Testing)'}
            </Button>
          )}
          {isAdmin && isEnrolled && (
            <Chip
              label="✓ Enrolled"
              color="success"
              sx={{ px: 1 }}
            />
          )}
          
          {/* Instructor Actions */}
          {isOwner && (
            <>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={() => navigate(`/courses/${id}/edit`)}
              >
                Edit Course
              </Button>
              <Button
                variant="contained"
                startIcon={<PeopleIcon />}
                onClick={() => navigate(`/courses/${id}/enrollment`)}
              >
                Manage Enrollment
              </Button>
            </>
          )}
        </Box>
      </Box>

      {/* Stats Cards */}
      {isInstructorOrAdmin && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <PeopleIcon sx={{ fontSize: 40, color: 'primary.main' }} />
              <Typography variant="h4">{enrolledCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                Enrolled Students
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <SchoolIcon sx={{ fontSize: 40, color: 'success.main' }} />
              <Typography variant="h4">{modulesCount}</Typography>
              <Typography variant="body2" color="text.secondary">
                Modules
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <AssignmentIcon sx={{ fontSize: 40, color: 'warning.main' }} />
              <Typography variant="h4">0</Typography>
              <Typography variant="body2" color="text.secondary">
                Assignments
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Course Description */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          About This Course
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Typography variant="body1" paragraph>
          {course.description}
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Created: {new Date(course.createdAt).toLocaleDateString()}
          </Typography>
          {' • '}
          <Typography variant="caption" color="text.secondary">
            Updated: {new Date(course.updatedAt).toLocaleDateString()}
          </Typography>
        </Box>
      </Paper>

      {/* Course Content */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Course Content
          </Typography>
          {isOwner && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate(`/courses/${id}/modules`)}
            >
              Manage Modules
            </Button>
          )}
        </Box>
        <Divider sx={{ mb: 2 }} />
        {modulesCount === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              No modules added yet.
            </Typography>
            {isOwner && (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Create modules to organize your course content, then add assignments to each module.
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => navigate(`/courses/${id}/modules`)}
                >
                  Create First Module
                </Button>
              </>
            )}
          </Box>
        ) : (
          <Box>
            <Grid container spacing={2}>
              {modules.map((module: any) => (
                <Grid item xs={12} sm={6} md={4} key={module.id}>
                  <Paper 
                    sx={{ 
                      p: 2, 
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 3,
                      }
                    }}
                    onClick={() => navigate(`/modules/${module.id}`)}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Chip label={`Module ${module.order}`} size="small" color="primary" />
                      <Typography variant="h6" sx={{ flex: 1 }}>
                        {module.title}
                      </Typography>
                    </Box>
                    {module.description && (
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {module.description}
                      </Typography>
                    )}
                    <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                      <Chip 
                        icon={<AssignmentIcon />} 
                        label={`${module._count?.assignments || 0} assignments`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
