<script setup lang="ts">
withDefaults(
  defineProps<{ variant?: 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'gold' }>(),
  { variant: 'neutral' },
);
</script>
<template>
  <span class="base-badge" :class="`base-badge--${variant}`"><slot /></span>
</template>
<style scoped lang="scss">
.base-badge {
  display: inline-flex;
  width: fit-content;
  padding: 0.3rem 0.65rem;
  border-radius: var(--radius-control);
  background: var(--surface-elevated);
  border: 1px solid currentColor;
  color: var(--text-secondary);
  font-size: 0.75rem;
  font-weight: 700;
  &--success {
    color: var(--success);
  }
  &--warning {
    color: var(--warning);
  }
  &--error {
    color: var(--error);
  }
  &--info {
    color: var(--info);
  }
  &--gold {
    background: var(--gold);
    color: var(--text-on-gold);
  }
}
</style>
