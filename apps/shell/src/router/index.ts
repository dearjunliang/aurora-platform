import { createRouter, createWebHistory } from 'vue-router';
import { pinia } from '@/stores';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'shell-login',
      component: () => import('@/pages/LoginPage.vue'),
      meta: { title: '登录', public: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      children: [
        {
          path: '',
          name: 'overview',
          component: () => import('@/pages/OverviewPage.vue'),
          meta: { title: '运行总览' },
        },
        {
          path: 'architecture',
          name: 'architecture',
          component: () => import('@/pages/ArchitecturePage.vue'),
          meta: { title: '架构地图' },
        },
        {
          path: 'system/users',
          name: 'system-users',
          component: () => import('@/pages/UsersPage.vue'),
          meta: { title: '用户管理' },
        },
        {
          path: 'system/roles',
          name: 'system-roles',
          component: () => import('@/pages/RolesPage.vue'),
          meta: { title: '角色权限' },
        },
        {
          path: 'system/menus',
          name: 'system-menus',
          component: () => import('@/pages/MenusPage.vue'),
          meta: { title: '菜单管理' },
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/pages/ProfilePage.vue'),
          meta: { title: '个人信息', allowAnyAuth: true },
        },
        {
          path: '403',
          name: 'forbidden',
          component: () => import('@/pages/ForbiddenPage.vue'),
          meta: { title: '无权访问', allowAnyAuth: true },
        },
        { path: 'core', redirect: '/core/dashboard' },
        {
          path: 'core/:pathMatch(.*)*',
          name: 'core',
          component: () => import('@/pages/MicroAppPage.vue'),
          meta: { title: '核心工作台' },
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/pages/NotFoundPage.vue'),
          meta: { title: '页面不存在', allowAnyAuth: true },
        },
      ],
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach(async (to) => {
  const auth = useAuthStore(pinia);
  const navigation = useNavigationStore(pinia);
  if (!auth.initialized) await auth.restore();
  if (to.meta.public) {
    return to.name === 'shell-login' && auth.isAuthenticated ? { name: 'overview' } : true;
  }
  if (!auth.isAuthenticated) {
    navigation.reset();
    return { name: 'shell-login', query: { redirect: to.fullPath } };
  }
  if (!navigation.loaded) {
    try {
      await navigation.load();
    } catch {
      return { name: 'forbidden' };
    }
  }
  if (to.meta.allowAnyAuth) return true;
  return navigation.canAccessPath(to.path) ? true : { name: 'forbidden' };
});
