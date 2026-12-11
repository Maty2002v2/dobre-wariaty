<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { getAsset, type AssetId } from '../../config/assets';
import type { ResolvedTheme } from '../../theme/preferences';
const props = withDefaults(
  defineProps<{
    day: AssetId;
    night: AssetId;
    theme: ResolvedTheme;
    sizes?: string;
    eager?: boolean;
  }>(),
  { sizes: '100vw', eager: false },
);
const emit = defineEmits<{ unavailable: [] }>();
const visible = ref(props.theme);
const layers = ref<ResolvedTheme[]>([props.theme]);
const graphics = computed(() => ({ light: getAsset(props.day), dark: getAsset(props.night) }));
let revision = 0;
watch(
  () => props.theme,
  async (theme) => {
    const request = ++revision;
    if (!layers.value.includes(theme)) {
      const image = new Image();
      const graphic = graphics.value[theme];
      image.sizes = props.sizes;
      image.srcset = graphic.srcset;
      image.src = graphic.src;
      try {
        await image.decode();
      } catch {
        return; /* Keep the previous decoration if the replacement cannot be decoded. */
      }
      if (request !== revision) return;
      layers.value.push(theme);
      await nextTick();
      // Commit the new, decoded layer before changing opacity.
      if (request !== revision) return;
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    if (request === revision) visible.value = theme;
  },
);
onBeforeUnmount(() => {
  revision++;
});
</script>
<template>
  <div class="paired-artwork" aria-hidden="true">
    <img
      v-for="layer in layers"
      :key="layer"
      :src="graphics[layer].src"
      :srcset="graphics[layer].srcset"
      :sizes="sizes"
      :width="graphics[layer].width"
      :height="graphics[layer].height"
      alt=""
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      :data-artwork="layer"
      :class="{ 'is-visible': visible === layer }"
      @error="emit('unavailable')"
    />
  </div>
</template>
<style scoped lang="scss">
.paired-artwork {
  position: absolute;
  inset: 0;
  pointer-events: none;
  img {
    position: absolute;
    width: 100%;
    height: 100%;
    inset: 0;
    object-fit: contain;
    opacity: 0;
    transition: opacity var(--transition-environment) ease;
    &.is-visible {
      opacity: 1;
    }
  }
}
</style>
