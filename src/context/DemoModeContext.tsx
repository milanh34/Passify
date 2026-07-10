// src/context/DemoModeContext.tsx

import React, { createContext, useContext, useEffect, useState } from "react";
import { setDemoMode, isDemoMode as checkDemoMode } from "../utils/demoModeUtils";

interface DemoModeContextType {
  isDemoMode: boolean;
  toggleDemoMode: () => Promise<void>;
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

  const toggleDemoMode = async () => {
    const newValue = !isDemoMode;
    await setDemoMode(newValue);
    setIsDemoMode(newValue);
  };

  if (!loaded) return null;

  return (
    <DemoModeContext.Provider value={{ isDemoMode, toggleDemoMode }}>
      {children}
    </DemoModeContext.Provider>
  );
}

export function useDemoMode() {
  const context = useContext(DemoModeContext);
  if (!context) throw new Error("useDemoMode must be used within DemoModeProvider");
  return context;
}
