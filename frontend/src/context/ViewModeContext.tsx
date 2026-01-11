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
    // Provide default values if context is not available
    // This prevents errors during initial render or in routes without provider
    return {
      viewMode: 'student' as ViewMode,
      canSwitchViews: false,
    };
  }
  return context;
}
