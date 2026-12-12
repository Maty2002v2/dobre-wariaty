<script setup lang="ts">
import { computed } from 'vue';
import HomeSection from './HomeSection.vue';
import PointsAmount from '../portal/PointsAmount.vue';
import { rankingPreview } from '../../home/presentation';
import type { HomeData, PreviewUser } from '../../home/types';
const props = defineProps<{ section: HomeData['ranking']; user?: PreviewUser | undefined }>();
defineEmits<{ retry: [] }>();
const rows = computed(() =>
  props.section.status === 'ready' ? rankingPreview(props.section.data, props.user) : undefined,
);
const status = computed(() =>
  props.section.status === 'ready' && !rows.value?.top.length ? 'empty' : props.section.status,
);
</script>
<template>
  <HomeSection
    id="ranking"
    title="Ranking społeczności"
    icon="ranking"
    :status="status"
    empty-text="Ranking zapełni się wraz z aktywnością społeczności."
    route="ranking"
    @retry="$emit('retry')"
  >
    <ol class="ranking-rows" aria-label="Czołówka rankingu ogólnego">
      <li
        v-for="entry in rows?.top"
        :key="entry.id"
        :class="{ 'is-own': entry.id === user?.id }"
        :data-user-id="entry.id"
      >
        <span class="rank-position">{{ entry.position }}.</span
        ><span class="rank-avatar" aria-hidden="true">{{ entry.name.slice(0, 1) }}</span>
        <div class="rank-identity">
          <strong>{{ entry.name }}</strong><span v-if="entry.id === user?.id">Twój wynik</span>
        </div>
        <PointsAmount :amount="entry.points" :size="20" />
      </li>
    </ol>
    <div v-if="rows?.own" class="own-ranking" :data-user-id="rows.own.id">
      <span>{{ rows.own.position }}.</span><strong>{{ rows.own.name }} <small>· Ty</small></strong
      ><PointsAmount :amount="rows.own.points" :size="20" />
    </div>
    <p v-if="rows && rows.remaining > 0" class="unranked">
      Jeszcze {{ rows.remaining }} osób na miejscach 1–3. Zobacz pełny ranking.
    </p>
    <p v-if="rows?.unranked" class="unranked">Twoja pozycja nie została jeszcze przydzielona.</p>
  </HomeSection>
</template>
<style scoped>
.ranking-rows {
  display: grid;
  gap: 0.55rem;
}
.ranking-rows li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
}
.rank-position {
  font-size: 0.85rem;
  font-weight: 850;
  min-width: 1rem;
}
.rank-avatar {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--surface-elevated);
  font-weight: 800;
  flex-shrink: 0;
}
.rank-identity {
  flex: 1;
  min-width: 0;
  font-size: 0.8rem;
}
.rank-identity span {
  display: block;
  font-size: 0.65rem;
  color: var(--primary);
}
:deep(.points-amount) {
  font-size: 0.8rem;
  flex-shrink: 1;
}
:deep(.number-display) {
  overflow-wrap: anywhere;
}
.is-own,
.own-ranking {
  background: var(--gradient-accent);
  border-color: var(--border-decorative) !important;
}
.own-ranking {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
  padding: 0.65rem;
  margin-top: 0.75rem;
  border: 1px solid;
  border-radius: var(--radius-control);
  font-size: 0.8rem;
}
.own-ranking strong {
  flex: 1;
  min-width: 0;
}
.unranked {
  color: var(--text-secondary);
  font-size: 0.78rem;
  margin-top: 0.75rem;
}
</style>
