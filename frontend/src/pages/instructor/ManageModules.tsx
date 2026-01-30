import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Link,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  ArrowBack as ArrowBackIcon,
  ExpandMore as ExpandMoreIcon,
  Visibility as VisibilityIcon,
  Code as CodeIcon,
  GitHub as GitHubIcon,
  OpenInNew as OpenInNewIcon,
  ContentCopy as ContentCopyIcon,
  Assignment as AssignmentIcon,
  Grading as GradingIcon,
  AutoAwesome as AutoAwesomeIcon,
} from '@mui/icons-material';
import GradingCriteriaDialog from '../../components/GradingCriteriaDialog';
import AutoGradingConfig from '../../components/AutoGradingConfig';
import api from '../../services/api';

interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  _count?: {
    lessons: number;
    assignments: number;
  };
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate?: string;
  repoTemplate?: string;
  skeletonCode?: string;
  fileName?: string;
  language?: string;
  _count?: {
    submissions: number;
  };
}

interface ModuleWithAssignments extends Module {
  assignments?: Assignment[];
}

export default function ManageModules() {
  const { id: courseId } = useParams();
  const navigate = useNavigate();

  const [modules, setModules] = useState<ModuleWithAssignments[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseName, setCourseName] = useState('');

  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [moduleCreationTab, setModuleCreationTab] = useState(0); // 0 = Custom, 1 = From Library
  const [newModule, setNewModule] = useState({ title: '', description: '' });
  const [creating, setCreating] = useState(false);
  
  // Template selection
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [syncWithTemplate, setSyncWithTemplate] = useState(false);
  const [titleOverride, setTitleOverride] = useState('');

  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [skeletonTab, setSkeletonTab] = useState(0); // 0 = GitHub, 1 = Code
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    description: '',
    dueDate: '',
    repoTemplate: '',
    skeletonCode: '',
    fileName: '',
    language: 'javascript',
  });
  const [previewingAssignment, setPreviewingAssignment] = useState<string | null>(null);
  const [codespaceUrl, setCodespaceUrl] = useState<string | null>(null);
  const [showCodespaceSnackbar, setShowCodespaceSnackbar] = useState(false);
  
  // Grading criteria dialog
  const [gradingDialogOpen, setGradingDialogOpen] = useState(false);
  const [selectedAssignmentForGrading, setSelectedAssignmentForGrading] = useState<Assignment | null>(null);

  // Auto-grading config dialog
  const [autoGradingConfigOpen, setAutoGradingConfigOpen] = useState(false);

  useEffect(() => {
    fetchCourseDetails();
    fetchModules();
    fetchTemplates();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const response = await api.get(`/courses/${courseId}`);
      setCourseName(response.data.course.title);
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  };

  const fetchModules = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/courses/${courseId}/modules`);
      const modulesData = response.data.modules;
      
      // Fetch assignments for each module
      const modulesWithAssignments = await Promise.all(
        modulesData.map(async (module: Module) => {
          try {
            const assignmentsResponse = await api.get(`/modules/${module.id}/assignments`);
            return {
              ...module,
              assignments: assignmentsResponse.data.assignments || [],
            };
          } catch (error) {
            console.error(`Error fetching assignments for module ${module.id}:`, error);
            return {
              ...module,
              assignments: [],
            };
          }
        })
      );
      
      setModules(modulesWithAssignments);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch modules');
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await api.get('/module-templates');
      setTemplates(response.data.templates || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const handleCreateModule = async () => {
    // Tab 0: Custom module
    if (moduleCreationTab === 0) {
      if (!newModule.title.trim()) {
        setError('Module title is required');
        return;
      }

      try {
        setCreating(true);
        await api.post(`/courses/${courseId}/modules`, newModule);
        setModuleDialogOpen(false);
        setNewModule({ title: '', description: '' });
        fetchModules();
      } catch (error: any) {
        setError(error.response?.data?.error || 'Failed to create module');
      } finally {
        setCreating(false);
      }
    }
    // Tab 1: From template
    else {
      if (!selectedTemplateId) {
        setError('Please select a template');
        return;
      }

      try {
        setCreating(true);
        await api.post(`/courses/${courseId}/modules/from-template`, {
          templateId: selectedTemplateId,
          syncWithTemplate,
          titleOverride: titleOverride.trim() || undefined,
        });
        setModuleDialogOpen(false);
        setSelectedTemplateId('');
        setSyncWithTemplate(false);
        setTitleOverride('');
        setModuleCreationTab(0);
        fetchModules();
      } catch (error: any) {
        setError(error.response?.data?.error || 'Failed to create module from template');
      } finally {
        setCreating(false);
      }
    }
  };

  const handleCreateAssignment = async () => {
    if (!newAssignment.title.trim() || !newAssignment.description.trim()) {
      setError('Title and description are required');
      return;
    }

    // Validate based on selected tab
    if (skeletonTab === 1) {
      if (!newAssignment.skeletonCode.trim()) {
        setError('Skeleton code is required when using code input');
        return;
      }
      if (!newAssignment.fileName.trim()) {
        setError('File name is required when using code input');
        return;
      }
    }

    try {
      setCreating(true);
      const payload = {
        title: newAssignment.title,
        description: newAssignment.description,
        dueDate: newAssignment.dueDate ? new Date(newAssignment.dueDate).toISOString() : undefined,
        // Only include relevant fields based on tab
        ...(skeletonTab === 0 ? { repoTemplate: newAssignment.repoTemplate } : {}),
        ...(skeletonTab === 1 ? {
          skeletonCode: newAssignment.skeletonCode,
          fileName: newAssignment.fileName,
          language: newAssignment.language,
        } : {}),
      };
      
      await api.post(`/modules/${selectedModuleId}/assignments`, payload);
      setAssignmentDialogOpen(false);
      setNewAssignment({ 
        title: '', 
        description: '', 
        dueDate: '', 
        repoTemplate: '',
        skeletonCode: '',
        fileName: '',
        language: 'javascript',
      });
      setSkeletonTab(0);
      fetchModules();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to create assignment');
    } finally {
      setCreating(false);
    }
  };

  const handlePreviewCodespace = async (assignmentId: string) => {
    setPreviewingAssignment(assignmentId);
    try {
      const response = await api.post(`/assignments/${assignmentId}/preview-codespace`);
      
      if (response.data.codespace?.url) {
        const url = response.data.codespace.url;
        setCodespaceUrl(url);
        
        // Try to open in new tab
        const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
        
        // Show snackbar with link regardless
        setShowCodespaceSnackbar(true);
        setError('');
      }
    } catch (error: any) {
      setError(error.response?.data?.error || error.response?.data?.message || 'Failed to create preview codespace');
    } finally {
      setPreviewingAssignment(null);
    }
  };

  const handleCopyCodespaceUrl = () => {
    if (codespaceUrl) {
      navigator.clipboard.writeText(codespaceUrl);
      alert('Codespace URL copied to clipboard!');
    }
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton onClick={() => navigate(`/courses/${courseId}`)}>
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4">Manage Modules & Assignments</Typography>
          <Typography variant="body2" color="text.secondary">
            {courseName}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setModuleDialogOpen(true)}
        >
          Add Module
        </Button>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Modules List */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : modules.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            No modules created yet.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Create your first module to organize course content and assignments.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setModuleDialogOpen(true)}
          >
            Create First Module
          </Button>
        </Paper>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {modules.map((module) => (
            <Accordion key={module.id}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
                  <Typography variant="h6">{module.title}</Typography>
                  <Chip
                    size="small"
                    label={`${module._count?.assignments || 0} assignments`}
                    color="primary"
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                {module.description && (
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {module.description}
                  </Typography>
                )}
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1">Assignments</Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      setSelectedModuleId(module.id);
                      setAssignmentDialogOpen(true);
                    }}
                  >
                    Add Assignment
                  </Button>
                </Box>
                {!module.assignments || module.assignments.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                    No assignments yet. Click "Add Assignment" to create one.
                  </Typography>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {module.assignments.map((assignment: Assignment) => (
                      <Paper key={assignment.id} sx={{ p: 2 }} variant="outlined">
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" gutterBottom>
                              {assignment.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {assignment.description}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                              {assignment.repoTemplate && (
                                <Chip
                                  icon={<GitHubIcon />}
                                  label="GitHub Template"
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                              {assignment.skeletonCode && (
                                <Chip
                                  icon={<CodeIcon />}
                                  label={`Code: ${assignment.fileName}`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                              {assignment.dueDate && (
                                <Chip
                                  label={`Due: ${new Date(assignment.dueDate).toLocaleDateString()}`}
                                  size="small"
                                  color="warning"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                          </Box>
                          <Box sx={{ display: 'flex', gap: 1, ml: 2 }}>
                            <Tooltip title="Configure auto-grading (rubrics, test cases)">
                              <Button
                                variant="outlined"
                                size="small"
                                color="success"
                                startIcon={<AutoAwesomeIcon />}
                                onClick={() => {
                                  setSelectedAssignmentForGrading(assignment);
                                  setAutoGradingConfigOpen(true);
                                }}
                              >
                                Auto-Grade Config
                              </Button>
                            </Tooltip>
                            <Tooltip title="Set grading criteria for manual grading">
                              <Button
                                variant="outlined"
                                size="small"
                                color="info"
                                startIcon={<GradingIcon />}
                                onClick={() => {
                                  setSelectedAssignmentForGrading(assignment);
                                  setGradingDialogOpen(true);
                                }}
                              >
                                Grading Criteria
                              </Button>
                            </Tooltip>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<AssignmentIcon />}
                              onClick={() => navigate(`/submissions?assignmentId=${assignment.id}`)}
                              sx={{ minWidth: '140px' }}
                            >
                              View Submissions{assignment._count?.submissions ? ` (${assignment._count.submissions})` : ''}
                            </Button>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<VisibilityIcon />}
                              onClick={() => handlePreviewCodespace(assignment.id)}
                              disabled={previewingAssignment === assignment.id}
                              sx={{ minWidth: '160px' }}
                            >
                              {previewingAssignment === assignment.id ? 'Launching...' : 'Preview Student View'}
                            </Button>
                          </Box>
                        </Box>
                      </Paper>
                    ))}
                  </Box>
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}

      {/* Create Module Dialog */}
      <Dialog open={moduleDialogOpen} onClose={() => setModuleDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add Module</DialogTitle>
        <DialogContent>
          <Tabs value={moduleCreationTab} onChange={(_, val) => setModuleCreationTab(val)} sx={{ mb: 3 }}>
            <Tab label="Create Custom" />
            <Tab label="From Library" />
          </Tabs>

          {/* Tab 0: Create Custom Module */}
          {moduleCreationTab === 0 && (
            <Box>
              <TextField
                autoFocus
                margin="dense"
                label="Module Title"
                fullWidth
                required
                value={newModule.title}
                onChange={(e) => setNewModule({ ...newModule, title: e.target.value })}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Description (optional)"
                fullWidth
                multiline
                rows={3}
                value={newModule.description}
                onChange={(e) => setNewModule({ ...newModule, description: e.target.value })}
              />
            </Box>
          )}

          {/* Tab 1: From Template Library */}
          {moduleCreationTab === 1 && (
            <Box>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Template</InputLabel>
                <Select
                  value={selectedTemplateId}
                  label="Select Template"
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                >
                  {templates.length === 0 ? (
                    <MenuItem disabled>No templates available</MenuItem>
                  ) : (
                    templates.map((template) => (
                      <MenuItem key={template.id} value={template.id}>
                        {template.title} ({template._count.templateAssignments} assignments)
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>

              {selectedTemplateId && (
                <>
                  <TextField
                    margin="dense"
                    label="Custom Title (optional)"
                    fullWidth
                    placeholder="Leave empty to use template name"
                    value={titleOverride}
                    onChange={(e) => setTitleOverride(e.target.value)}
                    helperText="Override the template's default title"
                    sx={{ mb: 2 }}
                  />

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <input
                      type="checkbox"
                      id="syncWithTemplate"
                      checked={syncWithTemplate}
                      onChange={(e) => setSyncWithTemplate(e.target.checked)}
                    />
                    <label htmlFor="syncWithTemplate">
                      <Typography variant="body2">
                        Keep synced with template (receive updates automatically)
                      </Typography>
                    </label>
                  </Box>

                  <Alert severity="info" sx={{ mt: 2 }}>
                    This will create a module with all assignments from the template automatically copied.
                  </Alert>
                </>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setModuleDialogOpen(false)} disabled={creating}>
            Cancel
          </Button>
          <Button onClick={handleCreateModule} variant="contained" disabled={creating}>
            {creating ? 'Creating...' : moduleCreationTab === 0 ? 'Create Module' : 'Add from Template'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Assignment Dialog */}
      <Dialog open={assignmentDialogOpen} onClose={() => setAssignmentDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Create New Assignment</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Assignment Title"
            fullWidth
            required
            value={newAssignment.title}
            onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            required
            multiline
            rows={4}
            value={newAssignment.description}
            onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Due Date (optional)"
            type="datetime-local"
            fullWidth
            value={newAssignment.dueDate}
            onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 3 }}
          />
          
          {/* Skeleton Code Options */}
          <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Starter Code (Optional)
            </Typography>
            <Tabs value={skeletonTab} onChange={(_, val) => setSkeletonTab(val)} sx={{ mb: 2 }}>
              <Tab label="GitHub Repository" />
              <Tab label="Code Input" />
            </Tabs>
            
            {/* Tab 0: GitHub Repository */}
            {skeletonTab === 0 && (
              <TextField
                margin="dense"
                label="GitHub Template Repository"
                fullWidth
                placeholder="https://github.com/username/repo-name"
                value={newAssignment.repoTemplate}
                onChange={(e) => setNewAssignment({ ...newAssignment, repoTemplate: e.target.value })}
                helperText="Students will fork this repository as a starting point"
              />
            )}
            
            {/* Tab 1: Code Input */}
            {skeletonTab === 1 && (
              <Box>
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <TextField
                    label="File Name"
                    placeholder="index.js"
                    value={newAssignment.fileName}
                    onChange={(e) => setNewAssignment({ ...newAssignment, fileName: e.target.value })}
                    sx={{ flex: 1 }}
                    required
                  />
                  <FormControl sx={{ flex: 1 }}>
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
                </Box>
                <TextField
                  label="Skeleton Code"
                  fullWidth
                  multiline
                  rows={12}
                  value={newAssignment.skeletonCode}
                  onChange={(e) => setNewAssignment({ ...newAssignment, skeletonCode: e.target.value })}
                  placeholder="// Paste your starter code here...\nfunction hello() {\n  // TODO: Implement this\n}"
                  helperText="This code will be provided to students as a starting point"
                  sx={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
                  required
                />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignmentDialogOpen(false)} disabled={creating}>
            Cancel
          </Button>
          <Button onClick={handleCreateAssignment} variant="contained" disabled={creating}>
            {creating ? 'Creating...' : 'Create Assignment'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Codespace Created Snackbar */}
      <Snackbar
        open={showCodespaceSnackbar}
        autoHideDuration={10000}
        onClose={() => setShowCodespaceSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setShowCodespaceSnackbar(false)} 
          severity="success" 
          sx={{ width: '100%', alignItems: 'center' }}
          action={
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                startIcon={<OpenInNewIcon />}
                onClick={() => codespaceUrl && window.open(codespaceUrl, '_blank')}
                sx={{ color: 'white' }}
              >
                Open
              </Button>
              <IconButton
                size="small"
                onClick={handleCopyCodespaceUrl}
                sx={{ color: 'white' }}
              >
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </Box>
          }
        >
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
              Preview Codespace Created!
            </Typography>
            <Link
              href={codespaceUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: 'inherit', textDecoration: 'underline', fontSize: '0.875rem' }}
            >
              Click here if it didn't open automatically
            </Link>
          </Box>
        </Alert>
      </Snackbar>

      {/* Auto-Grading Configuration Dialog */}
      {selectedAssignmentForGrading && (
        <Dialog
          open={autoGradingConfigOpen}
          onClose={() => {
            setAutoGradingConfigOpen(false);
            setSelectedAssignmentForGrading(null);
          }}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            Configure Auto-Grading: {selectedAssignmentForGrading.title}
          </DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <AutoGradingConfig
              assignmentId={selectedAssignmentForGrading.id}
              onSave={() => {
                setAutoGradingConfigOpen(false);
                setSelectedAssignmentForGrading(null);
              }}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Grading Criteria Dialog */}
      {selectedAssignmentForGrading && (
        <GradingCriteriaDialog
          open={gradingDialogOpen}
          onClose={() => {
            setGradingDialogOpen(false);
            setSelectedAssignmentForGrading(null);
          }}
          assignmentId={selectedAssignmentForGrading.id}
          assignmentTitle={selectedAssignmentForGrading.title}
        />
      )}
    </Box>
  );
}
