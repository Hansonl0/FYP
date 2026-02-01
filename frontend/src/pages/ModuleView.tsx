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
  Card,
  CardContent,
  CardActions,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Link as MuiLink,
  Tabs,
  Tab,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Assignment as AssignmentIcon,
  Edit as EditIcon,
  Description as DescriptionIcon,
  Link as LinkIcon,
  VideoLibrary as VideoIcon,
  MenuBook as BookIcon,
  ExpandMore as ExpandMoreIcon,
  GitHub as GitHubIcon,
  Code as CodeIcon,
  CalendarToday as CalendarIcon,
  School as SchoolIcon,
  OpenInNew as OpenInNewIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useViewMode } from '../context/ViewModeContext';
import api from '../services/api';

interface Module {
  id: string;
  title: string;
  description: string;
  order: number;
  courseId: string;
  course: {
    id: string;
    title: string;
    instructor: {
      id: string;
      name: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate?: string;
  repoTemplate?: string;
  skeletonCode?: string;
  fileName?: string;
  language?: string;
  moduleId: string;
  createdAt: string;
}

interface Resource {
  id: string;
  title: string;
  type: 'link' | 'video' | 'document' | 'blog';
  url: string;
  description?: string;
  order: number;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export default function ModuleView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { viewMode, canSwitchViews } = useViewMode();

  const [module, setModule] = useState<Module | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabValue, setTabValue] = useState(0);

  const isInstructorOrAdmin = user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';
  const isOwner = module?.course.instructor.id === user?.id || user?.role === 'ADMIN';
  
  // Determine effective view mode
  const isInstructorView = canSwitchViews
    ? viewMode === 'instructor' || viewMode === 'admin'
    : isInstructorOrAdmin;

  useEffect(() => {
    if (id) {
      fetchModuleData();
    }
  }, [id]);

  const fetchModuleData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch module details
      const moduleResponse = await api.get(`/modules/${id}`);
      setModule(moduleResponse.data.module);

      // Fetch assignments for this module
      const assignmentsResponse = await api.get(`/modules/${id}/assignments`);
      setAssignments(assignmentsResponse.data.assignments || []);

      // TODO: Fetch resources/materials when API is ready
      // For now, using mock data
      setResources([]);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch module data');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <VideoIcon />;
      case 'document':
        return <DescriptionIcon />;
      case 'link':
        return <LinkIcon />;
      case 'blog':
        return <BookIcon />;
      default:
        return <InfoIcon />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !module) {
    return (
      <Box>
        <Alert severity="error">{error || 'Module not found'}</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Breadcrumb / Back Navigation */}
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/courses/${module.courseId}`)}
          size="small"
        >
          Back to {module.course.title}
        </Button>
      </Box>

      {/* Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" gutterBottom>
              {module.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
              <Chip
                icon={<SchoolIcon />}
                label={`Course: ${module.course.title}`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={`Module ${module.order}`}
                size="small"
                color="primary"
              />
              <Chip
                icon={<AssignmentIcon />}
                label={`${assignments.length} Assignment${assignments.length !== 1 ? 's' : ''}`}
                size="small"
                color="secondary"
              />
            </Box>
            {module.description && (
              <Typography variant="body1" color="text.secondary" paragraph>
                {module.description}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              Created: {new Date(module.createdAt).toLocaleDateString()}
              {' • '}
              Updated: {new Date(module.updatedAt).toLocaleDateString()}
            </Typography>
          </Box>

          {/* Edit Button for Instructors */}
          {isOwner && isInstructorView && (
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/courses/${module.courseId}/modules`)}
            >
              Edit Module
            </Button>
          )}
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`Assignments (${assignments.length})`} />
          <Tab label={`Resources (${resources.length})`} />
          <Tab label="Overview" />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      
      {/* Assignments Tab */}
      <TabPanel value={tabValue} index={0}>
        {assignments.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Assignments Yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isOwner && isInstructorView
                ? 'Add assignments to help students practice and demonstrate their skills.'
                : 'Check back later for assignments from your instructor.'}
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {assignments.map((assignment) => (
              <Grid item xs={12} md={6} key={assignment.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {assignment.title}
                      </Typography>
                      {assignment.language && (
                        <Chip label={assignment.language} size="small" />
                      )}
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {assignment.description}
                    </Typography>

                    {/* Assignment Metadata */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 2 }}>
                      {assignment.dueDate && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CalendarIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      )}

                      {assignment.repoTemplate && (
                        <Chip
                          icon={<GitHubIcon />}
                          label="GitHub Template Available"
                          size="small"
                          variant="outlined"
                        />
                      )}

                      {assignment.skeletonCode && (
                        <Chip
                          icon={<CodeIcon />}
                          label={`Starter Code: ${assignment.fileName}`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </CardContent>

                  <CardActions>
                    <Button
                      size="small"
                      onClick={() => navigate(`/modules/${id}/assignments/${assignment.id}`)}
                    >
                      View Details
                    </Button>
                    {!isInstructorView && (
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => navigate(`/modules/${id}/assignments/${assignment.id}`)}
                      >
                        Start Assignment
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Resources Tab */}
      <TabPanel value={tabValue} index={1}>
        {resources.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <BookIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Resources Yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isOwner && isInstructorView
                ? 'Add tutorials, videos, links, and other learning materials to support this module.'
                : 'No additional learning materials have been added yet.'}
            </Typography>
            {isOwner && isInstructorView && (
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                startIcon={<LinkIcon />}
                onClick={() => navigate(`/courses/${module.courseId}/modules`)}
              >
                Add Resources
              </Button>
            )}
          </Paper>
        ) : (
          <Box>
            <Typography variant="h6" gutterBottom>
              Learning Materials & Resources
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {resources.map((resource) => (
                <Grid item xs={12} md={6} key={resource.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <Box sx={{ color: 'primary.main', mt: 0.5 }}>
                          {getResourceIcon(resource.type)}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" gutterBottom>
                            {resource.title}
                          </Typography>
                          {resource.description && (
                            <Typography variant="body2" color="text.secondary" paragraph>
                              {resource.description}
                            </Typography>
                          )}
                          <Chip label={resource.type} size="small" />
                        </Box>
                      </Box>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        startIcon={<OpenInNewIcon />}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open Resource
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </TabPanel>

      {/* Overview Tab */}
      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          {/* Module Information */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Module Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <List>
                <ListItem>
                  <ListItemText
                    primary="Course"
                    secondary={module.course.title}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Instructor"
                    secondary={module.course.instructor.name}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Module Number"
                    secondary={`Module ${module.order}`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Created"
                    secondary={new Date(module.createdAt).toLocaleString()}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText
                    primary="Last Updated"
                    secondary={new Date(module.updatedAt).toLocaleString()}
                  />
                </ListItem>
              </List>
            </Paper>
          </Grid>

          {/* Statistics */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Module Statistics
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <AssignmentIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                    <Typography variant="h4">{assignments.length}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Assignments
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <BookIcon sx={{ fontSize: 40, color: 'secondary.main', mb: 1 }} />
                    <Typography variant="h4">{resources.length}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Resources
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Description */}
          {module.description && (
            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body1">
                  {module.description}
                </Typography>
              </Paper>
            </Grid>
          )}
        </Grid>
      </TabPanel>
    </Box>
  );
}
