<script setup lang="ts">
import { RouterLink } from 'vue-router';
import BaseCard from '../BaseCard.vue';
import BaseButton from '../BaseButton.vue';
import NavigationIcon from '../navigation/NavigationIcon.vue';
import type { NavigationIconId } from '../../config/navigation-icons';
import type { PageId } from '../../config/navigation';
import type { SectionStatus } from '../../home/types';
defineProps<{
  id: string;
  title: string;
  icon: NavigationIconId;
  status: SectionStatus;
  emptyText: string;
  route?: PageId;
  error?: string;
}>();
defineEmits<{ retry: [] }>();
const demo = import.meta.env.DEV;
</script>
<template>
  <BaseCard
    class="home-section"
    :data-home-section="id"
    :aria-labelledby="`home-${id}-title`"
    :aria-busy="status === 'loading'"
  >
    <header class="home-section-heading">
      <NavigationIcon :icon="icon" :size="24" />
      <h2 :id="`home-${id}-title`">{{ title }}</h2>
      <span v-if="demo" class="home-demo-label">Demo</span>
    </header>
    <div v-if="status === 'loading'" class="home-state" role="status">Wczytujemy tę sekcję…</div>
    <div v-else-if="status === 'error'" class="home-state" role="status">
      <p>{{ error ?? 'Nie udało się odczytać tej sekcji.' }}</p>
      <BaseButton v-if="demo" variant="secondary" class="mt-3" @click="$emit('retry')"
        >Spróbuj ponownie</BaseButton
      >
    </div>
    <p v-else-if="status === 'empty'" class="home-state">{{ emptyText }}</p>
    <slot v-else />
    <RouterLink v-if="route" :to="{ name: route }" class="home-detail-link"
      >{{ title }} — więcej <span aria-hidden="true">→</span></RouterLink
    >
  </BaseCard>
</template>
<style scoped>
.home-section {
  padding: clamp(1rem, 1.8vw, 1.4rem);
}
.home-section-heading {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 1rem;
}
h2 {
  font-size: 1.1rem;
  font-weight: 800;
  flex: 1;
  min-width: 0;
}
.home-demo-label {
  color: var(--text-secondary);
  font-size: 0.6rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.home-state {
  padding: 0.5rem 0;
  color: var(--text-secondary);
  font-size: 0.85rem;
}
.home-detail-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  margin-top: 0.75rem;
  font-size: 0.78rem;
  font-weight: 700;
}
</style>
