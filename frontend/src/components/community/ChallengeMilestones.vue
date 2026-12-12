<script setup lang="ts">
import { computed } from 'vue';
import type { Challenge } from '../../community/challenge';
import { milestoneProgress, milestoneStateLabels } from '../../community/milestones';
import { dateLabel } from '../../community/calendar';
import { formatNumber } from '../../home/presentation';
import AssetImage from '../portal/AssetImage.vue';
import BaseProgressBar from '../BaseProgressBar.vue';
const props = defineProps<{ challenge: Challenge }>();
const progress = computed(() => milestoneProgress(props.challenge));
const ended = computed(() => progress.value.lifecycle.phase === 'ended');
</script>
<template>
  <section class="milestone-trail" aria-labelledby="milestones-title">
    <div class="trail-heading">
      <AssetImage asset="trophy-gold" :size="56" decorative />
      <div>
        <p class="eyebrow-label">Krok po kroku</p>
        <h2 id="milestones-title">Kamienie milowe</h2>
      </div>
    </div>
    <p class="muted">
      {{
        ended
          ? 'Pamiątka drogi. Wyniki historyczne, bez dalszej progresji.'
          : 'Potwierdzone dni i rzeczywiste powtórzenia.'
      }}
      Bez nagród i PS.
    </p>
    <div class="trail-progress-groups">
      <section
        v-for="group in progress.groups"
        :key="group.key"
        class="trail-group"
        :data-milestone-group="group.key"
        :aria-labelledby="`trail-${group.key}`"
      >
        <h3 :id="`trail-${group.key}`">{{ group.label }}</h3>
        <p v-if="group.last" class="trail-last">
          <span aria-hidden="true">✓</span> Ostatni etap: <strong>{{ group.last.label }}</strong>
        </p>
        <p v-if="group.complete" class="trail-complete">✓ Cała ścieżka kategorii ukończona</p>
        <p v-else class="trail-target">
          {{ ended ? 'Kolejny niezdobyty próg' : 'Najbliższy cel' }}:
          <strong>{{ group.next!.label }}</strong>
        </p>
        <BaseProgressBar
          :label="group.key === 'days' ? 'Potwierdzone dni' : 'Zapisane powtórzenia'"
          :value="group.percent"
          :value-text="`${formatNumber(group.value)} / ${formatNumber(group.goal)}`"
          :variant="group.complete ? 'gold' : 'standard'"
        />
        <p v-if="group.next?.state === 'pending'" class="trail-pending">
          ? Oczekuje na potwierdzenie{{
            group.remaining > 0
              ? ` · brakuje ${formatNumber(group.remaining)} ${group.key === 'days' ? 'dni' : 'powtórzeń'}`
              : ''
          }}
        </p>
        <p v-else-if="group.next" class="trail-remaining">
          {{ ended ? 'Do progu zabrakło' : 'Do kolejnego celu' }}:
          {{ formatNumber(group.remaining) }} {{ group.key === 'days' ? 'dni' : 'powtórzeń' }}
        </p>
      </section>
    </div>
    <p v-if="progress.uncertain" class="trail-uncertainty muted">
      Braki w historii mogą zmienić osiągnięcia i ich daty. Sumy obejmują tylko znane wyniki.
    </p>
    <details class="full-trail-disclosure" data-testid="milestone-disclosure">
      <summary>Zobacz pełną ścieżkę · {{ progress.rows.length }} kamieni milowych</summary>
      <section
        v-for="group in progress.groups"
        :key="group.key"
        :aria-labelledby="`full-trail-${group.key}`"
      >
        <h3 :id="`full-trail-${group.key}`">{{ group.label }} · {{ group.items.length }}</h3>
        <ol class="full-trail">
          <li
            v-for="row in group.items"
            :key="row.id"
            :data-milestone="row.id"
            :data-state="row.state"
            :class="{
              'is-reached': row.state === 'achieved',
              'is-next': group.next?.id === row.id,
            }"
          >
            <strong
              ><span aria-hidden="true">{{
                row.state === 'achieved' ? '✓' : row.state === 'pending' ? '?' : '○'
              }}</span>
              {{ row.label }}</strong
            >
            <span v-if="row.name" class="milestone-name">{{ row.name }}</span>
            <span>{{ milestoneStateLabels[row.state] }}</span>
            <time v-if="row.date" :datetime="row.date">{{ dateLabel(row.date) }}</time>
          </li>
        </ol>
      </section>
    </details>
  </section>
</template>
