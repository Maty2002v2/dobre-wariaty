<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { brand } from '../config/brand';
import { demoActivity } from '../demo/fixtures';
import { useDemoPreviewStore } from '../stores/demo-preview';
import { usePortalUiStore } from '../stores/portal-ui';
import BaseCard from '../components/BaseCard.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseProgressBar from '../components/BaseProgressBar.vue';
import LandscapeBanner from '../components/portal/LandscapeBanner.vue';
import CurrencyIcon from '../components/portal/CurrencyIcon.vue';
import PointsAmount from '../components/portal/PointsAmount.vue';
import MascotImage from '../components/portal/MascotImage.vue';
import TrophyImage from '../components/portal/TrophyImage.vue';
import PortalExampleCard from '../components/gallery/PortalExampleCard.vue';
const preview = useDemoPreviewStore();
const ui = usePortalUiStore();
const rewardMessage = ref(false);
function dailyAction() {
  if (preview.member) rewardMessage.value = true;
  else ui.invite('odbierania Punktów Stylu');
}
</script>
<template>
  <div class="portal-home grid gap-6">
    <LandscapeBanner eager class="home-welcome">
      <p class="eyebrow-label">
        {{ preview.member ? `Hej, ${preview.user.name}!` : 'Dobrze Cię widzieć na szlaku' }}
      </p>
      <h1 tabindex="-1" class="mt-3 text-3xl font-extrabold sm:text-4xl">{{ brand.tagline }}</h1>
      <p class="my-4 text-secondary">
        Wspólne wyzwanie. Dobre uczynki. Ludzie, z którymi chce się zrobić następny krok.
      </p>
      <RouterLink :to="{ name: 'challenge' }" class="welcome-link"
        >Poznaj wyzwanie TJM →</RouterLink
      >
    </LandscapeBanner>
    <p class="home-notice">
      Podgląd portalu · wszystkie liczby i aktywności poniżej są demonstracyjne.
    </p>
    <div class="home-cards grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <PortalExampleCard heading-tag="h2" kind="challenge" />
      <BaseCard variant="reward" class="daily-card">
        <p class="eyebrow-label">Dobry nawyk · przykład</p>
        <h2 class="mt-3 text-xl font-bold">Codzienna aktywność</h2>
        <div class="reward-art my-3"><CurrencyIcon :size="96" /></div>
        <p class="number-display mb-4 text-3xl">+{{ demoActivity.dailyPoints }} PS</p>
        <BaseButton variant="gold" @click="dailyAction">{{
          preview.member ? 'Odbierz — demonstracja' : 'Odbierz Punkty Stylu'
        }}</BaseButton>
        <p v-if="rewardMessage && preview.member" class="mt-4 text-xs text-secondary" role="status">
          To tylko podgląd. Żadne punkty nie zostały przyznane.
        </p>
        <p v-else class="mt-4 text-xs text-secondary">
          Przykładowa nagroda. System punktów jest w przygotowaniu.
        </p>
      </BaseCard>
      <BaseCard variant="elevated">
        <p class="eyebrow-label">Razem na szczyt · demo</p>
        <h2 class="my-3 text-xl font-bold">Ludzie z charakterem</h2>
        <div class="reward-art"><TrophyImage variant="gold" :size="96" /></div>
        <div class="ranking-preview">
          <span class="number-display text-2xl">01</span>
          <div>
            <p class="font-bold">{{ preview.user.name }}</p>
            <PointsAmount :amount="preview.user.points" :size="24" />
          </div>
        </div>
        <RouterLink class="home-card-link" :to="{ name: 'ranking' }"
          >Zobacz miejsce na ranking →</RouterLink
        >
      </BaseCard>
      <PortalExampleCard heading-tag="h2" kind="streak" />
      <BaseCard>
        <p class="eyebrow-label">Dobro wraca · przykład</p>
        <h2 class="my-3 text-xl font-bold">Razem możemy więcej</h2>
        <div class="reward-art"><MascotImage variant="heart" :size="112" /></div>
        <BaseProgressBar :value="demoActivity.helpingProgress" label="Przykładowy wspólny postęp" />
        <p class="mt-3 text-xs text-secondary">
          To nie jest rzeczywista zbiórka. Portal nie przyjmuje wpłat.
        </p>
        <RouterLink class="home-card-link" :to="{ name: 'help' }"
          >Poznaj ideę pomagania →</RouterLink
        >
      </BaseCard>
      <BaseCard
        ><p class="eyebrow-label">Z życia społeczności · demo</p>
        <h2 class="my-4 text-xl font-bold">Małe kroki. Wspólna droga.</h2>
        <p class="text-secondary">
          Każdy dzień to okazja, by zrobić coś dobrego — dla siebie i dla innych.
        </p>
        <p class="my-4 text-sm text-secondary">
          Ta przestrzeń czeka na pierwsze wieści z wyzwania i naszej społeczności.
        </p>
        <RouterLink class="home-card-link" :to="{ name: 'news' }"
          >Przejdź do aktualności →</RouterLink
        ></BaseCard
      >
    </div>
  </div>
</template>
<style scoped lang="scss">
.home-welcome {
  min-height: 19rem;
}
.welcome-link,
.home-card-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 0.8rem;
  font-weight: 750;
}
.home-notice {
  padding: 0.7rem 1rem;
  border-left: 3px solid var(--border-decorative);
  background: var(--surface);
  border-radius: var(--radius-control);
  font-size: 0.75rem;
  color: var(--text-secondary);
}
.daily-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.reward-art {
  display: grid;
  place-items: center;
  background: var(--art-halo);
  padding: 0.5rem;
}
.ranking-preview {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.7rem;
  margin-top: 0.8rem;
  border: 1px solid var(--stat-border);
  background: var(--surface);
  border-radius: var(--stat-radius);
  box-shadow: var(--stat-shadow);
}
.home-card-link {
  margin-top: 0.75rem;
}
</style>
