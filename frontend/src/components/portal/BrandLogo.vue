<script setup lang="ts">
import AssetImage from './AssetImage.vue';
import { assetGroups } from '../../config/assets';
import { brand } from '../../config/brand';
withDefaults(defineProps<{ size?: number; eager?: boolean }>(), { size: 200, eager: false });
</script>
<template>
  <AssetImage
    :asset="assetGroups.brand.logo"
    :size="size"
    :eager="eager"
    :alt="`${brand.name} — logo z kompasem`"
  />
</template>
