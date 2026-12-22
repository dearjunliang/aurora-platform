<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { MicroApp } from 'qiankun';
import { AuStatusBadge } from '@aurora/ui';
import { mountCoreApp } from '@/micro/apps';
import { useMicroStore } from '@/stores/micro';

const microStore = useMicroStore();
const container = ref<HTMLElement>();
let microApp: MicroApp | null = null;

onMounted(() => {
  if (container.value) microApp = mountCoreApp(container.value);
});

onBeforeUnmount(() => {
  if (!microApp) return;
  microApp.unmount().catch((error: unknown) => {
    microStore.setError(error instanceof Error ? error.message : '子应用卸载失败');
  });
  microApp = null;
});
const hint = computed(() => {
  if (microStore.status === 'error')
    return '请确认子应用服务已启动，并检查 VITE_CORE_ENTRY、资源公共路径与浏览器控制台。';
  return '核心子应用由独立 Vite 服务提供，路由与状态已在沙箱内隔离。';
});
</script>

<template>
  <section class="micro-page">
    <div class="micro-page__bar">
      <div><span class="micro-page__pulse" /><strong>aurora-core</strong><span>远程模块</span></div>
      <AuStatusBadge
        :status="
          microStore.status === 'mounted'
            ? 'success'
            : microStore.status === 'error'
              ? 'danger'
              : 'warning'
        "
        :label="microStore.statusLabel"
        :pulse="microStore.status === 'loading'"
      />
    </div>
    <p v-if="microStore.status === 'error'" class="micro-page__error">
      {{ microStore.lastError }}。{{ hint }}
    </p>
    <div id="micro-app-container" ref="container" class="micro-page__container" />
  </section>
</template>
