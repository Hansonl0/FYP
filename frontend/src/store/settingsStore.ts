import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Language = 'en' | 'zh-TW';
export type UIScale = 'small' | 'medium' | 'large' | 'extra-large';

interface SettingsState {
  language: Language;
  uiScale: UIScale;
  fontSizeMultiplier: number;
  
  // Actions
  setLanguage: (language: Language) => void;
  setUIScale: (scale: UIScale) => void;
  resetSettings: () => void;
}

const scaleToMultiplier: Record<UIScale, number> = {
  'small': 0.875,
  'medium': 1.0,
  'large': 1.25,
  'extra-large': 1.5,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'en',
      uiScale: 'medium',
      fontSizeMultiplier: 1.0,

      setLanguage: (language) => set({ language }),
      
      setUIScale: (scale) => 
        set({ 
          uiScale: scale,
          fontSizeMultiplier: scaleToMultiplier[scale]
        }),
      
      resetSettings: () => 
        set({
          language: 'en',
          uiScale: 'medium',
          fontSizeMultiplier: 1.0,
        }),
    }),
    {
      name: 'codespace-settings',
    }
  )
);
