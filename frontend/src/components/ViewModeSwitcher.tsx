import {
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Tooltip,
  Paper,
} from '@mui/material';
import {
  School as InstructorIcon,
  Person as StudentIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';

export type ViewMode = 'student' | 'instructor' | 'admin';

interface ViewModeSwitcherProps {
  currentMode: ViewMode;
  onChange: (mode: ViewMode) => void;
  isInstructorSwitching?: boolean; // If true, only show student/instructor options (not admin)
}

export default function ViewModeSwitcher({ currentMode, onChange, isInstructorSwitching = false }: ViewModeSwitcherProps) {
  return (
    <Paper
      elevation={3}
      sx={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 1000,
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <ToggleButtonGroup
        value={currentMode}
        exclusive
        onChange={(_, newMode) => {
          if (newMode !== null) {
            onChange(newMode);
          }
        }}
        orientation="vertical"
        sx={{
          '& .MuiToggleButton-root': {
            border: 'none',
            py: 1.5,
            px: 2,
          },
        }}
      >
        <Tooltip title="Student View" placement="left">
          <ToggleButton value="student" aria-label="student view">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <StudentIcon />
              <Box sx={{ fontSize: '0.875rem', fontWeight: 500 }}>Student</Box>
            </Box>
          </ToggleButton>
        </Tooltip>

        <Tooltip title="Instructor View" placement="left">
          <ToggleButton value="instructor" aria-label="instructor view">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <InstructorIcon />
              <Box sx={{ fontSize: '0.875rem', fontWeight: 500 }}>Instructor</Box>
            </Box>
          </ToggleButton>
        </Tooltip>

        {!isInstructorSwitching && (
          <Tooltip title="Admin View" placement="left">
            <ToggleButton value="admin" aria-label="admin view">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AdminIcon />
                <Box sx={{ fontSize: '0.875rem', fontWeight: 500 }}>Admin</Box>
              </Box>
            </ToggleButton>
          </Tooltip>
        )}
      </ToggleButtonGroup>
    </Paper>
  );
}
