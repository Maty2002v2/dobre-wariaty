<script setup lang="ts">
import { assetGroups } from '../../config/assets';
import PairedArtwork from './PairedArtwork.vue';
import type { ResolvedTheme } from '../../theme/preferences';
defineProps<{ side: 'left' | 'right'; theme: ResolvedTheme }>();
</script>
<template>
  <div
    class="environment-corner"
    :class="`environment-corner--${side}`"
    :data-corner="side"
    aria-hidden="true"
  >
    <div class="character-plane"><slot name="character" /></div>
    <PairedArtwork
      :day="assetGroups.decorations[side].light"
      :night="assetGroups.decorations[side].dark"
      :theme="theme"
      sizes="(max-width: 600px) 140px, (max-width: 1000px) 270px, 384px"
    />
  </div>
</template>
<style scoped lang="scss">
.environment-corner {
  position: absolute;
  bottom: 0;
  width: var(--decoration-corner-width);
  isolation: isolate;
  pointer-events: none;
  &--left {
    left: 0;
    aspect-ratio: 1448 / 1086;
  }
  &--right {
    right: 0;
    aspect-ratio: 1536 / 1024;
  }
  :deep(.paired-artwork) {
    z-index: var(--layer-foreground);
  }
}
.character-plane {
  position: absolute;
  inset: 0;
  z-index: var(--layer-character);
  pointer-events: none;
}
</style>
