<script setup lang="ts">
import { computed } from 'vue';
import { AuPageHeader, AuStatusBadge } from '@aurora/ui';

const poweredByQiankun = Boolean(window.__POWERED_BY_QIANKUN__);
const runtimeMode = computed(() => (poweredByQiankun ? 'Qiankun 集成模式' : '独立运行模式'));
const settings = [
  { key: '应用标识', value: 'aurora-core', note: '与主应用 loadMicroApp 的名称保持一致' },
  { key: '运行模式', value: runtimeMode.value, note: '由 __POWERED_BY_QIANKUN__ 自动识别' },
  {
    key: '路由 Base',
    value: poweredByQiankun ? '/core' : '/',
    note: '避免子应用路由污染主应用历史记录',
  },
  {
    key: 'API Base',
    value: import.meta.env.VITE_API_BASE_URL || '/api/node/v1',
    note: '后续业务 API 沿用 Node 前缀，认证由 Shell 统一管理',
  },
  { key: '样式沙箱', value: 'styleIsolation', note: '主应用开启 Qiankun 3 样式隔离' },
];
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="CORE / RUNTIME"
      title="运行设置"
      description="这里展示当前实例实际生效的微前端参数，便于在独立开发和集成联调时快速核对。"
    />
    <section class="settings-panel">
      <div class="settings-panel__head">
        <div>
          <span>RUNTIME CONTRACT</span>
          <h2>当前实例</h2>
        </div>
        <AuStatusBadge status="success" :label="runtimeMode" />
      </div>
      <dl>
        <div v-for="item in settings" :key="item.key">
          <dt>{{ item.key }}</dt>
          <dd>
            <code>{{ item.value }}</code><span>{{ item.note }}</span>
          </dd>
        </div>
      </dl>
    </section>
  </div>
</template>
