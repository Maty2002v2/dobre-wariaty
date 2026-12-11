<script setup lang="ts">
import HomeSection from './HomeSection.vue';
import { displayDate } from '../../home/presentation';
import type { HomeData } from '../../home/types';
defineProps<{ section: HomeData['news'] }>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <HomeSection
    id="news"
    title="Aktualności portalu"
    icon="news"
    :status="section.status === 'ready' && !section.data.length ? 'empty' : section.status"
    empty-text="Nie ma nowych komunikatów. Wszystko przed nami."
    route="news"
    @retry="$emit('retry')"
  >
    <ul v-if="section.status === 'ready'" class="news-list">
      <li v-for="entry in section.data.slice(0, 3)" :key="entry.id">
        <p class="news-meta">
          <time :datetime="entry.date">{{ displayDate(entry.date) }}</time><span
            v-if="entry.category"
          >
            · {{ entry.category }}</span
          >
        </p>
        <h3>{{ entry.title }}</h3>
        <p class="news-description">{{ entry.description }}</p>
      </li>
    </ul>
  </HomeSection>
</template>
<style scoped>
.news-list {
  display: grid;
  gap: 1rem;
}
h3 {
  font-size: 0.88rem;
  font-weight: 750;
  margin: 0.3rem 0;
}
.news-meta {
  font-size: 0.62rem;
  color: var(--text-secondary);
}
.news-description {
  font-size: 0.75rem;
  color: var(--text-secondary);
}
</style>
