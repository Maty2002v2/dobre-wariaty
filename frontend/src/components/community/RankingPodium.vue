<script setup lang="ts">
import { computed, ref } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import type { RankRow } from '../../community/ranking';
import AssetImage from '../portal/AssetImage.vue';
import BaseModal from '../BaseModal.vue';
import { formatNumber } from '../../home/presentation';
defineProps<{ rows: RankRow[]; profileLink: (id: string) => RouteLocationRaw }>();
const selected = ref<number>();
const open = computed({
  get: () => selected.value !== undefined,
  set: (value) => {
    if (!value) selected.value = undefined;
  },
});
</script>
<template>
  <div class="podium-grid">
    <article
      v-for="position in [2, 1, 3]"
      :key="position"
      class="podium-place"
      :class="{
        'podium-first': position === 1,
        'podium-empty': !rows.some((r) => r.position === position),
      }"
      :aria-label="`${position}. miejsce`"
    >
      <AssetImage
        :asset="position === 1 ? 'trophy-gold' : position === 2 ? 'trophy-silver' : 'trophy-bronze'"
        :size="72"
        decorative
      />
      <h3>{{ position }}. miejsce</h3>
      <template v-if="rows.some((r) => r.position === position)">
        <ul>
          <li
            v-for="person in rows.filter((r) => r.position === position).slice(0, 2)"
            :key="person.id"
          >
            <RouterLink :to="profileLink(person.id)" :title="person.name">{{
              person.name
            }}</RouterLink>
          </li>
        </ul>
        <strong>{{ formatNumber(rows.find((r) => r.position === position)!.score) }} PS</strong>
        <button
          v-if="rows.filter((r) => r.position === position).length > 2"
          type="button"
          class="podium-more"
          :aria-label="`Wszyscy na miejscu ${position} (${rows.filter((r) => r.position === position).length})`"
          @click="selected = position"
        >
          Wszyscy ({{ rows.filter((r) => r.position === position).length }})
        </button>
      </template>
      <p v-else class="muted">Miejsce nieobsadzone</p>
    </article>
  </div>
  <BaseModal v-model="open" :title="`${selected}. miejsce · wszyscy uczestnicy`">
    <p>Wszyscy dzielą to samo miejsce i są równoprawnymi uczestnikami podium.</p>
    <ul class="podium-participants">
      <li v-for="person in rows.filter((r) => r.position === selected)" :key="person.id">
        <RouterLink :to="profileLink(person.id)" @click="open = false">{{
          person.name
        }}</RouterLink>
        <strong>{{ formatNumber(person.score) }} PS</strong>
      </li>
    </ul>
  </BaseModal>
</template>
