<script setup lang="ts">
import { dateLabel } from '../../community/calendar';
import HomeSection from './HomeSection.vue';
import AssetImage from '../portal/AssetImage.vue';
import { formatNumber } from '../../home/presentation';
import type { HomeData } from '../../home/types';
defineProps<{ section: HomeData['challenge'] }>();
defineEmits<{ retry: [] }>();
const labels = {
  'not-started': 'Wyzwanie jeszcze się nie rozpoczęło',
  before: 'Przed dzisiejszym treningiem',
  partial: 'Trening częściowo wykonany',
  complete: 'Dzisiejszy trening wykonany',
  pending: 'Oczekuje na potwierdzenie wyników',
  ended: 'Wyzwanie zakończone',
};
</script>
<template>
  <HomeSection
    id="challenge"
    title="Wyzwanie TJM"
    icon="challenge"
    :status="section.status"
    empty-text="Dane wyzwania pojawią się tutaj. Wszystko dopiero przed nami."
    route="challenge"
    @retry="$emit('retry')"
  >
    <template v-if="section.status === 'ready'">
      <AssetImage
        v-if="section.data.illustration"
        :asset="section.data.illustration"
        :size="128"
        decorative
      />
      <p class="challenge-status">{{ labels[section.data.status] }}</p>
      <template v-if="section.data.status !== 'not-started'">
        <p v-if="section.data.day !== undefined" class="challenge-day">
          {{ section.data.status === 'ended' ? 'Zakończone w dniu' : 'Dzień' }}
          <strong>{{ formatNumber(section.data.day) }}</strong>
        </p>
        <dl class="challenge-numbers">
          <div>
            <dt>Pompki</dt>
            <dd>
              <strong>{{
                section.data.pushupsDone === undefined
                  ? 'Brak danych'
                  : formatNumber(section.data.pushupsDone)
              }}</strong>
              / {{ section.data.pushupGoal ?? 'cel nieznany' }}
            </dd>
          </div>
          <div>
            <dt>Podciągnięcia</dt>
            <dd>
              <strong>{{
                section.data.pullupsDone === undefined
                  ? 'Brak danych'
                  : formatNumber(section.data.pullupsDone)
              }}</strong>
              / {{ section.data.pullupGoal ?? 'cel nieznany' }}
            </dd>
          </div>
        </dl>
        <p class="challenge-caption">
          {{
            section.data.status === 'ended'
              ? 'Wykonano / ostatni obowiązujący cel'
              : 'Wykonano / cel dzisiejszego treningu twórcy'
          }}<span v-if="section.data.endDate"> · {{ dateLabel(section.data.endDate) }}</span>
        </p>
        <p v-if="section.data.incomplete" class="challenge-caption">
          Historia wymaga potwierdzenia. Sumy obejmują tylko znane wyniki.
        </p>
        <p class="challenge-totals">
          Łącznie wykonano:
          <strong>{{
            section.data.totalPushups === undefined
              ? 'brak danych'
              : formatNumber(section.data.totalPushups)
          }}</strong>
          pompek ·
          <strong>{{
            section.data.totalPullups === undefined
              ? 'brak danych'
              : formatNumber(section.data.totalPullups)
          }}</strong>
          podciągnięć
        </p>
      </template>
    </template>
  </HomeSection>
</template>
<style scoped>
.challenge-status,
.challenge-caption,
.challenge-totals {
  color: var(--text-secondary);
  font-size: 0.72rem;
}
.challenge-day {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  margin: 0.25rem 0;
  font-size: 0.85rem;
}
.challenge-day strong {
  font-size: 2rem;
  color: var(--primary);
}
.challenge-numbers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}
.challenge-numbers div {
  padding: 0.6rem;
  border-radius: var(--radius-control);
  background: var(--surface-elevated);
}
dt {
  font-size: 0.65rem;
  color: var(--text-secondary);
}
dd {
  font-size: 0.8rem;
}
dd strong {
  font-size: 1.1rem;
}
.challenge-caption {
  margin: 0.35rem 0 0.65rem;
  font-size: 0.62rem;
}
</style>
