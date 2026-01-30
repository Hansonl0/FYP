import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { useMemo, useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { useSettingsStore } from './store/settingsStore';
import { useTranslation } from 'react-i18next';
import Layout from './components/Layout';
import { appRoutes } from './config/routesConfig';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  const fontSizeMultiplier = useSettingsStore((state) => state.fontSizeMultiplier);
  const language = useSettingsStore((state) => state.language);
  const { i18n } = useTranslation();

  // Sync language on mount and when it changes
  useEffect(() => {
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [language, i18n]);

  // Create dynamic theme based on UI scale
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: 'light',
          primary: {
            main: '#2196f3',
          },
          secondary: {
            main: '#f50057',
          },
        },
        typography: {
          fontSize: 14 * fontSizeMultiplier,
          h1: { fontSize: `${2.5 * fontSizeMultiplier}rem` },
          h2: { fontSize: `${2 * fontSizeMultiplier}rem` },
          h3: { fontSize: `${1.75 * fontSizeMultiplier}rem` },
          h4: { fontSize: `${1.5 * fontSizeMultiplier}rem` },
          h5: { fontSize: `${1.25 * fontSizeMultiplier}rem` },
          h6: { fontSize: `${1.1 * fontSizeMultiplier}rem` },
          body1: { fontSize: `${1 * fontSizeMultiplier}rem` },
          body2: { fontSize: `${0.875 * fontSizeMultiplier}rem` },
          button: { fontSize: `${0.875 * fontSizeMultiplier}rem` },
          caption: { fontSize: `${0.75 * fontSizeMultiplier}rem` },
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                fontSize: `${0.875 * fontSizeMultiplier}rem`,
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                '& .MuiInputBase-input': {
                  fontSize: `${1 * fontSizeMultiplier}rem`,
                },
              },
            },
          },
        },
      }),
    [fontSizeMultiplier]
  );

  const renderRouteElement = (element: React.ReactNode, requiresAuth?: boolean, useLayout: boolean = true) => {
    let content = useLayout ? <Layout>{element}</Layout> : <>{element}</>;

    if (requiresAuth) {
      content = <PrivateRoute>{content}</PrivateRoute>;
    }

    return content;
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          {appRoutes.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={renderRouteElement(route.element, route.requiresAuth, route.useLayout)}
            />
          ))}
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
