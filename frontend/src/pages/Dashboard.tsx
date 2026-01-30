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
import CompactCalendar from '../components/CompactCalendar';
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

interface EnrolledModule {
  id: string;
  title: string;
  description?: string;
  order: number;
  assignmentsCount?: number;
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
  const [enrolledModules, setEnrolledModules] = useState<EnrolledModule[]>([]);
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
        // Fetch enrolled course and its modules for student
        console.log('[Dashboard] Fetching student courses');
        const response = await api.get('/students/me/courses');
        console.log('[Dashboard] Student courses response:', response.data);
        const courses: EnrolledCourse[] = response.data.courses || [];

        // Business rule: student should effectively be in a single course.
        const primaryCourse = courses[0] ?? null;
        setEnrolledCourses(primaryCourse ? [primaryCourse] : []);
        setEnrolledModules([]);

        if (primaryCourse) {
          console.log('[Dashboard] Fetching modules for primary course', primaryCourse.id);
          const modulesResponse = await api.get(`/courses/${primaryCourse.id}/modules`);
          const modulesData = modulesResponse.data.modules || [];
          const mappedModules: EnrolledModule[] = modulesData.map((m: any) => ({
            id: m.id,
            title: m.title,
            description: m.description,
            order: m.order,
            assignmentsCount: m._count?.assignments,
          }));
          setEnrolledModules(mappedModules);
        }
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

  // STUDENT DASHBOARD VIEW (module-centric)
  if (!isInstructor) {
    const primaryCourse = enrolledCourses[0] || null;

    return (
      <Grid container spacing={3}>
        {/* Left Column - Main Content */}
        <Grid item xs={12} md={8}>
          {/* Header */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" gutterBottom>
              Welcome, {user?.name}!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Your work in this platform is organized into modules for your assigned course.
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Quick Stats */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Assigned Course
                  </Typography>
                  <Typography variant="body1">
                    {primaryCourse ? primaryCourse.title : 'No course assigned yet'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Modules in Course
                  </Typography>
                  <Typography variant="h5">{enrolledModules.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Enrolled Modules - Vertical Layout */}
          <Typography variant="h6" sx={{ mb: 2 }}>
            My Modules
          </Typography>
          {!primaryCourse ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <SchoolIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No Course Assigned Yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                You haven't been assigned to a course yet. Your instructor will enroll you and your modules will appear here.
              </Typography>
            </Paper>
          ) : enrolledModules.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                No Modules Available Yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Your instructor hasn't added modules to this course yet. Check back later.
              </Typography>
            </Paper>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {enrolledModules
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((module) => (
                  <Card key={module.id}>
                    <CardContent>
                      <Typography variant="h6" component="h2" gutterBottom>
                        {module.title}
                      </Typography>
                      {module.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {module.description.length > 200
                            ? `${module.description.substring(0, 200)}...`
                            : module.description}
                        </Typography>
                      )}
                      {typeof module.assignmentsCount === 'number' && (
                        <Chip
                          label={`${module.assignmentsCount} assignment${module.assignmentsCount === 1 ? '' : 's'}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      )}
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => navigate(`/modules/${module.id}`)}
                      >
                        View Module
                      </Button>
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
                        View assignments, resources, and module details
                      </Typography>
                    </CardActions>
                  </Card>
                ))}
            </Box>
          )}
        </Grid>

        {/* Right Column - Calendar */}
        <Grid item xs={12} md={4}>
          <CompactCalendar />
        </Grid>
      </Grid>
    );
  }

  // INSTRUCTOR DASHBOARD VIEW
  return (
    <Grid container spacing={3}>
      {/* Left Column - Main Content */}
      <Grid item xs={12} md={8}>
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
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Total Courses
                  </Typography>
                  <Typography variant="h5">{managedCourses.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6}>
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
          </Grid>
        )}

        {/* Managed Courses - Vertical Layout */}
        <Typography variant="h6" sx={{ mb: 2 }}>
          My Courses
        </Typography>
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {managedCourses.map((course) => (
            <Card key={course.id}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1 }}>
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
                      {course.description.length > 150
                        ? `${course.description.substring(0, 150)}...`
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
                  </Box>

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, ml: 2 }}>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => navigate(`/courses/${course.id}/enrollment`)}
                      startIcon={<PeopleIcon />}
                    >
                      Students
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/courses/${course.id}/modules`)}
                      startIcon={<MenuBookIcon />}
                    >
                      Modules
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => navigate(`/courses/${course.id}/edit`)}
                      startIcon={<EditIcon />}
                    >
                      Edit
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
      </Grid>

      {/* Right Column - Calendar */}
      <Grid item xs={12} md={4}>
        <CompactCalendar />
      </Grid>
    </Grid>
  );
}
