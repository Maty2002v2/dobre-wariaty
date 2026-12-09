<script setup lang="ts">
import { ref } from 'vue';
import BaseButton from '../BaseButton.vue';
import BaseProgressBar from '../BaseProgressBar.vue';
import PortalExampleCard from './PortalExampleCard.vue';
import { skinLabels, type Skin, type ResolvedTheme } from '../../theme/preferences';
const variants: { skin: Skin; theme: ResolvedTheme; label: string }[] = [
  { skin: 'adventure', theme: 'light', label: 'Słoneczny szlak' },
  { skin: 'adventure', theme: 'dark', label: 'Przy blasku latarni' },
  { skin: 'gaming', theme: 'light', label: 'Kolorowa energia' },
  { skin: 'gaming', theme: 'dark', label: 'Nocny neon' },
];
const feedback = ref<Record<string, string>>({});
</script>
<template>
  <div class="comparison-grid">
    <article
      v-for="variant in variants"
      :key="variant.label"
      class="comparison-preview"
      :data-skin="variant.skin"
      :data-theme="variant.theme"
      :aria-label="`${skinLabels[variant.skin]} · ${variant.theme === 'light' ? 'jasny' : 'ciemny'}`"
    >
      <header>
        <p class="eyebrow-label">
          {{ skinLabels[variant.skin] }} · {{ variant.theme === 'light' ? 'jasny' : 'ciemny' }}
        </p>
        <h3>{{ variant.label }}</h3>
      </header>
      <PortalExampleCard kind="challenge" />
      <PortalExampleCard kind="streak" />
      <PortalExampleCard kind="reward" />
      <div class="comparison-controls">
        <BaseButton @click="feedback[variant.label] = 'Podgląd działania przycisku głównego.'"
          >Główna akcja · demo</BaseButton
        >
        <BaseButton
          variant="gold"
          @click="feedback[variant.label] = 'Podgląd nagrody. Bez przyznawania PS.'"
          >Odbierz · demo</BaseButton
        >
        <BaseProgressBar :value="64" label="Przykładowy postęp" variant="reward" />
        <p role="status">
          {{ feedback[variant.label] ?? 'Przyciski zmieniają tylko ten komunikat.' }}
        </p>
      </div>
    </article>
  </div>
</template>
<style scoped lang="scss">
.comparison-grid {
  display: grid;
  gap: 1rem;
}
.comparison-preview {
  display: grid;
  grid-template-rows: auto 1fr 1fr 1fr auto;
  align-items: stretch;
  gap: 1rem;
  min-width: 0;
  padding: 0.75rem;
  background: var(--background);
  color: var(--text-primary);
  border: 1px solid var(--border);
  border-radius: 1rem;
  font-family: var(--font-body);
  header {
    padding: 0.5rem;
  }
  h3 {
    margin-top: 0.5rem;
    font-size: 1.2rem;
    font-weight: 800;
  }
  :deep(.base-card) {
    padding: 1.15rem;
  }
}
.comparison-controls {
  display: grid;
  align-content: start;
  gap: 1.25rem;
  padding: 0.5rem;
  p {
    min-height: 2.5rem;
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
}
@media (min-width: 700px) {
  .comparison-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 1200px) {
  .comparison-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
