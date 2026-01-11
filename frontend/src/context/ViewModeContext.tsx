import React, { createContext, useContext } from 'react';
import { ViewMode } from '../components/ViewModeSwitcher';

interface ViewModeContextType {
  viewMode: ViewMode;
  canSwitchViews: boolean;
}

const ViewModeContext = createContext<ViewModeContextType | undefined>(undefined);

export function ViewModeProvider({
  children,
  viewMode,
  canSwitchViews,
}: {
  children: React.ReactNode;
  viewMode: ViewMode;
  canSwitchViews: boolean;
}) {
  return (
    <ViewModeContext.Provider value={{ viewMode, canSwitchViews }}>
      {children}
    </ViewModeContext.Provider>
  );
}

export function useViewMode() {
  const context = useContext(ViewModeContext);
  if (context === undefined) {
    throw new Error('useViewMode must be used within a ViewModeProvider');
  }
  return context;
}
