# @aurora/ui

Aurora 的 Vue 3 共享组件库。组件只依赖 Vue，通过 CSS 变量适配不同应用，不反向依赖任何 `apps`。

## 组件

| 组件            | 用途                       | 详细文档                               |
| --------------- | -------------------------- | -------------------------------------- |
| `AuPageHeader`  | 页面标题、说明、右侧操作区 | `apps/docs/components/page-header.md`  |
| `AuMetricCard`  | 指标值、趋势和辅助说明     | `apps/docs/components/metric-card.md`  |
| `AuStatusBadge` | 运行或业务状态             | `apps/docs/components/status-badge.md` |
| `AuEmptyState`  | 空结果、异常后的下一步动作 | `apps/docs/components/empty-state.md`  |

## 使用

```ts
import { createApp } from 'vue';
import { AuroraUi } from '@aurora/ui';
import '@aurora/ui/style.css';

createApp(App).use(AuroraUi);
```

也可按需导入组件：

```vue
<script setup lang="ts">
import { AuStatusBadge } from '@aurora/ui';
</script>

<template>
  <AuStatusBadge status="success" label="运行正常" />
</template>
```

## 开发检查

```bash
pnpm --filter @aurora/ui build
pnpm --filter @aurora/ui test
pnpm --filter @aurora/ui typecheck
pnpm dev:docs               # 在文档站进行可视化验证
```

新增组件必须同时提供：组件源码、命名导出、单元测试、VitePress 页面、Props / Slots / Events 文档。公共组件禁止直接调用业务 API。
