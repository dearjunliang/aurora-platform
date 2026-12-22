# AuPageHeader

页面级标题组件。用于建立“辅助标识 → 主标题 → 说明 → 操作”的阅读顺序，操作区通过插槽交给业务页面。

## 示例

<div class="component-demo">
  <AuPageHeader eyebrow="SYSTEM / USERS" title="用户管理" description="查询平台用户并维护角色与启停状态。" />
</div>

```vue
<script setup lang="ts">
import { AuPageHeader } from '@aurora/ui';
</script>

<template>
  <AuPageHeader
    eyebrow="SYSTEM / USERS"
    title="用户管理"
    description="查询平台用户并维护角色与启停状态。"
  >
    <template #actions>
      <el-button type="primary">新增用户</el-button>
    </template>
  </AuPageHeader>
</template>
```

## Props

| 名称          | 类型     | 必填 | 默认值 | 说明                             |
| ------------- | -------- | ---- | ------ | -------------------------------- |
| `title`       | `string` | 是   | —      | 页面主标题，渲染为 `h1`          |
| `eyebrow`     | `string` | 否   | —      | 标题上方的短标识，建议不超过一行 |
| `description` | `string` | 否   | —      | 页面任务说明，不重复标题         |

## Slots

| 名称      | 参数 | 说明                                 |
| --------- | ---- | ------------------------------------ |
| `default` | 无   | 标题说明下方的扩展内容               |
| `actions` | 无   | 右侧主要操作；窄屏自动移动到标题下方 |

## Events

无。按钮事件由插槽内的业务元素自行处理。

## 使用建议

一个页面只放一个 `AuPageHeader`，避免多个 `h1`。操作区优先放 1 个主按钮或少量相关动作；操作过多时使用菜单，不要让标题区域变成工具栏。
