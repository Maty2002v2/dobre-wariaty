<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { assetGroups } from '../../config/assets';
import type { ResolvedTheme, Skin } from '../../theme/preferences';
import PairedArtwork from './PairedArtwork.vue';
import EnvironmentCorner from './EnvironmentCorner.vue';
import EnvironmentFoliage from './EnvironmentFoliage.vue';
withDefaults(defineProps<{ skin: Skin; theme: ResolvedTheme; decorations?: boolean }>(), {
  decorations: true,
});
const scene = ref<HTMLElement>();
const ready = ref(false);
let observer: IntersectionObserver | undefined;
onMounted(() => {
  if (!('IntersectionObserver' in window)) {
    ready.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        ready.value = true;
        observer?.disconnect();
      }
    },
    { rootMargin: '200px' },
  );
  if (scene.value) observer.observe(scene.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>
<template>
  <div
    ref="scene"
    class="environment-scene"
    :data-skin="skin"
    :data-theme="theme"
    data-testid="environment-scene"
  >
    <template v-if="skin === 'adventure' && ready">
      <PairedArtwork
        class="environment-landscape"
        :day="assetGroups.backgrounds.light"
        :night="assetGroups.backgrounds.dark"
        :theme="theme"
      />
      <template v-if="decorations"
        ><EnvironmentFoliage :theme="theme" /><EnvironmentCorner side="left" :theme="theme"
          ><template #character><slot name="character" /></template></EnvironmentCorner
        ><EnvironmentCorner side="right" :theme="theme"
      /></template>
    </template>
    <div v-if="skin === 'gaming' && decorations" class="energy-field" aria-hidden="true" />
    <div class="environment-content"><slot /></div>
  </div>
</template>
<style scoped lang="scss">
.environment-scene {
  position: relative;
  isolation: isolate;
  overflow: clip;
  background: var(--background);
  color: var(--text-primary);
  border: 1px solid var(--border-decorative);
  border-radius: var(--radius-card);
  min-height: 34rem;
  --decoration-corner-width: clamp(8rem, 32%, 24rem);
}
.environment-landscape {
  z-index: var(--layer-background);
  opacity: var(--environment-intensity);
  :deep(img) {
    object-fit: cover;
  }
}
.environment-content {
  position: relative;
  z-index: var(--layer-content);
  padding: clamp(5rem, 13vw, 10rem) clamp(1rem, 10vw, 8rem) clamp(10rem, 26vw, 19rem);
}
.energy-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse at 10% 100%,
      color-mix(in srgb, var(--primary) 22%, transparent),
      transparent 55%
    ),
    linear-gradient(
      130deg,
      transparent 30%,
      color-mix(in srgb, var(--accent) 10%, transparent),
      transparent 70%
    );
}
@media (max-width: 600px) {
  .environment-content {
    padding-inline: 1rem;
    padding-bottom: 10rem;
  }
  .environment-scene {
    --decoration-corner-width: 44%;
  }
}
</style>
