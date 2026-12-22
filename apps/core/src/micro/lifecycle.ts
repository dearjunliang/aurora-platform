import {
  createGlobalStateActions,
  isThemeMode,
  THEME_STORAGE_KEY,
  type GlobalState,
  type GlobalStateActions,
  type ThemeMode,
} from '@aurora/shared';
import { createPinia } from 'pinia';
import { createApp, type App as VueApp } from 'vue';
import App from '../App.vue';
import { createCoreRouter } from '../router';
import type { Router } from 'vue-router';
import { coreActionsKey } from './context';

export interface CoreMicroProps {
  container?: HTMLElement;
  actions?: GlobalStateActions;
  [key: string]: unknown;
}

let app: VueApp | null = null;
let router: Router | null = null;
let unsubscribeGlobalState: (() => void) | null = null;

function readLocalTheme(): ThemeMode {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (isThemeMode(stored)) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyGlobalState(state: GlobalState): void {
  document.documentElement.dataset.locale = state.locale;
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.classList.toggle('dark', state.theme === 'dark');
}

export function createCoreApp(props: CoreMicroProps) {
  destroyCoreApp();
  const standalone = !window.__POWERED_BY_QIANKUN__;
  const pinia = createPinia();
  const actions =
    props.actions ??
    createGlobalStateActions({
      user: { name: '访客', roles: ['guest'] },
      locale: 'zh-CN',
      theme: readLocalTheme(),
    });

  router = createCoreRouter(standalone ? '/' : '/core');
  app = createApp(App);
  app.use(pinia);
  app.use(router);
  app.provide(coreActionsKey, actions);
  document.body.classList.toggle('core-standalone', standalone);

  const mountNode =
    props.container?.querySelector('#core-app') ?? document.querySelector('#core-app');
  if (!mountNode) throw new Error('未找到核心子应用挂载节点 #core-app');

  applyGlobalState(actions.getState());
  unsubscribeGlobalState = actions.subscribe(applyGlobalState);
  app.mount(mountNode);

  if (!standalone) {
    actions.setGlobalState({ lastVisitedAt: new Date().toISOString() });
  }
}

export function destroyCoreApp() {
  unsubscribeGlobalState?.();
  unsubscribeGlobalState = null;
  app?.unmount();
  app = null;
  router = null;
  document.body.classList.remove('core-standalone');
}
