<script setup lang="ts">
import CommunityPreviewControls from '../community/CommunityPreviewControls.vue';
import HomePreviewControls from './HomePreviewControls.vue';
import { useDemoPreviewStore } from '../../stores/demo-preview';
const preview = useDemoPreviewStore();
</script>
<template>
  <div v-if="preview.enabled" class="demo-preview-controls">
    <label for="preview-mode">Podgląd deweloperski — fikcyjne dane</label>
    <select
      id="preview-mode"
      :value="preview.mode"
      @change="
        preview.setMode(
          ($event.target as HTMLSelectElement).value === 'member' ? 'member' : 'guest',
        )
      "
    >
      <option value="guest">Gość</option>
      <option value="member">Użytkownik demonstracyjny</option>
    </select>
    <p>
      To narzędzie oceny wyglądu, nie logowanie. Po odświeżeniu zwykłego adresu wrócisz do widoku
      gościa.
    </p>
    <HomePreviewControls />
    <CommunityPreviewControls />
  </div>
</template>
<style scoped>
.demo-preview-controls {
  display: grid;
  gap: 0.65rem;
  padding: 1rem;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-control);
  background: var(--surface);
}
label {
  font-weight: 700;
  font-size: 0.8rem;
}
p {
  font-size: 0.75rem;
  color: var(--text-secondary);
}
</style>
