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
  Card,
  CardContent,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Grid,
  Stack,
  Tabs,
  Tab,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  CalendarToday as CalendarIcon,
  Code as CodeIcon,
  GitHub as GitHubIcon,
  CloudUpload as UploadIcon,
  CheckCircle as CheckCircleIcon,
  HourglassEmpty as PendingIcon,
  Assignment as AssignmentIcon,
  AutoAwesome as AutoAwesomeIcon,
  Grade as GradeIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import CodespaceSubmissionDialog from '../components/CodespaceSubmissionDialog';
import FileSubmissionDialog from '../components/FileSubmissionDialog';
import api from '../services/api';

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
  module: {
    title: string;
    courseId: string;
    course: {
      id: string;
      title: string;
      instructor: {
        id: string;
        name: string;
      };
    };
  };
  createdAt: string;
}

interface Submission {
  id: string;
  student: {
    id: string;
    name: string;
    username: string;
    email: string;
  };
  status: 'PENDING' | 'SUBMITTED' | 'GRADED';
  gradingStatus?: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  grade?: number;
  finalScore?: number;
  autoGradeScore?: number;
  submittedAt?: string;
  gradedAt?: string;
}

interface GradingConfig {
  autoGradingEnabled: boolean;
  language?: string;
  gradingRubrics?: Array<{
    id: string;
    name: string;
    type: string;
    weight: number;
    maxScore: number;
  }>;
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
      {value === index && <Box sx={{ py: 2 }}>{children}</Box>}
    </div>
  );
}

