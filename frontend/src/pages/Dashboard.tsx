import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Paper,
  LinearProgress,
} from '@mui/material';
import {
  Edit as EditIcon,
  People as PeopleIcon,
  MenuBook as MenuBookIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useViewMode } from '../context/ViewModeContext';
import api from '../services/api';

interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  instructor: {
    id: string;
    name: string;
    email: string;
  };
  enrolledAt: string;
  progress?: {
    completionPercentage: number;
    completedModules: number;
    totalModules: number;
  };
}

interface ManagedCourse {
  id: string;
  title: string;
  description: string;
  published: boolean;
  instructor: {
    id: string;
    name: string;
  };
  _count?: {
    students: number;
    modules: number;
  };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { viewMode, canSwitchViews } = useViewMode();
  
  // Determine effective role based on view mode
  // If user can switch views, use the viewMode to determine what to show
  // Otherwise, use their actual role
  const isInstructor = canSwitchViews 
    ? viewMode === 'instructor' || viewMode === 'admin'
    : user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';

  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [managedCourses, setManagedCourses] = useState<ManagedCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    console.log('[Dashboard] useEffect triggered', { isInstructor, user: user?.name, viewMode, canSwitchViews });
    fetchDashboardData();
  }, [isInstructor]);

  const fetchDashboardData = async () => {
    try {
      console.log('[Dashboard] Fetching data...', { isInstructor, userId: user?.id });
      setLoading(true);
      setError('');

      if (isInstructor) {
        // Fetch all courses and filter by instructor
        console.log('[Dashboard] Fetching instructor courses');
        const response = await api.get('/courses');
        console.log('[Dashboard] Courses response:', response.data);
        const instructorCourses = response.data.courses.filter(
          (course: any) => course.instructor.id === user?.id
        );
        console.log('[Dashboard] Instructor courses:', instructorCourses);
        setManagedCourses(instructorCourses);
      } else {
        // Fetch enrolled courses for student
        console.log('[Dashboard] Fetching student courses');
        const response = await api.get('/students/me/courses');
        console.log('[Dashboard] Student courses response:', response.data);
        setEnrolledCourses(response.data.courses || []);
      }
      console.log('[Dashboard] Data fetched successfully');
    } catch (err: any) {
      const errorMsg = err.response?.data?.error || 'Failed to fetch dashboard data';
      console.error('[Dashboard] Fetch error:', err, errorMsg);
      setError(errorMsg);
    } finally {
      console.log('[Dashboard] Setting loading to false');
      setLoading(false);
    }
  };

  console.log('[Dashboard] Render state:', { loading, isInstructor, enrolledCoursesCount: enrolledCourses.length, managedCoursesCount: managedCourses.length, error });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Loading dashboard...
        </Typography>
      </Box>
    );
  }

  // STUDENT DASHBOARD VIEW
  if (!isInstructor) {
    return (
      <Box>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            Welcome, {user?.name}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here are all your enrolled courses
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Quick Stats */}
        {enrolledCourses.length > 0 && (
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Enrolled Courses
                  </Typography>
                  <Typography variant="h5">{enrolledCourses.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Average Progress
                  </Typography>
                  <Typography variant="h5">
                    {enrolledCourses.length > 0
                      ? Math.round(
                          enrolledCourses.reduce(
                            (sum, course) => sum + (course.progress?.completionPercentage || 0),
                            0
                          ) / enrolledCourses.length
                        )
                      : 0}
                    %
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* Enrolled Courses */}
        {enrolledCourses.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <SchoolIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Courses Yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              You haven't been enrolled in any courses yet. Contact your instructor to get started!
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {enrolledCourses.map((course) => (
              <Grid item xs={12} md={6} lg={4} key={course.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    {/* Course Title */}
                    <Typography variant="h6" component="h2" gutterBottom>
                      {course.title}
                    </Typography>

                    {/* Instructor Info */}
                    <Chip
                      label={`Instructor: ${course.instructor.name}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />

                    {/* Description */}
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {course.description.length > 100
                        ? `${course.description.substring(0, 100)}...`
                        : course.description}
                    </Typography>

                    {/* Progress */}
                    {course.progress && (
                      <Box sx={{ mt: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Progress
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {course.progress.completionPercentage}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={course.progress.completionPercentage}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                          {course.progress.completedModules} of {course.progress.totalModules} modules
                        </Typography>
                      </Box>
                    )}

                    {/* Enrollment Date */}
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                      Enrolled: {new Date(course.enrolledAt).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button size="small" onClick={() => navigate(`/courses/${course.id}`)}>
                      View Course
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    );
  }

  // INSTRUCTOR DASHBOARD VIEW
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Instructor Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your courses and students
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Quick Stats */}
      {managedCourses.length > 0 && (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Courses
                </Typography>
                <Typography variant="h5">{managedCourses.length}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Students
                </Typography>
                <Typography variant="h5">
                  {managedCourses.reduce((sum, course) => sum + (course._count?.students || 0), 0)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  Total Modules
                </Typography>
                <Typography variant="h5">
                  {managedCourses.reduce((sum, course) => sum + (course._count?.modules || 0), 0)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Managed Courses */}
      {managedCourses.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <MenuBookIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Courses Yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Create your first course to get started
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/courses/create')}
          >
            Create Course
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {managedCourses.map((course) => (
            <Grid item xs={12} md={6} lg={4} key={course.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Course Title */}
                  <Typography variant="h6" component="h2" gutterBottom>
                    {course.title}
                  </Typography>

                  {/* Published Status */}
                  <Chip
                    label={course.published ? 'Published' : 'Draft'}
                    size="small"
                    color={course.published ? 'success' : 'default'}
                    variant="outlined"
                    sx={{ mb: 2 }}
                  />

                  {/* Description */}
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {course.description.length > 100
                      ? `${course.description.substring(0, 100)}...`
                      : course.description}
                  </Typography>

                  {/* Stats */}
                  <Box sx={{ mt: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <PeopleIcon fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {course._count?.students || 0} students
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <MenuBookIcon fontSize="small" color="action" />
                      <Typography variant="caption" color="text.secondary">
                        {course._count?.modules || 0} modules
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
                <CardActions sx={{ flexDirection: 'column', gap: 1, alignItems: 'stretch' }}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      onClick={() => navigate(`/courses/${course.id}/enrollment`)}
                      startIcon={<PeopleIcon />}
                    >
                      Manage Students
                    </Button>
                    <Button
                      size="small"
                      onClick={() => navigate(`/courses/${course.id}/modules`)}
                      startIcon={<MenuBookIcon />}
                    >
                      Modules
                    </Button>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      onClick={() => navigate(`/courses/${course.id}`)}
                    >
                      View
                    </Button>
                    <Button
                      size="small"
                      onClick={() => navigate(`/courses/${course.id}/edit`)}
                      startIcon={<EditIcon />}
                    >
                      Edit
                    </Button>
                  </Box>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
