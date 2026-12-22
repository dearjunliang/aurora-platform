# AuStatusBadge

短文本状态标识。状态同时通过文字、圆点和颜色表达，避免只依赖颜色传达含义。

## 示例

<div class="component-demo component-demo--row">
  <AuStatusBadge status="success" label="运行正常" />
  <AuStatusBadge status="warning" label="正在装载" pulse />
  <AuStatusBadge status="danger" label="加载异常" />
  <AuStatusBadge status="info" label="远程模块" />
  <AuStatusBadge label="已停用" />
</div>

```vue
<AuStatusBadge status="success" label="运行正常" />
<AuStatusBadge status="warning" label="正在装载" :pulse="true" />
```

## Props

| 名称     | 类型                                                        | 必填 | 默认值      | 说明                         |
| -------- | ----------------------------------------------------------- | ---- | ----------- | ---------------------------- |
| `label`  | `string`                                                    | 是   | —           | 可读状态文本                 |
| `status` | `'success' \| 'warning' \| 'danger' \| 'info' \| 'neutral'` | 否   | `'neutral'` | 语义类型                     |
| `pulse`  | `boolean`                                                   | 否   | `false`     | 圆点扩散动画，适合进行中状态 |

## Slots / Events

无。保持组件非交互；如果需要重试或查看详情，在徽章旁提供独立按钮。

## 状态映射

| 业务含义             | 推荐 status | pulse |
| -------------------- | ----------- | ----- |
| 已挂载、已启用、成功 | `success`   | 否    |
| 加载中、处理中       | `warning`   | 可选  |
| 加载失败、接口异常   | `danger`    | 否    |
| 远程、信息提示       | `info`      | 否    |
| 未激活、已停用       | `neutral`   | 否    |

动画会在用户启用“减少动态效果”时自动停止。
