import { useState, useEffect } from 'react';
import {
  Typography,
  Box,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
} from '@mui/material';
import { UserRole } from '@prisma/client';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: string;
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const currentUser = useAuthStore((state) => state.user);

  // Super admin accounts have elevated permissions in the UI.
  // Keep this list in sync with backend/prisma/seed.ts ROLE_ASSIGNMENTS.admins
  // and backend/src/routes/user.routes.ts SUPER_ADMINS.
  const isSuperAdmin = Boolean(
    currentUser &&
      (currentUser.username === 'Hansonl0' ||
        currentUser.email === 'Hansonl0')
  );
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    userId: string;
    username: string;
    newRole: UserRole | '';
  }>({
    open: false,
    userId: '',
    username: '',
    newRole: '',
  });

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get('/users');
        setUsers(response.data.users || []);
        setFilteredUsers(response.data.users || []);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load users. Make sure you are an admin.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Filter users based on search term
  useEffect(() => {
    const filtered = users.filter(
      (user) =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.name &&
          user.name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const handleRoleChangeClick = (
    userId: string,
    username: string,
    newRole: UserRole
  ) => {
    setConfirmDialog({
      open: true,
      userId,
      username,
      newRole,
    });
  };

  const handleConfirmRoleChange = async () => {
    const { userId, newRole } = confirmDialog;

    if (!newRole) return; // Safety check

    try {
      setUpdatingUserId(userId);
      setError(null);

      const response = await api.put(`/users/${userId}/role`, {
        role: newRole,
      });

      // Update local state
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, role: newRole as UserRole } : user
        )
      );

      setSuccessMessage(
        `Role updated successfully for ${response.data.user.username}`
      );

      // Clear message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update user role'
      );
    } finally {
      setUpdatingUserId(null);
      setConfirmDialog({ open: false, userId: '', username: '', newRole: '' });
    }
  };

  const handleCancelDialog = () => {
    setConfirmDialog({ open: false, userId: '', username: '', newRole: '' });
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Admin Dashboard - User Management
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          label="Search by username, email, or name"
          variant="outlined"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="e.g., Hansonl0, user@example.com"
        />
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          Found {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''}
        </Typography>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Username</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Current Role</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                  <Typography color="textSecondary">
                    No users found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <strong>{user.username}</strong>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.name || '-'}</TableCell>
                  <TableCell>
                    <Box sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                      {user.role}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const isRowAdmin = user.role === 'ADMIN';
                      const isSelf = currentUser && currentUser.id === user.id;
                      const canEditAdmin = isSuperAdmin && !isSelf;

                      // Super admin can change other ADMIN users' roles, but not their own.
                      if (isRowAdmin && !canEditAdmin) {
                        return (
                          <Tooltip title={
                            isSelf
                              ? 'You cannot change your own admin role to avoid locking out all admins.'
                              : 'Only super admins can change ADMIN roles.'
                          }>
                            <Select
                              size="small"
                              value={user.role}
                              disabled={true}
                              sx={{ minWidth: '120px' }}
                            >
                              <MenuItem value="ADMIN">ADMIN</MenuItem>
                            </Select>
                          </Tooltip>
                        );
                      }

                      return (
                        <Select
                          size="small"
                          value={user.role}
                          onChange={(e) =>
                            handleRoleChangeClick(
                              user.id,
                              user.username,
                              e.target.value as UserRole
                            )
                          }
                          disabled={updatingUserId === user.id}
                          sx={{ minWidth: '120px' }}
                        >
                          <MenuItem value="STUDENT">STUDENT</MenuItem>
                          <MenuItem value="INSTRUCTOR">INSTRUCTOR</MenuItem>
                          <MenuItem value="ADMIN">ADMIN</MenuItem>
                        </Select>
                      );
                    })()}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onClose={handleCancelDialog}>
        <DialogTitle>Confirm Role Change</DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 2 }}>
            Are you sure you want to change{' '}
            <strong>{confirmDialog.username}</strong>'s role to{' '}
            <strong>{confirmDialog.newRole}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDialog}>Cancel</Button>
          <Button
            onClick={handleConfirmRoleChange}
            variant="contained"
            color="primary"
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
