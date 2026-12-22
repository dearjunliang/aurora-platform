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
      eyebrow="403 / ACCESS DENIED"
      title="当前角色无权访问"
      description="此页面或按钮权限未分配给当前角色。菜单与按钮权限由主应用角色权限页面统一配置。"
    />
    <section class="state-panel">
      <AuEmptyState
        title="权限不足"
        description="可以返回当前角色可访问的第一个页面，或联系管理员调整角色权限。"
        action-label="返回可访问页面"
        @action="router.replace(navigation.firstAccessiblePath)"
      />
    </section>
  </div>
</template>
