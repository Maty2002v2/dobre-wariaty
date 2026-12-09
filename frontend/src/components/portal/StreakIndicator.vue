<script setup lang="ts">
import ItemImage from './ItemImage.vue';
withDefaults(defineProps<{ days: number; active?: boolean; label?: string }>(), {
  active: true,
  label: 'dni serii',
});
</script>
<template>
  <span
    class="streak-indicator inline-flex items-center gap-2"
    :class="{ 'streak-indicator--inactive': !active }"
    ><ItemImage variant="flame" :size="44" decorative /><span
      ><strong class="number-display">{{ new Intl.NumberFormat('pl-PL').format(days) }}</strong>
      {{ label }}<span v-if="!active" class="block text-sm">Nieaktywna</span></span
    ></span
  >
</template>
<style scoped>
.streak-indicator {
  color: var(--text-primary);
}
.streak-indicator--inactive {
  color: var(--text-muted);
}
.streak-indicator--inactive :deep(img) {
  filter: grayscale(1);
}
</style>
