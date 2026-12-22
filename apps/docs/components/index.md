# 共享组件

`@aurora/ui` 是无业务耦合的 Vue 3 组件层。组件源码、测试、构建产物和本文档位于同一 monorepo，修改后可通过 Turbo 同时验证所有消费应用。

## 安装与引入

工作区依赖：

```json
{
  "dependencies": {
    "@aurora/ui": "workspace:*"
  }
}
```

完整注册：

```ts
import { AuroraUi } from '@aurora/ui';
import '@aurora/ui/style.css';

app.use(AuroraUi);
```

按需引入：

```vue
<script setup lang="ts">
import { AuStatusBadge } from '@aurora/ui';
import '@aurora/ui/style.css';
</script>
```

## 组件清单

| 组件                            | 场景                     | 不应承担               |
| ------------------------------- | ------------------------ | ---------------------- |
| [AuPageHeader](./page-header)   | 页面主标题、说明、操作区 | 复杂表单、全局导航     |
| [AuMetricCard](./metric-card)   | 单个业务或运行指标       | 完整趋势图、可编辑表单 |
| [AuStatusBadge](./status-badge) | 短状态文本和语义色       | 长错误说明、交互按钮   |
| [AuEmptyState](./empty-state)   | 空数据与下一步动作       | 代替所有异常页面       |

## 主题变量

| 变量           | 作用           | 默认      |
| -------------- | -------------- | --------- |
| `--au-ink`     | 主要文字       | `#17211f` |
| `--au-muted`   | 次要文字       | `#63706c` |
| `--au-accent`  | 强调色和主按钮 | `#315c52` |
| `--au-surface` | 卡片背景       | `#ffffff` |
| `--au-line`    | 分隔线         | `#dfe5e1` |
| `--au-soft`    | 浅强调背景     | `#edf2ef` |

组件保留默认值，接入方可以只覆盖变量，不需要覆盖内部类名。`@aurora/ui/style.css` 已包含日间与夜间令牌；暗色使用 `:root[data-theme='dark']` 或 `:root.dark`。强调背景上的文字使用 `--au-on-accent`，不要在组件内硬编码白色。完整规则见 [界面主题与滚动](../guide/ui-preferences)。

## 可访问性与质量约定

- 装饰性图标使用 `aria-hidden`；状态不能只有颜色，还必须带文字。
- 操作按钮保留键盘焦点样式。
- 动画响应 `prefers-reduced-motion`。
- 组件测试至少覆盖渲染、关键属性与自定义事件。
- API 表中的可选标记和默认值必须与源码一致。
