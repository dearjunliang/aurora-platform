import type { ThemeMode } from '../types/global-state.js';

export const THEME_STORAGE_KEY = 'aurora-theme';

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
