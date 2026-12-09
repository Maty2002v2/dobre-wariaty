<script setup lang="ts">
import { computed } from 'vue';
import CurrencyIcon from './CurrencyIcon.vue';
const props = withDefaults(defineProps<{ amount: number; change?: boolean; size?: number }>(), {
  change: false,
  size: 32,
});
const formatted = computed(() =>
  new Intl.NumberFormat('pl-PL', {
    signDisplay: props.change ? 'exceptZero' : 'auto',
    useGrouping: true,
    maximumFractionDigits: 0,
  }).format(props.amount),
);
</script>
<template>
  <span class="points-amount inline-flex items-center gap-2"
    ><CurrencyIcon :size="size" decorative /><span class="number-display"
      >{{ formatted }} <span class="points-unit">PS</span></span
    ></span
  >
</template>
<style scoped>
.points-amount {
  color: var(--text-primary);
  font-size: 1.25em;
}
.points-unit {
  color: var(--text-secondary);
  font-size: 0.7em;
}
</style>
