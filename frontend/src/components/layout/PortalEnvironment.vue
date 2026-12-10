<script setup lang="ts">
import { useThemeStore } from '../../stores/theme';
import EnvironmentCorner from '../environment/EnvironmentCorner.vue';
import EnvironmentFoliage from '../environment/EnvironmentFoliage.vue';
const theme = useThemeStore();
</script>
<template>
  <div
    class="portal-environment"
    :class="{ 'is-gaming': theme.skin === 'gaming' }"
    aria-hidden="true"
    data-testid="portal-environment"
  >
    <template v-if="theme.skin === 'adventure'">
      <EnvironmentFoliage :theme="theme.resolved" />
      <EnvironmentCorner side="left" :theme="theme.resolved"
        ><template #character
          ><div class="portal-character-anchor" data-character-anchor="left">
            <slot name="character" /></div></template
      ></EnvironmentCorner>
      <EnvironmentCorner side="right" :theme="theme.resolved" />
    </template>
  </div>
</template>
<style scoped lang="scss">
.portal-environment {
  --decoration-corner-width: clamp(6rem, 17vw, 15rem);
  --decoration-foliage-height: 5rem;
  position: fixed;
  inset: 0 0 calc(64px + env(safe-area-inset-bottom));
  z-index: 0;
  pointer-events: none;
  overflow: clip;
  isolation: isolate;
}
.portal-character-anchor {
  position: absolute;
  width: 45%;
  bottom: 10%;
  left: 18%;
}
.is-gaming {
  background:
    radial-gradient(
      ellipse at 100% 0,
      color-mix(in srgb, var(--primary) 12%, transparent),
      transparent 50%
    ),
    linear-gradient(125deg, transparent 70%, color-mix(in srgb, var(--accent) 6%, transparent));
}
@media (min-width: 768px) {
  .portal-environment {
    left: var(--sidebar-width);
    bottom: 0;
    transition: left 200ms ease;
  }
}
@media (max-height: 500px) {
  .portal-environment {
    --decoration-corner-width: 5rem;
    --decoration-foliage-height: 2rem;
  }
}
</style>
