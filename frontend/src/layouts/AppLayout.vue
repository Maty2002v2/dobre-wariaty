<script setup lang="ts">
import AppHeader from '../components/AppHeader.vue';
import { brand } from '../config/brand';
</script>

<template>
  <a class="skip-link" href="#main-content">Przejdź do treści</a>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <main id="main-content" tabindex="-1" class="page-container flex-1 py-10 sm:py-16">
      <slot />
    </main>
    <footer class="page-container flex flex-wrap justify-between gap-3 py-6 text-sm text-secondary">
      <p>{{ brand.creator }}</p>
      <p>Fundament projektu · Etap 00</p>
    </footer>
  </div>
</template>
