import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  IconButton,
  Avatar,
  Typography,
  Collapse,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  ExpandLess,
  ExpandMore,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { appRoutes, UserRole } from '../config/routesConfig';
import { useViewMode } from '../context/ViewModeContext';

const DRAWER_WIDTH = 260;
const DRAWER_COLLAPSED_WIDTH = 72;

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

export default function Sidebar({ open, onToggle }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { viewMode, canSwitchViews } = useViewMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [coursesExpanded, setCoursesExpanded] = useState(true);

  const isActive = (path: string) => location.pathname === path;

  const effectiveRole: UserRole | null = useMemo(() => {
    if (!user) return null;

    const baseRole = user.role as UserRole | undefined;
    if (!baseRole) return null;

    if (!canSwitchViews) {
      return baseRole;
    }

    // Map view mode + real role to an "effective" role that controls feature visibility.
    if (baseRole === 'ADMIN') {
      if (viewMode === 'student') return 'STUDENT';
      if (viewMode === 'instructor') return 'INSTRUCTOR';
      return 'ADMIN';
    }

    if (baseRole === 'INSTRUCTOR') {
      // Instructors can view either as STUDENT or INSTRUCTOR.
      return viewMode === 'student' ? 'STUDENT' : 'INSTRUCTOR';
    }

    // Students always see student features only.
    return 'STUDENT';
  }, [user, viewMode, canSwitchViews]);

  const sidebarItems = useMemo(() => {
    if (!effectiveRole) return [];

    return appRoutes
      .filter((route) => route.sidebar && (!route.roles || route.roles.includes(effectiveRole)))
      .sort((a, b) => (a.sidebar?.order ?? 0) - (b.sidebar?.order ?? 0));
  }, [effectiveRole]);

  const handleNavigate = (path: string) => {
    navigate(path);
    if (isMobile) {
      onToggle();
    }
  };

  const canCreateCourses = effectiveRole === 'INSTRUCTOR' || effectiveRole === 'ADMIN';

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'space-between' : 'center',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {open && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar
              src={user?.avatarUrl}
              alt={user?.name}
              sx={{ width: 40, height: 40 }}
            />
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="subtitle2" noWrap>
                {user?.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {user?.role?.toLowerCase()}
              </Typography>
            </Box>
          </Box>
        )}
        {!open && (
          <Avatar
            src={user?.avatarUrl}
            alt={user?.name}
            sx={{ width: 40, height: 40 }}
          />
        )}
        <IconButton
          onClick={onToggle}
          size="small"
          sx={{ display: isMobile ? 'none' : 'flex' }}
        >
          {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </Box>

      {/* Navigation Menu */}
      <List sx={{ flexGrow: 1, py: 2, overflowY: 'auto' }}>
        {sidebarItems
          .filter((route) => route.sidebar?.group !== 'footer')
          .map((route) => {
            const { sidebar } = route;
            if (!sidebar) return null;

            const isCoursesItem = sidebar.group === 'courses' && sidebar.expandable;

            return (
              <Box key={route.path}>
                <Tooltip title={!open ? sidebar.title : ''} placement="right">
                  <ListItem disablePadding>
                    <ListItemButton
                      selected={isActive(route.path)}
                      onClick={() => {
                        if (isCoursesItem) {
                          setCoursesExpanded(!coursesExpanded);
                        }
                        handleNavigate(route.path);
                      }}
                      sx={{
                        minHeight: 48,
                        justifyContent: open ? 'initial' : 'center',
                        px: 2.5,
                        '&.Mui-selected': {
                          bgcolor: 'primary.main',
                          color: 'primary.contrastText',
                          '&:hover': {
                            bgcolor: 'primary.dark',
                          },
                          '& .MuiListItemIcon-root': {
                            color: 'primary.contrastText',
                          },
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 0,
                          mr: open ? 3 : 'auto',
                          justifyContent: 'center',
                        }}
                      >
                        {sidebar.icon}
                      </ListItemIcon>
                      {open && (
                        <>
                          <ListItemText primary={sidebar.title} />
                          {isCoursesItem && (
                            coursesExpanded ? <ExpandLess /> : <ExpandMore />
                          )}
                        </>
                      )}
                    </ListItemButton>
                  </ListItem>
                </Tooltip>

                {/* Expandable section for courses */}
                {isCoursesItem && open && (
                  <Collapse in={coursesExpanded} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding>
                      <ListItemButton
                        sx={{ pl: 4 }}
                        onClick={() => handleNavigate('/courses')}
                      >
                        <ListItemText
                          primary="All Courses"
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItemButton>
                      {canCreateCourses ? (
                        <ListItemButton
                          sx={{ pl: 4 }}
                          onClick={() => handleNavigate('/courses/create')}
                        >
                          <ListItemText
                            primary="Create Course"
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItemButton>
                      ) : null}
                    </List>
                  </Collapse>
                )}
              </Box>
            );
          })}
      </List>

      <Divider />

      {/* Footer (e.g. Settings) */}
      <Box sx={{ p: 2 }}>
        {sidebarItems
          .filter((route) => route.sidebar?.group === 'footer')
          .map((route) => {
            const { sidebar } = route;
            if (!sidebar) return null;

            return (
              <Tooltip key={route.path} title={!open ? sidebar.title : ''} placement="right">
                <ListItemButton
                  onClick={() => handleNavigate(route.path)}
                  sx={{
                    minHeight: 48,
                    justifyContent: open ? 'initial' : 'center',
                    px: 2.5,
                    borderRadius: 1,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: open ? 3 : 'auto',
                      justifyContent: 'center',
                    }}
                  >
                    {sidebar.icon}
                  </ListItemIcon>
                  {open && <ListItemText primary={sidebar.title} />}
                </ListItemButton>
              </Tooltip>
            );
          })}
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        anchor="left"
        open={open}
        onClose={onToggle}
        ModalProps={{
          keepMounted: true, // Better mobile performance
        }}
        sx={{
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? DRAWER_WIDTH : DRAWER_COLLAPSED_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? DRAWER_WIDTH : DRAWER_COLLAPSED_WIDTH,
          boxSizing: 'border-box',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
