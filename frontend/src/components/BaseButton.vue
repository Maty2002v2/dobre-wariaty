<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue';
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'gold' | 'ghost' | 'danger';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
  }>(),
  { variant: 'primary', type: 'button', disabled: false, loading: false },
);
</script>
<template>
  <button
    :type="type"
    class="base-button inline-flex items-center justify-center gap-2"
    :class="`base-button--${variant}`"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
  >
    <LoaderCircle
      v-if="loading"
      :size="18"
      class="button-spinner"
      aria-hidden="true"
    /><slot /><span v-if="loading" class="visually-hidden"> — trwa ładowanie</span>
  </button>
</template>
<style scoped lang="scss">
.base-button {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 46px;
  padding: 0.7rem 1.15rem;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  font-weight: 750;
  cursor: pointer;
  transition:
    box-shadow var(--transition-fast),
    transform var(--transition-fast),
    background-color var(--transition-fast);
  &--primary,
  &--gold {
    box-shadow:
      var(--button-gloss),
      0 var(--button-depth) 0 var(--button-relief),
      0 7px 10px var(--shadow-color);
    &::after {
      content: '';
      position: absolute;
      inset: 0 0 auto;
      height: 6px;
      pointer-events: none;
      background: linear-gradient(
        110deg,
        transparent 35%,
        rgb(255 255 255 / 28%) 48%,
        transparent 62%
      );
      transform: translateX(-120%);
      opacity: 0;
    }
  }
  &--primary {
    background: var(--gradient-primary);
    color: var(--text-on-primary);
    border-color: var(--button-edge);
  }
  &--secondary {
    background: var(--surface-elevated);
    color: var(--text-primary);
    border-color: var(--border-strong);
    box-shadow: inset 0 1px 0 var(--surface);
  }
  &--gold {
    --button-relief: var(--gold-relief);
    background: var(--gradient-gold);
    color: var(--text-on-gold);
    border-color: var(--gold-edge);
  }
  &--ghost {
    background: transparent;
    color: var(--primary);
  }
  &--danger {
    background: var(--error);
    color: var(--surface);
  }
  &--primary:hover:not(:disabled),
  &--primary:focus-visible:not(:disabled),
  &--gold:hover:not(:disabled),
  &--gold:focus-visible:not(:disabled) {
    transform: translateY(var(--button-lift));
    box-shadow:
      var(--button-gloss),
      0 calc(var(--button-depth) + 1px) 0 var(--button-relief),
      var(--glow-primary);
    &::after {
      animation: button-gleam 520ms ease-out;
    }
  }
  &--gold:hover:not(:disabled),
  &--gold:focus-visible:not(:disabled) {
    box-shadow:
      var(--button-gloss),
      0 calc(var(--button-depth) + 1px) 0 var(--gold-relief),
      var(--glow-gold);
  }
  &--secondary:hover:not(:disabled),
  &--ghost:hover:not(:disabled) {
    background: var(--surface);
    border-color: var(--border-strong);
  }
  &:active:not(:disabled) {
    transform: translateY(3px);
    box-shadow:
      inset 0 2px 3px var(--shadow-color),
      0 1px 0 var(--button-relief);
  }
  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
    box-shadow: none;
    transform: none;
    &::after {
      display: none;
    }
  }
}
.button-spinner {
  animation: button-spin 1s linear infinite;
}
@keyframes button-spin {
  to {
    transform: rotate(360deg);
  }
}
@keyframes button-gleam {
  0% {
    opacity: 0;
    transform: translateX(-120%);
  }
  25% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateX(120%);
  }
}
</style>
