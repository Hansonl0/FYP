import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  Button,
  Divider,
  Alert,
  Snackbar,
  Chip,
  Avatar,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useSettingsStore, type UIScale, type Language } from '../store/settingsStore';
import { useAuthStore } from '../store/authStore';

const Settings: React.FC = () => {
  const { t, i18n } = useTranslation();
  const language = useSettingsStore((state) => state.language);
  const uiScale = useSettingsStore((state) => state.uiScale);
  const setLanguage = useSettingsStore((state) => state.setLanguage);
  const setUIScale = useSettingsStore((state) => state.setUIScale);
  const resetSettings = useSettingsStore((state) => state.resetSettings);
  const user = useAuthStore((state) => state.user);
  
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [localLanguage, setLocalLanguage] = useState<Language>(language);
  const [localUIScale, setLocalUIScale] = useState<UIScale>(uiScale);

  // Sync local state when store changes
  useEffect(() => {
    setLocalLanguage(language);
    setLocalUIScale(uiScale);
  }, [language, uiScale]);

  const handleLanguageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newLang = event.target.value as Language;
    setLocalLanguage(newLang);
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
    setShowSaveNotification(true);
  };

  const handleUIScaleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newScale = event.target.value as UIScale;
    setLocalUIScale(newScale);
    setUIScale(newScale);
    setShowSaveNotification(true);
  };

  const handleResetSettings = () => {
    if (window.confirm(t('settings.resetConfirm'))) {
      resetSettings();
      setLocalLanguage('en');
      setLocalUIScale('medium');
      i18n.changeLanguage('en');
      setShowSaveNotification(true);
    }
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          {t('settings.title')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('settings.subtitle')}
        </Typography>
      </Box>

      {/* Account Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('settings.account.title')}
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar src={user?.avatarUrl} alt={user?.name}>
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="medium">
              {user?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('settings.account.connectedAs')} {user?.username}
            </Typography>
          </Box>
          <Chip
            label={user?.role}
            color="primary"
            size="small"
            sx={{ ml: 'auto' }}
          />
        </Box>

        <Typography variant="body2" color="text.secondary">
          {t('settings.account.githubAccount')}: <strong>{user?.username}</strong>
        </Typography>
      </Paper>

      {/* Appearance Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('settings.appearance.title')}
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <FormControl component="fieldset" fullWidth>
          <FormLabel component="legend" sx={{ mb: 1 }}>
            {t('settings.appearance.uiScale')}
          </FormLabel>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('settings.appearance.uiScaleDescription')}
          </Typography>
          
          <RadioGroup
            value={localUIScale}
            onChange={handleUIScaleChange}
          >
            <FormControlLabel
              value="small"
              control={<Radio />}
              label={t('settings.appearance.small')}
            />
            <FormControlLabel
              value="medium"
              control={<Radio />}
              label={t('settings.appearance.medium')}
            />
            <FormControlLabel
              value="large"
              control={<Radio />}
              label={t('settings.appearance.large')}
            />
            <FormControlLabel
              value="extra-large"
              control={<Radio />}
              label={t('settings.appearance.extraLarge')}
            />
          </RadioGroup>

          {/* Preview Text */}
          <Box
            sx={{
              mt: 3,
              p: 2,
              bgcolor: 'background.default',
              borderRadius: 1,
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {t('settings.appearance.preview')}
            </Typography>
            <Typography 
              variant="body1"
              sx={{ 
                fontSize: `${localUIScale === 'small' ? 0.875 : localUIScale === 'medium' ? 1 : localUIScale === 'large' ? 1.25 : 1.5}rem`
              }}
            >
              The quick brown fox jumps over the lazy dog
            </Typography>
          </Box>
        </FormControl>
      </Paper>

      {/* Language Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('settings.language.title')}
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <FormControl component="fieldset" fullWidth>
          <FormLabel component="legend" sx={{ mb: 1 }}>
            {t('settings.language.languageSelection')}
          </FormLabel>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('settings.language.languageDescription')}
          </Typography>
          
          <RadioGroup
            value={localLanguage}
            onChange={handleLanguageChange}
          >
            <FormControlLabel
              value="en"
              control={<Radio />}
              label={t('settings.language.en')}
            />
            <FormControlLabel
              value="zh-TW"
              control={<Radio />}
              label={t('settings.language.zhTW')}
            />
          </RadioGroup>
        </FormControl>
      </Paper>

      {/* Notifications Section (Placeholder) */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          {t('settings.notifications.title')}
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Alert severity="info">
          Email notification preferences will be available in a future update.
        </Alert>
      </Paper>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          color="error"
          onClick={handleResetSettings}
        >
          {t('common.reset')}
        </Button>
      </Box>

      {/* Save Notification */}
      <Snackbar
        open={showSaveNotification}
        autoHideDuration={3000}
        onClose={() => setShowSaveNotification(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setShowSaveNotification(false)}>
          {t('settings.saved')}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Settings;
