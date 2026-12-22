<script setup lang="ts">
import { AuEmptyState, AuPageHeader } from '@aurora/ui';
import { useRouter } from 'vue-router';
import { useNavigationStore } from '@/stores/navigation';

const router = useRouter();
const navigation = useNavigationStore();
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="404 / NOT FOUND"
      title="页面不存在"
      description="当前地址没有对应的主应用页面。如果这是通过菜单配置新增的路径，请同时实现对应页面路由。"
    />
    <section class="state-panel">
      <AuEmptyState
        title="没有找到页面"
        description="检查地址，或返回当前角色可访问的菜单页面。"
        action-label="返回工作台"
        @action="router.replace(navigation.firstAccessiblePath)"
      />
    </section>
  </div>
</template>
