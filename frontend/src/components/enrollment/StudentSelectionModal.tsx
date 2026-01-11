import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Checkbox,
  CircularProgress,
  Alert,
  Typography,
  Chip,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import api from '../../services/api';

interface Student {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl?: string;
  enrolledCoursesCount?: number;
}

interface StudentSelectionModalProps {
  open: boolean;
  onClose: () => void;
  courseId: string;
  onSuccess: () => void;
}

export default function StudentSelectionModal({
  open,
  onClose,
  courseId,
  onSuccess,
}: StudentSelectionModalProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      fetchUnassignedStudents();
      setSelectedStudentIds([]);
      setSearchQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      setFilteredStudents(
        students.filter(
          (student) =>
            student.name.toLowerCase().includes(query) ||
            student.username.toLowerCase().includes(query) ||
            student.email.toLowerCase().includes(query)
        )
      );
    } else {
      setFilteredStudents(students);
    }
  }, [searchQuery, students]);

  const fetchUnassignedStudents = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/students/unassigned/${courseId}`);
      setStudents(response.data.students);
      setFilteredStudents(response.data.students);
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStudent = (studentId: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudentIds.length === filteredStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(filteredStudents.map((s) => s.id));
    }
  };

  const handleAssignStudents = async () => {
    if (selectedStudentIds.length === 0) return;

    try {
      setSubmitting(true);
      await api.post(`/courses/${courseId}/students`, {
        studentIds: selectedStudentIds,
      });
      onSuccess();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Failed to assign students');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">Add Students to Course</Typography>
          <Chip label={`${selectedStudentIds.length} selected`} color="primary" />
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {/* Search Bar */}
        <TextField
          fullWidth
          placeholder="Search by name, username, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          }}
          sx={{ mb: 2 }}
        />

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Select All Button */}
        {filteredStudents.length > 0 && (
          <Box sx={{ mb: 1 }}>
            <Button size="small" onClick={handleSelectAll}>
              {selectedStudentIds.length === filteredStudents.length
                ? 'Deselect All'
                : 'Select All'}
            </Button>
          </Box>
        )}

        {/* Students List */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress />
          </Box>
        ) : filteredStudents.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              {searchQuery
                ? 'No students found matching your search.'
                : 'All students are already enrolled in this course.'}
            </Typography>
          </Box>
        ) : (
          <List sx={{ maxHeight: 400, overflow: 'auto' }}>
            {filteredStudents.map((student) => (
              <ListItem
                key={student.id}
                button
                onClick={() => handleToggleStudent(student.id)}
                selected={selectedStudentIds.includes(student.id)}
              >
                <Checkbox
                  checked={selectedStudentIds.includes(student.id)}
                  tabIndex={-1}
                  disableRipple
                />
                <ListItemAvatar>
                  <Avatar
                    src={student.avatarUrl}
                    alt={student.name}
                  >
                    {student.name.charAt(0)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={student.name}
                  secondary={
                    <Box>
                      <Typography variant="body2" component="span">
                        @{student.username} • {student.email}
                      </Typography>
                      {student.enrolledCoursesCount !== undefined && (
                        <Chip
                          label={`${student.enrolledCoursesCount} courses`}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          onClick={handleAssignStudents}
          variant="contained"
          disabled={selectedStudentIds.length === 0 || submitting}
        >
          {submitting
            ? 'Assigning...'
            : `Assign ${selectedStudentIds.length} Student${
                selectedStudentIds.length !== 1 ? 's' : ''
              }`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
