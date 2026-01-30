import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  Chip,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  Paper,
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  HourglassEmpty as PendingIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Terminal as TerminalIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { useAuthStore } from '../../store/authStore';
import { useViewMode } from '../../context/ViewModeContext';
import api from '../../services/api';
import ReactMarkdown from 'react-markdown';

const GradingResults: React.FC = () => {
  const { submissionId } = useParams<{ submissionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { viewMode, canSwitchViews } = useViewMode();

  const [submission, setSubmission] = useState<any>(null);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Check if instructor/admin is viewing as student
  const isViewingAsStudent = canSwitchViews && viewMode === 'student' && (user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN');

  useEffect(() => {
    fetchResults();
  }, [submissionId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/submissions/${submissionId}/grading-results`);
      setSubmission(response.data.submission);
      setResults(response.data.results || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load grading results');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckIcon color="success" />;
      case 'FAILED':
        return <ErrorIcon color="error" />;
      case 'RUNNING':
        return <PendingIcon color="info" />;
      default:
        return <PendingIcon color="disabled" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'success';
      case 'FAILED':
        return 'error';
      case 'RUNNING':
        return 'info';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading results...</Typography>
        <LinearProgress sx={{ mt: 2 }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button onClick={() => navigate(-1)} sx={{ mt: 2 }}>
          Go Back
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* View Mode Info Banner */}
      {isViewingAsStudent && (
        <Alert 
          severity="info" 
          icon={<InfoIcon />}
          sx={{ mb: 3 }}
        >
          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
            Viewing Student Results Page (Testing Mode)
          </Typography>
          <Typography variant="caption">
            This is how students see their auto-grading results and feedback.
          </Typography>
        </Alert>
      )}

      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">Auto-Grading Results</Typography>
        <Button variant="outlined" onClick={() => navigate(-1)}>
          Back
        </Button>
      </Box>

      {/* Overall Score Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Overall Score
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                {getStatusIcon(submission.gradingStatus)}
                <Chip
                  label={submission.gradingStatus}
                  color={getStatusColor(submission.gradingStatus) as any}
                  size="small"
                />
              </Box>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="h3" color="primary">
                {submission.finalScore !== null
                  ? `${submission.finalScore.toFixed(1)}%`
                  : 'Pending'}
              </Typography>
              {submission.autoGradeScore !== null && (
                <Typography variant="caption" color="text.secondary">
                  Auto-grade: {submission.autoGradeScore.toFixed(1)}%
                </Typography>
              )}
            </Box>
          </Box>

          {submission.gradingStatus === 'RUNNING' && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="info">
                Auto-grading in progress... Please refresh in a few moments.
              </Alert>
              <LinearProgress sx={{ mt: 1 }} />
            </Box>
          )}

          {submission.gradingStatus === 'FAILED' && (
            <Alert severity="error" sx={{ mt: 2 }}>
              Auto-grading failed. Your instructor has been notified and will grade manually.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Feedback */}
      {submission.autoGradeFeedback && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Feedback
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50' }}>
              <ReactMarkdown>{submission.autoGradeFeedback}</ReactMarkdown>
            </Paper>
          </CardContent>
        </Card>
      )}

      {/* Detailed Results by Rubric */}
      {results.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Detailed Results
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {results.map((result, index) => (
              <Box key={result.id} sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {result.passed ? (
                      <CheckIcon color="success" fontSize="small" />
                    ) : (
                      <CancelIcon color="error" fontSize="small" />
                    )}
                    <Typography variant="subtitle1" fontWeight="bold">
                      {result.rubricName}
                    </Typography>
                    <Chip label={result.rubricType} size="small" variant="outlined" />
                  </Box>
                  <Typography variant="h6" color={result.passed ? 'success.main' : 'error.main'}>
                    {result.score.toFixed(1)} / {result.maxScore}
                  </Typography>
                </Box>

                {result.feedback && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1, ml: 4 }}>
                    {result.feedback}
                  </Typography>
                )}

                {/* Test Cases */}
                {result.testCases && result.testCases.length > 0 && (
                  <List dense sx={{ ml: 2 }}>
                    {result.testCases.map((testCase: any) => (
                      <ListItem key={testCase.id} disablePadding>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body2">{testCase.name}</Typography>
                              {testCase.isHidden && (
                                <Chip label="Hidden Test" size="small" variant="outlined" />
                              )}
                            </Box>
                          }
                          secondary={testCase.description}
                        />
                      </ListItem>
                    ))}
                  </List>
                )}

                {/* Execution Details & Console Output */}
                {result.executionDetails && (
                  <Accordion sx={{ mt: 2, ml: 4 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TerminalIcon fontSize="small" />
                        <Typography variant="body2" fontWeight="medium">
                          Execution Details
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      {/* Console Output */}
                      {(result.executionDetails.stdout || result.executionDetails.stderr) && (
                        <Box sx={{ mb: 2 }}>
                          {result.executionDetails.stdout && (
                            <Box sx={{ mb: 1 }}>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Standard Output:
                              </Typography>
                              <Paper
                                elevation={0}
                                sx={{
                                  p: 1.5,
                                  bgcolor: 'grey.900',
                                  color: 'success.light',
                                  fontFamily: 'monospace',
                                  fontSize: '0.75rem',
                                  borderRadius: 1,
                                  maxHeight: 300,
                                  overflow: 'auto',
                                }}
                              >
                                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                                  {result.executionDetails.stdout}
                                </pre>
                              </Paper>
                            </Box>
                          )}
                          {result.executionDetails.stderr && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Standard Error:
                              </Typography>
                              <Paper
                                elevation={0}
                                sx={{
                                  p: 1.5,
                                  bgcolor: 'grey.900',
                                  color: 'error.light',
                                  fontFamily: 'monospace',
                                  fontSize: '0.75rem',
                                  borderRadius: 1,
                                  maxHeight: 300,
                                  overflow: 'auto',
                                }}
                              >
                                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                                  {result.executionDetails.stderr}
                                </pre>
                              </Paper>
                            </Box>
                          )}
                        </Box>
                      )}

                      {/* Test Results Details */}
                      {result.executionDetails.testResults && (
                        <Box>
                          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                            Test Results:
                          </Typography>
                          {result.executionDetails.testResults.map((test: any, idx: number) => (
                            <Paper
                              key={idx}
                              elevation={0}
                              sx={{
                                p: 1.5,
                                mb: 1,
                                bgcolor: test.passed ? 'success.50' : 'error.50',
                                borderLeft: 3,
                                borderColor: test.passed ? 'success.main' : 'error.main',
                              }}
                            >
                              <Typography variant="body2" fontWeight="bold">
                                {test.passed ? '✓' : '✗'} {test.testName}
                              </Typography>
                              {test.expected && (
                                <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                  Expected: {test.expected}
                                </Typography>
                              )}
                              {test.actual && (
                                <Typography variant="caption" display="block">
                                  Actual: {test.actual}
                                </Typography>
                              )}
                            </Paper>
                          ))}
                        </Box>
                      )}

                      {/* Other Execution Info */}
                      {result.executionDetails.executionTime && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                          Execution time: {result.executionDetails.executionTime}ms
                        </Typography>
                      )}
                      {result.executionDetails.exitCode !== undefined && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Exit code: {result.executionDetails.exitCode}
                        </Typography>
                      )}
                    </AccordionDetails>
                  </Accordion>
                )}

                {index < results.length - 1 && <Divider sx={{ mt: 2 }} />}
              </Box>
            ))}
          </CardContent>
        </Card>
      )}

      {results.length === 0 && submission.gradingStatus === 'COMPLETED' && (
        <Alert severity="info">
          No detailed results available. Your assignment may have been graded manually.
        </Alert>
      )}

      {submission.gradingStatus === 'PENDING' && results.length === 0 && (
        <Alert severity="info">
          Auto-grading has not been triggered yet. Results will appear here once grading is complete.
        </Alert>
      )}
    </Box>
  );
};

export default GradingResults;
