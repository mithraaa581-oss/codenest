// useTheme: light / dark mode.
// The theme is stored as data-theme="dark" on <html>; tokens.css swaps every colour
// variable for that attribute. The choice is saved so it is remembered next visit.
// (index.html applies the saved theme before React loads, to avoid a white flash.)
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'codenest:theme';

function initialTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  // No saved choice yet: follow the operating system setting.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return { theme, toggleTheme };
}