export default function AssignmentDetail() {
  const { moduleId, assignmentId } = useParams<{ moduleId: string; assignmentId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [gradingConfig, setGradingConfig] = useState<GradingConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabValue, setTabValue] = useState(0);

  const [codespaceDlgOpen, setCodespaceDlgOpen] = useState(false);
  const [fileDlgOpen, setFileDlgOpen] = useState(false);

  const isInstructor = user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';
  const isOwner = assignment?.module.course.instructor.id === user?.id || user?.role === 'ADMIN';

  useEffect(() => {
    if (moduleId && assignmentId) {
      fetchAssignmentData();
    }
  }, [moduleId, assignmentId]);

  const fetchAssignmentData = async () => {
    try {
      setLoading(true);
      setError('');

      const assignResponse = await api.get(`/assignments/${assignmentId}`);
      setAssignment(assignResponse.data.assignment);

      try {
        const configResponse = await api.get(`/assignments/${assignmentId}/grading-config`);
        setGradingConfig(configResponse.data.config);
      } catch (err: any) {
        console.log('No grading config for this assignment');
      }

      if (isInstructor) {
        try {
          const submissionsResponse = await api.get(
            `/assignments/${assignmentId}/submissions`
          );
          setSubmissions(submissionsResponse.data.submissions || []);
        } catch (err: any) {
          console.log('Failed to fetch submissions');
        }
      } else {
        try {
          const submissionsResponse = await api.get(
            `/assignments/student/me`
          );
          // Filter to only this assignment's submission
          const allSubmissions = submissionsResponse.data.submissions || [];
          const filtered = allSubmissions.filter((sub: any) => sub.assignmentId === assignmentId);
          setSubmissions(filtered);
        } catch (err: any) {
          console.log('No submission for this student yet');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch assignment data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmissionSuccess = () => {
    setTimeout(() => {
      fetchAssignmentData();
    }, 1000);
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
    if (status === 'SUBMITTED') return 'Submitted';
    return 'Not Submitted';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !assignment) {
    return (
      <Box>
        <Alert severity="error">{error || 'Assignment not found'}</Alert>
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
      <Box sx={{ mb: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/modules/${moduleId}`)}
          size="small"
        >
          Back to {assignment.module.title}
        </Button>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" gutterBottom>
              {assignment.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', mb: 2 }}>
              <Chip label={assignment.module.title} size="small" variant="outlined" />
              <Chip label={assignment.module.course.title} size="small" color="primary" />
              {assignment.language && (
                <Chip icon={<CodeIcon />} label={assignment.language} size="small" />
              )}
              {assignment.dueDate && (
                <Chip
                  icon={<CalendarIcon />}
                  label={`Due: ${new Date(assignment.dueDate).toLocaleDateString()}`}
                  size="small"
                  color={new Date(assignment.dueDate) < new Date() ? 'error' : 'default'}
                />
              )}
            </Box>
            {assignment.description && (
              <Typography variant="body1" color="text.secondary" paragraph>
                {assignment.description}
              </Typography>
            )}
          </Box>

          {isOwner && isInstructor && (
            <Box sx={{ display: 'flex', gap: 1, ml: 2 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<AutoAwesomeIcon />}
                color="success"
                onClick={() => navigate(`/submissions?assignmentId=${assignmentId}`)}
              >
                Auto-Grade Config
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<GradeIcon />}
                onClick={() => navigate(`/submissions?assignmentId=${assignmentId}`)}
              >
                View All Submissions
              </Button>
            </Box>
          )}
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Assignment Details" />
          {gradingConfig?.autoGradingEnabled && <Tab label="Rubrics" />}
          {isInstructor && <Tab label={`Submissions (${submissions.length})`} />}
          {!isInstructor && <Tab label="Your Submission" />}
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardHeader title="Assignment Information" />
              <Divider />
              <CardContent>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Module
                    </Typography>
                    <Typography variant="body1">{assignment.module.title}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Course
                    </Typography>
                    <Typography variant="body1">{assignment.module.course.title}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Instructor
                    </Typography>
                    <Typography variant="body1">{assignment.module.course.instructor.name}</Typography>
                  </Box>
                  {assignment.dueDate && (
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Due Date
                      </Typography>
                      <Typography
                        variant="body1"
                        color={new Date(assignment.dueDate) < new Date() ? 'error' : 'inherit'}
                      >
                        {new Date(assignment.dueDate).toLocaleString()}
                      </Typography>
                    </Box>
                  )}
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Language
                    </Typography>
                    <Typography variant="body1">{assignment.language || 'Not specified'}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardHeader title="Resources" />
              <Divider />
              <CardContent>
                <Stack spacing={2}>
                  {assignment.repoTemplate && (
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        GitHub Repository Template
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<GitHubIcon />}
                        href={assignment.repoTemplate}
                        target="_blank"
                        rel="noopener noreferrer"
                        fullWidth
                      >
                        View Template
                      </Button>
                    </Box>
                  )}

                  {assignment.skeletonCode && (
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Starter Code
                      </Typography>
                      <Paper
                        sx={{
                          p: 2,
                          backgroundColor: '#f5f5f5',
                          fontFamily: 'monospace',
                          fontSize: '0.875rem',
                          maxHeight: '200px',
                          overflow: 'auto',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                        }}
                      >
                        {assignment.skeletonCode}
                      </Paper>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        File: {assignment.fileName}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {gradingConfig?.autoGradingEnabled && (
        <TabPanel value={tabValue} index={1}>
          {gradingConfig.gradingRubrics && gradingConfig.gradingRubrics.length > 0 ? (
            <Grid container spacing={2}>
              {gradingConfig.gradingRubrics.map((rubric, index) => (
                <Grid item xs={12} md={6} key={rubric.id || index}>
                  <Card>
                    <CardHeader
                      title={rubric.name}
                      subheader={`${rubric.type} - ${rubric.weight * 100}% weight`}
                    />
                    <Divider />
                    <CardContent>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Points
                        </Typography>
                        <Typography variant="h6">{rubric.maxScore}</Typography>
                      </Box>
                      <Chip label={rubric.type} size="small" />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Alert severity="info">No rubrics defined for this assignment yet.</Alert>
          )}
        </TabPanel>
      )}

      {isInstructor && (
        <TabPanel value={tabValue} index={gradingConfig?.autoGradingEnabled ? 2 : 1}>
          {submissions.length === 0 ? (
            <Alert severity="info">No submissions yet.</Alert>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell>Student</TableCell>
                    <TableCell>Username</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Score</TableCell>
                    <TableCell>Submitted At</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>{submission.student.name}</TableCell>
                      <TableCell>{submission.student.username}</TableCell>
                      <TableCell>{submission.student.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusText(submission.status, submission.gradingStatus)}
                          color={getStatusColor(submission.status, submission.gradingStatus) as any}
                          size="small"
                          icon={
                            submission.status === 'GRADED' || submission.gradingStatus === 'COMPLETED' ? (
                              <CheckCircleIcon />
                            ) : (
                              <PendingIcon />
                            )
                          }
                        />
                      </TableCell>
                      <TableCell align="right">
                        {submission.finalScore !== null && submission.finalScore !== undefined ? `${submission.finalScore.toFixed(1)}%` : '-'}
                      </TableCell>
                      <TableCell>
                        {submission.submittedAt
                          ? new Date(submission.submittedAt).toLocaleString()
                          : 'Not submitted'}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => navigate(`/submissions/${submission.id}/details`)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </TabPanel>
      )}

      {!isInstructor && (
        <TabPanel value={tabValue} index={gradingConfig?.autoGradingEnabled ? 2 : 1}>
          {submissions.length === 0 ? (
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <AssignmentIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No Submission Yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Submit your solution to this assignment using one of the methods below.
                </Typography>
                <Stack spacing={2} sx={{ mt: 3 }}>
                  <Button
                    variant="contained"
                    startIcon={<CodeIcon />}
                    onClick={() => setCodespaceDlgOpen(true)}
                    fullWidth
                  >
                    Submit from Codespace
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    onClick={() => setFileDlgOpen(true)}
                    fullWidth
                  >
                    Upload File
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {submissions.map((submission) => (
                <Grid item xs={12} key={submission.id}>
                  <Card>
                    <CardHeader title="Your Submission" />
                    <Divider />
                    <CardContent>
                      <Grid container spacing={2} sx={{ mb: 3 }}>
                        <Grid item xs={12} sm={6}>
                          <Box>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Status
                            </Typography>
                            <Chip
                              label={getStatusText(submission.status, submission.gradingStatus)}
                              color={getStatusColor(submission.status, submission.gradingStatus) as any}
                              icon={
                                submission.status === 'GRADED' ||
                                submission.gradingStatus === 'COMPLETED' ? (
                                  <CheckCircleIcon />
                                ) : (
                                  <PendingIcon />
                                )
                              }
                            />
                          </Box>
                        </Grid>
                        {submission.finalScore !== undefined && (
                          <Grid item xs={12} sm={6}>
                            <Box>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Final Score
                              </Typography>
                              <Typography variant="h6" color="success.main">
                                {submission.finalScore.toFixed(1)}%
                              </Typography>
                            </Box>
                          </Grid>
                        )}
                        {submission.submittedAt && (
                          <Grid item xs={12}>
                            <Box>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Submitted At
                              </Typography>
                              <Typography variant="body2">
                                {new Date(submission.submittedAt).toLocaleString()}
                              </Typography>
                            </Box>
                          </Grid>
                        )}
                      </Grid>

                      <Button
                        variant="outlined"
                        onClick={() => navigate(`/submissions/${submission.id}/results`)}
                        fullWidth
                        sx={{ mb: 2 }}
                      >
                        View Grading Results
                      </Button>

                      <Divider sx={{ my: 2 }} />

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Want to submit a new version?
                      </Typography>

                      <Stack spacing={1}>
                        <Button
                          variant="contained"
                          startIcon={<CodeIcon />}
                          onClick={() => setCodespaceDlgOpen(true)}
                          size="small"
                        >
                          Submit from Codespace
                        </Button>
                        <Button
                          variant="outlined"
                          startIcon={<UploadIcon />}
                          onClick={() => setFileDlgOpen(true)}
                          size="small"
                        >
                          Upload File
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>
      )}

      <CodespaceSubmissionDialog
        open={codespaceDlgOpen}
        onClose={() => setCodespaceDlgOpen(false)}
        assignmentId={assignmentId || ''}
        assignmentTitle={assignment.title}
        onSuccess={handleSubmissionSuccess}
      />

      <FileSubmissionDialog
        open={fileDlgOpen}
        onClose={() => setFileDlgOpen(false)}
        assignmentId={assignmentId || ''}
        assignmentTitle={assignment.title}
        onSuccess={handleSubmissionSuccess}
      />
    </Box>
  );
}
