<script setup lang="ts">
import {
  ArrowDown,
  Bell,
  Expand,
  Fold,
  Moon,
  Sunny,
  SwitchButton,
  User,
} from '@element-plus/icons-vue';
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { AuStatusBadge } from '@aurora/ui';
import NotificationDrawer from '@/components/NotificationDrawer.vue';
import SidebarMenuItem from '@/components/SidebarMenuItem.vue';
import { globalActions } from '@/micro/apps';
import { useAuthStore } from '@/stores/auth';
import { useMicroStore } from '@/stores/micro';
import { useNavigationStore } from '@/stores/navigation';
import { usePreferencesStore } from '@/stores/preferences';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const microStore = useMicroStore();
const navigationStore = useNavigationStore();
const preferencesStore = usePreferencesStore();
const mobileOpen = ref(false);
const collapsed = ref(localStorage.getItem('aurora-menu-collapsed') === '1');
const notificationRef = ref<InstanceType<typeof NotificationDrawer>>();
const pageTitle = computed(() => route.meta.title || 'Aurora');
const menuCollapsed = computed(() => collapsed.value && !mobileOpen.value);
const userInitial = computed(() => authStore.user?.displayName.slice(0, 1) || '访');
const badgeStatus = computed(() => {
  if (microStore.status === 'mounted') return 'success';
  if (microStore.status === 'error') return 'danger';
  if (microStore.status === 'loading') return 'warning';
  return 'neutral';
});
const isDark = computed(() => preferencesStore.theme === 'dark');
const themeActionLabel = computed(() => `切换至${isDark.value ? '日间' : '夜间'}模式`);

watch(
  () => authStore.user,
  (current) => {
    globalActions.setGlobalState({
      user: current
        ? { name: current.displayName, roles: [current.role.toLowerCase()] }
        : { name: '访客', roles: ['guest'] },
    });
    if (!current && authStore.initialized) {
      navigationStore.reset();
      void router.replace({ name: 'shell-login', query: { redirect: route.fullPath } });
    }
  },
  { immediate: true },
);

function toggleCollapsed(): void {
  collapsed.value = !collapsed.value;
  localStorage.setItem('aurora-menu-collapsed', collapsed.value ? '1' : '0');
}

async function handleUserCommand(command: string): Promise<void> {
  if (command === 'profile') {
    await router.push('/profile');
  } else if (command === 'notifications') {
    await notificationRef.value?.open();
  } else if (command === 'logout') {
    await authStore.logout();
    navigationStore.reset();
    await router.replace({ name: 'shell-login' });
  }
}
</script>

<template>
  <div class="app-shell" :class="{ 'is-collapsed': collapsed }">
    <button
      v-if="mobileOpen"
      class="sidebar-mask"
      aria-label="关闭导航"
      @click="mobileOpen = false"
    />
    <aside class="sidebar" :class="{ 'is-open': mobileOpen, 'is-collapsed': menuCollapsed }">
      <div class="sidebar__brand-row">
        <router-link class="brand" to="/" @click="mobileOpen = false">
          <span class="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="30" height="30" fill="none">
              <circle cx="18" cy="18" r="4" fill="currentColor" />
              <ellipse
                cx="18"
                cy="18"
                rx="15"
                ry="8"
                stroke="currentColor"
                stroke-width="1.5"
                transform="rotate(-28 18 18)"
              />
              <circle cx="30" cy="10" r="2" fill="currentColor" />
            </svg>
          </span>
          <span v-if="!menuCollapsed"><strong>Aurora</strong><small>ENGINEERING OS</small></span>
        </router-link>
        <button
          class="collapse-button"
          type="button"
          :aria-label="collapsed ? '展开菜单' : '收起菜单'"
          :title="collapsed ? '展开菜单' : '收起菜单'"
          @click="toggleCollapsed"
        >
          <el-icon><Expand v-if="collapsed" /><Fold v-else /></el-icon>
        </button>
      </div>

      <nav v-loading="navigationStore.loading" class="sidebar__menu" aria-label="主导航">
        <el-menu
          :default-active="route.path"
          router
          :collapse="menuCollapsed"
          :collapse-transition="false"
          class="sidebar-menu"
        >
          <SidebarMenuItem v-for="item in navigationStore.menus" :key="item.id" :item="item" />
        </el-menu>
      </nav>

      <div v-if="!menuCollapsed" class="sidebar__runtime">
        <span class="nav-caption">运行编组</span>
        <div class="runtime-orbit" aria-hidden="true"><i /><i /><i /><i /></div>
        <strong>4 个应用协同</strong>
        <p>主应用统一认证与权限，子应用专注业务交付。</p>
        <AuStatusBadge
          :status="badgeStatus"
          :label="microStore.statusLabel"
          :pulse="microStore.status === 'loading'"
        />
      </div>

      <div v-if="!menuCollapsed" class="sidebar__footer">
        <span>MONOREPO / V1.0</span>
        <span>Vue · Node · MySQL</span>
      </div>
    </aside>

    <section class="workspace">
      <header class="topbar">
        <div class="topbar__left">
          <button class="menu-button" aria-label="打开导航" @click="mobileOpen = true">
            <span /><span />
          </button>
          <span class="topbar__path">AURORA /</span>
          <strong>{{ pageTitle }}</strong>
        </div>
        <div class="topbar__right">
          <NotificationDrawer ref="notificationRef" />
          <button
            class="theme-toggle"
            type="button"
            :aria-label="themeActionLabel"
            :title="themeActionLabel"
            :aria-pressed="isDark"
            @click="preferencesStore.toggleTheme"
          >
            <el-icon><Sunny v-if="isDark" /><Moon v-else /></el-icon>
            <span>{{ isDark ? '日间' : '夜间' }}</span>
          </button>
          <span class="environment">DEV</span>
          <el-dropdown trigger="click" @command="handleUserCommand">
            <button class="user-menu" type="button" aria-label="用户菜单">
              <span class="user-menu__avatar">{{ userInitial }}</span>
              <span class="user-menu__copy"
                ><strong>{{ authStore.user?.displayName || '访客' }}</strong
                ><small>{{ authStore.user?.role }}</small></span
              >
              <el-icon><ArrowDown /></el-icon>
            </button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile" :icon="User">个人信息</el-dropdown-item>
                <el-dropdown-item command="notifications" :icon="Bell">通知信息</el-dropdown-item>
                <el-dropdown-item command="logout" :icon="SwitchButton" divided
                  >退出登录</el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>
      <main class="workspace__main">
        <router-view v-slot="{ Component }">
          <transition name="page-fade" mode="out-in"><component :is="Component" /></transition>
        </router-view>
      </main>
    </section>
  </div>
</template>
