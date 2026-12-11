<script setup lang="ts">
import { ThumbsUp } from '@lucide/vue';
import HomeSection from './HomeSection.vue';
import { formatNumber } from '../../home/presentation';
import type { HomeData } from '../../home/types';
defineProps<{ section: HomeData['ideas'] }>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <HomeSection
    id="ideas"
    title="Pomysły społeczności"
    icon="ideas"
    :status="section.status === 'ready' && !section.data.length ? 'empty' : section.status"
    empty-text="Pierwszy pomysł może stać się początkiem czegoś dobrego."
    route="ideas"
    @retry="$emit('retry')"
  >
    <ul v-if="section.status === 'ready'" class="idea-list">
      <li v-for="idea in section.data.slice(0, 3)" :key="idea.id">
        <h3>{{ idea.title }}</h3>
        <p v-if="idea.author" class="idea-author">{{ idea.author }}</p>
        <p v-if="idea.votes !== undefined" class="idea-votes">
          <ThumbsUp :size="14" aria-hidden="true" />{{ formatNumber(idea.votes) }} głosów · demo
        </p>
      </li>
    </ul>
  </HomeSection>
</template>
<style scoped>
.idea-list {
  display: grid;
  gap: 1rem;
}
h3 {
  font-size: 0.85rem;
  font-weight: 750;
}
.idea-votes {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.4rem;
  color: var(--primary);
  font-size: 0.68rem;
}
.idea-author {
  font-size: 0.65rem;
  color: var(--text-secondary);
  margin-top: 0.3rem;
}
</style>
