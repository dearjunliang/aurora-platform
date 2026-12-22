import { describe, expect, it } from 'vitest';
import { isThemeMode, THEME_STORAGE_KEY, toggleThemeMode } from '../src';

describe('theme utilities', () => {
  it('validates supported modes', () => {
    expect(isThemeMode('light')).toBe(true);
    expect(isThemeMode('dark')).toBe(true);
    expect(isThemeMode('system')).toBe(false);
    expect(isThemeMode(null)).toBe(false);
  });

  it('toggles between light and dark', () => {
    expect(toggleThemeMode('light')).toBe('dark');
    expect(toggleThemeMode('dark')).toBe('light');
  });

  it('uses a stable persistence key', () => {
    expect(THEME_STORAGE_KEY).toBe('aurora-theme');
  });
});
