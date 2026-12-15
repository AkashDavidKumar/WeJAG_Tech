import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_THEME } from '@/config/theme';

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  resetTheme: () => {},
});

function applyThemeCssVariables(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const { colors, typography, layout, mode } = theme;

  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-secondary', colors.secondary);
  root.style.setProperty('--color-accent', colors.accent);
  root.style.setProperty('--color-background', colors.background);
  root.style.setProperty('--color-surface', colors.surface);
  root.style.setProperty('--color-card', colors.card);
  root.style.setProperty('--color-text', colors.text);
  root.style.setProperty('--color-muted', colors.muted);
  root.style.setProperty('--color-border', colors.border);
  root.style.setProperty('--color-button', colors.button);
  root.style.setProperty('--color-button-hover', colors.buttonHover);

  root.style.setProperty('--font-heading', typography.headingFont);
  root.style.setProperty('--font-body', typography.bodyFont);
  root.style.setProperty('--radius-base', layout.borderRadius);
  root.style.setProperty('--radius-button', layout.buttonRadius);
  root.style.setProperty('--container-width', layout.containerWidth);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);

  useEffect(() => {
    applyThemeCssVariables(theme);
  }, [theme]);

  const resetTheme = () => setTheme(DEFAULT_THEME);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  return useContext(ThemeContext);
}
