<script setup lang="ts">
import { computed } from 'vue';
import HomeSection from './HomeSection.vue';
import BaseProgressBar from '../BaseProgressBar.vue';
import AssetImage from '../portal/AssetImage.vue';
import { charityProgress, formatMoney, formatNumber } from '../../home/presentation';
import type { HomeData } from '../../home/types';
const props = defineProps<{ section: HomeData['charity'] }>();
defineEmits<{ retry: [] }>();
const progress = computed(() =>
  props.section.status === 'ready' ? charityProgress(props.section.data) : undefined,
);
const labels = {
  active: 'Aktywna inicjatywa',
  completed: 'Inicjatywa zakończona · cel osiągnięty',
  closed: 'Inicjatywa zakończona · cel nieosiągnięty',
};
</script>
<template>
  <HomeSection
    id="charity"
    title="Razem pomagamy"
    icon="help"
    :status="section.status"
    empty-text="Obecnie nie prowadzimy żadnej akcji. Wspólne dobro zaczyna się od małych kroków."
    route="help"
    @retry="$emit('retry')"
  >
    <template v-if="section.status === 'ready'">
      <div class="charity-intro">
        <div>
          <p class="charity-state">{{ labels[section.data.status] }}</p>
          <h3>{{ section.data.title }}</h3>
          <p class="charity-description">{{ section.data.description }}</p>
        </div>
        <AssetImage
          v-if="section.data.illustration"
          :asset="section.data.illustration"
          :size="84"
          decorative
        />
      </div>
      <p class="charity-amount">
        <strong>{{
          section.data.collected === undefined
            ? 'Kwota nieznana'
            : formatMoney(section.data.collected)
        }}</strong><span v-if="section.data.goal !== undefined && section.data.goal > 0">
          z {{ formatMoney(section.data.goal) }}</span
        >
      </p>
      <div v-if="progress" class="charity-progress">
        <BaseProgressBar
          :value="progress.visual"
          label="Realizacja przykładowego celu"
          :value-text="`${progress.actual}% celu`"
        />
      </div>
      <p v-else class="charity-description">
        {{
          section.data.goal === undefined || section.data.goal <= 0
            ? 'Inicjatywa bez określonego celu finansowego.'
            : 'Postęp będzie dostępny po uzupełnieniu kwoty.'
        }}
      </p>
      <p v-if="section.data.participants !== undefined" class="charity-description">
        {{ formatNumber(section.data.participants) }} zaangażowanych osób · dane demonstracyjne
      </p>
    </template>
  </HomeSection>
</template>
<style scoped>
.charity-intro {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}
.charity-intro > div {
  min-width: 0;
  flex: 1;
}
h3 {
  font-weight: 750;
  font-size: 0.95rem;
  margin: 0.25rem 0 0.5rem;
}
.charity-state {
  color: var(--primary);
  font-size: 0.65rem;
  font-weight: 700;
}
.charity-description {
  color: var(--text-secondary);
  font-size: 0.75rem;
  margin-top: 0.5rem;
}
.charity-amount {
  margin: 1rem 0 0.5rem;
  font-size: 0.85rem;
}
.charity-amount strong {
  font-size: 1.2rem;
}
.charity-progress p {
  margin-top: 0.25rem;
  font-size: 0.72rem;
  color: var(--text-secondary);
}
</style>
