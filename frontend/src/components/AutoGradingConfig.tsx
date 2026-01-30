import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Button,
  Switch,
  FormControl,
  FormLabel,
  Select,
  MenuItem,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Paper,
  IconButton,
  Tab,
  Tabs,
  Alert,
  CircularProgress,
  Chip,
  Grid,
  Typography
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Download as DownloadIcon,
  Upload as UploadIcon
} from '@mui/icons-material';

interface GradingConfig {
  assignmentId: string;
  autoGradingEnabled: boolean;
  language?: string;
  referenceCode?: string;
  referenceRepo?: string;
  testCases?: TestCase[];
  gradingRubrics?: GradingRubricConfig[];
  timeoutMs?: number;
  generateBoundaryTests?: boolean;
  generateCounterexamples?: boolean;
}

interface TestCase {
  name: string;
  input: any;
  expectedOutput?: any;
  description?: string;
  timeout?: number;
  weight?: number;
  isHidden?: boolean;
}

interface GradingRubricConfig {
  id?: string;
  name: string;
  type: 'TEST_SUITE' | 'OUTPUT_MATCH' | 'CODE_ANALYSIS' | 'MANUAL';
  description?: string;
  weight: number;
  maxScore: number;
  testCases: TestCase[];
}

interface AutoGradingConfigProps {
  assignmentId: string;
  onSave?: (config: GradingConfig) => void;
  readOnly?: boolean;
}

