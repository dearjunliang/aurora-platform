<script setup lang="ts">
import type { Notification } from '@aurora/shared';
import { formatDateTime } from '@aurora/shared';
import { Bell, Check } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { computed, onMounted, ref } from 'vue';
import { errorMessage } from '@/api/http';
import { getNotifications, markNotificationRead } from '@/api/notification';
import { AuEmptyState, AuStatusBadge } from '@aurora/ui';

const visible = ref(false);
const loading = ref(false);
const notifications = ref<Notification[]>([]);
const unreadCount = computed(() => notifications.value.filter((item) => !item.read).length);

async function load(): Promise<void> {
  loading.value = true;
  try {
    notifications.value = await getNotifications();
  } catch (error) {
    ElMessage.error(errorMessage(error));
  } finally {
    loading.value = false;
  }
}

async function open(): Promise<void> {
  visible.value = true;
  await load();
}

async function markRead(item: Notification): Promise<void> {
  if (item.read) return;
  try {
    const updated = await markNotificationRead(item.id);
    Object.assign(item, updated);
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

function levelStatus(level: Notification['level']): 'info' | 'success' | 'warning' {
  return level;
}

defineExpose({ open });
onMounted(load);
</script>

<template>
  <el-badge :value="unreadCount" :hidden="unreadCount === 0" :max="99">
    <button
      class="header-icon-button"
      type="button"
      aria-label="通知信息"
      title="通知信息"
      @click="open"
    >
      <el-icon><Bell /></el-icon>
    </button>
  </el-badge>
  <el-drawer v-model="visible" title="通知信息" size="min(380px, 92vw)" append-to-body>
    <div v-loading="loading" class="notification-list">
      <AuEmptyState
        v-if="!loading && notifications.length === 0"
        title="暂无通知"
        description="新的系统通知会出现在这里。"
      />
      <article
        v-for="item in notifications"
        :key="item.id"
        class="notification-item"
        :class="{ 'is-read': item.read }"
      >
        <header>
          <AuStatusBadge
            :status="levelStatus(item.level)"
            :label="item.level === 'success' ? '完成' : item.level === 'warning' ? '提醒' : '信息'"
          />
          <time>{{ formatDateTime(item.createdAt) }}</time>
        </header>
        <h3>{{ item.title }}</h3>
        <p>{{ item.content }}</p>
        <el-button v-if="!item.read" link type="primary" :icon="Check" @click="markRead(item)"
          >标记已读</el-button
        >
      </article>
    </div>
  </el-drawer>
</template>
