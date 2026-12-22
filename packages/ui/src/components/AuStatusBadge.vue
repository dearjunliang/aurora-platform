<script lang="ts">
export type BadgeStatus = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface StatusBadgeProps {
  status?: BadgeStatus;
  label: string;
  pulse?: boolean;
}
</script>

<script setup lang="ts">
defineOptions({ name: 'AuStatusBadge' });
withDefaults(defineProps<StatusBadgeProps>(), { status: 'neutral', pulse: false });
</script>

<template>
  <span class="au-status-badge" :data-status="status">
    <span class="au-status-badge__dot" :class="{ 'is-pulsing': pulse }" aria-hidden="true" />
    <span>{{ label }}</span>
  </span>
</template>

<style scoped>
.au-status-badge {
  --badge-color: var(--au-muted, #63706c);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: fit-content;
  padding: 5px 9px;
  color: var(--badge-color);
  font-size: 12px;
  font-weight: 650;
  line-height: 1;
  white-space: nowrap;
  background: color-mix(in srgb, var(--badge-color) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--badge-color) 22%, transparent);
  border-radius: 999px;
}

.au-status-badge[data-status='success'] {
  --badge-color: var(--au-success, #28795b);
}
.au-status-badge[data-status='warning'] {
  --badge-color: var(--au-warning, #a56a17);
}
.au-status-badge[data-status='danger'] {
  --badge-color: var(--au-danger, #b14a43);
}
.au-status-badge[data-status='info'] {
  --badge-color: var(--au-info, #376ca8);
}

.au-status-badge__dot {
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
}

.au-status-badge__dot.is-pulsing {
  animation: au-status-pulse 1.8s ease-out infinite;
}

@keyframes au-status-pulse {
  0% {
    box-shadow: 0 0 0 0 currentColor;
  }
  70% {
    box-shadow: 0 0 0 5px transparent;
  }
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .au-status-badge__dot.is-pulsing {
    animation: none;
  }
}
</style>
