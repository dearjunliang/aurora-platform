import {
  createGlobalStateActions,
  isThemeMode,
  THEME_STORAGE_KEY,
  type GlobalState,
  type ThemeMode,
} from '@aurora/shared';
import { loadMicroApp, type MicroApp } from 'qiankun';
import { useMicroStore } from '@/stores/micro';

function readInitialTheme(): ThemeMode {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (isThemeMode(stored)) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const globalActions = createGlobalStateActions({
  user: { name: '访客', roles: ['guest'] },
  locale: 'zh-CN',
  theme: readInitialTheme(),
} satisfies GlobalState);

export function mountCoreApp(container: HTMLElement): MicroApp {
  const microStore = useMicroStore();
  const app = loadMicroApp(
    {
      name: 'aurora-core',
      entry: import.meta.env.VITE_CORE_ENTRY || '//localhost:5174',
      container,
      props: { actions: globalActions },
      loader: (loading) => {
        if (loading) microStore.setStatus('loading', 'aurora-core');
      },
    },
    {
      loadTimeout: 15000,
      sandbox: { styleIsolation: true },
    },
    {
      beforeLoad: async (app) => microStore.setStatus('loading', app.name),
      beforeMount: async (app) => microStore.setStatus('loading', app.name),
      afterMount: async (app) => microStore.setStatus('mounted', app.name),
      beforeUnmount: async (app) => microStore.setStatus('loading', app.name),
      afterUnmount: async (app) => microStore.setStatus('unmounted', app.name),
    },
  );

  app.mountPromise.catch((error: unknown) => {
    microStore.setError(
      error instanceof Error ? error.message : '子应用加载失败，请检查服务是否启动',
    );
  });
  return app;
}
