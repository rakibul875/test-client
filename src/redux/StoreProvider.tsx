'use client';

import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Sync dark theme class on initial client mount
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('apex_theme');
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
