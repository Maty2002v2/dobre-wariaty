<script setup lang="ts">
import { computed } from 'vue';
import { useCommunityStore } from '../../stores/community';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import { privacyLabels } from '../../community/ranking';
import BaseCard from '../BaseCard.vue';
import PublicProfileContent from './PublicProfileContent.vue';
const store = useCommunityStore(),
  preview = useDemoPreviewStore();
const own = computed(() => store.people.find((p) => p.id === preview.user.id));
const profile = computed(() => store.profile(preview.user.id));
</script>
<template>
  <BaseCard v-if="store.enabled && preview.member && own" id="prywatnosc" class="community-page"
    ><h2>Prywatność profilu · demonstracja</h2>
    <p>
      Nazwa, awatar i wyniki rankingowe są publiczne. Wybierz dodatkowe informacje. Zmiany pozostają
      tylko w pamięci podglądu.
    </p>
    <fieldset class="privacy-options">
      <legend>Widoczne na publicznym profilu</legend>
      <label v-for="(label, key) in privacyLabels" :key="key"
        ><input
          type="checkbox"
          :checked="own.privacy[key]"
          @change="store.privacy(key, ($event.target as HTMLInputElement).checked)"
        />{{ label }}</label
      >
    </fieldset>
    <RouterLink :to="{ name: 'public-profile', params: { id: own.id } }"
      >Otwórz mój publiczny profil</RouterLink
    >
    <details>
      <summary>Podgląd widocznych danych</summary>
      <PublicProfileContent v-if="profile" :profile="profile" /></details
  ></BaseCard>
</template>
