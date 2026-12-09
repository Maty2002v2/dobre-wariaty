<script setup lang="ts">
import { computed } from 'vue';
import { getAsset, type AssetId } from '../../config/assets';
const props = withDefaults(
  defineProps<{
    asset: AssetId;
    size?: number;
    sizes?: string | undefined;
    decorative?: boolean;
    eager?: boolean;
    alt?: string | undefined;
  }>(),
  { size: 128, sizes: undefined, alt: undefined, decorative: false, eager: false },
);
const graphic = computed(() => getAsset(props.asset));
</script>
<template>
  <img
    class="asset-image"
    :src="graphic.src"
    :srcset="graphic.srcset"
    :sizes="sizes ?? `${size}px`"
    :width="graphic.width"
    :height="graphic.height"
    :alt="decorative ? '' : (alt ?? graphic.alt)"
    :aria-hidden="decorative ? true : undefined"
    :loading="eager ? 'eager' : 'lazy'"
    decoding="async"
    :style="{ width: `${size}px`, aspectRatio: `${graphic.width} / ${graphic.height}` }"
  />
</template>
<style scoped>
.asset-image {
  display: block;
  max-width: 100%;
  height: auto;
  object-fit: contain;
  flex-shrink: 0;
}
</style>
