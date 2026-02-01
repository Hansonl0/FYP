import React from 'react';
import {
  Dashboard as DashboardIcon,
  Assignment as AssignmentIcon,
  CalendarMonth as CalendarIcon,
  School as SchoolIcon,
  LibraryBooks as LibraryIcon,
  Assessment as AssessmentIcon,
  AdminPanelSettings as AdminIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';

import Home from '../pages/Home';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Courses from '../pages/Courses';
import CourseDetail from '../pages/CourseDetail';
import CreateCourse from '../pages/CreateCourse';
import AuthCallback from '../pages/AuthCallback';
import ManageEnrollment from '../pages/instructor/ManageEnrollment';
import ManageModules from '../pages/instructor/ManageModules';
import EditCourse from '../pages/instructor/EditCourse';
import ModuleLibrary from '../pages/instructor/ModuleLibrary';
import ModuleTemplateView from '../pages/instructor/ModuleTemplateView';
import ModuleTemplateEdit from '../pages/instructor/ModuleTemplateEdit';
import RubricBuilder from '../pages/instructor/RubricBuilder';
import SubmissionManagement from '../pages/instructor/SubmissionManagement';
import SubmissionDetail from '../pages/instructor/SubmissionDetail';
import StudentDashboard from '../pages/StudentDashboard';
import GradingResults from '../pages/student/GradingResults';
import AdminDashboard from '../pages/AdminDashboard';
import ModuleView from '../pages/ModuleView';
import AssignmentDetail from '../pages/AssignmentDetail';
import CalendarPage from '../pages/CalendarPage';
import Settings from '../pages/Settings';

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';

export interface SidebarConfig {
  title: string;
  icon: React.ReactNode;
  /**
   * Optional group identifier for layout (e.g. main vs footer, collapsible groups, etc.)
   */
  group?: 'main' | 'courses' | 'admin' | 'footer';
  /**
   * Whether this item controls an expandable nested section (e.g. Courses)
   */
  expandable?: boolean;
  /**
   * Sorting key for consistent ordering in the sidebar.
   */
  order?: number;
}

export interface AppRouteConfig {
  path: string;
  element: JSX.Element;
  /**
   * If true, route is only accessible to authenticated users.
   */
  requiresAuth?: boolean;
  /**
   * If true (default), route is rendered inside the shared Layout shell.
   */
  useLayout?: boolean;
  /**
   * High-level roles that should see this route in navigation.
   * Note: this is used for building the sidebar, not for backend security.
   */
  roles?: UserRole[];
  /**
   * Optional metadata that makes this route appear in the sidebar.
   * If omitted, the route is still reachable but not directly linked in the nav.
   */
  sidebar?: SidebarConfig;
}

export const appRoutes: AppRouteConfig[] = [
  // Public routes (no layout)
  {
    path: '/',
    element: <Home />,
    requiresAuth: false,
    useLayout: false,
  },
  {
    path: '/login',
    element: <Login />,
    requiresAuth: false,
    useLayout: false,
  },
  {
    path: '/auth/callback',
    element: <AuthCallback />,
    requiresAuth: false,
    useLayout: false,
  },

  // Dashboard & high-level pages
  {
    path: '/dashboard',
    element: <Dashboard />,
    requiresAuth: true,
    useLayout: true,
    roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'],
    sidebar: {
      title: 'Dashboard',
      icon: <DashboardIcon />,
      group: 'main',
      order: 10,
    },
  },
  {
    path: '/my-assignments',
    element: <StudentDashboard />,
    requiresAuth: true,
    useLayout: true,
    roles: ['STUDENT'],
    sidebar: {
      title: 'My Assignments',
      icon: <AssignmentIcon />,
      group: 'main',
      order: 20,
    },
  },
  {
    path: '/calendar',
    element: <CalendarPage />,
    requiresAuth: true,
    useLayout: true,
    roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'],
    sidebar: {
      title: 'Calendar',
      icon: <CalendarIcon />,
      group: 'main',
      order: 30,
    },
  },

  // Courses & teaching tools
  {
    path: '/courses',
    element: <Courses />,
    requiresAuth: true,
    useLayout: true,
    // Only instructors/admins should browse and manage courses.
    // Students interact with modules/assignments via their dashboard instead.
    roles: ['INSTRUCTOR', 'ADMIN'],
    sidebar: {
      title: 'Courses',
      icon: <SchoolIcon />,
      group: 'courses',
      expandable: true,
      order: 40,
    },
  },
  {
    path: '/courses/create',
    element: <CreateCourse />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/courses/:id',
    element: <CourseDetail />,
    requiresAuth: true,
    useLayout: true,
    // Course detail is primarily an instructor/admin view.
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/courses/:id/edit',
    element: <EditCourse />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/courses/:courseId/enrollment',
    element: <ManageEnrollment />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/courses/:id/modules',
    element: <ManageModules />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/modules/:id',
    element: <ModuleView />,
    requiresAuth: true,
    useLayout: true,
    roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/modules/:moduleId/assignments/:assignmentId',
    element: <AssignmentDetail />,
    requiresAuth: true,
    useLayout: true,
    roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'],
  },

  // Instructor module library & rubrics
  {
    path: '/module-library',
    element: <ModuleLibrary />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
    sidebar: {
      title: 'Module Library',
      icon: <LibraryIcon />,
      group: 'main',
      order: 50,
    },
  },
  {
    path: '/module-library/:id',
    element: <ModuleTemplateView />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/module-library/:id/edit',
    element: <ModuleTemplateEdit />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/assignments/:assignmentId/rubrics',
    element: <RubricBuilder />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },

  // Submissions & grading
  {
    path: '/submissions',
    element: <SubmissionManagement />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
    sidebar: {
      title: 'Submissions',
      icon: <AssessmentIcon />,
      group: 'main',
      order: 60,
    },
  },
  {
    path: '/submissions/:submissionId/details',
    element: <SubmissionDetail />,
    requiresAuth: true,
    useLayout: true,
    roles: ['INSTRUCTOR', 'ADMIN'],
  },
  {
    path: '/submissions/:submissionId/results',
    element: <GradingResults />,
    requiresAuth: true,
    useLayout: true,
    roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'],
  },

  // Admin
  {
    path: '/admin/dashboard',
    element: <AdminDashboard />,
    requiresAuth: true,
    useLayout: true,
    roles: ['ADMIN'],
    sidebar: {
      title: 'Admin Panel',
      icon: <AdminIcon />,
      group: 'admin',
      order: 70,
    },
  },

  // Settings (footer)
  {
    path: '/settings',
    element: <Settings />,
    requiresAuth: true,
    useLayout: true,
    roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'],
    sidebar: {
      title: 'Settings',
      icon: <SettingsIcon />,
      group: 'footer',
      order: 100,
    },
  },
];
