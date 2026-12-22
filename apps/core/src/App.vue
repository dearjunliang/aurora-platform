<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import CoreLayout from './layouts/CoreLayout.vue';
</script>

<template>
  <el-config-provider :locale="zhCn">
    <CoreLayout />
  </el-config-provider>
</template>
