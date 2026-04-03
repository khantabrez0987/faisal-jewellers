'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

type ThemeName = 'pink' | 'purple';

const THEMES: ThemeName[] = ['pink', 'purple'];

function subscribe() {
  return () => {};
}

function getSavedTheme(): ThemeName {
  const savedTheme = window.localStorage.getItem('fj-theme') as ThemeName | null;
  return savedTheme && THEMES.includes(savedTheme) ? savedTheme : 'pink';
}

export function ThemeSwitcher() {
  const isHydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [themeOverride, setThemeOverride] = useState<ThemeName | null>(null);

  const activeTheme = isHydrated ? themeOverride ?? getSavedTheme() : 'pink';

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    document.documentElement.setAttribute('data-theme', activeTheme);
    window.localStorage.setItem('fj-theme', activeTheme);
  }, [activeTheme, isHydrated]);

  if (!isHydrated) {
    return (
      <div
        aria-hidden="true"
        className="inline-flex h-[38px] w-[132px] items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] p-1"
      />
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] p-1">
      {THEMES.map((option) => {
        const isActive = activeTheme === option;

        return (
          <button
            key={option}
            type="button"
            onClick={() => setThemeOverride(option)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] ${
              isActive
                ? 'bg-[color:var(--accent)] text-white'
                : 'text-[color:var(--muted)] hover:text-[color:var(--ink)]'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
