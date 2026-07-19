'use client';

import React, { useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const currentTheme = useGameStore((state) => state.currentTheme);

  useEffect(() => {
    // Apply selected theme to HTML document tag
    document.documentElement.setAttribute('data-theme', currentTheme);
  }, [currentTheme]);

  return <>{children}</>;
}
