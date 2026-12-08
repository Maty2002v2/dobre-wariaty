<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'primary' | 'secondary'; disabled?: boolean }>(), {
  variant: 'primary',
  disabled: false,
});
</script>

<template>
  <button type="button" class="base-button" :class="`base-button--${variant}`" :disabled="disabled">
    <slot />
  </button>
</template>

<style scoped lang="scss">
.base-button {
  min-height: 44px;
  padding: 0.7rem 1rem;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  font-weight: 650;
  cursor: pointer;
  transition:
    box-shadow 150ms ease,
    transform 150ms ease;
  &--primary {
    background: var(--primary);
    color: var(--on-primary);
  }
  &--secondary {
    background: var(--surface-elevated);
    color: var(--text-primary);
    border-color: var(--border);
  }
  &:hover:not(:disabled) {
    box-shadow: var(--shadow-card);
    transform: translateY(-1px);
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
}
</style>
