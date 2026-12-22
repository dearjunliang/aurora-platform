import { defineStore } from 'pinia';
import { onScopeDispose, ref } from 'vue';
import { THEME_STORAGE_KEY, toggleThemeMode, type ThemeMode } from '@aurora/shared';
import { globalActions } from '@/micro/apps';

function applyTheme(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode;
  document.documentElement.classList.toggle('dark', mode === 'dark');
}

export const usePreferencesStore = defineStore('preferences', () => {
  const theme = ref<ThemeMode>(globalActions.getState().theme);

  function setTheme(next: ThemeMode): void {
    globalActions.setGlobalState({ theme: next });
  }

  function toggleTheme(): void {
    setTheme(toggleThemeMode(theme.value));
  }

  applyTheme(theme.value);
  const unsubscribe = globalActions.subscribe((state) => {
    theme.value = state.theme;
    localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    applyTheme(state.theme);
  });
  onScopeDispose(unsubscribe);

  return { theme, setTheme, toggleTheme };
});
