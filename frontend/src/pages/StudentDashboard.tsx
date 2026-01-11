import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Grid,
  Card,
  CardContent,
  CardActions,
  Snackbar,
  Link,
  IconButton,
  ButtonGroup,
} from '@mui/material';
import {
  Code as CodeIcon,
  GitHub as GitHubIcon,
  PlayArrow as PlayArrowIcon,
  OpenInNew as OpenInNewIcon,
  ContentCopy as ContentCopyIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  PendingActions as PendingIcon,
  Assignment as AssignmentIcon,
  Upload as UploadIcon,
  Visibility as VisibilityIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useViewMode } from '../context/ViewModeContext';
import api from '../services/api';
import FileSubmissionDialog from '../components/FileSubmissionDialog';
import CodespaceSubmissionDialog from '../components/CodespaceSubmissionDialog';

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate?: string;
  repoTemplate?: string;
  skeletonCode?: string;
  fileName?: string;
  module: {
    title: string;
    course: {
      title: string;
    };
  };
}

interface Submission {
  id: string;
  repoUrl?: string;
  status: 'PENDING' | 'SUBMITTED' | 'GRADED';
  grade?: number;
  feedback?: string;
  submittedAt?: string;
  gradedAt?: string;
}

interface AssignmentWithSubmission {
  assignment: Assignment;
  submission?: Submission;
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { viewMode, canSwitchViews } = useViewMode();

