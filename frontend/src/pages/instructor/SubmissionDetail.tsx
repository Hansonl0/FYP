import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Chip,
  Card,
  CardContent,
  Divider,
  Grid,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Code as CodeIcon,
  GitHub as GitHubIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  ExpandMore as ExpandMoreIcon,
  ContentCopy as CopyIcon,
  Terminal as TerminalIcon,
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import api from '../../services/api';

export default function SubmissionDetail() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState<any>(null);
  const [gradingResults, setGradingResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [grading, setGrading] = useState(false);
  const [success, setSuccess] = useState('');
  const [triggeringAutoGrade, setTriggeringAutoGrade] = useState(false);
  const [viewingOutput, setViewingOutput] = useState(false);
  const [outputVisible, setOutputVisible] = useState(false);

  // Grading form
  const [grade, setGrade] = useState<number | ''>('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchSubmission();
    fetchGradingResults();
  }, [submissionId]);

  const fetchSubmission = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/assignments/submissions/${submissionId}`);
      setSubmission(response.data.submission);
      
      // Pre-fill form if already graded
      if (response.data.submission.grade !== null && response.data.submission.grade !== undefined) {
        setGrade(response.data.submission.grade);
      }
      if (response.data.submission.feedback) {
        setFeedback(response.data.submission.feedback);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load submission');
    } finally {
      setLoading(false);
    }
  };

  const fetchGradingResults = async () => {
    try {
      const response = await api.get(`/submissions/${submissionId}/grading-results`);
      setGradingResults(response.data.results || []);
    } catch (err: any) {
      console.error('Failed to fetch grading results:', err);
    }
  };

  const handleGradeSubmit = async () => {
    if (grade === '' || grade < 0 || grade > 100) {
      setError('Please enter a valid grade between 0 and 100');
      return;
    }

    setGrading(true);
    setError('');
    setSuccess('');

    try {
      await api.put(`/assignments/submissions/${submissionId}/grade`, {
        grade: Number(grade),
        feedback,
      });

      setSuccess('✓ Grade saved successfully!');
      
      // Refresh submission data
      setTimeout(() => {
        fetchSubmission();
        setSuccess('');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save grade');
    } finally {
      setGrading(false);
    }
  };

  const handleTriggerAutoGrade = async () => {
    setTriggeringAutoGrade(true);
    setError('');
    setSuccess('');

    try {
      await api.post(`/submissions/${submissionId}/grade-auto`);
      setSuccess('✓ Auto-grading started! Results will appear shortly.');
      
      // Refresh after 3 seconds
      setTimeout(() => {
        fetchSubmission();
        fetchGradingResults();
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to trigger auto-grading');
    } finally {
      setTriggeringAutoGrade(false);
    }
  };

  const handleCopyCode = () => {
    if (submission?.fileContent) {
      navigator.clipboard.writeText(submission.fileContent);
      setSuccess('✓ Code copied to clipboard');
      setTimeout(() => setSuccess(''), 2000);
    }
  };

  const handleViewOutput = async () => {
    setViewingOutput(true);
    setError('');
    setSuccess('');

    try {
      await api.post(`/submissions/${submissionId}/view-output`);
      setSuccess('✓ Code execution started! Output will appear shortly.');
      setOutputVisible(true);
      
      // Refresh submission to get output
      setTimeout(() => {
        fetchSubmission();
      }, 3000);
    } catch (err: any) {
      const errorData = err.response?.data;
      if (errorData?.message) {
        // Detailed error message with instructions
        setError(errorData.message);
      } else {
        setError(errorData?.error || 'Failed to execute code');
      }
    } finally {
      setViewingOutput(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!submission) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Submission not found</Alert>
        <Button onClick={() => navigate(-1)} sx={{ mt: 2 }} startIcon={<ArrowBackIcon />}>
          Go Back
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton onClick={() => navigate(-1)}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography variant="h4">
            Submission Details
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Review and grade student submission
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column - Submission Info & Code */}
        <Grid item xs={12} md={8}>
          {/* Student & Assignment Info */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <PersonIcon color="primary" />
                    <Typography variant="subtitle2">Student</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                    {submission.student?.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {submission.student?.username} • {submission.student?.email}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <AssignmentIcon color="primary" />
                    <Typography variant="subtitle2">Assignment</Typography>
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                    {submission.assignment?.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Submitted: {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : 'N/A'}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Chip
                  label={`Status: ${submission.status}`}
                  color={submission.status === 'GRADED' ? 'success' : 'primary'}
                  size="small"
                />
                {submission.submissionType && (
                  <Chip
                    label={`Type: ${submission.submissionType.replace('_', ' ')}`}
                    variant="outlined"
                    size="small"
                  />
                )}
                {submission.fileLanguage && (
                  <Chip
                    label={submission.fileLanguage}
                    variant="outlined"
                    size="small"
                  />
                )}
              </Box>
            </CardContent>
          </Card>

          {/* Submitted Code */}
          {submission.fileContent && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CodeIcon />
                    <Typography variant="h6">
                      Submitted Code
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    startIcon={<CopyIcon />}
                    onClick={handleCopyCode}
                  >
                    Copy
                  </Button>
                </Box>

                {submission.fileName && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    File: {submission.fileName}
                  </Typography>
                )}

                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    bgcolor: 'grey.900',
                    color: 'grey.100',
                    borderRadius: 1,
                    maxHeight: 500,
                    overflow: 'auto',
                    fontFamily: 'monospace',
                    fontSize: '0.875rem',
                  }}
                >
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {submission.fileContent}
                  </pre>
                </Paper>
              </CardContent>
            </Card>
          )}

          {/* GitHub Link */}
          {submission.repoUrl && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <GitHubIcon />
                  <Typography variant="h6">Repository</Typography>
                </Box>
                <Button
                  variant="outlined"
                  startIcon={<GitHubIcon />}
                  href={submission.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on GitHub
                </Button>
              </CardContent>
            </Card>
          )}

          {/* View Output for Manual Grading */}
          {submission.repoUrl && (
            <Card sx={{ mb: 3, borderLeft: 4, borderColor: 'secondary.main' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TerminalIcon color="secondary" />
                      Code Execution Preview
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Run the code once to see output (for manual grading assistance)
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleViewOutput}
                    disabled={viewingOutput}
                    startIcon={viewingOutput ? <CircularProgress size={20} /> : <TerminalIcon />}
                  >
                    {viewingOutput ? 'Running...' : 'View Output'}
                  </Button>
                </Box>
                {outputVisible && submission.autoGradeFeedback?.includes('View Only') && (
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, mt: 2 }}>
                    <ReactMarkdown>{submission.autoGradeFeedback}</ReactMarkdown>
                  </Paper>
                )}
              </CardContent>
            </Card>
          )}

          {/* Auto-Grading Results */}
          {submission.autoGradeFeedback && !submission.autoGradeFeedback.includes('View Only') ? (
            <Card sx={{ mb: 3, borderLeft: 4, borderColor: 'info.main' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AssignmentIcon color="info" />
                      Auto-Grading Results
                    </Typography>
                    <Chip
                      label={`Score: ${submission.autoGradeScore?.toFixed(1)}%`}
                      color="info"
                      size="small"
                    />
                    {submission.gradingStatus && (
                      <Chip
                        label={submission.gradingStatus}
                        size="small"
                        sx={{ ml: 1 }}
                        color={submission.gradingStatus === 'COMPLETED' ? 'success' : 'warning'}
                      />
                    )}
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    color="info"
                    onClick={handleTriggerAutoGrade}
                    disabled={triggeringAutoGrade}
                    startIcon={triggeringAutoGrade ? <CircularProgress size={16} /> : <SaveIcon />}
                  >
                    {triggeringAutoGrade ? 'Re-grading...' : 'Re-run Auto-Grade'}
                  </Button>
                </Box>
                <Paper elevation={0} sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <ReactMarkdown>{submission.autoGradeFeedback}</ReactMarkdown>
                </Paper>
              </CardContent>
            </Card>
          ) : submission.assignment?.autoGradingEnabled ? (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AssignmentIcon />
                  Auto-Grading
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  This submission has not been auto-graded yet.
                </Typography>
                <Button
                  variant="contained"
                  color="info"
                  onClick={handleTriggerAutoGrade}
                  disabled={triggeringAutoGrade}
                  startIcon={triggeringAutoGrade ? <CircularProgress size={20} /> : <SaveIcon />}
                >
                  {triggeringAutoGrade ? 'Starting...' : 'Run Auto-Grade'}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {/* Detailed Grading Results with Console Output */}
          {gradingResults.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Detailed Test Results
                </Typography>
                <Divider sx={{ mb: 2 }} />

                {gradingResults.map((result, index) => (
                  <Box key={result.id} sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Box>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {result.rubricName}
                        </Typography>
                        <Chip 
                          label={result.rubricType} 
                          size="small" 
                          variant="outlined" 
                          sx={{ mr: 1 }}
                        />
                        <Chip
                          label={result.passed ? 'Passed' : 'Failed'}
                          size="small"
                          color={result.passed ? 'success' : 'error'}
                        />
                      </Box>
                      <Typography variant="h6" color={result.passed ? 'success.main' : 'error.main'}>
                        {result.score.toFixed(1)} / {result.maxScore}
                      </Typography>
                    </Box>

                    {result.feedback && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {result.feedback}
                      </Typography>
                    )}

                    {/* Execution Details */}
                    {result.executionDetails && (
                      <Accordion>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TerminalIcon fontSize="small" />
                            <Typography variant="body2" fontWeight="medium">
                              Execution Details & Console Output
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

                    {index < gradingResults.length - 1 && <Divider sx={{ mt: 2 }} />}
                  </Box>
                ))}
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Right Column - Grading Form */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: 'sticky', top: 24 }}>
            <Typography variant="h6" gutterBottom>
              Manual Grading
            </Typography>

            <Divider sx={{ mb: 3 }} />

            <TextField
              label="Grade"
              type="number"
              value={grade}
              onChange={(e) => setGrade(e.target.value ? Number(e.target.value) : '')}
              fullWidth
              required
              sx={{ mb: 3 }}
              helperText="Enter a score from 0 to 100"
              inputProps={{ min: 0, max: 100, step: 0.5 }}
              disabled={grading}
            />

            <TextField
              label="Feedback (optional)"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              multiline
              rows={8}
              fullWidth
              sx={{ mb: 3 }}
              placeholder="Provide feedback for the student..."
              disabled={grading}
            />

            <Button
              variant="contained"
              fullWidth
              startIcon={grading ? <CircularProgress size={20} /> : <SaveIcon />}
              onClick={handleGradeSubmit}
              disabled={grading || grade === ''}
            >
              {grading ? 'Saving...' : submission.status === 'GRADED' ? 'Update Grade' : 'Save Grade'}
            </Button>

            {submission.gradedAt && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>
                Last graded: {new Date(submission.gradedAt).toLocaleString()}
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
