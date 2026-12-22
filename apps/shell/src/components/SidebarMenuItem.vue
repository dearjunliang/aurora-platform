<script setup lang="ts">
import type { Component } from 'vue';
import type { MenuItem } from '@aurora/shared';
import {
  Connection,
  DataAnalysis,
  DataBoard,
  Document,
  Folder,
  Grid,
  Key,
  Lock,
  Menu as MenuIcon,
  Odometer,
  Setting,
  Tools,
  User,
} from '@element-plus/icons-vue';

defineOptions({ name: 'SidebarMenuItem' });
defineProps<{ item: MenuItem }>();

const icons: Record<string, Component> = {
  Odometer,
  Connection,
  Grid,
  DataBoard,
  Setting,
  Tools,
  User,
  Key,
  Lock,
  Menu: MenuIcon,
  DataAnalysis,
  Document,
  Folder,
};
const iconFor = (name: string): Component => icons[name] ?? Document;
</script>

<template>
  <el-sub-menu v-if="item.type === 'DIRECTORY' && item.children?.length" :index="`dir-${item.id}`">
    <template #title>
      <el-icon><component :is="iconFor(item.icon)" /></el-icon>
      <span>{{ item.title }}</span>
    </template>
    <SidebarMenuItem v-for="child in item.children" :key="child.id" :item="child" />
  </el-sub-menu>
  <el-menu-item v-else-if="item.type === 'MENU'" :index="item.path">
    <el-icon><component :is="iconFor(item.icon)" /></el-icon>
    <template #title
      ><span>{{ item.title }}</span></template
    >
  </el-menu-item>
</template>
