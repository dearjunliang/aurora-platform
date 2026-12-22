<script lang="ts">
export type MetricTrend = 'up' | 'down' | 'neutral';

export interface MetricCardProps {
  label: string;
  value: string | number;
  delta?: string;
  trend?: MetricTrend;
  hint?: string;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';

defineOptions({ name: 'AuMetricCard' });
const props = withDefaults(defineProps<MetricCardProps>(), { trend: 'neutral' });
const trendSymbol = computed(() => ({ up: '↗', down: '↘', neutral: '→' })[props.trend]);
</script>

<template>
  <article class="au-metric-card">
    <div class="au-metric-card__topline">
      <span class="au-metric-card__label">{{ label }}</span>
      <span v-if="$slots.icon" class="au-metric-card__icon"><slot name="icon" /></span>
    </div>
    <strong class="au-metric-card__value">{{ value }}</strong>
    <div class="au-metric-card__footer">
      <span v-if="delta" class="au-metric-card__delta" :data-trend="trend">
        <span aria-hidden="true">{{ trendSymbol }}</span>
        {{ delta }}
      </span>
      <span v-if="hint" class="au-metric-card__hint">{{ hint }}</span>
    </div>
  </article>
</template>

<style scoped>
.au-metric-card {
  position: relative;
  min-width: 0;
  padding: 22px;
  overflow: hidden;
  background: var(--au-surface, #ffffff);
  border: 1px solid var(--au-line, #dfe5e1);
  border-radius: 10px;
}

.au-metric-card::after {
  position: absolute;
  right: -26px;
  bottom: -50px;
  width: 100px;
  height: 100px;
  border: 1px solid var(--au-line, #dfe5e1);
  border-radius: 50%;
  content: '';
}

.au-metric-card__topline,
.au-metric-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.au-metric-card__label {
  color: var(--au-muted, #63706c);
  font-size: 13px;
}

.au-metric-card__icon {
  display: inline-flex;
  color: var(--au-accent, #315c52);
}

.au-metric-card__value {
  display: block;
  margin: 18px 0 12px;
  color: var(--au-ink, #17211f);
  font-size: 34px;
  font-variant-numeric: tabular-nums;
  font-weight: 650;
  letter-spacing: -0.04em;
  line-height: 1;
}

.au-metric-card__footer {
  min-height: 20px;
  font-size: 12px;
}

.au-metric-card__delta {
  color: var(--au-muted, #63706c);
  font-weight: 650;
}

.au-metric-card__delta[data-trend='up'] {
  color: var(--au-success, #28795b);
}

.au-metric-card__delta[data-trend='down'] {
  color: var(--au-danger, #b14a43);
}

.au-metric-card__hint {
  margin-left: auto;
  color: var(--au-muted, #63706c);
}
</style>
