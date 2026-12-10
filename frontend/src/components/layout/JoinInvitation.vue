<script setup lang="ts">
import { RouterLink } from 'vue-router';
import BaseCard from '../BaseCard.vue';
import MascotImage from '../portal/MascotImage.vue';
</script>
<template>
  <BaseCard class="join-invitation">
    <MascotImage variant="welcome" :size="144" />
    <div>
      <h2 class="text-2xl font-bold">Twoje miejsce w społeczności</h2>
      <p class="my-4 text-secondary">
        Ta część będzie dostępna z kontem. Rejestracja i logowanie są jeszcze w przygotowaniu.
        Możesz już poznawać nasz wspólny świat.
      </p>
      <div class="flex flex-wrap gap-5">
        <RouterLink :to="{ name: 'register' }">Dowiedz się o dołączeniu</RouterLink
        ><RouterLink :to="{ name: 'home' }">Wróć do przeglądania</RouterLink>
      </div>
    </div>
  </BaseCard>
</template>
<style scoped>
.join-invitation {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
}
.join-invitation > div {
  flex: 1;
  min-width: min(100%, 16rem);
}
a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: 700;
}
</style>
