<script setup lang="ts">
import AssetImage from './AssetImage.vue';
import { assetGroups, type CoinFace } from '../../config/assets';
withDefaults(defineProps<{ face?: CoinFace; size?: number; decorative?: boolean }>(), {
  face: 'front',
  size: 32,
  decorative: false,
});
</script>
<template>
  <AssetImage :asset="assetGroups.currency[face]" :size="size" :decorative="decorative" />
</template>
