import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Stack,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Grade as GradeIcon,
  CheckCircle as CheckCircleIcon,
  HourglassEmpty as PendingIcon,
  Assignment as AssignmentIcon,
  PlayArrow as PlayArrowIcon,
  Refresh as RefreshIcon,
  ExpandMore as ExpandMoreIcon,
  Description as DescriptionIcon,
  AutoAwesome as AutoAwesomeIcon,
  Grading as GradingIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import GradingCriteriaDialog from '../../components/GradingCriteriaDialog';
import AutoGradingConfig from '../../components/AutoGradingConfig';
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
  const [searchParams] = useSearchParams();
  const assignmentIdFilter = searchParams.get('assignmentId');
  
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tabValue, setTabValue] = useState(0); // 0: All, 1: Pending, 2: Graded
  const [triggeringGrading, setTriggeringGrading] = useState<string | null>(null);
  const [groupBy, setGroupBy] = useState<'none' | 'course' | 'module'>('module'); // Group view
  
  // Grading criteria dialog
  const [gradingDialogOpen, setGradingDialogOpen] = useState(false);
  const [selectedAssignmentForCriteria, setSelectedAssignmentForCriteria] = useState<{
    id: string;
    title: string;
  } | null>(null);

  // Auto-grading config dialog
  const [autoGradingConfigOpen, setAutoGradingConfigOpen] = useState(false);
  const [selectedAssignmentForAutoGrading, setSelectedAssignmentForAutoGrading] = useState<{
    id: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    fetchSubmissions();
  }, [assignmentIdFilter]);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch submissions based on modules owned by this instructor.
      // The backend resolves modules → assignments → submissions using data relations.
      const response = await api.get('/submissions/instructor/me', {
        params: assignmentIdFilter ? { assignmentId: assignmentIdFilter } : undefined,
      });

      const allSubmissions: Submission[] = response.data.submissions || [];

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

  const handleTriggerAutoGrading = async (submissionId: string) => {
    setTriggeringGrading(submissionId);
    setError('');
    setSuccess('');

    try {
      await api.post(`/submissions/${submissionId}/grade-auto`);
      setSuccess('Auto-grading started! Results will appear shortly.');
      
      // Refresh after 2 seconds
      setTimeout(() => {
        fetchSubmissions();
        setSuccess('');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to trigger auto-grading');
    } finally {
      setTriggeringGrading(null);
    }
  };

  const filteredSubmissions = submissions.filter((sub) => {
    if (tabValue === 0) return true; // All
    if (tabValue === 1) return sub.status === 'SUBMITTED' && sub.status !== 'GRADED'; // Pending
    if (tabValue === 2) return sub.status === 'GRADED' || sub.gradingStatus === 'COMPLETED'; // Graded
    return true;
  });

  // Group submissions
  const groupedSubmissions = () => {
    if (groupBy === 'none') {
      return [{ key: 'all', title: 'All Submissions', submissions: filteredSubmissions }];
    }

    const groups: { [key: string]: { title: string; subtitle?: string; submissions: Submission[] } } = {};

    filteredSubmissions.forEach((sub) => {
      let key: string;
      let title: string;
      let subtitle: string | undefined;

      if (groupBy === 'course') {
        key = sub.assignment.module.course.title;
        title = sub.assignment.module.course.title;
      } else { // module
        key = `${sub.assignment.module.course.title}-${sub.assignment.module.title}`;
        title = sub.assignment.module.title;
        subtitle = sub.assignment.module.course.title;
      }

      if (!groups[key]) {
        groups[key] = { title, subtitle, submissions: [] };
      }
      groups[key].submissions.push(sub);
    });

    return Object.entries(groups).map(([key, data]) => ({
      key,
      title: data.title,
      subtitle: data.subtitle,
      submissions: data.submissions,
    }));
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
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" gutterBottom>
              {assignmentIdFilter ? 'Assignment Submissions' : 'Submission Management'}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {assignmentIdFilter
                ? `Viewing submissions for: ${submissions[0]?.assignment?.title || 'selected assignment'}`
                : 'View and grade student submissions across all your courses'}
            </Typography>
          </Box>
          {assignmentIdFilter && submissions.length > 0 && (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                color="info"
                startIcon={<GradingIcon />}
                onClick={() => {
                  setSelectedAssignmentForAutoGrading({
                    id: submissions[0].assignment.id,
                    title: submissions[0].assignment.title,
                  });
                  setAutoGradingConfigOpen(true);
                }}
              >
                Configure Auto-Grading
              </Button>
              <Button
                variant="outlined"
                color="info"
                startIcon={<GradingIcon />}
                onClick={() => {
                  setSelectedAssignmentForCriteria({
                    id: submissions[0].assignment.id,
                    title: submissions[0].assignment.title,
                  });
                  setGradingDialogOpen(true);
                }}
              >
                Modify Criteria
              </Button>
            </Box>
          )}
        </Box>
        {assignmentIdFilter && (
          <Button
            size="small"
            onClick={() => navigate('/submissions')}
            sx={{ mt: 1 }}
          >
            ← View All Submissions
          </Button>
        )}
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
          {success}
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

      {/* Tabs and View Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label={`All (${submissions.length})`} />
          <Tab label={`Needs Grading (${submissions.filter(s => s.status === 'SUBMITTED' && s.status !== 'GRADED').length})`} />
          <Tab label={`Graded (${submissions.filter(s => s.status === 'GRADED' || s.gradingStatus === 'COMPLETED').length})`} />
        </Tabs>
        
        {!assignmentIdFilter && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant={groupBy === 'none' ? 'contained' : 'outlined'}
              onClick={() => setGroupBy('none')}
            >
              List View
            </Button>
            <Button
              size="small"
              variant={groupBy === 'module' ? 'contained' : 'outlined'}
              onClick={() => setGroupBy('module')}
            >
              By Module
            </Button>
            <Button
              size="small"
              variant={groupBy === 'course' ? 'contained' : 'outlined'}
              onClick={() => setGroupBy('course')}
            >
              By Course
            </Button>
          </Box>
        )}
      </Box>

      {/* Submissions View */}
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
        <Box>
          {groupedSubmissions().map((group) => (
            <Accordion key={group.key} defaultExpanded={groupBy === 'none'}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                  <DescriptionIcon color="primary" />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6">{group.title}</Typography>
                    {group.subtitle && (
                      <Typography variant="caption" color="text.secondary">
                        {group.subtitle}
                      </Typography>
                    )}
                  </Box>
                  <Chip
                    label={`${group.submissions.length} submissions`}
                    size="small"
                    color="primary"
                  />
                  {group.submissions.length > 0 && (
                    <Tooltip title="Modify grading criteria for this assignment">
                      <IconButton
                        size="small"
                        color="info"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAssignmentForCriteria({
                            id: group.submissions[0].assignment.id,
                            title: group.submissions[0].assignment.title,
                          });
                          setGradingDialogOpen(true);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <Stack spacing={2}>
                  {group.submissions.map((submission) => (
                    <Card key={submission.id} variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                              {submission.student.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {submission.student.username} • {submission.student.email}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              Assignment: <strong>{submission.assignment.title}</strong>
                            </Typography>
                            {groupBy === 'none' && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {submission.assignment.module.title} • {submission.assignment.module.course.title}
                              </Typography>
                            )}
                          </Box>
                          
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <Chip
                              label={getStatusText(submission.status, submission.gradingStatus)}
                              color={getStatusColor(submission.status, submission.gradingStatus) as any}
                              size="small"
                              icon={
                                submission.status === 'GRADED' || submission.gradingStatus === 'COMPLETED' ? 
                                <CheckCircleIcon /> : <PendingIcon />
                              }
                            />
                          </Box>
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        {/* Scores Section */}
                        <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
                          {submission.autoGradeScore !== undefined && submission.autoGradeScore !== null && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Auto Grade
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <AutoAwesomeIcon fontSize="small" color="info" />
                                <Typography variant="h6" color="info.main">
                                  {submission.autoGradeScore.toFixed(1)}%
                                </Typography>
                              </Box>
                            </Box>
                          )}
                          {submission.grade !== undefined && submission.grade !== null && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Manual Grade
                              </Typography>
                              <Typography variant="h6">
                                {submission.grade}/100
                              </Typography>
                            </Box>
                          )}
                          {submission.finalScore !== undefined && submission.finalScore !== null && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Final Score
                              </Typography>
                              <Typography variant="h6" color="success.main" sx={{ fontWeight: 'bold' }}>
                                {submission.finalScore.toFixed(1)}%
                              </Typography>
                            </Box>
                          )}
                          {submission.submittedAt && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Submitted
                              </Typography>
                              <Typography variant="body2">
                                {new Date(submission.submittedAt).toLocaleString()}
                              </Typography>
                            </Box>
                          )}
                        </Box>

                        {/* Actions */}
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                          {submission.gradingStatus !== 'COMPLETED' && submission.autoGradeScore === null && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="info"
                              startIcon={triggeringGrading === submission.id ? <CircularProgress size={16} /> : <PlayArrowIcon />}
                              onClick={() => handleTriggerAutoGrading(submission.id)}
                              disabled={triggeringGrading === submission.id}
                            >
                              {triggeringGrading === submission.id ? 'Starting...' : 'Run Auto-Grade'}
                            </Button>
                          )}
                          {submission.gradingStatus === 'COMPLETED' && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="info"
                              startIcon={triggeringGrading === submission.id ? <CircularProgress size={16} /> : <RefreshIcon />}
                              onClick={() => handleTriggerAutoGrading(submission.id)}
                              disabled={triggeringGrading === submission.id}
                            >
                              Re-run Auto-Grade
                            </Button>
                          )}
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<ViewIcon />}
                            onClick={() => navigate(`/submissions/${submission.id}/details`)}
                          >
                            View Details
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<GradeIcon />}
                            onClick={() => navigate(`/submissions/${submission.id}/details`)}
                          >
                            {submission.status === 'GRADED' ? 'Update Grade' : 'Grade Now'}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}

      {/* Auto-Grading Configuration Dialog */}
      {selectedAssignmentForAutoGrading && (
        <Dialog
          open={autoGradingConfigOpen}
          onClose={() => {
            setAutoGradingConfigOpen(false);
            setSelectedAssignmentForAutoGrading(null);
          }}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            Configure Auto-Grading: {selectedAssignmentForAutoGrading.title}
          </DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <AutoGradingConfig
              assignmentId={selectedAssignmentForAutoGrading.id}
              onSave={() => {
                setAutoGradingConfigOpen(false);
                setSelectedAssignmentForAutoGrading(null);
                // Refresh submissions to reflect any auto-grading config changes
                fetchSubmissions();
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Grading Criteria Dialog */}
      {selectedAssignmentForCriteria && (
        <GradingCriteriaDialog
          open={gradingDialogOpen}
          onClose={() => {
            setGradingDialogOpen(false);
            setSelectedAssignmentForCriteria(null);
            // Refresh submissions after criteria changes
            fetchSubmissions();
          }}
          assignmentId={selectedAssignmentForCriteria.id}
          assignmentTitle={selectedAssignmentForCriteria.title}
        />
      )}
    </Box>
  );
}