  const [assignments, setAssignments] = useState<AssignmentWithSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [launchingAssignment, setLaunchingAssignment] = useState<string | null>(null);
  const [codespaceUrl, setCodespaceUrl] = useState<string | null>(null);
  const [showCodespaceSnackbar, setShowCodespaceSnackbar] = useState(false);
  const [submissionDialogOpen, setSubmissionDialogOpen] = useState(false);
  const [codespaceSubmissionDialogOpen, setCodespaceSubmissionDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  // Check if instructor/admin is viewing as student
  const isViewingAsStudent = canSwitchViews && viewMode === 'student' && (user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN');

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/students/me/courses');
      
      // Flatten assignments from all enrolled courses
      const allAssignments: AssignmentWithSubmission[] = [];
      
      for (const course of response.data.courses) {
        // Get modules for this course
        const modulesResponse = await api.get(`/courses/${course.id}/modules`);
        
        for (const module of modulesResponse.data.modules) {
          // Get assignments for this module
          const assignmentsResponse = await api.get(`/modules/${module.id}/assignments`);
          
          for (const assignment of assignmentsResponse.data.assignments) {
            allAssignments.push({
              assignment: {
                ...assignment,
                module: {
                  title: module.title,
                  course: {
                    title: course.title,
                  },
                },
              },
              submission: assignment.submissions?.[0], // Student's submission if exists
            });
          }
        }
      }
      
      setAssignments(allAssignments);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchCodespace = async (assignmentId: string) => {
    setLaunchingAssignment(assignmentId);
    try {
      const response = await api.post(`/assignments/${assignmentId}/student-codespace`);
      
      if (response.data.codespace?.url) {
        const url = response.data.codespace.url;
        setCodespaceUrl(url);
        
        // Try to open in new tab
        window.open(url, '_blank', 'noopener,noreferrer');
        
        // Show snackbar
        setShowCodespaceSnackbar(true);
        setError('');
        
        // Refresh assignments to update submission status
        fetchAssignments();
      }
    } catch (error: any) {
      setError(error.response?.data?.error || error.response?.data?.message || 'Failed to create codespace');
    } finally {
      setLaunchingAssignment(null);
    }
  };

  const handleCopyCodespaceUrl = () => {
    if (codespaceUrl) {
      navigator.clipboard.writeText(codespaceUrl);
      alert('Codespace URL copied to clipboard!');
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'GRADED':
        return 'success';
      case 'SUBMITTED':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'GRADED':
        return <CheckCircleIcon />;
      case 'SUBMITTED':
        return <CheckCircleIcon />;
      default:
        return <PendingIcon />;
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'GRADED':
        return 'Graded';
      case 'SUBMITTED':
        return 'Submitted';
      default:
        return 'Not Started';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* View Mode Info Banner */}
      {isViewingAsStudent && (
        <Alert 
          severity="info" 
          icon={<InfoIcon />}
          sx={{ mb: 3 }}
        >
          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
            You are viewing as a Student for testing purposes
          </Typography>
          <Typography variant="caption">
            This is how students see their assignments and submission interface. 
            Switch back to Instructor/Admin view using the panel in the bottom-right corner.
          </Typography>
        </Alert>
      )}

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          My Assignments
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Launch codespaces to work on your assignments
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Assignments Grid */}
      {assignments.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Assignments Yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your instructor hasn't assigned any work yet. Check back later!
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {assignments.map(({ assignment, submission }) => (
            <Grid item xs={12} md={6} lg={4} key={assignment.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Assignment Title */}
                  <Typography variant="h6" gutterBottom>
                    {assignment.title}
                  </Typography>

                  {/* Course and Module Info */}
                  <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                    {assignment.module.course.title} › {assignment.module.title}
                  </Typography>

                  {/* Description */}
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, mt: 1 }}>
                    {assignment.description}
                  </Typography>

                  {/* Metadata Chips */}
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                    {assignment.repoTemplate && (
                      <Chip
                        icon={<GitHubIcon />}
                        label="GitHub Template"
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {assignment.skeletonCode && (
                      <Chip
                        icon={<CodeIcon />}
                        label={`Code: ${assignment.fileName}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>

                  {/* Due Date */}
                  {assignment.dueDate && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <CalendarIcon fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </Typography>
                    </Box>
                  )}

                  {/* Status */}
                  <Chip
                    icon={getStatusIcon(submission?.status)}
                    label={getStatusText(submission?.status)}
                    color={getStatusColor(submission?.status)}
                    size="small"
                    sx={{ mb: 1 }}
                  />

                  {/* Grade if graded */}
                  {submission?.grade !== undefined && submission?.grade !== null && (
                    <Typography variant="body2" color="success.main" sx={{ fontWeight: 'bold', mt: 1 }}>
                      Grade: {submission.grade}/100
                    </Typography>
                  )}
                </CardContent>

                <CardActions sx={{ px: 2, pb: 2, flexDirection: 'column', gap: 1 }}>
                  {/* View Results Button (if graded) */}
                  {submission?.status === 'GRADED' && (
                    <Button
                      variant="outlined"
                      startIcon={<VisibilityIcon />}
                      fullWidth
                      onClick={() => navigate(`/submissions/${submission.id}/results`)}
                    >
                      View Results
                    </Button>
                  )}

                  {/* Submission Options */}
                  {submission?.status !== 'GRADED' && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<PlayArrowIcon />}
                        onClick={() => handleLaunchCodespace(assignment.id)}
                        disabled={launchingAssignment === assignment.id}
                      >
                        {launchingAssignment === assignment.id
                          ? 'Launching...'
                          : 'Launch Codespace'}
                      </Button>
                      
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          variant="outlined"
                          fullWidth
                          startIcon={<GitHubIcon />}
                          onClick={() => {
                            setSelectedAssignment(assignment);
                            setCodespaceSubmissionDialogOpen(true);
                          }}
                        >
                          Submit from Codespace
                        </Button>
                        <Button
                          variant="outlined"
                          fullWidth
                          startIcon={<UploadIcon />}
                          onClick={() => {
                            setSelectedAssignment(assignment);
                            setSubmissionDialogOpen(true);
                          }}
                        >
                          Upload/Paste
                        </Button>
                      </Box>
                    </Box>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Codespace Created Snackbar */}
      <Snackbar
        open={showCodespaceSnackbar}
        autoHideDuration={10000}
        onClose={() => setShowCodespaceSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowCodespaceSnackbar(false)} 
          severity="success" 
          sx={{ width: '100%', alignItems: 'center' }}
          action={
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                startIcon={<OpenInNewIcon />}
                onClick={() => codespaceUrl && window.open(codespaceUrl, '_blank')}
                sx={{ color: 'white' }}
              >
                Open
              </Button>
              <IconButton
                size="small"
                onClick={handleCopyCodespaceUrl}
                sx={{ color: 'white' }}
              >
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Box>
          }
        >
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              Codespace Ready!
            </Typography>
            <Link
              href={codespaceUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: 'inherit', textDecoration: 'underline', fontSize: '0.875rem' }}
            >
              Click here if it didn't open automatically
            </Link>
          </Box>
        </Alert>
      </Snackbar>

      {/* File Submission Dialog */}
      {selectedAssignment && (
        <FileSubmissionDialog
          open={submissionDialogOpen}
          onClose={() => {
            setSubmissionDialogOpen(false);
            setSelectedAssignment(null);
          }}
          assignmentId={selectedAssignment.id}
          assignmentTitle={selectedAssignment.title}
          onSubmitSuccess={() => {
            fetchAssignments();
            setError('');
          }}
        />
      )}

      {/* Codespace Submission Dialog */}
      {selectedAssignment && (
        <CodespaceSubmissionDialog
          open={codespaceSubmissionDialogOpen}
          onClose={() => {
            setCodespaceSubmissionDialogOpen(false);
            setSelectedAssignment(null);
          }}
          assignmentId={selectedAssignment.id}
          assignmentTitle={selectedAssignment.title}
          onSubmitSuccess={() => {
            fetchAssignments();
            setError('');
          }}
        />
      )}
    </Box>
  );
}
