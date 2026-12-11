// src/context/DemoModeContext.tsx

import React, { createContext, useContext, useEffect, useState } from "react";
import { setDemoMode, isDemoMode as checkDemoMode } from "../utils/demoModeUtils";

interface DemoModeContextType {
  isDemoMode: boolean;
  toggleDemoMode: () => Promise<void>;
  setDemoModeEnabled: (enabled: boolean) => Promise<void>;
}

const DemoModeContext = createContext<DemoModeContextType | undefined>(undefined);

export function DemoModeProvider({ children }: { children: React.ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    checkDemoMode().then((value) => {
      setIsDemoMode(value);
      setLoaded(true);
    });
  }, []);

  const setDemoModeEnabled = async (enabled: boolean) => {
    await setDemoMode(enabled);
    setIsDemoMode(enabled);
  };

  const toggleDemoMode = () => setDemoModeEnabled(!isDemoMode);

  if (!loaded) return null;

  return (
    <DemoModeContext.Provider value={{ isDemoMode, toggleDemoMode, setDemoModeEnabled }}>
      {children}
    </DemoModeContext.Provider>
  );
}

export function useDemoMode() {
  const context = useContext(DemoModeContext);
  if (!context) throw new Error("useDemoMode must be used within DemoModeProvider");
  return context;
}