const AutoGradingConfig: React.FC<AutoGradingConfigProps> = ({
  assignmentId,
  onSave,
  readOnly = false
}) => {
  const [config, setConfig] = useState<GradingConfig>({
    assignmentId,
    autoGradingEnabled: false
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [openRubricDialog, setOpenRubricDialog] = useState(false);
  const [openTestCaseDialog, setOpenTestCaseDialog] = useState(false);
  const [selectedRubricId, setSelectedRubricId] = useState<string | null>(null);
  const [newRubric, setNewRubric] = useState<GradingRubricConfig>({
    name: '',
    type: 'TEST_SUITE',
    weight: 1,
    maxScore: 100,
    testCases: []
  });
  const [newTestCase, setNewTestCase] = useState<TestCase>({
    name: '',
    input: {},
    expectedOutput: undefined
  });

  // Fetch configuration on mount
  useEffect(() => {
    fetchConfig();
  }, [assignmentId]);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/assignments/${assignmentId}/grading-config`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConfig(data.config);
      } else if (response.status === 404) {
        // Assignment not found, use defaults
        setConfig({
          assignmentId,
          autoGradingEnabled: false
        });
      } else {
        setError('Failed to fetch grading configuration');
      }
    } catch (err) {
      setError('Error loading configuration');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    try {
      setSaving(true);
      setError(null);

      // Validate configuration
      const validation = await fetch(
        `/api/assignments/${assignmentId}/grading-config/validate`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(config)
        }
      );

      const validationResult = await validation.json();
      if (!validationResult.valid) {
        setError(`Configuration errors: ${validationResult.errors.join(', ')}`);
        return;
      }

      // Save configuration
      const response = await fetch(
        `/api/assignments/${assignmentId}/grading-config`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(config)
        }
      );

      if (response.ok) {
        const data = await response.json();
        setConfig(data.config);
        setSuccess('Configuration saved successfully');
        if (onSave) {
          onSave(data.config);
        }
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError('Failed to save configuration');
      }
    } catch (err) {
      setError('Error saving configuration');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAutoGrading = async (enabled: boolean) => {
    try {
      setSaving(true);
      const response = await fetch(
        `/api/assignments/${assignmentId}/grading-config/toggle`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ enabled })
        }
      );

      if (response.ok) {
        setConfig({ ...config, autoGradingEnabled: enabled });
        setSuccess(`Auto-grading ${enabled ? 'enabled' : 'disabled'}`);
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError('Failed to toggle auto-grading');
      }
    } catch (err) {
      setError('Error toggling auto-grading');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddRubric = async () => {
    try {
      setSaving(true);
      const response = await fetch(
        `/api/assignments/${assignmentId}/grading-config/rubrics`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(newRubric)
        }
      );

      if (response.ok) {
        // Refresh config
        await fetchConfig();
        setNewRubric({
          name: '',
          type: 'TEST_SUITE',
          weight: 1,
          maxScore: 100,
          testCases: []
        });
        setOpenRubricDialog(false);
        setSuccess('Rubric created successfully');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError('Failed to create rubric');
      }
    } catch (err) {
      setError('Error creating rubric');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleAddTestCase = async () => {
    if (!selectedRubricId) return;

    try {
      setSaving(true);
      const response = await fetch(
        `/api/grading-config/rubrics/${selectedRubricId}/test-cases`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ testCases: [newTestCase] })
        }
      );

      if (response.ok) {
        await fetchConfig();
        setNewTestCase({
          name: '',
          input: {},
          expectedOutput: undefined
        });
        setOpenTestCaseDialog(false);
        setSuccess('Test case added successfully');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError('Failed to add test case');
      }
    } catch (err) {
      setError('Error adding test case');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRubric = async (rubricId: string) => {
    if (!window.confirm('Delete this rubric?')) return;

    try {
      setSaving(true);
      const response = await fetch(`/api/grading-config/rubrics/${rubricId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchConfig();
        setSuccess('Rubric deleted successfully');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError('Failed to delete rubric');
      }
    } catch (err) {
      setError('Error deleting rubric');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTestCase = async (testCaseId: string) => {
    if (!window.confirm('Delete this test case?')) return;

    try {
      setSaving(true);
      const response = await fetch(`/api/grading-config/test-cases/${testCaseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchConfig();
        setSuccess('Test case deleted successfully');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError('Failed to delete test case');
      }
    } catch (err) {
      setError('Error deleting test case');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleExportConfig = async () => {
    try {
      const response = await fetch(
        `/api/assignments/${assignmentId}/grading-config/export`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Download as JSON file
        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/json;charset=utf-8,' + encodeURIComponent(data.config));
        element.setAttribute('download', `assignment-${assignmentId}-grading-config.json`);
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
      } else {
        setError('Failed to export configuration');
      }
    } catch (err) {
      setError('Error exporting configuration');
      console.error(err);
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Card>
      <CardHeader
        title="Auto-Grading Configuration"
        subheader="Configure automatic grading for this assignment"
        action={
          !readOnly && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                startIcon={<DownloadIcon />}
                onClick={handleExportConfig}
                variant="outlined"
              >
                Export
              </Button>
              <Button
                onClick={handleSaveConfig}
                variant="contained"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </Box>
          )
        }
      />

      <CardContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {/* Enable/Disable Auto-Grading */}
        <Box sx={{ mb: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
          <FormControl fullWidth>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <FormLabel>Enable Auto-Grading</FormLabel>
              <Switch
                checked={config.autoGradingEnabled}
                onChange={(e) => handleToggleAutoGrading(e.target.checked)}
                disabled={readOnly || saving}
              />
            </Box>
          </FormControl>
        </Box>

        {config.autoGradingEnabled && (
          <>
            {/* Basic Settings */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>Basic Settings</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <FormLabel>Programming Language</FormLabel>
                    <Select
                      value={config.language || ''}
                      onChange={(e) => setConfig({ ...config, language: e.target.value })}
                      disabled={readOnly}
                      sx={{ mt: 1 }}
                    >
                      <MenuItem value="javascript">JavaScript</MenuItem>
                      <MenuItem value="typescript">TypeScript</MenuItem>
                      <MenuItem value="python">Python</MenuItem>
                      <MenuItem value="java">Java</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Timeout (ms)"
                    type="number"
                    value={config.timeoutMs || 60000}
                    onChange={(e) => setConfig({ ...config, timeoutMs: parseInt(e.target.value) })}
                    disabled={readOnly}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Reference Repository URL"
                    placeholder="https://github.com/..."
                    value={config.referenceRepo || ''}
                    onChange={(e) => setConfig({ ...config, referenceRepo: e.target.value })}
                    disabled={readOnly}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Reference Code"
                    multiline
                    rows={4}
                    value={config.referenceCode || ''}
                    onChange={(e) => setConfig({ ...config, referenceCode: e.target.value })}
                    disabled={readOnly}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Rubrics Tab */}
            <Box>
              <Tabs value={tabValue} onChange={(e, value) => setTabValue(value)}>
                <Tab label={`Rubrics (${config.gradingRubrics?.length || 0})`} />
              </Tabs>

              <Box sx={{ mt: 2 }}>
                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1">Grading Rubrics</Typography>
                  {!readOnly && (
                    <Button
                      startIcon={<AddIcon />}
                      onClick={() => setOpenRubricDialog(true)}
                      variant="outlined"
                      size="small"
                    >
                      Add Rubric
                    </Button>
                  )}
                </Box>

                {config.gradingRubrics && config.gradingRubrics.length > 0 ? (
                  <TableContainer component={Paper} variant="outlined">
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'primary.light' }}>
                          <TableCell>Name</TableCell>
                          <TableCell>Type</TableCell>
                          <TableCell align="right">Weight</TableCell>
                          <TableCell align="right">Max Score</TableCell>
                          <TableCell align="right">Tests</TableCell>
                          {!readOnly && <TableCell align="right">Actions</TableCell>}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {config.gradingRubrics.map((rubric, idx) => (
                          <React.Fragment key={idx}>
                            <TableRow>
                              <TableCell>{rubric.name}</TableCell>
                              <TableCell><Chip label={rubric.type} size="small" /></TableCell>
                              <TableCell align="right">{rubric.weight.toFixed(2)}</TableCell>
                              <TableCell align="right">{rubric.maxScore}</TableCell>
                              <TableCell align="right">{rubric.testCases.length}</TableCell>
                              {!readOnly && (
                                <TableCell align="right">
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      setSelectedRubricId(rubric.id || '');
                                      setOpenTestCaseDialog(true);
                                    }}
                                  >
                                    <AddIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => rubric.id && handleDeleteRubric(rubric.id)}
                                    color="error"
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </TableCell>
                              )}
                            </TableRow>

                            {/* Test Cases for this rubric */}
                            {rubric.testCases.map((testCase, tcIdx) => (
                              <TableRow key={`${idx}-${tcIdx}`} sx={{ bgcolor: 'action.hover' }}>
                                <TableCell colSpan={!readOnly ? 6 : 5} sx={{ pl: 4 }}>
                                  <Box sx={{ py: 1 }}>
                                    <Typography variant="body2">
                                      <strong>{testCase.name}</strong> | Input: {JSON.stringify(testCase.input).substring(0, 40)}...
                                    </Typography>
                                    {!readOnly && (
                                      <Button
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                          // This would need a proper testCase ID from backend
                                          console.log('Delete test case implementation needed');
                                        }}
                                      >
                                        Delete
                                      </Button>
                                    )}
                                  </Box>
                                </TableCell>
                              </TableRow>
                            ))}
                          </React.Fragment>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Alert>No rubrics configured. Add at least one to enable auto-grading.</Alert>
                )}
              </Box>
            </Box>
          </>
        )}
      </CardContent>

      {/* Rubric Dialog */}
      <Dialog open={openRubricDialog} onClose={() => setOpenRubricDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Grading Rubric</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Rubric Name"
              value={newRubric.name}
              onChange={(e) => setNewRubric({ ...newRubric, name: e.target.value })}
            />

            <FormControl fullWidth>
              <FormLabel>Type</FormLabel>
              <Select
                value={newRubric.type}
                onChange={(e) => setNewRubric({ ...newRubric, type: e.target.value as any })}
              >
                <MenuItem value="TEST_SUITE">Test Suite</MenuItem>
                <MenuItem value="OUTPUT_MATCH">Output Match</MenuItem>
                <MenuItem value="CODE_ANALYSIS">Code Analysis</MenuItem>
                <MenuItem value="MANUAL">Manual</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Weight (0-1)"
              type="number"
              inputProps={{ step: 0.01, min: 0, max: 1 }}
              value={newRubric.weight}
              onChange={(e) => setNewRubric({ ...newRubric, weight: parseFloat(e.target.value) })}
            />

            <TextField
              fullWidth
              label="Max Score"
              type="number"
              value={newRubric.maxScore}
              onChange={(e) => setNewRubric({ ...newRubric, maxScore: parseFloat(e.target.value) })}
            />

            <TextField
              fullWidth
              label="Description"
              multiline
              rows={2}
              value={newRubric.description || ''}
              onChange={(e) => setNewRubric({ ...newRubric, description: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRubricDialog(false)}>Cancel</Button>
          <Button onClick={handleAddRubric} variant="contained" disabled={!newRubric.name || saving}>
            Add Rubric
          </Button>
        </DialogActions>
      </Dialog>

      {/* Test Case Dialog */}
      <Dialog open={openTestCaseDialog} onClose={() => setOpenTestCaseDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Test Case</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Test Name"
              value={newTestCase.name}
              onChange={(e) => setNewTestCase({ ...newTestCase, name: e.target.value })}
            />

            <TextField
              fullWidth
              label="Input (JSON)"
              multiline
              rows={3}
              value={JSON.stringify(newTestCase.input, null, 2)}
              onChange={(e) => {
                try {
                  setNewTestCase({ ...newTestCase, input: JSON.parse(e.target.value) });
                } catch {
                  // Invalid JSON
                }
              }}
            />

            <TextField
              fullWidth
              label="Expected Output (JSON)"
              multiline
              rows={3}
              value={JSON.stringify(newTestCase.expectedOutput || {})}
              onChange={(e) => {
                try {
                  setNewTestCase({ ...newTestCase, expectedOutput: JSON.parse(e.target.value) });
                } catch {
                  // Invalid JSON
                }
              }}
            />

            <TextField
              fullWidth
              label="Description"
              value={newTestCase.description || ''}
              onChange={(e) => setNewTestCase({ ...newTestCase, description: e.target.value })}
            />

            <TextField
              fullWidth
              label="Timeout (ms)"
              type="number"
              value={newTestCase.timeout || 5000}
              onChange={(e) => setNewTestCase({ ...newTestCase, timeout: parseInt(e.target.value) })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTestCaseDialog(false)}>Cancel</Button>
          <Button onClick={handleAddTestCase} variant="contained" disabled={!newTestCase.name || saving}>
            Add Test Case
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
};

export default AutoGradingConfig;
