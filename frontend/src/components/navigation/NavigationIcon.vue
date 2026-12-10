<script setup lang="ts">
import { computed } from 'vue';
import { navigationIcons, type NavigationIconId } from '../../config/navigation-icons';
import AssetImage from '../portal/AssetImage.vue';
const props = withDefaults(defineProps<{ icon: NavigationIconId; size?: number }>(), { size: 24 });
const source = computed(() => navigationIcons[props.icon]);
</script>
<template>
  <span
    class="navigation-icon"
    aria-hidden="true"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <AssetImage v-if="source.type === 'asset'" :asset="source.asset" :size="size" decorative />
    <component :is="source.component" v-else :size="size" :stroke-width="1.7" />
  </span>
</template>
<style scoped>
.navigation-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
