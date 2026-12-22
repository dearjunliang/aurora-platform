import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export type MicroStatus = 'idle' | 'loading' | 'mounted' | 'unmounted' | 'error';

export const useMicroStore = defineStore('micro', () => {
  const status = ref<MicroStatus>('idle');
  const activeApp = ref('');
  const lastError = ref('');
  const statusLabel = computed(() => {
    const labels: Record<MicroStatus, string> = {
      idle: '等待进入',
      loading: '正在装载',
      mounted: '运行正常',
      unmounted: '已卸载',
      error: '加载异常',
    };
    return labels[status.value];
  });

  function setStatus(nextStatus: MicroStatus, appName = '') {
    status.value = nextStatus;
    activeApp.value = appName;
    if (nextStatus !== 'error') lastError.value = '';
  }

  function setError(message: string) {
    status.value = 'error';
    lastError.value = message;
  }

  return { status, activeApp, lastError, statusLabel, setStatus, setError };
});
