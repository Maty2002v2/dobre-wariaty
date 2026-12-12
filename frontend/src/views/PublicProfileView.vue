<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useCommunityStore } from '../stores/community';
import PublicProfileContent from '../components/community/PublicProfileContent.vue';
import DataState from '../components/community/DataState.vue';
const route = useRoute(),
  store = useCommunityStore();
const profile = computed(() => store.profile(String(route.params.id)));
const back = computed(() => ({
  name: 'ranking',
  query: {
    typ: route.query.typ,
    miesiac: route.query.miesiac,
    szukaj: route.query.szukaj,
    strona: route.query.strona,
    wiersz: route.query.wiersz,
  },
}));
</script>
<template>
  <div class="community-page">
    <RouterLink :to="back">← Wróć do rankingu</RouterLink>
    <h1 tabindex="-1">Profil publiczny</h1>
    <p v-if="store.enabled" class="demo-note">
      Profil demonstracyjny. Użytkownik wybiera widoczność dodatkowych statystyk.
    </p>
    <DataState :status="store.rankingStatus" @retry="store.rankingStatus = 'ready'"
      ><PublicProfileContent v-if="profile" :profile="profile" />
      <p v-else role="status">Użytkownik jest niedostępny lub nie istnieje.</p></DataState
    >
  </div>
</template>
