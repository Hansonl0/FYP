import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Alert,
  Tabs,
  Tab,
  CircularProgress,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Code as CodeIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import api from '../services/api';

interface FileSubmissionDialogProps {
  open: boolean;
  onClose: () => void;
  assignmentId: string;
  assignmentTitle: string;
  onSubmitSuccess: () => void;
}

export default function FileSubmissionDialog({
  open,
  onClose,
  assignmentId,
  assignmentTitle,
  onSubmitSuccess,
}: FileSubmissionDialogProps) {
  const [tabIndex, setTabIndex] = useState(0);
  const [fileName, setFileName] = useState('');
  const [fileLanguage, setFileLanguage] = useState('javascript');
  const [fileContent, setFileContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const languageOptions = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
    { value: 'sql', label: 'SQL' },
    { value: 'typescript', label: 'TypeScript' },
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    // Auto-detect language from extension
    const ext = file.name.split('.').pop()?.toLowerCase();
    const langMap: { [key: string]: string } = {
      js: 'javascript',
      py: 'python',
      java: 'java',
      cpp: 'cpp',
      c: 'cpp',
      html: 'html',
      css: 'css',
      sql: 'sql',
      ts: 'typescript',
    };
    if (ext && langMap[ext]) {
      setFileLanguage(langMap[ext]);
    }

    // Read file content
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setFileContent(content);
    };
    reader.readAsText(file);
  };

  const handleSubmit = async () => {
    if (!fileContent.trim()) {
      setError('Please provide code content');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await api.post(`/assignments/${assignmentId}/submit-file`, {
        fileContent,
        fileName: fileName || 'submission.txt',
        fileLanguage,
      });

      // Success
      onSubmitSuccess();
      handleClose();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setFileName('');
    setFileContent('');
    setFileLanguage('javascript');
    setError('');
    setTabIndex(0);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Submit Assignment: {assignmentTitle}
      </DialogTitle>

      <DialogContent>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabIndex} onChange={(_, newValue) => setTabIndex(newValue)}>
            <Tab icon={<UploadIcon />} label="Upload File" />
            <Tab icon={<CodeIcon />} label="Paste Code" />
          </Tabs>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Tab 1: File Upload */}
        {tabIndex === 0 && (
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Upload your code file. The file will be read and submitted automatically.
            </Typography>

            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadIcon />}
              fullWidth
              sx={{ mb: 2 }}
            >
              Choose File
              <input
                type="file"
                hidden
                accept=".js,.py,.java,.cpp,.c,.html,.css,.sql,.ts,.txt"
                onChange={handleFileUpload}
              />
            </Button>

            {fileName && (
              <Alert severity="info" sx={{ mb: 2 }}>
                File selected: {fileName}
              </Alert>
            )}

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Language</InputLabel>
              <Select
                value={fileLanguage}
                label="Language"
                onChange={(e) => setFileLanguage(e.target.value)}
              >
                {languageOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {fileContent && (
              <Box
                sx={{
                  bgcolor: 'grey.100',
                  p: 2,
                  borderRadius: 1,
                  maxHeight: 300,
                  overflow: 'auto',
                  fontFamily: 'monospace',
                  fontSize: '0.875rem',
                }}
              >
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                  File Preview:
                </Typography>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {fileContent}
                </pre>
              </Box>
            )}
          </Box>
        )}

        {/* Tab 2: Code Paste */}
        {tabIndex === 1 && (
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Paste your code directly into the editor below.
            </Typography>

            <TextField
              label="File Name"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="e.g., main.py, index.js"
              fullWidth
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Language</InputLabel>
              <Select
                value={fileLanguage}
                label="Language"
                onChange={(e) => setFileLanguage(e.target.value)}
              >
                {languageOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Code"
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              multiline
              rows={15}
              fullWidth
              placeholder="Paste your code here..."
              sx={{
                '& textarea': {
                  fontFamily: 'monospace',
                  fontSize: '0.875rem',
                },
              }}
            />
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          startIcon={submitting ? <CircularProgress size={20} /> : <SendIcon />}
          onClick={handleSubmit}
          disabled={submitting || !fileContent.trim()}
        >
          {submitting ? 'Submitting...' : 'Submit Assignment'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
