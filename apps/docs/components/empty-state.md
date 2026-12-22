# AuEmptyState

用于没有可展示内容时解释现状并给出下一步。适用于搜索无结果、首次使用或局部内容为空。

## 示例

<div class="component-demo">
  <AuEmptyState title="没有找到用户" description="调整搜索条件，或创建第一位领域用户。" action-label="清空搜索" />
</div>

```vue
<script setup lang="ts">
import { AuEmptyState } from '@aurora/ui';

function resetSearch() {
  // 清空查询条件并重新请求
}
</script>

<template>
  <AuEmptyState
    title="没有找到用户"
    description="调整搜索条件，或创建第一位领域用户。"
    action-label="清空搜索"
    @action="resetSearch"
  />
</template>
```

## Props

| 名称          | 类型     | 必填 | 默认值 | 说明                                 |
| ------------- | -------- | ---- | ------ | ------------------------------------ |
| `title`       | `string` | 是   | —      | 说明当前空状态，不写模糊的“出错了”   |
| `description` | `string` | 否   | —      | 解释原因或提供解决方向               |
| `actionLabel` | `string` | 否   | —      | 提供后显示动作按钮；文案使用明确动词 |

## Slots

| 名称      | 参数 | 说明                             |
| --------- | ---- | -------------------------------- |
| `icon`    | 无   | 替换默认线框图标                 |
| `default` | 无   | 在说明与动作按钮之间插入补充内容 |

## Events

| 名称     | 参数 | 触发时机                    |
| -------- | ---- | --------------------------- |
| `action` | 无   | 点击 `actionLabel` 对应按钮 |

## 使用建议

接口加载失败优先保留错误原因和重试入口，不要一概转换成“暂无数据”。无搜索结果的文案应与搜索条件相关；首次空目录可以提供“新增”动作。
