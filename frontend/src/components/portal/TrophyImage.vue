<script setup lang="ts">
import AssetImage from './AssetImage.vue';
import { assetGroups, type TrophyVariant } from '../../config/assets';
withDefaults(defineProps<{ variant: TrophyVariant; size?: number }>(), { size: 128 });
</script>
<template><AssetImage :asset="assetGroups.trophies[variant]" :size="size" /></template>
