<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { getPage } from '../config/navigation';
import { useDemoPreviewStore } from '../stores/demo-preview';
import { usePortalUiStore } from '../stores/portal-ui';
import BaseCard from '../components/BaseCard.vue';
import BaseButton from '../components/BaseButton.vue';
import NavigationIcon from '../components/navigation/NavigationIcon.vue';
import JoinInvitation from '../components/layout/JoinInvitation.vue';
import PointsAmount from '../components/portal/PointsAmount.vue';
import StreakIndicator from '../components/portal/StreakIndicator.vue';
import PortalExampleCard from '../components/gallery/PortalExampleCard.vue';
import AchievementImage from '../components/portal/AchievementImage.vue';
const route = useRoute();
const page = computed(() => getPage(route.name));
const preview = useDemoPreviewStore();
const ui = usePortalUiStore();
</script>
<template>
  <div v-if="page" class="grid gap-6">
    <BaseCard
      ><p class="eyebrow-label mb-3">
        {{ page.access === 'personal' ? 'Twoja droga' : 'Nasz świat' }} · podgląd
      </p>
      <div class="flex items-center gap-3">
        <NavigationIcon :icon="page.icon" :size="36" />
        <h1 tabindex="-1" class="text-3xl font-extrabold">{{ page.label }}</h1>
      </div>
      <p class="mt-4 max-w-2xl text-secondary">{{ page.description }}</p></BaseCard
    >
    <JoinInvitation v-if="page.access === 'personal' && !preview.member" />
    <template v-else>
      <BaseCard v-if="page.id === 'profile'" class="grid gap-5"
        ><p class="eyebrow-label">Fikcyjny użytkownik demonstracyjny</p>
        <h2 class="text-2xl font-bold">{{ preview.user.name }}</h2>
        <div class="flex flex-wrap gap-8">
          <PointsAmount :amount="preview.user.points" :size="40" /><StreakIndicator
            :days="preview.user.streakDays"
          />
        </div>
        <nav class="profile-shortcuts" aria-label="Skróty profilu">
          <RouterLink
            v-for="id in ['achievements', 'inventory', 'points', 'streak']"
            :key="id"
            :to="{ name: id }"
            >{{ getPage(id)?.label }} →</RouterLink
          >
        </nav></BaseCard
      >
      <BaseCard v-else-if="page.id === 'points'"
        ><p class="eyebrow-label mb-4">Przykładowe saldo</p>
        <PointsAmount :amount="preview.user.points" :size="48" />
        <p class="mt-5 text-secondary">
          Brak rzeczywistych transakcji. Ten widok nie jest księgą Punktów Stylu.
        </p></BaseCard
      >
      <BaseCard v-else-if="page.id === 'streak'"
        ><StreakIndicator :days="preview.user.streakDays" />
        <p class="mt-5 text-secondary">
          Wyłącznie przykładowa aktywność. Nie wyliczamy terminów ani nagród.
        </p></BaseCard
      >
      <PortalExampleCard
        v-else-if="page.id === 'challenge'"
        heading-tag="h2"
        kind="challenge"
        class="max-w-lg"
      />
      <PortalExampleCard
        v-else-if="page.id === 'market' || page.id === 'inventory'"
        heading-tag="h2"
        kind="reward"
        class="max-w-lg"
      />
      <BaseCard v-else-if="page.id === 'achievements'"
        ><AchievementImage variant="achievement" :size="128" />
        <p class="mt-4 text-secondary">
          Przykładowa odznaka. Nie została przyznana użytkownikowi i nie ma jeszcze reguł
          zdobywania.
        </p></BaseCard
      >
      <BaseCard v-else class="grid justify-items-start gap-4"
        ><h2 class="text-xl font-bold">Ta część dopiero nabiera kształtu</h2>
        <p class="text-secondary">
          To szkielet podstrony do oceny nawigacji i wyglądu. Funkcje pojawią się w kolejnych
          etapach.
        </p>
        <BaseButton
          v-if="page.id === 'ideas'"
          :disabled="preview.member"
          @click="ui.invite('dodawania pomysłów')"
          >Dodaj pomysł{{ preview.member ? ' — w przygotowaniu' : '' }}</BaseButton
        ><RouterLink
          v-if="page.id === 'login' || page.id === 'register'"
          :to="{ name: 'home' }"
          class="py-3 font-semibold"
          >Poznawaj portal jako gość →</RouterLink
        ></BaseCard
      >
    </template>
  </div>
</template>
<style scoped>
.profile-shortcuts {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
.profile-shortcuts a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
</style>
