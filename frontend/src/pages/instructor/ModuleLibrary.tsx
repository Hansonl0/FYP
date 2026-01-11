import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  ContentCopy as CopyIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Public as PublicIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import api from '../../services/api';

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
  };
  _count: {
    modules: number;
    templateAssignments: number;
  };
}

export default function ModuleLibrary() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isInstructor = user?.role === 'INSTRUCTOR' || user?.role === 'ADMIN';

  const [templates, setTemplates] = useState<ModuleTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<ModuleTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [categories, setCategories] = useState<string[]>([]);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    title: '',
    description: '',
    category: '',
    isPublic: false,
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchTemplates();
    fetchCategories();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, searchQuery, categoryFilter]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await api.get('/module-templates');
      setTemplates(response.data.templates);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/module-templates/categories');
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const filterTemplates = () => {
    let filtered = [...templates];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query) ||
          t.category?.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter((t) => t.category === categoryFilter);
    }

    setFilteredTemplates(filtered);
  };

  const handleCreateTemplate = async () => {
    if (!newTemplate.title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setCreating(true);
      await api.post('/module-templates', newTemplate);
      setCreateDialogOpen(false);
      setNewTemplate({ title: '', description: '', category: '', isPublic: false });
      fetchTemplates();
      fetchCategories();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to create template');
    } finally {
      setCreating(false);
    }
  };

  const handleCloneTemplate = async (templateId: string, title: string) => {
    try {
      await api.post(`/module-templates/${templateId}/clone`, {
        title: `${title} (Copy)`,
      });
      fetchTemplates();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to clone template');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4">Module Library</Typography>
          <Typography variant="body2" color="text.secondary">
            Browse and manage reusable module templates
          </Typography>
        </Box>
        {isInstructor && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateDialogOpen(true)}
          >
            Create Template
          </Button>
        )}
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Search and Filters */}
      <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
        <TextField
          placeholder="Search templates..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          }}
          sx={{ flexGrow: 1 }}
        />
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={categoryFilter}
            label="Category"
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <MenuItem value="all">All Categories</MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Templates Grid */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : filteredTemplates.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {searchQuery || categoryFilter !== 'all'
              ? 'No templates found'
              : 'No templates available'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {isInstructor && !searchQuery && categoryFilter === 'all'
              ? 'Create your first template to get started'
              : 'Try adjusting your search or filters'}
          </Typography>
          {isInstructor && !searchQuery && categoryFilter === 'all' && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setCreateDialogOpen(true)}
            >
              Create Template
            </Button>
          )}
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredTemplates.map((template) => (
            <Grid item xs={12} sm={6} md={4} key={template.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                      {template.title}
                    </Typography>
                    {template.isPublic ? (
                      <PublicIcon fontSize="small" color="primary" titleAccess="Public" />
                    ) : (
                      <LockIcon fontSize="small" color="disabled" titleAccess="Private" />
                    )}
                  </Box>

                  {template.category && (
                    <Chip
                      label={template.category}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ mb: 1 }}
                    />
                  )}

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2, minHeight: 60 }}
                  >
                    {template.description
                      ? template.description.length > 100
                        ? `${template.description.substring(0, 100)}...`
                        : template.description
                      : 'No description provided'}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      {template._count.templateAssignments} assignments
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Used in {template._count.modules} courses
                    </Typography>
                  </Box>

                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                    By {template.createdBy.name}
                  </Typography>
                </CardContent>

                <CardActions>
                  <Button
                    size="small"
                    startIcon={<ViewIcon />}
                    onClick={() => navigate(`/module-library/${template.id}`)}
                  >
                    View
                  </Button>
                  {template.createdBy.id === user?.id && (
                    <Button
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => navigate(`/module-library/${template.id}/edit`)}
                    >
                      Edit
                    </Button>
                  )}
                  <IconButton
                    size="small"
                    onClick={() => handleCloneTemplate(template.id, template.title)}
                    title="Clone template"
                  >
                    <CopyIcon fontSize="small" />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Template Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create Module Template</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Template Title"
            fullWidth
            required
            value={newTemplate.title}
            onChange={(e) => setNewTemplate({ ...newTemplate, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={4}
            value={newTemplate.description}
            onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Category"
            fullWidth
            placeholder="e.g., Language, Mathematics, Programming"
            value={newTemplate.category}
            onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <input
              type="checkbox"
              id="isPublic"
              checked={newTemplate.isPublic}
              onChange={(e) => setNewTemplate({ ...newTemplate, isPublic: e.target.checked })}
            />
            <label htmlFor="isPublic">
              <Typography variant="body2">
                Make this template public (visible to all instructors)
              </Typography>
            </label>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)} disabled={creating}>
            Cancel
          </Button>
          <Button onClick={handleCreateTemplate} variant="contained" disabled={creating}>
            {creating ? 'Creating...' : 'Create Template'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
