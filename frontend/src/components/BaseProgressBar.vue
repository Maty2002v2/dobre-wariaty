<script setup lang="ts">
import { computed } from 'vue';
const props = withDefaults(
  defineProps<{
    value: number;
    label?: string;
    valueText?: string | undefined;
    variant?: 'standard' | 'gold' | 'reward';
  }>(),
  { label: 'Postęp', valueText: undefined, variant: 'standard' },
);
const normalized = computed(() =>
  Number.isFinite(props.value) ? Math.min(100, Math.max(0, props.value)) : 0,
);
</script>
<template>
  <div class="progress-block">
    <div class="mb-2 flex justify-between gap-2 text-sm">
      <span>{{ label }}</span><span class="number-display">{{
        valueText ?? `${normalized}%`
      }}</span>
    </div>
    <div
      class="progress-track"
      role="progressbar"
      :aria-label="label"
      :aria-valuenow="normalized"
      :aria-valuetext="valueText"
      :aria-valuemin="0"
      :aria-valuemax="100"
    >
      <div
        class="progress-fill"
        :class="`progress-fill--${variant}`"
        :style="{ width: `${normalized}%` }"
      />
    </div>
  </div>
</template>
<style scoped lang="scss">
.progress-track {
  height: 0.9rem;
  padding: 2px;
  background: var(--progress-track);
  border: 1px solid var(--border-strong);
  border-radius: 99px;
  box-shadow: var(--control-inset);
  overflow: hidden;
}
.progress-fill {
  position: relative;
  height: 100%;
  border-radius: inherit;
  background: var(--progress-gradient);
  box-shadow: inset 0 -2px 2px var(--shadow-color);
  &::after {
    content: '';
    position: absolute;
    inset: 1px 3px 45%;
    background: rgb(255 255 255 / 30%);
    border-radius: inherit;
  }
  &--gold {
    background: var(--gradient-gold);
  }
  &--reward {
    background: linear-gradient(90deg, var(--primary), var(--accent));
  }
}
</style>
