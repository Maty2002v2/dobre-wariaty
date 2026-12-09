<script setup lang="ts">
import { computed } from 'vue';
import PairedArtwork from '../environment/PairedArtwork.vue';
import { assetGroups } from '../../config/assets';
import { useThemeStore } from '../../stores/theme';
import type { ResolvedTheme } from '../../theme/preferences';
const props = withDefaults(defineProps<{ theme?: ResolvedTheme | undefined; eager?: boolean }>(), {
  eager: false,
  theme: undefined,
});
const appearance = useThemeStore();
const resolved = computed(() => props.theme ?? appearance.resolved);
</script>
<template>
  <section class="landscape-banner">
    <PairedArtwork
      :day="assetGroups.backgrounds.light"
      :night="assetGroups.backgrounds.dark"
      :theme="resolved"
      :eager="eager"
    />
    <div class="landscape-copy"><slot /></div>
  </section>
</template>
<style scoped lang="scss">
.landscape-banner {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 18rem;
  border-radius: var(--radius-card);
  background: var(--surface-elevated);
  border: 1px solid var(--border-decorative);
  display: flex;
  align-items: end;
  :deep(.paired-artwork img) {
    object-fit: cover;
    object-position: center;
  }
}
.landscape-copy {
  position: relative;
  z-index: var(--layer-content);
  background: var(--surface);
  color: var(--text-primary);
  margin: clamp(0.75rem, 3vw, 2rem);
  padding: clamp(1rem, 3vw, 1.75rem);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  max-width: 32rem;
  box-shadow: var(--shadow-medium);
}
.landscape-banner::after {
  content: '';
  pointer-events: none;
  position: absolute;
  inset: 0;
  background: var(--gradient-accent);
  opacity: var(--banner-tint-opacity);
  mix-blend-mode: color;
}
</style>
