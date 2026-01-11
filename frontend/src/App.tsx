import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { useAuthStore } from './store/authStore';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import CreateCourse from './pages/CreateCourse';
import AuthCallback from './pages/AuthCallback';
import ManageEnrollment from './pages/instructor/ManageEnrollment';
import ManageModules from './pages/instructor/ManageModules';
import EditCourse from './pages/instructor/EditCourse';
import ModuleLibrary from './pages/instructor/ModuleLibrary';
import ModuleTemplateView from './pages/instructor/ModuleTemplateView';
import ModuleTemplateEdit from './pages/instructor/ModuleTemplateEdit';
import RubricBuilder from './pages/instructor/RubricBuilder';
import StudentDashboard from './pages/StudentDashboard';
import GradingResults from './pages/student/GradingResults';
import AdminDashboard from './pages/AdminDashboard';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2196f3',
    },
    secondary: {
      main: '#f50057',
    },
  },
});

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/my-assignments"
            element={
              <PrivateRoute>
                <Layout>
                  <StudentDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <PrivateRoute>
                <Layout>
                  <Courses />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/courses/create"
            element={
              <PrivateRoute>
                <Layout>
                  <CreateCourse />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/courses/:id"
            element={
              <PrivateRoute>
                <Layout>
                  <CourseDetail />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/courses/:id/edit"
            element={
              <PrivateRoute>
                <Layout>
                  <EditCourse />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/courses/:courseId/enrollment"
            element={
              <PrivateRoute>
                <Layout>
                  <ManageEnrollment />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/courses/:id/modules"
            element={
              <PrivateRoute>
                <Layout>
                  <ManageModules />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/module-library"
            element={
              <PrivateRoute>
                <Layout>
                  <ModuleLibrary />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/module-library/:id"
            element={
              <PrivateRoute>
                <Layout>
                  <ModuleTemplateView />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/module-library/:id/edit"
            element={
              <PrivateRoute>
                <Layout>
                  <ModuleTemplateEdit />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/assignments/:assignmentId/rubrics"
            element={
              <PrivateRoute>
                <Layout>
                  <RubricBuilder />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/submissions/:submissionId/results"
            element={
              <PrivateRoute>
                <Layout>
                  <GradingResults />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </PrivateRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
