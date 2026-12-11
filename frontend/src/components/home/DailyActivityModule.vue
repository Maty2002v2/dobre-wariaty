<script setup lang="ts">
import BaseCard from '../BaseCard.vue';
import DailyRewardCard from './DailyRewardCard.vue';
import StreakSummary from './StreakSummary.vue';
</script>
<template>
  <BaseCard class="daily-activity-module" data-testid="daily-activity-module">
    <DailyRewardCard /><StreakSummary />
  </BaseCard>
</template>
<style scoped>
.daily-activity-module {
  display: grid;
  gap: 1.1rem;
  padding: 1.1rem;
  border-top: 3px solid var(--primary);
}
@media (min-width: 768px) {
  .daily-activity-module {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 1.4rem;
    padding: 1.3rem;
  }
}
</style>
