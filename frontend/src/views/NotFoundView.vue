<script setup lang="ts">
import { RouterLink } from 'vue-router';
import BaseCard from '../components/BaseCard.vue';
</script>

<template>
  <BaseCard class="mx-auto grid max-w-xl gap-4">
    <p class="text-secondary">Błąd 404</p>
    <h1 tabindex="-1" class="text-3xl font-bold">Ta ścieżka prowadzi donikąd</h1>
    <p>Nie znaleziono strony pod tym adresem.</p>
    <RouterLink to="/" class="w-fit font-semibold">Wróć na stronę główną</RouterLink>
  </BaseCard>
</template>
