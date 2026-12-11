<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { brand } from '../../config/brand';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import LandscapeBanner from '../portal/LandscapeBanner.vue';
const preview = useDemoPreviewStore();
</script>
<template>
  <LandscapeBanner eager compact data-home-section="hero" aria-labelledby="home-title">
    <p class="hero-welcome">
      {{ preview.member ? `Cześć, ${preview.user.name}!` : 'Witaj w naszej społeczności' }}
    </p>
    <h1 id="home-title" tabindex="-1">{{ brand.tagline }}</h1>
    <p v-if="!preview.member" class="hero-purpose">Systematyczność. Wspólna droga. Pomaganie.</p>
    <p v-if="preview.enabled" class="hero-demo">Podgląd · wszystkie dane są przykładowe</p>
    <RouterLink v-if="!preview.member" :to="{ name: 'challenge' }" class="hero-link"
      >Poznaj wyzwanie TJM →</RouterLink
    >
  </LandscapeBanner>
</template>
<style scoped>
h1 {
  margin-top: 0.4rem;
  font-size: clamp(1.25rem, 2vw, 1.8rem);
  font-weight: 850;
}
.hero-welcome {
  color: var(--primary);
  font-size: 0.75rem;
  font-weight: 750;
}
.hero-purpose,
.hero-demo {
  margin-top: 0.45rem;
  font-size: 0.68rem;
  color: var(--text-secondary);
}
.hero-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 0.72rem;
  font-weight: 700;
}
</style>
