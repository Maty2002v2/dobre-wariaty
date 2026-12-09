<script setup lang="ts">
import AssetImage from './AssetImage.vue';
import { assetGroups, type ItemVariant } from '../../config/assets';
withDefaults(defineProps<{ variant: ItemVariant; size?: number; decorative?: boolean }>(), {
  size: 96,
  decorative: false,
});
</script>
<template>
  <AssetImage :asset="assetGroups.items[variant]" :size="size" :decorative="decorative" />
</template>
