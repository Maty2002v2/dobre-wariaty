<script setup lang="ts">
import { Check, Dot, Minus, ShieldCheck, X } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import ItemImage from '../portal/ItemImage.vue';
import type { WeekStatus } from '../../home/types';
const preview = useDemoPreviewStore();
const labels: Record<WeekStatus, string> = {
  done: 'Dzień zaliczony',
  pending: 'Dzisiaj — oczekuje',
  missed: 'Dzień opuszczony',
  protected: 'Dzień ochroniony',
  future: 'Dzień przyszły',
  'before-joining': 'Przed dołączeniem',
};
const icons = {
  done: Check,
  pending: Dot,
  missed: X,
  protected: ShieldCheck,
  future: Minus,
  'before-joining': Minus,
};
</script>
<template>
  <section class="streak-summary" data-home-section="streak" aria-labelledby="streak-summary-title">
    <h2 id="streak-summary-title">Twoja seria</h2>
    <template v-if="preview.member">
      <div class="streak-number">
        <ItemImage
          :variant="preview.reward.context === 'protected' ? 'shield' : 'flame'"
          :size="44"
          decorative
          eager
        /><strong>{{ preview.user.streakDays.toLocaleString('pl-PL') }}</strong
        ><span>dni</span>
      </div>
      <p class="streak-note">
        {{
          preview.reward.status === 'claimed'
            ? 'Dzisiaj: aktywność potwierdzona'
            : 'Dzisiaj: czeka na potwierdzenie'
        }}
      </p>
      <p v-if="preview.reward.context === 'protected'" class="streak-note">
        Przykładowa ochrona · zasady jeszcze nieustalone
      </p>
      <p v-if="preview.reward.longestStreak" class="streak-note">
        Poprzednia najdłuższa seria: {{ preview.reward.longestStreak }} dni
      </p>
      <ol class="week-preview" aria-label="Przykładowy tydzień aktywności">
        <li
          v-for="day in preview.reward.week"
          :key="day.id"
          :data-day-state="day.status"
          :aria-label="`${day.date}: ${labels[day.status]}`"
          :aria-current="day.today ? 'date' : undefined"
        >
          <span>{{ day.label }}</span><component
            :is="icons[day.status]"
            :size="18"
            aria-hidden="true"
          />
        </li>
      </ol>
    </template>
    <p v-else class="guest-streak">
      Twoja droga zacznie się od pierwszego dnia. Dołącz, by w przyszłości śledzić własną serię.
    </p>
    <RouterLink :to="{ name: 'streak' }" class="streak-link">Szczegóły serii →</RouterLink>
  </section>
</template>
<style scoped>
.streak-summary {
  border-top: 1px solid var(--border);
  padding-top: 1rem;
  min-width: 0;
}
h2 {
  font-size: 1.12rem;
  font-weight: 800;
}
.streak-number {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.6rem 0;
}
.streak-number strong {
  font-size: 1.8rem;
  font-weight: 850;
}
.streak-number span,
.streak-note,
.guest-streak {
  color: var(--text-secondary);
  font-size: 0.72rem;
}
.guest-streak {
  margin-top: 0.75rem;
}
.week-preview {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.25rem;
  margin-top: 0.7rem;
}
.week-preview li {
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0;
  border: 1px solid var(--border);
  border-radius: 0.4rem;
  background: var(--surface-elevated);
  font-size: 0.6rem;
}
.week-preview [aria-current] {
  border: 2px solid var(--primary);
}
.week-preview [data-day-state='done'] {
  color: var(--primary);
}
.week-preview [data-day-state='missed'] {
  border-style: dashed;
}
.week-preview [data-day-state='protected'] {
  color: var(--text-primary);
  background: var(--gradient-accent);
}
.streak-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 0.75rem;
  font-weight: 700;
}
@media (min-width: 768px) {
  .streak-summary {
    padding-top: 0;
    border-top: 0;
    border-left: 1px solid var(--border);
    padding-left: 1.3rem;
  }
}
</style>
