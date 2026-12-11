<script setup lang="ts">
import HomeSection from './HomeSection.vue';
import AssetImage from '../portal/AssetImage.vue';
import type { HomeData } from '../../home/types';
defineProps<{ section: HomeData['market'] }>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <HomeSection
    id="market"
    title="Targowisko"
    icon="market"
    :status="section.status === 'ready' && !section.data.length ? 'empty' : section.status"
    empty-text="Przedmioty są w przygotowaniu. Wróć, by poznać je później."
    route="market"
    @retry="$emit('retry')"
  >
    <ul v-if="section.status === 'ready'" class="market-items">
      <li v-for="item in section.data.slice(0, 3)" :key="item.id">
        <AssetImage :asset="item.image" :size="60" decorative />
        <div>
          <h3>{{ item.name }}</h3>
          <p>{{ item.description }}</p>
        </div>
      </li>
    </ul>
  </HomeSection>
</template>
<style scoped>
.market-items {
  display: grid;
  gap: 1rem;
}
li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
h3 {
  font-size: 0.85rem;
  font-weight: 750;
}
p {
  font-size: 0.7rem;
  color: var(--text-secondary);
  margin-top: 0.3rem;
}
</style>
