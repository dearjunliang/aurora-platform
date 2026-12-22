<script lang="ts">
export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
}
</script>

<script setup lang="ts">
defineOptions({ name: 'AuPageHeader' });
defineProps<PageHeaderProps>();
</script>

<template>
  <header class="au-page-header">
    <div class="au-page-header__copy">
      <p v-if="eyebrow" class="au-page-header__eyebrow">{{ eyebrow }}</p>
      <h1 class="au-page-header__title">{{ title }}</h1>
      <p v-if="description" class="au-page-header__description">{{ description }}</p>
      <slot />
    </div>
    <div v-if="$slots.actions" class="au-page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.au-page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 28px;
}

.au-page-header__copy {
  max-width: 760px;
}

.au-page-header__eyebrow {
  margin: 0 0 8px;
  color: var(--au-accent, #315c52);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.au-page-header__title {
  margin: 0;
  color: var(--au-ink, #17211f);
  font-size: clamp(26px, 4vw, 38px);
  font-weight: 650;
  letter-spacing: -0.04em;
  line-height: 1.18;
}

.au-page-header__description {
  margin: 12px 0 0;
  color: var(--au-muted, #63706c);
  font-size: 14px;
  line-height: 1.75;
}

.au-page-header__actions {
  display: flex;
  flex: none;
  gap: 12px;
  padding-top: 20px;
}

@media (max-width: 640px) {
  .au-page-header {
    flex-direction: column;
    gap: 16px;
  }

  .au-page-header__actions {
    width: 100%;
    padding-top: 0;
  }
}
</style>
