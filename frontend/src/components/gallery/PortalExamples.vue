<script setup lang="ts">
import { ref } from 'vue';
import BaseCard from '../BaseCard.vue';
import BaseBadge from '../BaseBadge.vue';
import BaseButton from '../BaseButton.vue';
import BaseProgressBar from '../BaseProgressBar.vue';
import PointsAmount from '../portal/PointsAmount.vue';
import CurrencyIcon from '../portal/CurrencyIcon.vue';
import TrophyImage from '../portal/TrophyImage.vue';
import MascotImage from '../portal/MascotImage.vue';
import PortalExampleCard from './PortalExampleCard.vue';
const rewardPreview = ref(false);
</script>
<template>
  <div class="portal-examples grid gap-5 md:grid-cols-2 xl:grid-cols-3">
    <PortalExampleCard kind="challenge" />
    <BaseCard variant="reward" class="daily-example">
      <p class="eyebrow-label">Mały krok, dobry dzień · demo</p>
      <h3 class="my-3 text-xl font-bold">Codzienna aktywność</h3>
      <div class="daily-coin"><CurrencyIcon :size="120" /></div>
      <p class="number-display my-3 text-3xl">+2 PS</p>
      <BaseButton variant="gold" @click="rewardPreview = !rewardPreview"
        >Odbierz — demonstracja</BaseButton
      >
      <p class="mt-4 text-xs text-secondary" role="status">
        {{
          rewardPreview
            ? 'Tak wygląda potwierdzenie. Żadne punkty nie zostały przyznane.'
            : 'Przykładowa wartość. Przycisk pokazuje tylko komunikat, nie przyznaje PS.'
        }}
      </p>
    </BaseCard>
    <PortalExampleCard kind="streak" />
    <PortalExampleCard kind="reward" />
    <BaseCard class="help-example">
      <BaseBadge>Pomaganie · demo</BaseBadge>
      <h3 class="my-4 text-xl font-bold">Razem możemy więcej</h3>
      <div class="help-portrait"><MascotImage variant="heart" :size="120" /></div>
      <p class="mb-4 text-sm text-secondary">Przykładowa karta wspólnego pomagania.</p>
      <BaseProgressBar :value="62" label="Przykładowy postęp akcji" />
      <p class="mt-4 text-xs text-secondary">
        Nie jest to rzeczywista zbiórka. Portal nie przyjmuje wpłat.
      </p>
    </BaseCard>
    <BaseCard variant="elevated">
      <BaseBadge>Ranking · demo</BaseBadge>
      <h3 class="my-4 text-xl font-bold">Wpis rankingu</h3>
      <div class="ranking-art"><TrophyImage variant="gold" :size="104" /></div>
      <div class="ranking-row">
        <span class="ranking-place number-display" aria-label="Przykładowe miejsce pierwsze"
          >01</span
        >
        <div>
          <p class="font-bold">Dobry Wariat</p>
          <PointsAmount :amount="1420" />
        </div>
      </div>
      <p class="mt-4 text-xs text-secondary">
        Przykładowe miejsce i wynik. Bez rzeczywistej klasyfikacji, progów i zasad rankingu.
      </p>
    </BaseCard>
    <BaseCard class="news-example">
      <BaseBadge variant="info">Aktualność · demo</BaseBadge>
      <h3 class="my-4 text-xl font-bold">Małe kroki. Wspólna droga.</h3>
      <p class="text-sm text-secondary">
        Przykładowy wpis społeczności pokazuje czytelność dłuższego tekstu i polskich znaków. Każdy
        dzień to okazja, by zrobić coś dobrego — dla siebie i dla innych.
      </p>
      <p class="mt-4 text-xs text-secondary">
        Treść demonstracyjna, bez publikacji i automatyzacji.
      </p>
    </BaseCard>
  </div>
</template>
<style scoped lang="scss">
.daily-example {
  text-align: center;
  display: flex;
  align-items: center;
  flex-direction: column;
}
.daily-coin,
.ranking-art {
  display: grid;
  place-items: center;
  background: var(--art-halo);
}
.daily-coin {
  width: 100%;
  padding: 0.5rem;
}
.daily-coin :deep(img),
.ranking-art :deep(img) {
  filter: drop-shadow(var(--art-shadow));
}
.help-portrait {
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
}
.ranking-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  margin-top: 1rem;
  background: var(--surface);
  border-radius: var(--stat-radius);
  border: 1px solid var(--stat-border);
  box-shadow: var(--stat-shadow);
}
.ranking-place {
  font-size: 2rem;
  color: var(--primary);
}
.news-example {
  max-width: 46rem;
}
@media (min-width: 1280px) {
  .news-example {
    grid-column: span 2;
  }
}
</style>
