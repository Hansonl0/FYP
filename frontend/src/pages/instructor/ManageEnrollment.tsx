import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import api from '../../services/api';
import StudentSelectionModal from '../../components/enrollment/StudentSelectionModal';

interface Student {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl?: string;
  enrolledAt: string;
}

export default function ManageEnrollment() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseName, setCourseName] = useState('');
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);
  
  const [addStudentModalOpen, setAddStudentModalOpen] = useState(false);

  useEffect(() => {
    fetchEnrolledStudents();
    fetchCourseDetails();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const response = await api.get(`/courses/${courseId}`);
      setCourseName(response.data.course.title);
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  };

  const fetchEnrolledStudents = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/courses/${courseId}/students`);
      setStudents(response.data.students);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveStudent = async () => {
    if (!studentToDelete) return;

    try {
      setDeleting(true);
      await api.delete(`/courses/${courseId}/students/${studentToDelete.id}`);
      setStudents(students.filter((s) => s.id !== studentToDelete.id));
      setDeleteDialogOpen(false);
      setStudentToDelete(null);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to remove student');
    } finally {
      setDeleting(false);
    }
  };

  const handleStudentsAdded = () => {
    fetchEnrolledStudents();
    setAddStudentModalOpen(false);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton onClick={() => navigate(`/courses/${courseId}`)}>
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4">Manage Enrollment</Typography>
          <Typography variant="body2" color="text.secondary">
            {courseName}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={() => setAddStudentModalOpen(true)}
        >
          Add Students
        </Button>
      </Box>

      {/* Stats */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Enrollment Statistics
        </Typography>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Chip label={`Total Students: ${students.length}`} color="primary" />
        </Box>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Students Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : students.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No students enrolled yet.
          </Typography>
          <Button
            variant="contained"
            startIcon={<PersonAddIcon />}
            onClick={() => setAddStudentModalOpen(true)}
            sx={{ mt: 2 }}
          >
            Add Students
          </Button>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Username</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Enrolled At</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {student.avatarUrl && (
                        <img
                          src={student.avatarUrl}
                          alt={student.name}
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                          }}
                        />
                      )}
                      {student.name}
                    </Box>
                  </TableCell>
                  <TableCell>{student.username}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>
                    {new Date(student.enrolledAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      color="error"
                      onClick={() => {
                        setStudentToDelete(student);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Add Students Modal */}
      <StudentSelectionModal
        open={addStudentModalOpen}
        onClose={() => setAddStudentModalOpen(false)}
        courseId={courseId!}
        onSuccess={handleStudentsAdded}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Remove Student?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to remove <strong>{studentToDelete?.name}</strong> from
            this course? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            onClick={handleRemoveStudent}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? 'Removing...' : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
