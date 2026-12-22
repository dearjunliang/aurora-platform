<script lang="ts">
export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
}
</script>

<script setup lang="ts">
defineOptions({ name: 'AuEmptyState' });
defineProps<EmptyStateProps>();
const emit = defineEmits<{ action: [] }>();
</script>

<template>
  <div class="au-empty-state">
    <div class="au-empty-state__icon" aria-hidden="true">
      <slot name="icon">
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none">
          <path
            d="M10 14.5 24 7l14 7.5v18L24 41l-14-8.5v-18Z"
            stroke="currentColor"
            stroke-width="1.5"
          />
          <path d="m10 14.5 14 8 14-8M24 22.5V41" stroke="currentColor" stroke-width="1.5" />
        </svg>
      </slot>
    </div>
    <h3 class="au-empty-state__title">{{ title }}</h3>
    <p v-if="description" class="au-empty-state__description">{{ description }}</p>
    <slot />
    <button v-if="actionLabel" class="au-empty-state__action" type="button" @click="emit('action')">
      {{ actionLabel }}
    </button>
  </div>
</template>

<style scoped>
.au-empty-state {
  display: grid;
  justify-items: center;
  padding: 48px 24px;
  text-align: center;
}

.au-empty-state__icon {
  display: grid;
  width: 68px;
  height: 68px;
  margin-bottom: 18px;
  color: var(--au-accent, #315c52);
  background: var(--au-soft, #edf2ef);
  border-radius: 50%;
  place-items: center;
}

.au-empty-state__title {
  margin: 0;
  color: var(--au-ink, #17211f);
  font-size: 17px;
}

.au-empty-state__description {
  max-width: 420px;
  margin: 10px 0 0;
  color: var(--au-muted, #63706c);
  font-size: 14px;
  line-height: 1.7;
}

.au-empty-state__action {
  margin-top: 20px;
  padding: 9px 16px;
  color: var(--au-on-accent, #ffffff);
  font: inherit;
  background: var(--au-accent, #315c52);
  border: 0;
  border-radius: 7px;
  cursor: pointer;
}

.au-empty-state__action:focus-visible {
  outline: 2px solid var(--au-accent, #315c52);
  outline-offset: 3px;
}
</style>
