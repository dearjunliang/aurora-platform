import { createRouter, createWebHistory } from 'vue-router';

export function createCoreRouter(base: string) {
  return createRouter({
    history: createWebHistory(base),
    routes: [
      { path: '/', redirect: '/dashboard' },
      {
        path: '/dashboard',
        name: 'core-dashboard',
        component: () => import('@/pages/DashboardPage.vue'),
        meta: { title: '业务概览' },
      },
      {
        path: '/settings',
        name: 'core-settings',
        component: () => import('@/pages/SettingsPage.vue'),
        meta: { title: '运行设置' },
      },
      { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
    ],
  });
}
