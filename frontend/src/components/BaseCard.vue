<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'default' | 'elevated' | 'highlighted' | 'reward' }>(), {
  variant: 'default',
});
</script>
<template>
  <section class="base-card" :class="`base-card--${variant}`"><slot /></section>
</template>
<style scoped lang="scss">
.base-card {
  --card-texture-opacity: calc(var(--texture-opacity) * 0.35);
  position: relative;
  isolation: isolate;
  min-width: 0;
  padding: clamp(1.15rem, 3vw, 2rem);
  background: var(--surface);
  color: var(--text-primary);
  border: var(--card-border-width) solid var(--border);
  border-radius: var(--radius-card);
  box-shadow:
    inset 0 1px 0 var(--surface-elevated),
    var(--shadow-small);
  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0;
    border-radius: inherit;
    background-image: var(--decorative-texture);
    background-size: var(--texture-size);
    opacity: var(--card-texture-opacity);
    pointer-events: none;
  }
  &--elevated {
    --card-texture-opacity: calc(var(--texture-opacity) * 0.5);
    background: var(--card-light), var(--surface-elevated);
    box-shadow: var(--card-inset), var(--shadow-medium);
  }
  &--highlighted {
    --card-texture-opacity: var(--texture-opacity);
    border-color: var(--card-highlight-border);
    border-top-width: var(--card-emphasis-border-width);
    background: var(--card-light), var(--surface);
    box-shadow: var(--card-inset), var(--shadow-medium), var(--glow-primary);
    &::after {
      content: '';
      position: absolute;
      top: 0.8rem;
      right: 0.9rem;
      width: var(--ornament-size);
      height: var(--ornament-size);
      border-style: solid;
      border-color: var(--card-highlight-border);
      border-width: var(--ornament-border-width);
      border-radius: var(--ornament-radius);
      transform: rotate(var(--ornament-angle));
      opacity: 0.4;
      pointer-events: none;
    }
  }
  &--reward {
    --card-texture-opacity: var(--texture-opacity);
    border: 2px solid var(--reward-border);
    background: var(--reward-light), var(--surface);
    box-shadow:
      inset 0 0 0 4px var(--surface),
      inset 0 0 0 5px var(--border-decorative),
      var(--shadow-medium),
      var(--glow-reward);
    &::after {
      content: '';
      position: absolute;
      inset: 9px;
      border-radius: 0;
      pointer-events: none;
      background:
        linear-gradient(var(--reward-border), var(--reward-border)) top left / 1rem 2px,
        linear-gradient(var(--reward-border), var(--reward-border)) top left / 2px 1rem,
        linear-gradient(var(--reward-border), var(--reward-border)) bottom right / 1rem 2px,
        linear-gradient(var(--reward-border), var(--reward-border)) bottom right / 2px 1rem;
      background-repeat: no-repeat;
    }
  }
}
</style>
