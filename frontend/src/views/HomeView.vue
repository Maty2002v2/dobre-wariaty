<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useDemoPreviewStore } from '../stores/demo-preview';
import HomeHero from '../components/home/HomeHero.vue';
import DailyActivityModule from '../components/home/DailyActivityModule.vue';
import CommunityRankingCard from '../components/home/CommunityRankingCard.vue';
import TjmChallengeCard from '../components/home/TjmChallengeCard.vue';
import CharityCard from '../components/home/CharityCard.vue';
import LatestVideoCard from '../components/home/LatestVideoCard.vue';
import CommunityActivityCard from '../components/home/CommunityActivityCard.vue';
import PortalNewsCard from '../components/home/PortalNewsCard.vue';
import MarketplacePreviewCard from '../components/home/MarketplacePreviewCard.vue';
import CommunityIdeasCard from '../components/home/CommunityIdeasCard.vue';
const preview = useDemoPreviewStore();
const desktop = ref(false);
let media: MediaQueryList | undefined;
function updateOrder() {
  desktop.value = media?.matches ?? false;
}
onMounted(() => {
  media = window.matchMedia('(min-width: 1280px)');
  updateOrder();
  media.addEventListener('change', updateOrder);
});
onUnmounted(() => media?.removeEventListener('change', updateOrder));
// Move keyed sections, preserving their instances and aligning visual, DOM and focus order.
const sections = computed(() => [
  'hero',
  'daily',
  ...(desktop.value ? ['challenge', 'ranking'] : ['ranking', 'challenge']),
  'charity',
  'video',
  'activity',
  'news',
  'market',
  'ideas',
]);
</script>
<template>
  <div class="portal-home grid gap-5">
    <div
      v-for="section in sections"
      :key="section"
      :data-section-wrapper="section"
      :class="`home-slot home-slot--${section}`"
    >
      <HomeHero v-if="section === 'hero'" />
      <DailyActivityModule v-else-if="section === 'daily'" />
      <CommunityRankingCard
        v-else-if="section === 'ranking'"
        :section="preview.publicHome.ranking"
        :user="preview.member ? preview.user : undefined"
        @retry="preview.retrySection('ranking')"
      />
      <TjmChallengeCard
        v-else-if="section === 'challenge'"
        :section="preview.publicHome.challenge"
        @retry="preview.retrySection('challenge')"
      />
      <CharityCard
        v-else-if="section === 'charity'"
        :section="preview.home.charity"
        @retry="preview.retrySection('charity')"
      />
      <LatestVideoCard
        v-else-if="section === 'video'"
        :section="preview.home.video"
        @retry="preview.retrySection('video')"
      />
      <CommunityActivityCard
        v-else-if="section === 'activity'"
        :section="preview.home.activity"
        @retry="preview.retrySection('activity')"
      />
      <PortalNewsCard
        v-else-if="section === 'news'"
        :section="preview.home.news"
        @retry="preview.retrySection('news')"
      />
      <MarketplacePreviewCard
        v-else-if="section === 'market'"
        :section="preview.home.market"
        @retry="preview.retrySection('market')"
      />
      <CommunityIdeasCard
        v-else-if="section === 'ideas'"
        :section="preview.home.ideas"
        @retry="preview.retrySection('ideas')"
      />
    </div>
  </div>
</template>
<style scoped>
.portal-home {
  align-items: start;
}
.home-slot {
  min-width: 0;
}
@media (min-width: 768px) {
  .portal-home {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .home-slot--hero,
  .home-slot--daily {
    grid-column: 1 / -1;
  }
}
@media (min-width: 1280px) {
  .portal-home {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .home-slot {
    grid-column: span 3;
  }
  .home-slot--hero {
    grid-column: 1 / -1;
  }
  .home-slot--daily {
    grid-column: span 4;
  }
  .home-slot--challenge,
  .home-slot--news,
  .home-slot--market,
  .home-slot--ideas {
    grid-column: span 2;
  }
}
</style>
