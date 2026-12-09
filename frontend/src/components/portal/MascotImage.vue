<script setup lang="ts">
import AssetImage from './AssetImage.vue';
import { assetGroups, type MascotVariant } from '../../config/assets';
withDefaults(defineProps<{ variant?: MascotVariant; size?: number; decorative?: boolean }>(), {
  variant: 'welcome',
  size: 192,
  decorative: false,
});
</script>
<template>
  <AssetImage :asset="assetGroups.mascot[variant]" :size="size" :decorative="decorative" />
</template>
