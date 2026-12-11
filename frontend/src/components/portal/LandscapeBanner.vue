<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import PairedArtwork from '../environment/PairedArtwork.vue';
import { landscapePair } from '../../config/assets';
import { useThemeStore } from '../../stores/theme';
import type { ResolvedTheme, Skin } from '../../theme/preferences';
const props = withDefaults(
  defineProps<{
    theme?: ResolvedTheme | undefined;
    skin?: Skin | undefined;
    eager?: boolean;
    compact?: boolean;
  }>(),
  {
    eager: false,
    theme: undefined,
    skin: undefined,
    compact: false,
  },
);
const appearance = useThemeStore();
const resolved = computed(() => props.theme ?? appearance.resolved);
const skin = computed(() => props.skin ?? appearance.skin);
const pair = computed(() => landscapePair(skin.value));
const unavailable = ref(false);
watch([resolved, skin], () => {
  unavailable.value = false;
});
</script>
<template>
  <section
    class="landscape-banner"
    :class="{ 'landscape-banner--compact': compact, 'landscape-banner--fallback': unavailable }"
  >
    <PairedArtwork
      v-show="!unavailable"
      :key="skin"
      :day="pair.light"
      :night="pair.dark"
      :theme="resolved"
      :eager="eager"
      @unavailable="unavailable = true"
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
.landscape-banner--compact {
  min-height: 10rem;
  align-items: center;
  .landscape-copy {
    margin: 0.75rem;
    padding: 0.75rem 1rem;
    max-width: min(80%, 30rem);
    background: color-mix(in srgb, var(--surface) 97%, transparent);
    box-shadow: var(--shadow-small);
  }
  @media (min-width: 768px) {
    min-height: 11rem;
    .landscape-copy {
      max-width: 60%;
    }
  }
}
</style>
