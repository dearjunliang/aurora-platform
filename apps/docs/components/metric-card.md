# AuMetricCard

展示一个可快速扫描的指标。趋势只表达方向，不替代完整图表；`hint` 用于补充口径或来源。

## 示例

<div class="component-demo">
  <AuMetricCard label="领域用户" value="128" delta="较昨日 +12" trend="up" hint="实时 API" />
</div>

```vue
<AuMetricCard label="领域用户" :value="128" delta="较昨日 +12" trend="up" hint="实时 API">
  <template #icon><UserIcon /></template>
</AuMetricCard>
```

## Props

| 名称    | 类型                          | 必填 | 默认值      | 说明                               |
| ------- | ----------------------------- | ---- | ----------- | ---------------------------------- |
| `label` | `string`                      | 是   | —           | 指标名称                           |
| `value` | `string \| number`            | 是   | —           | 主值；非数字指标如 `REST` 也可使用 |
| `delta` | `string`                      | 否   | —           | 变化值或简短状态说明               |
| `trend` | `'up' \| 'down' \| 'neutral'` | 否   | `'neutral'` | 控制方向符号与语义色               |
| `hint`  | `string`                      | 否   | —           | 右侧辅助信息，如数据来源或单位口径 |

## Slots

| 名称   | 参数 | 说明                             |
| ------ | ---- | -------------------------------- |
| `icon` | 无   | 标题行右侧的小图标，建议 16–20px |

## Events

无。需要点击卡片查看明细时，由外层语义链接包裹或在外层提供明确按钮，不要给组件隐式添加点击行为。

## 使用建议

数值格式化在调用方完成，例如使用 `formatCompactNumber`。数据尚未返回时显示 `—` 并说明原因，不要把加载中伪造为 `0`。
