import { useState, useEffect } from 'react';

const THEME_KEY = 'theme_preference';

/**
 * Initialize theme on app load (synchronously)
 */
function initializeTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const isDark = savedTheme ? savedTheme === 'dark' : true; // Default to dark
  
  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  
  return isDark;
}

/**
 * Hook to detect, listen to, and toggle dark mode
 */
export function useTheme() {
  const [isDark, setIsDark] = useState(() => initializeTheme());

  useEffect(() => {
    // Listen to theme changes
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    applyTheme(newIsDark);
    localStorage.setItem(THEME_KEY, newIsDark ? 'dark' : 'light');
  };

  return { isDark, toggleTheme };
}

/**
 * Apply theme to document
 */
function applyTheme(isDark: boolean) {
  const html = document.documentElement;
  if (isDark) {
    html.classList.add('dark');
  } else {
    html.classList.remove('dark');
  }
  // Force a reflow to ensure the theme change is applied
  void html.offsetHeight;
}