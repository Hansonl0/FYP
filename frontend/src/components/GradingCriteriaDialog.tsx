import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Divider,
  Paper,
  Chip,
  IconButton,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import api from '../services/api';

interface Criterion {
  name: string;
  description: string;
  maxScore: number;
}

interface GradingCriteriaDialogProps {
  open: boolean;
  onClose: () => void;
  assignmentId: string;
  assignmentTitle: string;
}

export default function GradingCriteriaDialog({
  open,
  onClose,
  assignmentId,
  assignmentTitle,
}: GradingCriteriaDialogProps) {
  const [criteria, setCriteria] = useState<Criterion[]>([
    { name: 'Correctness', description: 'Code produces correct output', maxScore: 40 },
    { name: 'Code Quality', description: 'Clean, readable, well-structured code', maxScore: 30 },
    { name: 'Documentation', description: 'Adequate comments and documentation', maxScore: 20 },
    { name: 'Best Practices', description: 'Follows language conventions and best practices', maxScore: 10 },
  ]);
  
  const [generalInstructions, setGeneralInstructions] = useState('');
  const [autoGradingEnabled, setAutoGradingEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (open && assignmentId) {
      fetchExistingCriteria();
    }
  }, [open, assignmentId]);

  const fetchExistingCriteria = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch assignment details
      const assignmentRes = await api.get(`/assignments/${assignmentId}`);
      setAutoGradingEnabled(assignmentRes.data.assignment.autoGradingEnabled || false);

      // Fetch existing rubrics
      const rubricsRes = await api.get(`/assignments/${assignmentId}/rubrics`);
      const existingRubrics = rubricsRes.data.rubrics || [];

      // Convert rubrics to criteria format if they exist
      if (existingRubrics.length > 0) {
        const convertedCriteria = existingRubrics.map((rubric: any) => ({
          name: rubric.name,
          description: rubric.description || '',
          maxScore: rubric.maxScore || 0,
        }));
        setCriteria(convertedCriteria);

        // Extract general instructions from first rubric's description
        if (existingRubrics[0]?.description) {
          setGeneralInstructions(existingRubrics[0].description);
        }
      }
    } catch (err: any) {
      console.error('Error fetching criteria:', err);
      // Don't show error, just use defaults
    } finally {
      setLoading(false);
    }
  };

  const handleAddCriterion = () => {
    setCriteria([...criteria, { name: '', description: '', maxScore: 10 }]);
  };

  const handleRemoveCriterion = (index: number) => {
    setCriteria(criteria.filter((_, i) => i !== index));
  };

  const handleCriterionChange = (index: number, field: keyof Criterion, value: string | number) => {
    const updated = [...criteria];
    updated[index] = { ...updated[index], [field]: value };
    setCriteria(updated);
  };

  const getTotalScore = () => {
    return criteria.reduce((sum, c) => sum + (c.maxScore || 0), 0);
  };

  const handleSave = async () => {
    // Validation
    const total = getTotalScore();
    if (total !== 100) {
      setError(`Total score must equal 100 (currently ${total})`);
      return;
    }

    if (criteria.some(c => !c.name.trim())) {
      setError('All criteria must have a name');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // Enable auto-grading if not already enabled
      if (!autoGradingEnabled) {
        await api.put(`/assignments/${assignmentId}/auto-grading`, { enabled: true });
        setAutoGradingEnabled(true);
      }

      // Delete existing rubrics first (clean slate)
      const existingRes = await api.get(`/assignments/${assignmentId}/rubrics`);
      const existingRubrics = existingRes.data.rubrics || [];
      await Promise.all(
        existingRubrics.map((r: any) => api.delete(`/rubrics/${r.id}`).catch(() => {}))
      );

      // Create new rubrics from criteria
      await Promise.all(
        criteria.map((criterion, index) =>
          api.post(`/assignments/${assignmentId}/rubrics`, {
            type: 'OUTPUT_MATCH',
            name: criterion.name,
            description: criterion.description || generalInstructions,
            weight: criterion.maxScore / 100, // Convert to weight (0-1)
            maxScore: criterion.maxScore,
            testCases: [], // Will be populated by auto-grader
          })
        )
      );

      setSuccess('✓ Grading criteria saved successfully!');
      
      setTimeout(() => {
        onClose();
        setSuccess('');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save criteria');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    if (!saving) {
      setError('');
      setSuccess('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box>
          <Typography variant="h6">Grading Criteria</Typography>
          <Typography variant="body2" color="text.secondary">
            {assignmentTitle}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 2 }} icon={<CheckCircleIcon />}>
                {success}
              </Alert>
            )}

            {/* Info Box */}
            <Alert severity="info" sx={{ mb: 3 }} icon={<InfoIcon />}>
              Define grading criteria below. The auto-grading engine will use these to evaluate submissions.
              Total must equal 100 points.
            </Alert>

            {/* Auto-Grading Status */}
            <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: autoGradingEnabled ? 'success.50' : 'grey.50' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="subtitle2">
                    Auto-Grading: {autoGradingEnabled ? 'Enabled' : 'Disabled'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {autoGradingEnabled 
                      ? 'Submissions will be automatically graded using these criteria'
                      : 'Will be enabled when you save criteria'}
                  </Typography>
                </Box>
                <Chip
                  label={autoGradingEnabled ? 'Active' : 'Inactive'}
                  color={autoGradingEnabled ? 'success' : 'default'}
                  size="small"
                />
              </Box>
            </Paper>

            {/* General Instructions */}
            <TextField
              label="General Grading Instructions (Optional)"
              multiline
              rows={3}
              fullWidth
              value={generalInstructions}
              onChange={(e) => setGeneralInstructions(e.target.value)}
              placeholder="e.g., Focus on code efficiency, proper error handling, and clear variable naming..."
              sx={{ mb: 3 }}
              helperText="These instructions will guide the auto-grading engine"
            />

            <Divider sx={{ my: 2 }} />

            {/* Criteria List */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Grading Criteria</Typography>
                <Chip
                  label={`Total: ${getTotalScore()}/100`}
                  color={getTotalScore() === 100 ? 'success' : 'warning'}
                />
              </Box>

              {criteria.map((criterion, index) => (
                <Paper key={index} variant="outlined" sx={{ p: 2, mb: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                    <Box sx={{ flex: 1 }}>
                      <TextField
                        label="Criterion Name"
                        size="small"
                        fullWidth
                        value={criterion.name}
                        onChange={(e) => handleCriterionChange(index, 'name', e.target.value)}
                        placeholder="e.g., Correctness"
                        sx={{ mb: 1 }}
                        required
                      />
                      <TextField
                        label="Description"
                        size="small"
                        fullWidth
                        multiline
                        rows={2}
                        value={criterion.description}
                        onChange={(e) => handleCriterionChange(index, 'description', e.target.value)}
                        placeholder="What should be evaluated?"
                      />
                    </Box>
                    <TextField
                      label="Points"
                      size="small"
                      type="number"
                      value={criterion.maxScore}
                      onChange={(e) => handleCriterionChange(index, 'maxScore', Number(e.target.value))}
                      sx={{ width: 100 }}
                      inputProps={{ min: 0, max: 100 }}
                      required
                    />
                    <IconButton
                      color="error"
                      onClick={() => handleRemoveCriterion(index)}
                      disabled={criteria.length === 1}
                      sx={{ mt: 0.5 }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Paper>
              ))}

              <Button
                startIcon={<AddIcon />}
                onClick={handleAddCriterion}
                variant="outlined"
                fullWidth
              >
                Add Criterion
              </Button>
            </Box>
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={loading || saving || getTotalScore() !== 100}
          startIcon={saving ? <CircularProgress size={20} /> : undefined}
        >
          {saving ? 'Saving...' : 'Save Criteria'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
