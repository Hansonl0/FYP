import { Box, AppBar, Toolbar, Typography, Button, Container, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import ViewModeSwitcher, { ViewMode } from './ViewModeSwitcher';
import { ViewModeProvider } from '../context/ViewModeContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  
  // View mode state for ADMIN and INSTRUCTOR users
  const canSwitchViews = user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR';
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (!canSwitchViews) {
      return user?.role === 'INSTRUCTOR' ? 'instructor' : 'student';
    }
    // Load from localStorage for view-switching users
    const storageKey = user?.role === 'ADMIN' ? 'adminViewMode' : 'instructorViewMode';
    const savedMode = localStorage.getItem(storageKey) as ViewMode | null;
    
    if (user?.role === 'ADMIN') {
      return savedMode || 'admin';
    } else if (user?.role === 'INSTRUCTOR') {
      // Instructors can only view as student or instructor
      return (savedMode === 'student' || savedMode === 'instructor') ? savedMode : 'instructor';
    }
    return 'student';
  });
  
  // Track previous view mode to detect explicit changes
  const [previousViewMode, setPreviousViewMode] = useState<ViewMode>(viewMode);

  // Save view mode to localStorage when it changes
  useEffect(() => {
    if (canSwitchViews) {
      const storageKey = user?.role === 'ADMIN' ? 'adminViewMode' : 'instructorViewMode';
      localStorage.setItem(storageKey, viewMode);
    }
  }, [viewMode, user?.role, canSwitchViews]);

  // Auto-navigate ONLY when view mode explicitly changes (avoid redirect loop)
  useEffect(() => {
    if (!canSwitchViews) return;
    if (viewMode === previousViewMode) return; // no real change

    setPreviousViewMode(viewMode);
    navigate('/dashboard');
  }, [viewMode, previousViewMode, canSwitchViews, navigate]);

  // Determine what features to show based on view mode and role
  const isAdmin = user?.role === 'ADMIN';
  
  // Feature visibility based on effective role (considering view mode)
  const effectiveViewMode = canSwitchViews ? viewMode : (user?.role === 'INSTRUCTOR' ? 'instructor' : 'student');
  const showInstructorFeatures = 
    isAdmin 
      ? effectiveViewMode === 'instructor' || effectiveViewMode === 'admin'
      : user?.role === 'INSTRUCTOR' && effectiveViewMode !== 'student';
  const showStudentFeatures = 
    isAdmin
      ? effectiveViewMode === 'student' || effectiveViewMode === 'admin'
      : user?.role === 'STUDENT' || (user?.role === 'INSTRUCTOR' && effectiveViewMode === 'student');
  
  const handleViewModeChange = (newMode: ViewMode) => {
    setViewMode(newMode);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <ViewModeProvider viewMode={viewMode} canSwitchViews={canSwitchViews}>
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
              Codespace Learning
            </Typography>
            <Button color="inherit" onClick={() => navigate('/courses')}>
              Courses
            </Button>
            {showStudentFeatures && (
              <Button color="inherit" onClick={() => navigate('/my-assignments')}>
                My Assignments
              </Button>
            )}
            {showInstructorFeatures && (
              <Button color="inherit" onClick={() => navigate('/module-library')}>
                Module Library
              </Button>
            )}
            {isAdmin && (effectiveViewMode === 'admin') && (
              <Button color="inherit" onClick={() => navigate('/admin/dashboard')}>
                Admin
              </Button>
            )}
            <Button color="inherit" onClick={() => navigate('/dashboard')}>
              Dashboard
            </Button>
            {canSwitchViews && (
              <Chip
                label={viewMode.toUpperCase()}
                size="small"
                color="primary"
                sx={{ ml: 2, fontWeight: 'bold' }}
              />
            )}
            <Typography variant="body1" sx={{ mx: 2 }}>
              {user?.name}
            </Typography>
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </Toolbar>
        </AppBar>
        <Container component="main" sx={{ mt: 4, mb: 4, flexGrow: 1 }}>
          {children}
        </Container>
        
        {/* View Mode Switcher - For ADMIN and INSTRUCTOR users */}
        {canSwitchViews && (
          <ViewModeSwitcher 
            currentMode={viewMode} 
            onChange={handleViewModeChange}
            isInstructorSwitching={user?.role === 'INSTRUCTOR'}
          />
        )}
      </Box>
    </ViewModeProvider>
  );
}
