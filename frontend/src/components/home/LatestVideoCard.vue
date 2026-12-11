<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Film, ArrowUpRight } from '@lucide/vue';
import HomeSection from './HomeSection.vue';
import AssetImage from '../portal/AssetImage.vue';
import { displayDate, safeVideoUrl } from '../../home/presentation';
import type { HomeData } from '../../home/types';
const props = defineProps<{ section: HomeData['video'] }>();
defineEmits<{ retry: [] }>();
const failedThumbnail = ref(false);
watch(
  () => props.section,
  () => {
    failedThumbnail.value = false;
  },
  { deep: true },
);
const url = computed(() =>
  props.section.status === 'ready'
    ? safeVideoUrl(props.section.data.url, props.section.data.platform)
    : undefined,
);
</script>
<template>
  <HomeSection
    id="video"
    title="Najnowszy film TJM"
    icon="news"
    :status="section.status"
    empty-text="Pierwszy materiał pojawi się tutaj."
    @retry="$emit('retry')"
  >
    <template v-if="section.status === 'ready'">
      <div class="video-preview">
        <AssetImage
          v-if="section.data.thumbnail && !failedThumbnail"
          :asset="section.data.thumbnail"
          :size="640"
          sizes="(min-width: 1280px) 550px, 100vw"
          alt="Przykładowa ilustracja materiału, nie kadr z filmu"
          @error="failedThumbnail = true"
        />
        <div v-else class="thumbnail-placeholder">
          <Film :size="28" aria-hidden="true" /><span>Miniatura niedostępna</span>
        </div>
      </div>
      <p class="video-meta">
        {{ section.data.platform }} ·
        <time :datetime="section.data.publishedAt">{{
          displayDate(section.data.publishedAt)
        }}</time>
      </p>
      <h3>{{ section.data.title }}</h3>
      <p v-if="section.data.description" class="video-description">
        {{ section.data.description }}
      </p>
      <a v-if="url" :href="url" target="_blank" rel="noopener noreferrer" class="video-link"
        >Obejrzyj na {{ section.data.platform }} <ArrowUpRight :size="16" aria-hidden="true" /><span
          class="visually-hidden"
        >
          (nowa karta)</span
        ></a
      >
      <p v-else class="video-placeholder">
        Materiał demonstracyjny · brak prawidłowego adresu filmu
      </p>
    </template>
  </HomeSection>
</template>
<style scoped>
.video-preview {
  aspect-ratio: 16 / 5;
  overflow: hidden;
  border-radius: var(--radius-control);
  background: var(--surface-elevated);
}
.video-preview :deep(img) {
  width: 100% !important;
  height: 100%;
  object-fit: cover;
}
.thumbnail-placeholder {
  display: flex;
  height: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  color: var(--text-secondary);
  font-size: 0.75rem;
}
.video-meta {
  margin: 0.7rem 0 0.4rem;
  color: var(--text-secondary);
  font-size: 0.65rem;
}
h3 {
  font-size: 0.95rem;
  font-weight: 750;
}
.video-description,
.video-placeholder {
  margin-top: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.75rem;
}
.video-link {
  display: inline-flex;
  gap: 0.4rem;
  align-items: center;
  min-height: 44px;
  margin-top: 0.5rem;
  font-size: 0.8rem;
  font-weight: 700;
}
</style>
