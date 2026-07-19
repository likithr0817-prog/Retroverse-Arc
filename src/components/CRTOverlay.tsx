'use client';

import React, { useEffect, useState } from 'react';

export default function CRTOverlay() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('retroverse-crt');
    if (saved === 'true') {
      setEnabled(true);
    }

    // Set up a global event listener so we can toggle CRT from other components (like Navbar)
    const handleToggle = () => {
      setEnabled((prev) => {
        const next = !prev;
        localStorage.setItem('retroverse-crt', String(next));
        return next;
      });
    };

    window.addEventListener('toggle-crt-effect', handleToggle);
    return () => {
      window.removeEventListener('toggle-crt-effect', handleToggle);
    };
  }, []);

  if (!enabled) return null;

  return <div className="crt-overlay" />;
}

// Helper to trigger toggle from anywhere
export function toggleCrt() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('toggle-crt-effect'));
  }
}
