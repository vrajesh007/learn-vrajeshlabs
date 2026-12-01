import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type ThemeMode = 'dark' | 'light';

interface ThemeContextValue {
  theme: ThemeMode;
  projector: boolean;
  toggleTheme: () => void;
  toggleProjector: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  projector: false,
  toggleTheme: () => {},
  toggleProjector: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('learn_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [projector, setProjector] = useState<boolean>(() => {
    try {
      return localStorage.getItem('learn_projector') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#F3EDE2' : '#0B0A08');
    }
    try {
      localStorage.setItem('learn_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-projector', String(projector));
    try {
      localStorage.setItem('learn_projector', String(projector));
    } catch {
      // ignore storage errors
    }
  }, [projector]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleProjector = () => {
    setProjector((prev) => {
      const next = !prev;
      if (next) setTheme('light');
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, projector, toggleTheme, toggleProjector }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
