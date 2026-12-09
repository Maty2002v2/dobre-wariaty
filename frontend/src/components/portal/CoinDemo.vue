<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import CurrencyIcon from './CurrencyIcon.vue';
import BaseButton from '../BaseButton.vue';
// A small polygonal cylinder joins the original faces without modifying the artwork.
const rimSegments = Array.from({ length: 48 }, (_, index) => ({
  angle: `${index * 7.5}deg`,
  light: `${Math.round(32 + 48 * (0.5 + 0.5 * Math.cos((index / 48) * Math.PI * 2)))}%`,
}));
const spinning = ref(false);
const back = ref(false);
const reduced = ref(false);
let media: MediaQueryList | undefined;
function onMotion(event: MediaQueryListEvent) {
  reduced.value = event.matches;
  if (event.matches) spinning.value = false;
}
onMounted(() => {
  media = window.matchMedia('(prefers-reduced-motion: reduce)');
  reduced.value = media.matches;
  media.addEventListener('change', onMotion);
});
onBeforeUnmount(() => media?.removeEventListener('change', onMotion));
</script>
<template>
  <div class="coin-demo grid justify-items-center gap-5">
    <div
      class="coin-stage"
      role="img"
      :aria-label="
        spinning
          ? 'Demonstracja obrotu monety PS'
          : back
            ? 'Rewers monety — TJM'
            : 'Awers monety — kapucynka'
      "
    >
      <div
        class="coin-rotation"
        :class="{ 'has-motion': spinning, 'shows-back': back && !spinning }"
        aria-hidden="true"
      >
        <span
          v-for="(segment, index) in rimSegments"
          :key="index"
          class="coin-rim"
          :style="{ '--rim-angle': segment.angle, '--rim-light': segment.light }"
        />
        <div class="coin-face coin-front"><CurrencyIcon :size="180" decorative /></div>
        <div class="coin-face coin-back"><CurrencyIcon face="back" :size="180" decorative /></div>
      </div>
    </div>
    <div class="flex flex-wrap justify-center gap-3">
      <BaseButton :disabled="reduced" @click="spinning = !spinning">{{
        spinning ? 'Zatrzymaj obrót' : 'Uruchom obrót'
      }}</BaseButton><BaseButton
        variant="secondary"
        @click="
          spinning = false;
          back = !back;
        "
        >{{ back ? 'Pokaż awers' : 'Pokaż rewers' }}</BaseButton
      >
    </div>
    <p class="max-w-md text-center text-sm text-secondary">
      Demonstracja CSS 3D: oryginalny awers i rewers, złoty rant wykonany w CSS.<span
        v-if="reduced"
      >
        Ograniczony ruch: wybierz stronę monety przyciskiem.</span
      >
    </p>
  </div>
</template>
<style scoped lang="scss">
.coin-stage {
  width: 180px;
  height: 180px;
  perspective: 700px;
}
.coin-rotation {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform var(--transition-normal);
  &.has-motion {
    animation: coin-turn 3.5s linear infinite;
  }
  &.shows-back {
    transform: rotateY(180deg);
  }
}
.coin-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
}
.coin-front {
  transform: translateZ(6px);
}
.coin-back {
  transform: rotateY(180deg) translateZ(6px);
}
.coin-rim {
  position: absolute;
  left: calc(50% - 5.85px);
  top: calc(50% - 6px);
  width: 11.7px;
  height: 12px;
  background:
    repeating-linear-gradient(90deg, transparent 0 2px, rgb(82 42 5 / 28%) 2px 3px),
    linear-gradient(
      0deg,
      var(--coin-edge-shadow),
      var(--coin-edge-light) 15%,
      var(--coin-edge) 30%,
      var(--coin-edge-light) 80%,
      var(--coin-edge-shadow)
    );
  background-color: var(--coin-edge);
  box-shadow: inset 0 0 4px
    color-mix(in srgb, var(--coin-edge-shadow) var(--rim-light), transparent);
  transform: rotateZ(var(--rim-angle)) translateY(-87px) rotateX(90deg);
  backface-visibility: hidden;
}
@keyframes coin-turn {
  from {
    transform: rotateY(0);
  }
  to {
    transform: rotateY(360deg);
  }
}
</style>
