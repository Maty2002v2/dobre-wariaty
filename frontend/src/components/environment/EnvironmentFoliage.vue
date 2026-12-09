<script setup lang="ts">
import { assetGroups } from '../../config/assets';
import PairedArtwork from './PairedArtwork.vue';
import type { ResolvedTheme } from '../../theme/preferences';
defineProps<{ theme: ResolvedTheme }>();
</script>
<template>
  <div class="environment-foliage" aria-hidden="true">
    <PairedArtwork
      :day="assetGroups.decorations.foliage.light"
      :night="assetGroups.decorations.foliage.dark"
      :theme="theme"
      sizes="(max-width: 768px) 768px, 1280px"
    />
  </div>
</template>
<style scoped>
.environment-foliage {
  position: absolute;
  inset: 0 0 auto;
  aspect-ratio: 2149 / 366;
  max-height: var(--decoration-foliage-height);
  pointer-events: none;
  z-index: var(--layer-foreground);
}
.environment-foliage :deep(img) {
  object-position: center top;
}
</style>
