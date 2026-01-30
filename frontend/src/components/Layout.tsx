import { Box, AppBar, Toolbar, Typography, Button, Container, Chip, IconButton } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import ViewModeSwitcher, { ViewMode } from './ViewModeSwitcher';
import { ViewModeProvider } from '../context/ViewModeContext';
import Sidebar from './Sidebar';

export default function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // View mode state for ADMIN and INSTRUCTOR users
  const canSwitchViews = user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR';
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    // Safety check: if user is not loaded yet, default to student
    if (!user) {
      return 'student';
    }
    
    if (!canSwitchViews) {
      return user.role === 'INSTRUCTOR' ? 'instructor' : 'student';
    }
    // Load from localStorage for view-switching users
    const storageKey = user.role === 'ADMIN' ? 'adminViewMode' : 'instructorViewMode';
    const savedMode = localStorage.getItem(storageKey) as ViewMode | null;
    
    if (user.role === 'ADMIN') {
      return savedMode || 'admin';
    } else if (user.role === 'INSTRUCTOR') {
      // Instructors can only view as student or instructor
      return (savedMode === 'student' || savedMode === 'instructor') ? savedMode : 'instructor';
    }
    return 'student';
  });
  
  // Track previous view mode to detect explicit changes
  const [previousViewMode, setPreviousViewMode] = useState<ViewMode>(viewMode);

  // Sync viewMode when user loads (after login)
  useEffect(() => {
    if (user && canSwitchViews) {
      const storageKey = user.role === 'ADMIN' ? 'adminViewMode' : 'instructorViewMode';
      const savedMode = localStorage.getItem(storageKey) as ViewMode | null;
      
      if (savedMode && savedMode !== viewMode) {
        setViewMode(savedMode);
      } else if (!savedMode) {
        // Set default if no saved mode
        const defaultMode = user.role === 'ADMIN' ? 'admin' : 'instructor';
        setViewMode(defaultMode);
      }
    } else if (user && !canSwitchViews) {
      // Regular student - ensure viewMode is student
      const mode = user.role === 'INSTRUCTOR' ? 'instructor' : 'student';
      if (viewMode !== mode) {
        setViewMode(mode);
      }
    }
  }, [user, canSwitchViews]);

  // Save view mode to localStorage when it changes
  useEffect(() => {
    if (user && canSwitchViews) {
      const storageKey = user.role === 'ADMIN' ? 'adminViewMode' : 'instructorViewMode';
      localStorage.setItem(storageKey, viewMode);
    }
  }, [viewMode, user, canSwitchViews]);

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
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
        
        {/* Main Content Area */}
        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          {/* Top AppBar */}
          <AppBar 
            position="static" 
            sx={{ 
              zIndex: (theme) => theme.zIndex.drawer - 1,
              boxShadow: 'none',
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
            <Toolbar>
              <IconButton
                color="inherit"
                edge="start"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                Codespace Learning Platform
              </Typography>
              {canSwitchViews && (
                <Chip
                  label={viewMode.toUpperCase()}
                  size="small"
                  color="primary"
                  sx={{ mr: 2, fontWeight: 'bold' }}
                />
              )}
              <Button color="inherit" onClick={handleLogout}>
                Logout
              </Button>
            </Toolbar>
          </AppBar>
          
          {/* Page Content */}
          <Box
            component="main"
            sx={{
              flexGrow: 1,
              p: 3,
              bgcolor: 'background.default',
              overflowY: 'auto',
            }}
          >
            {children}
          </Box>
          
          {/* View Mode Switcher - For ADMIN and INSTRUCTOR users */}
          {canSwitchViews && (
            <ViewModeSwitcher 
              currentMode={viewMode} 
              onChange={handleViewModeChange}
              isInstructorSwitching={user?.role === 'INSTRUCTOR'}
            />
          )}
        </Box>
      </Box>
    </ViewModeProvider>
  );
}
