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
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Public as PublicIcon,
  Lock as LockIcon,
  ContentCopy as CopyIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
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
  createdBy: {
    id: string;
    name: string;
    username: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
  _count: {
    modules: number;
    templateAssignments: number;
  };
  templateAssignments: TemplateAssignment[];
}

export default function ModuleTemplateView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [template, setTemplate] = useState<ModuleTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwner = template?.createdBy.id === user?.id;

  useEffect(() => {
    fetchTemplate();
  }, [id]);

  const fetchTemplate = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/module-templates/${id}`);
      setTemplate(response.data.template);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch template');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }

    try {
      setDeleting(true);
      await api.delete(`/module-templates/${id}`);
      navigate('/module-library');
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to delete template');
      setDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleClone = async () => {
    if (!template) return;
    try {
      const response = await api.post(`/module-templates/${id}/clone`, {
        title: `${template.title} (Copy)`,
      });
      navigate(`/module-library/${response.data.template.id}`);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to clone template');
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
          <IconButton onClick={() => navigate('/module-library')}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h4">{template.title}</Typography>
              {template.isPublic ? (
                <PublicIcon color="primary" titleAccess="Public template" />
              ) : (
                <LockIcon color="disabled" titleAccess="Private template" />
              )}
            </Box>
            {template.category && (
              <Chip label={template.category} size="small" color="primary" sx={{ mt: 1 }} />
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button startIcon={<CopyIcon />} onClick={handleClone}>
            Clone
          </Button>
          {isOwner && (
            <>
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={() => navigate(`/module-library/${id}/edit`)}
              >
                Edit
              </Button>
              <Button
                color={deleteConfirm ? 'error' : 'inherit'}
                variant={deleteConfirm ? 'contained' : 'outlined'}
                startIcon={<DeleteIcon />}
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleteConfirm ? 'Confirm Delete' : 'Delete'}
              </Button>
            </>
          )}
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {deleteConfirm && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setDeleteConfirm(false)}>
          This template is used in {template._count.modules} course(s). Deleting it will not affect existing
          modules, but they will no longer sync with this template.
        </Alert>
      )}

      {/* Details Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Description
        </Typography>
        <Typography variant="body1" paragraph>
          {template.description || 'No description provided'}
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Created by
            </Typography>
            <Typography variant="body1">
              {template.createdBy.name} (@{template.createdBy.username})
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Visibility
            </Typography>
            <Typography variant="body1">
              {template.isPublic ? 'Public (visible to all)' : 'Private (only you)'}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Created
            </Typography>
            <Typography variant="body1">
              {new Date(template.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Last Updated
            </Typography>
            <Typography variant="body1">
              {new Date(template.updatedAt).toLocaleDateString()}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Used in Courses
            </Typography>
            <Typography variant="body1">{template._count.modules} modules</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Total Assignments
            </Typography>
            <Typography variant="body1">{template._count.templateAssignments} assignments</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Assignments Section */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Assignments ({template.templateAssignments.length})
        </Typography>

        {template.templateAssignments.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No assignments in this template yet
            </Typography>
            {isOwner && (
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                onClick={() => navigate(`/module-library/${id}/edit`)}
              >
                Add Assignments
              </Button>
            )}
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Order</strong></TableCell>
                  <TableCell><strong>Title</strong></TableCell>
                  <TableCell><strong>Description</strong></TableCell>
                  <TableCell><strong>Language</strong></TableCell>
                  <TableCell><strong>Has Code</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {template.templateAssignments
                  .sort((a, b) => a.order - b.order)
                  .map((assignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell>{assignment.order}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {assignment.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 400 }}>
                          {assignment.description.substring(0, 100)}
                          {assignment.description.length > 100 && '...'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {assignment.language ? (
                          <Chip label={assignment.language} size="small" />
                        ) : (
                          '-'
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={assignment.skeletonCode ? 'Yes' : 'No'}
                          size="small"
                          color={assignment.skeletonCode ? 'success' : 'default'}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
