import { useEffect, useState } from 'react';

type Theme = 'system' | 'light' | 'dark';

const labels: Record<Theme, string> = {
  system: 'System theme',
  light: 'Light theme',
  dark: 'Dark theme',
};

function getStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem('theme') as Theme | null;
    return stored && ['system', 'light', 'dark'].includes(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function setStoredTheme(theme: Theme) {
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Theme still applies for the current page even when storage is unavailable.
  }
}

function applyTheme(theme: Theme) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldUseDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', shouldUseDark);
  document.documentElement.dataset.theme = theme;
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const nextTheme = getStoredTheme();
    setTheme(nextTheme);
    applyTheme(nextTheme);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (getStoredTheme() === 'system') {
        applyTheme('system');
      }
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const cycleTheme = () => {
    const nextTheme: Theme = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    setStoredTheme(nextTheme);
    setTheme(nextTheme);
    applyTheme(nextTheme);
  };

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="inline-flex size-11 items-center justify-center rounded-full border border-ink/12 bg-white/50 text-ink transition hover:-translate-y-0.5 hover:border-clay dark:border-stone-100/12 dark:bg-white/5 dark:text-stone-100"
      aria-label={`Switch theme. Current: ${labels[theme]}`}
      title={labels[theme]}
    >
      <span aria-hidden="true" className="text-xs font-black uppercase tracking-tight">
        {theme === 'dark' ? 'D' : theme === 'light' ? 'L' : 'S'}
      </span>
    </button>
  );
}
