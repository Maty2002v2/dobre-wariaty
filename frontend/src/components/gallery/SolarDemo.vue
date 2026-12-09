<script setup lang="ts">
import { computed, ref } from 'vue';
import { useThemeStore } from '../../stores/theme';
import {
  formatWarsawDateTime,
  formatWarsawTime,
  parseWarsawDateTime,
  safeSolarSnapshot,
  warsawWallTime,
} from '../../theme/solar';
import BaseButton from '../BaseButton.vue';
import BaseCard from '../BaseCard.vue';
import BaseBadge from '../BaseBadge.vue';
import LandscapeBanner from '../portal/LandscapeBanner.vue';
const appearance = useThemeStore();
const selected = ref(warsawWallTime(new Date()).slice(0, 16));
const simulation = ref<Date | null>(null);
const error = ref('');
const snapshot = computed(() =>
  simulation.value ? safeSolarSnapshot(simulation.value) : appearance.solar,
);
const previewTheme = computed(() => snapshot.value?.theme ?? appearance.resolved);
function simulate() {
  const parsed = parseWarsawDateTime(selected.value);
  if (!parsed) {
    error.value =
      'Podaj poprawną datę i godzinę w Warszawie. Godzina pominięta przy zmianie czasu nie istnieje.';
    return;
  }
  error.value = '';
  simulation.value = parsed;
}
function preset(value: string) {
  selected.value = value;
  simulate();
}
function atBoundary(event: 'sunrise' | 'sunset', offset: number) {
  const time = snapshot.value?.[event];
  if (time) {
    simulation.value = new Date(time.getTime() + offset);
    selected.value = warsawWallTime(simulation.value).slice(0, 16);
    error.value = '';
  }
}
</script>
<template>
  <div class="grid gap-5 lg:grid-cols-2">
    <BaseCard>
      <p class="eyebrow-label">Warszawa · Europe/Warsaw</p>
      <h3 class="mt-3 text-xl font-bold">Ten sam rytm dla całej społeczności</h3>
      <p class="my-4 text-sm text-secondary">
        Aktualny czas w Polsce:
        <time :datetime="appearance.now.toISOString()">{{
          formatWarsawDateTime(appearance.now)
        }}</time>
      </p>
      <BaseBadge :variant="simulation ? 'warning' : 'info'">{{
        simulation ? 'Symulacja — tylko ten podgląd' : 'Rzeczywisty cykl'
      }}</BaseBadge>
      <dl class="solar-data my-5 grid grid-cols-2 gap-4" data-testid="solar-details">
        <div>
          <dt>Wschód</dt>
          <dd>{{ snapshot ? formatWarsawTime(snapshot.sunrise) : 'Niedostępny' }}</dd>
        </div>
        <div>
          <dt>Zachód</dt>
          <dd>{{ snapshot ? formatWarsawTime(snapshot.sunset) : 'Niedostępny' }}</dd>
        </div>
        <div>
          <dt>Pora dnia</dt>
          <dd>{{ previewTheme === 'light' ? 'Dzień' : 'Noc' }}</dd>
        </div>
        <div>
          <dt>Następna zmiana cyklu</dt>
          <dd>{{ snapshot ? formatWarsawDateTime(snapshot.nextChange) : 'Motyw urządzenia' }}</dd>
        </div>
      </dl>
      <p v-if="appearance.preference !== 'solar'" class="mb-4 text-sm text-secondary">
        Automatyczna zmiana całej aplikacji jest wyłączona. Włącz naturalny cykl w ustawieniach
        wyglądu.
      </p>
      <form class="grid gap-3" @submit.prevent="simulate">
        <label class="grid gap-2 text-sm font-semibold"
          >Data i godzina w Warszawie<input
            v-model="selected"
            type="datetime-local"
            min="2000-01-01T00:00"
            max="2099-12-31T23:59"
            required
        /></label>
        <p v-if="error" role="alert" class="solar-error text-sm">{{ error }}</p>
        <div class="flex flex-wrap gap-2">
          <BaseButton type="submit">Pokaż symulację</BaseButton
          ><BaseButton
            v-if="simulation"
            variant="secondary"
            @click="
              simulation = null;
              error = '';
            "
            >Zakończ symulację</BaseButton
          >
        </div>
      </form>
      <div class="mt-4 flex flex-wrap gap-2">
        <BaseButton variant="ghost" @click="preset('2026-06-21T12:00')">Letni dzień</BaseButton
        ><BaseButton variant="ghost" @click="preset('2026-12-21T20:00')">Zimowy wieczór</BaseButton>
      </div>
      <div class="mt-2 flex flex-wrap gap-2">
        <BaseButton variant="secondary" @click="atBoundary('sunrise', -1000)"
          >Przed wschodem</BaseButton
        ><BaseButton variant="secondary" @click="atBoundary('sunrise', 0)"
          >W chwili wschodu</BaseButton
        ><BaseButton variant="secondary" @click="atBoundary('sunset', -1000)"
          >Przed zachodem</BaseButton
        ><BaseButton variant="secondary" @click="atBoundary('sunset', 0)"
          >W chwili zachodu</BaseButton
        >
      </div>
    </BaseCard>
    <div
      class="solar-preview grid content-start gap-4"
      :data-skin="appearance.skin"
      :data-theme="previewTheme"
      data-testid="solar-preview"
    >
      <LandscapeBanner :theme="previewTheme"
        ><p class="eyebrow-label">{{ simulation ? 'Podgląd symulacji' : 'Podgląd cyklu' }}</p>
        <h3 class="mt-3 text-2xl font-bold">
          {{
            previewTheme === 'light'
              ? 'Dzień dobry, Wariaty!'
              : 'Świat zwalnia. Jutro kolejny krok.'
          }}
        </h3>
        <p v-if="simulation" class="mt-3 text-sm text-secondary">
          {{ formatWarsawDateTime(simulation) }}
        </p></LandscapeBanner
      >
      <p class="text-sm text-secondary">
        Symulacja nie zapisuje preferencji i kończy się po opuszczeniu galerii. Przy jesiennym
        powtórzeniu godziny wybieramy jej pierwsze wystąpienie. Zegar urządzenia służy wyłącznie do
        wyglądu.
      </p>
    </div>
  </div>
</template>
<style scoped lang="scss">
.solar-data dt {
  color: var(--text-secondary);
  font-size: 0.75rem;
}
.solar-data dd {
  margin-top: 0.25rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}
.solar-error {
  color: var(--error);
}
.solar-preview {
  background: var(--background);
  color: var(--text-primary);
  border-radius: var(--radius-card);
  padding: 1rem;
}
</style>
