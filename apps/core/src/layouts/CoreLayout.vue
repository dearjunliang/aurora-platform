<script setup lang="ts">
import { DataBoard, Moon, Setting, Sunny } from '@element-plus/icons-vue';
import { computed, inject, onScopeDispose, ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  THEME_STORAGE_KEY,
  toggleThemeMode,
  type GlobalStateActions,
  type ThemeMode,
} from '@aurora/shared';
import { coreActionsKey } from '../micro/context';

const route = useRoute();
const injectedActions = inject(coreActionsKey);
if (!injectedActions) throw new Error('Core 全局状态未注入');
const actions: GlobalStateActions = injectedActions;
const isStandalone = !window.__POWERED_BY_QIANKUN__;
const theme = ref<ThemeMode>(actions.getState().theme);
const isDark = computed(() => theme.value === 'dark');
const themeActionLabel = computed(() => `切换至${isDark.value ? '日间' : '夜间'}模式`);

const unsubscribe = actions.subscribe((state) => {
  theme.value = state.theme;
});
onScopeDispose(unsubscribe);

function toggleTheme(): void {
  const next = toggleThemeMode(theme.value);
  localStorage.setItem(THEME_STORAGE_KEY, next);
  actions.setGlobalState({ theme: next });
}
</script>

<template>
  <div class="core-app" :class="{ 'is-standalone': isStandalone }">
    <header class="core-app__header">
      <div>
        <span class="core-app__mark">CORE</span><strong>核心业务系统</strong
        ><span class="core-app__env">{{ isStandalone ? '独立运行' : 'Qiankun 子应用' }}</span>
      </div>
      <div class="core-app__header-actions">
        <button
          v-if="isStandalone"
          class="core-theme-toggle"
          type="button"
          :aria-label="themeActionLabel"
          :title="themeActionLabel"
          :aria-pressed="isDark"
          @click="toggleTheme"
        >
          <el-icon><Sunny v-if="isDark" /><Moon v-else /></el-icon>
          <span>{{ isDark ? '日间' : '夜间' }}</span>
        </button>
        <span class="core-app__route">{{ route.meta.title }}</span>
      </div>
    </header>
    <nav class="core-tabs" aria-label="核心子应用导航">
      <router-link to="/dashboard" active-class="is-active"
        ><el-icon><DataBoard /></el-icon>业务概览</router-link
      >
      <router-link to="/settings" active-class="is-active"
        ><el-icon><Setting /></el-icon>运行设置</router-link
      >
    </nav>
    <main class="core-app__main">
      <router-view v-slot="{ Component }">
        <transition name="core-fade" mode="out-in"><component :is="Component" /></transition>
      </router-view>
    </main>
  </div>
</template>
