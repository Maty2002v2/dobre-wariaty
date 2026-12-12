<script setup lang="ts">
import { computed, ref } from 'vue';
import { dayNumber, plannedTotal, target } from '../../community/challenge';
import { addDays } from '../../community/calendar';
import BaseButton from '../BaseButton.vue';
import LineChart from './LineChart.vue';
const props = defineProps<{ start?: string | undefined }>();
const days = ref(365),
  date = ref('');
const valid = computed(
  () => Number.isSafeInteger(days.value) && days.value > 0 && days.value <= 1000000,
);
const total = computed(() => (valid.value ? plannedTotal(days.value) : 0));
const samples = computed(() =>
  valid.value
    ? [
        ...new Set(
          Array.from(
            { length: Math.min(days.value, 120) },
            (_, i) =>
              1 + Math.round((i / Math.max(1, Math.min(days.value, 120) - 1)) * (days.value - 1)),
          ),
        ),
      ]
    : [],
);
function dateChange() {
  if (props.start && date.value) days.value = dayNumber(props.start, date.value);
}
</script>
<template>
  <section id="symulator" class="simulator">
    <h2>Jak daleko prowadzi systematyczność?</h2>
    <p>
      Symulator planu, nie rzeczywiste wyniki ani zalecenie treningowe. Skróty zakładają 365 dni na
      rok.
    </p>
    <div class="button-row">
      <BaseButton
        v-for="year in [1, 2, 3, 5, 10]"
        :key="year"
        variant="secondary"
        @click="days = year * 365"
        >{{ year }} {{ year === 1 ? 'rok' : year < 5 ? 'lata' : 'lat' }}</BaseButton
      >
    </div>
    <div class="form-row">
      <label
        >Dzień symulacji<input
          v-model.number="days"
          type="number"
          min="1"
          max="1000000"
          step="1" /></label
      ><label v-if="start"
        >Data docelowa<input
          v-model="date"
          type="date"
          :min="start"
          :max="addDays(start, 1000000 - 1)"
          @change="dateChange"
      /></label>
    </div>
    <p v-if="!valid" role="alert">Wybierz całkowity dzień od 1 do 1 000 000.</p>
    <template v-else
      ><dl class="stat-grid" aria-live="polite">
        <div>
          <dt>Cel dnia {{ days }}</dt>
          <dd>{{ target(days) }} + {{ target(days) }}</dd>
        </div>
        <div>
          <dt>Planowane pompki</dt>
          <dd>{{ total.toLocaleString('pl-PL', { useGrouping: true }) }}</dd>
        </div>
        <div>
          <dt>Planowane podciągnięcia</dt>
          <dd>{{ total.toLocaleString('pl-PL', { useGrouping: true }) }}</dd>
        </div>
        <div>
          <dt>Razem planowane powtórzenia</dt>
          <dd>{{ (total * 2).toLocaleString('pl-PL', { useGrouping: true }) }}</dd>
        </div>
      </dl>
      <LineChart
        title="Projekcja dziennych celów"
        :labels="samples.map(String)"
        :values="samples.map(target)"
        caption="Każde ćwiczenie. Dla długich horyzontów pokazujemy do 120 próbek; dokładne sumy obejmują wszystkie dni."
    /></template>
  </section>
</template>
