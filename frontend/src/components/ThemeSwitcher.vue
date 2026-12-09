<script setup lang="ts">
import { computed } from 'vue';
import { SunMoon, Palette } from '@lucide/vue';
import { useThemeStore } from '../stores/theme';
import {
  SKINS,
  THEME_PREFERENCES,
  skinLabels,
  themeLabels,
  type Skin,
  type ThemePreference,
} from '../theme/preferences';
withDefaults(defineProps<{ compact?: boolean }>(), { compact: true });
const theme = useThemeStore();
const preference = computed<ThemePreference>({
  get: () => theme.preference,
  set: (value) => theme.setPreference(value),
});
const skin = computed<Skin>({ get: () => theme.skin, set: (value) => theme.setSkin(value) });
</script>
<template>
  <div
    class="appearance-switcher flex flex-wrap gap-3"
    :class="{ 'appearance-switcher--full': !compact }"
  >
    <label class="appearance-control"
      ><span class="flex items-center gap-2"><Palette :size="16" aria-hidden="true" />Skórka</span
      ><select v-model="skin">
        <option v-for="value in SKINS" :key="value" :value="value">{{ skinLabels[value] }}</option>
      </select></label
    >
    <label class="appearance-control"
      ><span class="flex items-center gap-2"><SunMoon :size="16" aria-hidden="true" />Motyw</span
      ><select v-model="preference">
        <option v-for="value in THEME_PREFERENCES" :key="value" :value="value">
          {{ themeLabels[value] }}
        </option>
      </select></label
    >
  </div>
</template>
<style scoped lang="scss">
.appearance-control {
  display: grid;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 650;
  min-width: 0;
  flex: 1 1 8rem;
  select {
    width: 100%;
    max-width: 18rem;
    font-size: 0.8rem;
    padding: 0.5rem;
  }
}
.appearance-switcher {
  max-width: 100%;
}
.appearance-switcher--full {
  .appearance-control {
    font-size: 0.875rem;
    gap: 0.5rem;
  }
  select {
    font-size: 1rem;
    max-width: none;
  }
}
</style>
