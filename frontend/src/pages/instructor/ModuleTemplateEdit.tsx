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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  DragIndicator as DragIcon,
} from '@mui/icons-material';
import api from '../../services/api';

interface TemplateAssignment {
  id: string;
  title: string;
  description: string;
  skeletonCode?: string;
  language?: string;
  fileName?: string;
  order: number;
}

interface ModuleTemplate {
  id: string;
  title: string;
  description?: string;
  category?: string;
  isPublic: boolean;
  templateAssignments: TemplateAssignment[];
}

export default function ModuleTemplateEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [template, setTemplate] = useState<ModuleTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Template details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  // Assignment management
  const [assignments, setAssignments] = useState<TemplateAssignment[]>([]);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<TemplateAssignment | null>(null);
  const [skeletonTab, setSkeletonTab] = useState(0);
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    skeletonCode: '',
    fileName: '',
    language: 'javascript',
  });

  useEffect(() => {
    fetchTemplate();
  }, [id]);

  const fetchTemplate = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/module-templates/${id}`);
      const data = response.data.template;
      setTemplate(data);
      setTitle(data.title);
      setDescription(data.description || '');
      setCategory(data.category || '');
      setIsPublic(data.isPublic);
      setAssignments(data.templateAssignments || []);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch template');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTemplate = async () => {
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setSaving(true);
      await api.put(`/module-templates/${id}`, {
        title,
        description,
        category,
        isPublic,
      });
      setSuccess('Template updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to update template');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenAssignmentDialog = (assignment?: TemplateAssignment) => {
    if (assignment) {
      setEditingAssignment(assignment);
      setNewAssignment({
        title: assignment.title,
        description: assignment.description,
        skeletonCode: assignment.skeletonCode || '',
        fileName: assignment.fileName || '',
        language: assignment.language || 'javascript',
      });
      setSkeletonTab(assignment.skeletonCode ? 1 : 0);
    } else {
      setEditingAssignment(null);
      setNewAssignment({
        title: '',
        description: '',
        skeletonCode: '',
        fileName: '',
        language: 'javascript',
      });
      setSkeletonTab(0);
    }
    setAssignmentDialogOpen(true);
  };

  const handleSaveAssignment = async () => {
    if (!newAssignment.title.trim() || !newAssignment.description.trim()) {
      setError('Title and description are required');
      return;
    }

    if (skeletonTab === 1 && !newAssignment.skeletonCode.trim()) {
      setError('Skeleton code is required when code input is selected');
      return;
    }

    try {
      const assignmentData = {
        ...newAssignment,
        skeletonCode: skeletonTab === 1 ? newAssignment.skeletonCode : undefined,
        fileName: skeletonTab === 1 ? newAssignment.fileName : undefined,
        language: skeletonTab === 1 ? newAssignment.language : undefined,
      };

      if (editingAssignment) {
        await api.put(`/module-templates/${id}/assignments/${editingAssignment.id}`, assignmentData);
      } else {
        await api.post(`/module-templates/${id}/assignments`, {
          ...assignmentData,
          order: assignments.length + 1,
        });
      }

      setAssignmentDialogOpen(false);
      setSuccess(editingAssignment ? 'Assignment updated' : 'Assignment added');
      setTimeout(() => setSuccess(''), 3000);
      fetchTemplate();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to save assignment');
    }
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    if (!confirm('Are you sure you want to delete this assignment?')) return;

    try {
      await api.delete(`/module-templates/${id}/assignments/${assignmentId}`);
      setAssignments(assignments.filter((a) => a.id !== assignmentId));
      setSuccess('Assignment deleted');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to delete assignment');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!template) {
    return (
      <Box>
        <Alert severity="error">Template not found</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/module-library')} sx={{ mt: 2 }}>
          Back to Library
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate(`/module-library/${id}`)}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4">Edit Template</Typography>
        </Box>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSaveTemplate} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Template Details */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Template Details
        </Typography>
        <TextField
          fullWidth
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          sx={{ mb: 2 }}
          required
        />
        <TextField
          fullWidth
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          multiline
          rows={4}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="e.g., Language, Mathematics, Programming"
          sx={{ mb: 2 }}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <input
            type="checkbox"
            id="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          <label htmlFor="isPublic">
            <Typography variant="body2">Make this template public (visible to all instructors)</Typography>
          </label>
        </Box>
      </Paper>

      {/* Assignments */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">Assignments ({assignments.length})</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenAssignmentDialog()}>
            Add Assignment
          </Button>
        </Box>

        {assignments.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No assignments yet. Click "Add Assignment" to create one.
            </Typography>
          </Box>
        ) : (
          <List>
            {assignments
              .sort((a, b) => a.order - b.order)
              .map((assignment, index) => (
                <ListItem key={assignment.id} divider>
                  <DragIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <ListItemText
                    primary={`${index + 1}. ${assignment.title}`}
                    secondary={assignment.description.substring(0, 100) + (assignment.description.length > 100 ? '...' : '')}
                  />
                  <ListItemSecondaryAction>
                    <IconButton onClick={() => handleOpenAssignmentDialog(assignment)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDeleteAssignment(assignment.id)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
          </List>
        )}
      </Paper>

      {/* Assignment Dialog */}
      <Dialog open={assignmentDialogOpen} onClose={() => setAssignmentDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingAssignment ? 'Edit Assignment' : 'Add Assignment'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Assignment Title"
            value={newAssignment.title}
            onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
            sx={{ mt: 2, mb: 2 }}
            required
          />
          <TextField
            fullWidth
            label="Description"
            value={newAssignment.description}
            onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
            multiline
            rows={4}
            sx={{ mb: 2 }}
            required
          />

          <Typography variant="subtitle2" gutterBottom>
            Skeleton Code Options
          </Typography>
          <Tabs value={skeletonTab} onChange={(_, val) => setSkeletonTab(val)} sx={{ mb: 2 }}>
            <Tab label="No Code" />
            <Tab label="Provide Code" />
          </Tabs>

          {skeletonTab === 1 && (
            <>
              <TextField
                fullWidth
                label="File Name"
                value={newAssignment.fileName}
                onChange={(e) => setNewAssignment({ ...newAssignment, fileName: e.target.value })}
                placeholder="e.g., index.js, main.py"
                sx={{ mb: 2 }}
              />
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Language</InputLabel>
                <Select
                  value={newAssignment.language}
                  label="Language"
                  onChange={(e) => setNewAssignment({ ...newAssignment, language: e.target.value })}
                >
                  <MenuItem value="javascript">JavaScript</MenuItem>
                  <MenuItem value="typescript">TypeScript</MenuItem>
                  <MenuItem value="python">Python</MenuItem>
                  <MenuItem value="java">Java</MenuItem>
                  <MenuItem value="cpp">C++</MenuItem>
                  <MenuItem value="html">HTML</MenuItem>
                  <MenuItem value="css">CSS</MenuItem>
                </Select>
              </FormControl>
              <TextField
                fullWidth
                label="Skeleton Code"
                value={newAssignment.skeletonCode}
                onChange={(e) => setNewAssignment({ ...newAssignment, skeletonCode: e.target.value })}
                multiline
                rows={10}
                placeholder="Paste starter code here..."
                InputProps={{
                  style: { fontFamily: 'monospace', fontSize: '0.875rem' },
                }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignmentDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveAssignment} variant="contained">
            {editingAssignment ? 'Update' : 'Add'} Assignment
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
