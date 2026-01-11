import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Chip,
  Alert,
  Switch,
  FormControlLabel,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  PlayArrow as PlayIcon,
} from '@mui/icons-material';
import api from '../../services/api';

interface TestCase {
  id?: string;
  name: string;
  description?: string;
  expectedOutput: string;
  timeout?: number;
  weight?: number;
  isHidden?: boolean;
}

interface Rubric {
  id?: string;
  type: string;
  name: string;
  description?: string;
  weight: number;
  maxScore: number;
  testCases?: TestCase[];
}

const RubricBuilder: React.FC = () => {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const navigate = useNavigate();

  const [rubrics, setRubrics] = useState<Rubric[]>([]);
  const [assignment, setAssignment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Dialog states
  const [rubricDialogOpen, setRubricDialogOpen] = useState(false);
  const [testCaseDialogOpen, setTestCaseDialogOpen] = useState(false);
  const [currentRubric, setCurrentRubric] = useState<Rubric | null>(null);
  const [currentTestCase, setCurrentTestCase] = useState<TestCase | null>(null);
  const [selectedRubricForTest, setSelectedRubricForTest] = useState<string>('');

  // Form state
  const [rubricForm, setRubricForm] = useState<Rubric>({
    type: 'OUTPUT_MATCH',
    name: '',
    description: '',
    weight: 0.5,
    maxScore: 100,
    testCases: [],
  });

  const [testCaseForm, setTestCaseForm] = useState<TestCase>({
    name: '',
    description: '',
    expectedOutput: '',
    timeout: 5000,
    weight: 1.0,
    isHidden: false,
  });

  const [autoGradingEnabled, setAutoGradingEnabled] = useState(false);

  useEffect(() => {
    fetchData();
  }, [assignmentId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch assignment details
      const assignmentRes = await api.get(`/assignments/${assignmentId}`);
      setAssignment(assignmentRes.data.assignment);
      setAutoGradingEnabled(assignmentRes.data.assignment.autoGradingEnabled || false);

      // Fetch rubrics
      const rubricsRes = await api.get(`/assignments/${assignmentId}/rubrics`);
      setRubrics(rubricsRes.data.rubrics || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAutoGrading = async () => {
    try {
      await api.put(`/assignments/${assignmentId}/auto-grading`, {
        enabled: !autoGradingEnabled,
      });
      setAutoGradingEnabled(!autoGradingEnabled);
      setSuccess(`Auto-grading ${!autoGradingEnabled ? 'enabled' : 'disabled'}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to toggle auto-grading');
    }
  };

  const handleCreateRubric = async () => {
    try {
      await api.post(`/assignments/${assignmentId}/rubrics`, rubricForm);
      setSuccess('Rubric created successfully');
      setRubricDialogOpen(false);
      resetRubricForm();
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create rubric');
    }
  };

  const handleDeleteRubric = async (rubricId: string) => {
    if (!confirm('Delete this rubric? This will delete all test cases.')) return;

    try {
      await api.delete(`/rubrics/${rubricId}`);
      setSuccess('Rubric deleted');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete rubric');
    }
  };

  const handleCreateTestCase = async () => {
    try {
      await api.post(`/rubrics/${selectedRubricForTest}/test-cases`, testCaseForm);
      setSuccess('Test case added');
      setTestCaseDialogOpen(false);
      resetTestCaseForm();
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create test case');
    }
  };

  const handleDeleteTestCase = async (testCaseId: string) => {
    if (!confirm('Delete this test case?')) return;

    try {
      await api.delete(`/test-cases/${testCaseId}`);
      setSuccess('Test case deleted');
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete test case');
    }
  };

  const resetRubricForm = () => {
    setRubricForm({
      type: 'OUTPUT_MATCH',
      name: '',
      description: '',
      weight: 0.5,
      maxScore: 100,
      testCases: [],
    });
  };

  const resetTestCaseForm = () => {
    setTestCaseForm({
      name: '',
      description: '',
      expectedOutput: '',
      timeout: 5000,
      weight: 1.0,
      isHidden: false,
    });
  };

  const openAddTestCaseDialog = (rubricId: string) => {
    setSelectedRubricForTest(rubricId);
    setTestCaseDialogOpen(true);
  };

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">Auto-Grading Setup</Typography>
        <Button variant="outlined" onClick={() => navigate(-1)}>
          Back to Assignment
        </Button>
      </Box>

      {assignment && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6">{assignment.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {assignment.description}
            </Typography>
            <FormControlLabel
              control={
                <Switch checked={autoGradingEnabled} onChange={handleToggleAutoGrading} />
              }
              label={autoGradingEnabled ? 'Auto-Grading Enabled' : 'Auto-Grading Disabled'}
              sx={{ mt: 2 }}
            />
          </CardContent>
        </Card>
      )}

      {/* Alerts */}
      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {/* Add Rubric Button */}
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => setRubricDialogOpen(true)}
        sx={{ mb: 3 }}
      >
        Add Grading Rubric
      </Button>

      {/* Rubrics List */}
      {rubrics.length === 0 ? (
        <Alert severity="info">
          No rubrics configured. Add a rubric to enable auto-grading.
        </Alert>
      ) : (
        rubrics.map((rubric) => (
          <Card key={rubric.id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <Box>
                  <Typography variant="h6">{rubric.name}</Typography>
                  <Box sx={{ mt: 1 }}>
                    <Chip label={rubric.type} size="small" sx={{ mr: 1 }} />
                    <Chip label={`Weight: ${rubric.weight}`} size="small" sx={{ mr: 1 }} />
                    <Chip label={`Max: ${rubric.maxScore} pts`} size="small" />
                  </Box>
                  {rubric.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {rubric.description}
                    </Typography>
                  )}
                </Box>
                <Box>
                  <IconButton size="small" onClick={() => handleDeleteRubric(rubric.id!)}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Test Cases */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1">
                  Test Cases ({rubric.testCases?.length || 0})
                </Typography>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => openAddTestCaseDialog(rubric.id!)}
                >
                  Add Test
                </Button>
              </Box>

              {rubric.testCases && rubric.testCases.length > 0 ? (
                <List dense>
                  {rubric.testCases.map((testCase) => (
                    <ListItem
                      key={testCase.id}
                      secondaryAction={
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => handleDeleteTestCase(testCase.id!)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={testCase.name}
                        secondary={
                          <>
                            {testCase.description && <>{testCase.description} • </>}
                            Timeout: {testCase.timeout}ms • Weight: {testCase.weight}
                            {testCase.isHidden && ' • Hidden'}
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No test cases added yet
                </Typography>
              )}
            </CardContent>
          </Card>
        ))
      )}

      {/* Create Rubric Dialog */}
      <Dialog open={rubricDialogOpen} onClose={() => setRubricDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Grading Rubric</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Rubric Type</InputLabel>
              <Select
                value={rubricForm.type}
                label="Rubric Type"
                onChange={(e) => setRubricForm({ ...rubricForm, type: e.target.value })}
              >
                <MenuItem value="OUTPUT_MATCH">Output Matching</MenuItem>
                <MenuItem value="TEST_SUITE">Test Suite (Coming Soon)</MenuItem>
                <MenuItem value="CODE_ANALYSIS">Code Analysis (Coming Soon)</MenuItem>
                <MenuItem value="MANUAL">Manual Grading</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Rubric Name"
              fullWidth
              value={rubricForm.name}
              onChange={(e) => setRubricForm({ ...rubricForm, name: e.target.value })}
              placeholder="e.g., Output Correctness"
            />

            <TextField
              label="Description (Optional)"
              fullWidth
              multiline
              rows={2}
              value={rubricForm.description}
              onChange={(e) => setRubricForm({ ...rubricForm, description: e.target.value })}
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Weight (0-1)"
                type="number"
                inputProps={{ min: 0, max: 1, step: 0.1 }}
                value={rubricForm.weight}
                onChange={(e) => setRubricForm({ ...rubricForm, weight: parseFloat(e.target.value) })}
                fullWidth
              />
              <TextField
                label="Max Score"
                type="number"
                value={rubricForm.maxScore}
                onChange={(e) => setRubricForm({ ...rubricForm, maxScore: parseFloat(e.target.value) })}
                fullWidth
              />
            </Box>

            <Alert severity="info">
              Add test cases after creating the rubric.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRubricDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateRubric}
            disabled={!rubricForm.name || !rubricForm.type}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Test Case Dialog */}
      <Dialog open={testCaseDialogOpen} onClose={() => setTestCaseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Test Case</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Test Name"
              fullWidth
              value={testCaseForm.name}
              onChange={(e) => setTestCaseForm({ ...testCaseForm, name: e.target.value })}
              placeholder="e.g., Test 5-row triangle"
            />

            <TextField
              label="Description (Optional)"
              fullWidth
              value={testCaseForm.description}
              onChange={(e) => setTestCaseForm({ ...testCaseForm, description: e.target.value })}
            />

            <TextField
              label="Expected Output"
              fullWidth
              multiline
              rows={4}
              value={testCaseForm.expectedOutput}
              onChange={(e) => setTestCaseForm({ ...testCaseForm, expectedOutput: e.target.value })}
              placeholder="Enter expected stdout output"
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Timeout (ms)"
                type="number"
                value={testCaseForm.timeout}
                onChange={(e) => setTestCaseForm({ ...testCaseForm, timeout: parseInt(e.target.value) })}
                fullWidth
              />
              <TextField
                label="Weight"
                type="number"
                inputProps={{ min: 0, step: 0.1 }}
                value={testCaseForm.weight}
                onChange={(e) => setTestCaseForm({ ...testCaseForm, weight: parseFloat(e.target.value) })}
                fullWidth
              />
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={testCaseForm.isHidden}
                  onChange={(e) => setTestCaseForm({ ...testCaseForm, isHidden: e.target.checked })}
                />
              }
              label="Hidden test (students can't see until after deadline)"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTestCaseDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreateTestCase}
            disabled={!testCaseForm.name || !testCaseForm.expectedOutput}
          >
            Add Test Case
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RubricBuilder;
