import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
} from '@mui/material';
import {
  Send as SendIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Code as CodeIcon,
  GitHub as GitHubIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import api from '../services/api';

interface CodespaceSubmissionDialogProps {
  open: boolean;
  onClose: () => void;
  assignmentId: string;
  assignmentTitle: string;
  onSubmitSuccess: () => void;
}

export default function CodespaceSubmissionDialog({
  open,
  onClose,
  assignmentId,
  assignmentTitle,
  onSubmitSuccess,
}: CodespaceSubmissionDialogProps) {
  const [filePath, setFilePath] = useState('');
  const [branch, setBranch] = useState('main');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async () => {
    if (!filePath.trim()) {
      setError('Please enter the file path');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.post(`/assignments/${assignmentId}/submit-from-codespace`, {
        filePath: filePath.trim(),
        branch: branch || 'main',
      });

      setSuccess(`✓ Submitted ${response.data.fileInfo.fileName} (${response.data.fileInfo.size} bytes)`);
      
      // Wait a moment to show success, then close and refresh
      setTimeout(() => {
        onSubmitSuccess();
        handleClose();
      }, 1500);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to submit from Codespace');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setFilePath('');
    setBranch('main');
    setError('');
    setSuccess('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <GitHubIcon />
          Submit from Codespace
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Submit code directly from your GitHub Codespace for: <strong>{assignmentTitle}</strong>
        </Typography>

        {/* Instructions Accordion */}
        <Accordion sx={{ mb: 3, bgcolor: 'info.50', border: '1px solid', borderColor: 'info.200' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <InfoIcon color="info" fontSize="small" />
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                How to Submit from Codespace (Click to Expand)
              </Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" sx={{ mb: 2, fontWeight: 'bold' }}>
              Follow these steps:
            </Typography>
            <List dense>
              <ListItem>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Chip label="1" size="small" color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Work on your code in the Codespace"
                  secondary="Edit your files in the Codespace editor"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Chip label="2" size="small" color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Save your changes"
                  secondary="Make sure all your files are saved (Ctrl+S or Cmd+S)"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Chip label="3" size="small" color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary={<Box>
                    <strong>Commit and push to GitHub</strong>
                    <Box component="span" sx={{ ml: 1, px: 1, py: 0.5, bgcolor: 'grey.200', borderRadius: 1, fontFamily: 'monospace', fontSize: '0.75rem' }}>
                      REQUIRED
                    </Box>
                  </Box>}
                  secondary={
                    <Box>
                      <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                        In the Codespace terminal, run these commands:
                      </Typography>
                      <Box sx={{ bgcolor: 'grey.900', color: 'grey.100', p: 1, borderRadius: 1, mt: 0.5, fontFamily: 'monospace', fontSize: '0.75rem' }}>
                        git add .<br/>
                        git commit -m "Complete assignment"<br/>
                        git push
                      </Box>
                      <Typography variant="caption" display="block" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                        Or use the Source Control panel in VS Code (Ctrl+Shift+G)
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
              <ListItem>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Chip label="4" size="small" color="primary" />
                </ListItemIcon>
                <ListItemText 
                  primary="Enter the file path below and click Submit"
                  secondary='Example: "main.py" or "src/index.js"'
                />
              </ListItem>
            </List>

            <Alert severity="warning" sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                ⚠️ Important: You must commit and push your changes first!
              </Typography>
              <Typography variant="caption">
                This feature fetches your code from GitHub, not directly from Codespace.
              </Typography>
            </Alert>
          </AccordionDetails>
        </Accordion>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {/* Form Fields */}
        <TextField
          label="File Path"
          value={filePath}
          onChange={(e) => setFilePath(e.target.value)}
          placeholder="e.g., main.py or src/app.js"
          fullWidth
          required
          sx={{ mb: 2 }}
          helperText="Enter the path to your main code file in the repository"
          disabled={submitting}
        />

        <TextField
          label="Branch (optional)"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          placeholder="main"
          fullWidth
          sx={{ mb: 2 }}
          helperText="Usually 'main' or 'master'"
          disabled={submitting}
        />

        <Alert severity="info" icon={<CheckIcon />}>
          <Typography variant="body2">
            <strong>What happens next:</strong>
          </Typography>
          <Typography variant="caption" component="div">
            1. System fetches your code from GitHub<br/>
            2. File is submitted for grading<br/>
            3. Auto-grading begins automatically (if enabled)
          </Typography>
        </Alert>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          startIcon={submitting ? <CircularProgress size={20} /> : <SendIcon />}
          onClick={handleSubmit}
          disabled={submitting || !filePath.trim()}
        >
          {submitting ? 'Submitting...' : 'Submit from Codespace'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
