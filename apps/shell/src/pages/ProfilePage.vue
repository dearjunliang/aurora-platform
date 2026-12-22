<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { formatDateTime, type RoleOption } from '@aurora/shared';
import { AuPageHeader, AuStatusBadge } from '@aurora/ui';
import { getRoleOptions } from '@/api/rbac';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const roleOptions = ref<RoleOption[]>([]);
const roleName = computed(
  () =>
    roleOptions.value.find((role) => role.code === auth.user?.role)?.name ?? auth.user?.role ?? '—',
);

onMounted(async () => {
  try {
    roleOptions.value = await getRoleOptions();
  } catch {
    roleOptions.value = [];
  }
});
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="ACCOUNT / PROFILE"
      title="个人信息"
      description="查看当前登录账号的角色、团队与会话有效期。只有本人可以查看此页面。"
    />
    <section v-if="auth.user" class="profile-grid">
      <article class="profile-card profile-card--identity">
        <div class="profile-avatar">{{ auth.user.displayName.slice(0, 1) }}</div>
        <h2>{{ auth.user.displayName }}</h2>
        <p>@{{ auth.user.username }}</p>
        <div class="profile-badges">
          <AuStatusBadge
            :status="auth.user.status === 'ENABLED' ? 'success' : 'neutral'"
            :label="auth.user.status === 'ENABLED' ? '账号正常' : '账号停用'"
          /><AuStatusBadge status="info" :label="roleName" />
        </div>
      </article>
      <article class="profile-card">
        <dl class="profile-list">
          <div>
            <dt>登录名</dt>
            <dd>{{ auth.user.username }}</dd>
          </div>
          <div>
            <dt>显示名称</dt>
            <dd>{{ auth.user.displayName }}</dd>
          </div>
          <div>
            <dt>工作邮箱</dt>
            <dd>{{ auth.user.email }}</dd>
          </div>
          <div>
            <dt>所属团队</dt>
            <dd>{{ auth.user.department }}</dd>
          </div>
          <div>
            <dt>角色</dt>
            <dd>{{ roleName }}（{{ auth.user.role }}）</dd>
          </div>
          <div>
            <dt>创建时间</dt>
            <dd>{{ formatDateTime(auth.user.createdAt) }}</dd>
          </div>
          <div>
            <dt>会话有效期至</dt>
            <dd>{{ auth.sessionExpiresAt ? formatDateTime(auth.sessionExpiresAt) : '—' }}</dd>
          </div>
        </dl>
      </article>
    </section>
  </div>
</template>
