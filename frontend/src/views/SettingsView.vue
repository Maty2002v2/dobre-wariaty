<script setup lang="ts">
import PrivacySettings from '../components/community/PrivacySettings.vue';
import BaseCard from '../components/BaseCard.vue';
import ThemeSwitcher from '../components/ThemeSwitcher.vue';
import DemoPreviewControls from '../components/layout/DemoPreviewControls.vue';
import NavigationIcon from '../components/navigation/NavigationIcon.vue';
import { useThemeStore } from '../stores/theme';
import { skinLabels, themeLabels } from '../theme/preferences';
import { formatWarsawDateTime, formatWarsawTime } from '../theme/solar';
const appearance = useThemeStore();
const development = import.meta.env.DEV;
</script>
<template>
  <div class="grid gap-6">
    <BaseCard
      ><div class="flex items-center gap-3">
        <NavigationIcon icon="settings" :size="32" />
        <h1 tabindex="-1" class="text-3xl font-extrabold">Ustawienia</h1>
      </div>
      <p class="mt-4 text-secondary">
        Wybierz klimat swojej wspólnej drogi. Wygląd możesz zmieniać również jako gość.
      </p></BaseCard
    >
    <BaseCard
      ><h2 class="mb-5 text-2xl font-bold">Twój wygląd portalu</h2>
      <ThemeSwitcher :compact="false" />
      <div class="appearance-details mt-6">
        <p>
          <strong>{{ skinLabels[appearance.skin] }}</strong> ·
          {{ themeLabels[appearance.preference] }}
        </p>
        <p class="mt-2">
          Obecnie: <strong>{{ appearance.resolved === 'light' ? 'jasny' : 'ciemny' }}</strong>
        </p>
        <template v-if="appearance.preference === 'solar' && appearance.solar"
          ><p class="mt-3">Warszawa · Europe/Warsaw</p>
          <p>
            Wschód: {{ formatWarsawTime(appearance.solar.sunrise) }} · Zachód:
            {{ formatWarsawTime(appearance.solar.sunset) }}
          </p>
          <p>Następna zmiana: {{ formatWarsawDateTime(appearance.solar.nextChange) }}</p></template
        >
        <p v-if="appearance.solarFallback" class="mt-3">
          Obliczenia chwilowo niedostępne — korzystamy z motywu urządzenia.
        </p>
      </div>
      <p class="mt-4 text-sm text-secondary">
        Wybór jest zapisywany na tym urządzeniu. Naturalny cykl nie wymaga dostępu do Twojej
        lokalizacji.
      </p></BaseCard
    >
    <PrivacySettings />
    <DemoPreviewControls v-if="development" />
  </div>
</template>
<style scoped>
.appearance-details {
  background: var(--surface-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  padding: 1rem;
  font-size: 0.85rem;
}
</style>
