<script setup lang="ts">
import { Monitor, Moon, Sun } from '@lucide/vue';
import { useThemeStore, type ThemePreference } from '../stores/theme';
import { computed } from 'vue';

const theme = useThemeStore();
const preference = computed<ThemePreference>({
  get: () => theme.preference,
  set: (value) => theme.setPreference(value),
});
</script>

<template>
  <label class="theme-switcher flex items-center gap-2">
    <Sun v-if="preference === 'light'" :size="18" aria-hidden="true" />
    <Moon v-else-if="preference === 'dark'" :size="18" aria-hidden="true" />
    <Monitor v-else :size="18" aria-hidden="true" />
    <span>Motyw</span>
    <select v-model="preference">
      <option value="system">Systemowy</option>
      <option value="light">Jasny</option>
      <option value="dark">Ciemny</option>
    </select>
  </label>
</template>

<style scoped lang="scss">
.theme-switcher {
  font-size: 0.875rem;
  select {
    min-height: 44px;
    max-width: 100%;
    padding: 0.5rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-control);
    background: var(--surface);
    color: var(--text-primary);
    cursor: pointer;
  }
}
</style>
