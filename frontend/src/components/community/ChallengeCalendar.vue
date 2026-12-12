<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import type { Challenge } from '../../community/challenge';
import { challengeLifecycle } from '../../community/lifecycle';
import { trainingDay } from '../../community/challenge';
import { addDays, dateLabel, monthDays, monthLabel, ordinal } from '../../community/calendar';
import { calendarStatus, calendarStatuses } from '../../community/calendar-presentation';
import BaseButton from '../BaseButton.vue';
const props = defineProps<{ challenge: Challenge; selected: string }>();
const emit = defineEmits<{ select: [date: string] }>();
const lifecycle = computed(() => challengeLifecycle(props.challenge));
const month = ref((lifecycle.value.endDate ?? props.challenge.today).slice(0, 7));
const cells = computed(
  () =>
    new Map(
      dates.value.map((date) => [
        date,
        calendarStatus(trainingDay(props.challenge, date, lifecycle.value), lifecycle.value),
      ]),
    ),
);
const validMonth = computed(() => /^\d{4}-(0[1-9]|1[0-2])$/.test(month.value));
const dates = computed(() => (validMonth.value ? monthDays(month.value) : []));
const offset = computed(() =>
  dates.value[0] ? (new Date(`${dates.value[0]}T00:00:00Z`).getUTCDay() + 6) % 7 : 0,
);
function shift(amount: number) {
  const date = new Date(`${month.value}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  month.value = date.toISOString().slice(0, 7);
}
async function keyboard(event: KeyboardEvent, date: string) {
  const offset: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
    Home: -((ordinal(date) + 3) % 7),
    End: 6 - ((ordinal(date) + 3) % 7),
  };
  if (!(event.key in offset)) return;
  event.preventDefault();
  const next = addDays(date, offset[event.key]!);
  month.value = next.slice(0, 7);
  emit('select', next);
  await nextTick();
  document.getElementById(`calendar-${next}`)?.focus();
}
</script>
<template>
  <section id="kalendarz">
    <h2>Kalendarz treningów</h2>
    <div class="form-row">
      <label>Miesiąc i rok<input v-model="month" type="month" min="1900-01" max="9999-12" /></label>
      <div class="button-row">
        <BaseButton
          variant="secondary"
          :disabled="!validMonth"
          aria-label="Poprzedni miesiąc"
          @click="shift(-1)"
          >←</BaseButton
        ><BaseButton variant="secondary" @click="month = challenge.today.slice(0, 7)"
          >Bieżący miesiąc</BaseButton
        ><BaseButton
          variant="secondary"
          :disabled="!validMonth"
          aria-label="Następny miesiąc"
          @click="shift(1)"
          >→</BaseButton
        >
      </div>
    </div>
    <p v-if="!validMonth" role="alert">Wybierz miesiąc i rok.</p>
    <template v-else
      ><h3>{{ monthLabel(month) }}</h3>
      <div class="calendar-grid" :aria-label="monthLabel(month)">
        <span
          v-for="day in ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd']"
          :key="day"
          class="weekday"
          >{{ day }}</span><span
          v-for="n in offset"
          :key="`blank-${n}`"
          aria-hidden="true"
        /><button
          v-for="date in dates"
          :id="`calendar-${date}`"
          :key="date"
          class="calendar-day"
          :class="[`calendar-status-${cells.get(date)!}`, { 'is-today': date === challenge.today }]"
          :aria-pressed="date === selected"
          :aria-label="`${dateLabel(date)} · ${calendarStatuses[cells.get(date)!].label}${date === challenge.today ? ' · dzisiaj' : ''}`"
          @click="emit('select', date)"
          @keydown="keyboard($event, date)"
        >
          <span>{{ Number(date.slice(-2)) }}</span><small aria-hidden="true">{{
            calendarStatuses[cells.get(date)!].symbol
          }}</small>
        </button>
      </div></template
    >
    <ul class="calendar-legend">
      <li v-for="(item, status) in calendarStatuses" :key="status">
        <span :class="[`legend-symbol`, `calendar-status-${status}`]" aria-hidden="true">{{
          item.symbol
        }}</span><span>{{ item.label }}</span>
      </li>
    </ul>
    <p class="muted">
      Strzałki zmieniają dzień; Home/End — początek/koniec tygodnia. Enter otwiera szczegóły.
      Bieżący dzień ma podwójne obramowanie.
    </p>
  </section>
</template>
