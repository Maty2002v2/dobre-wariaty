<script setup lang="ts">
import AssetImage from './AssetImage.vue';
import { assetGroups, type AchievementVariant } from '../../config/assets';
withDefaults(defineProps<{ variant: AchievementVariant; size?: number }>(), { size: 96 });
</script>
<template><AssetImage :asset="assetGroups.badges[variant]" :size="size" /></template>
