<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowDown, CheckCircle2, CircleAlert, LoaderCircle, Sprout } from '@lucide/vue';
import BaseButton from '../components/BaseButton.vue';
import BaseCard from '../components/BaseCard.vue';
import { brand } from '../config/brand';
import { useApiHealth } from '../composables/use-api-health';

const { status, check } = useApiHealth();
onMounted(check);
</script>

<template>
  <div class="grid gap-8 sm:gap-12">
    <section aria-labelledby="page-title" class="hero grid gap-5">
      <p class="eyebrow flex items-center gap-2">
        <Sprout :size="18" aria-hidden="true" /> Tu zaczyna się wspólna droga
      </p>
      <h1 id="page-title" class="text-4xl font-extrabold tracking-tight sm:text-6xl">
        {{ brand.tagline }}
      </h1>
      <p class="max-w-2xl text-lg text-secondary">{{ brand.description }}</p>
      <p class="construction-note">{{ brand.name }} — projekt jest w trakcie budowy.</p>
      <a href="#foundation" class="inline-flex w-fit items-center gap-2 font-semibold"
        >Poznaj fundament <ArrowDown :size="18" aria-hidden="true"
      /></a>
    </section>

    <RouterLink to="/design-system" class="gallery-entry"
      >Otwórz galerię systemu wizualnego →</RouterLink
    >

    <div id="foundation" class="grid scroll-mt-6 gap-5 md:grid-cols-2">
      <BaseCard aria-labelledby="api-title">
        <p class="eyebrow mb-3">Połączenie</p>
        <h2 id="api-title" class="mb-4 text-xl font-bold">Status backendu</h2>
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          class="mb-5"
          :aria-busy="status === 'loading'"
        >
          <p
            v-if="status === 'loading' || status === 'idle'"
            class="flex items-center gap-2 text-secondary"
          >
            <LoaderCircle :size="20" class="loading-icon" aria-hidden="true" /> Sprawdzanie
            połączenia…
          </p>
          <p v-else-if="status === 'success'" class="status-success flex items-center gap-2">
            <CheckCircle2 :size="20" aria-hidden="true" /> Backend działa poprawnie
          </p>
          <p v-else class="status-error flex items-start gap-2">
            <CircleAlert :size="20" class="shrink-0" aria-hidden="true" /> Nie udało się połączyć z
            backendem. Spróbuj ponownie.
          </p>
        </div>
        <BaseButton :disabled="status === 'loading'" @click="check">{{
          status === 'error' ? 'Spróbuj ponownie' : 'Sprawdź połączenie'
        }}</BaseButton>
      </BaseCard>
      <BaseCard aria-labelledby="demo-title">
        <p class="eyebrow mb-3">Warsztat</p>
        <h2 id="demo-title" class="mb-4 text-xl font-bold">Pierwsze elementy</h2>
        <p class="mb-5 text-secondary">
          Ta karta i przyciski pokazują roboczy styl. Zmień motyw, by zobaczyć jego jasną i ciemną
          odsłonę.
        </p>
        <div class="flex flex-wrap gap-3">
          <BaseButton variant="secondary" :disabled="status === 'loading'" @click="check"
            >Ponów test API</BaseButton
          >
          <BaseButton disabled>Niedostępny</BaseButton>
        </div>
      </BaseCard>
    </div>
    <p class="max-w-2xl text-sm text-secondary">
      To techniczna strona demonstracyjna. Wygląd i elementy interfejsu będą rozwijane w kolejnym
      etapie.
    </p>
  </div>
</template>

<style scoped lang="scss">
.gallery-entry {
  display: block;
  width: fit-content;
  padding: 0.9rem 1.2rem;
  border: 1px solid var(--border-decorative);
  border-radius: var(--radius-control);
  background: var(--surface);
  font-weight: 750;
}
.hero {
  max-width: 52rem;
  h1 {
    max-width: 12ch;
    line-height: 1.08;
  }
}
.eyebrow {
  color: var(--primary);
  font-size: 0.75rem;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}
.construction-note {
  width: fit-content;
  padding: 0.6rem 0.9rem;
  border-left: 3px solid var(--gold);
  background: var(--surface-elevated);
  border-radius: 0 var(--radius-control) var(--radius-control) 0;
  font-size: 0.875rem;
}
.status-success {
  color: var(--success);
}
.status-error {
  color: var(--error);
}
.loading-icon {
  animation: spin 1.2s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
