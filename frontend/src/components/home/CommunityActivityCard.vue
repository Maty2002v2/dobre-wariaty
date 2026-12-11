<script setup lang="ts">
import { Lightbulb, UserRound, HeartHandshake } from '@lucide/vue';
import HomeSection from './HomeSection.vue';
import AssetImage from '../portal/AssetImage.vue';
import { displayDate } from '../../home/presentation';
import type { HomeData } from '../../home/types';
defineProps<{ section: HomeData['activity'] }>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <HomeSection
    id="activity"
    title="Życie społeczności"
    icon="profile"
    :status="section.status === 'ready' && !section.data.length ? 'empty' : section.status"
    empty-text="Tu pojawią się ważne chwile naszej społeczności."
    @retry="$emit('retry')"
  >
    <ol v-if="section.status === 'ready'" class="activity-list">
      <li v-for="event in section.data.slice(0, 5)" :key="event.id">
        <span class="activity-icon" aria-hidden="true"
          ><AssetImage
            v-if="event.kind === 'streak' || event.kind === 'badge'"
            :asset="event.kind === 'streak' ? 'streak-flame' : 'badge-discipline'"
            :size="28"
            decorative /><component
            :is="
              event.kind === 'idea' ? Lightbulb : event.kind === 'goal' ? HeartHandshake : UserRound
            "
            v-else
            :size="22"
        /></span>
        <div>
          <p>
            <strong v-if="event.user">{{ event.user }}</strong>{{ event.user ? ' ' : ''
            }}{{ event.description }}
          </p>
          <time :datetime="event.date">{{ displayDate(event.date) }}</time>
        </div>
      </li>
    </ol>
  </HomeSection>
</template>
<style scoped>
.activity-list {
  display: grid;
  gap: 0.75rem;
}
li {
  display: flex;
  gap: 0.65rem;
  align-items: start;
  font-size: 0.75rem;
}
.activity-icon {
  display: grid;
  place-items: center;
  width: 32px;
  flex-shrink: 0;
  color: var(--primary);
}
time {
  color: var(--text-secondary);
  font-size: 0.62rem;
}
</style>
