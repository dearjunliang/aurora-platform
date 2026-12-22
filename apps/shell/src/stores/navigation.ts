import type { MenuItem, NavigationResponse } from '@aurora/shared';
import { defineStore } from 'pinia';
import { computed, onScopeDispose, ref } from 'vue';
import { getNavigation } from '@/api/rbac';

function flatten(items: MenuItem[]): MenuItem[] {
  return items.flatMap((item) => [item, ...flatten(item.children ?? [])]);
}

export const useNavigationStore = defineStore('navigation', () => {
  const menus = ref<MenuItem[]>([]);
  const permissions = ref<Set<string>>(new Set());
  const loaded = ref(false);
  const loading = ref(false);
  const flatMenus = computed(() => flatten(menus.value));
  const firstAccessiblePath = computed(
    () =>
      flatMenus.value.find((item) => item.type === 'MENU' && item.enabled && item.visible)?.path ??
      '/403',
  );

  async function load(force = false): Promise<void> {
    if (loaded.value && !force) return;
    if (loading.value) return;
    loading.value = true;
    try {
      const data: NavigationResponse = await getNavigation();
      menus.value = data.menus;
      permissions.value = new Set(data.permissions);
      loaded.value = true;
    } finally {
      loading.value = false;
    }
  }

  function reset(): void {
    menus.value = [];
    permissions.value = new Set();
    loaded.value = false;
  }

  function can(permission: string): boolean {
    return permissions.value.has(permission);
  }

  function canAccessPath(path: string): boolean {
    return flatMenus.value.some((item) => item.type === 'MENU' && item.path === path);
  }

  const unauthorized = () => reset();
  window.addEventListener('aurora:unauthorized', unauthorized);
  onScopeDispose(() => window.removeEventListener('aurora:unauthorized', unauthorized));

  return {
    menus,
    permissions,
    loaded,
    loading,
    flatMenus,
    firstAccessiblePath,
    load,
    reset,
    can,
    canAccessPath,
  };
});
