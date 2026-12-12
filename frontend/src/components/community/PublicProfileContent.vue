<script setup lang="ts">
import type { PublicProfile } from '../../community/ranking';
import { dateLabel, monthLabel } from '../../community/calendar';
import { formatNumber } from '../../home/presentation';
import BaseCard from '../BaseCard.vue';
import AssetImage from '../portal/AssetImage.vue';
defineProps<{ profile: PublicProfile }>();
</script>
<template>
  <div class="profile-content" data-testid="public-profile-content">
    <BaseCard variant="highlighted"
      ><span class="initial-avatar" aria-hidden="true">{{
        profile.name.slice(0, 2).toUpperCase()
      }}</span>
      <h2>{{ profile.name }}</h2>
      <p>Publiczny profil uczestnika</p>
      <dl class="stat-grid">
        <div>
          <dt>Łącznie zdobyte PS</dt>
          <dd>{{ formatNumber(profile.earnedTotal) }}</dd>
        </div>
        <div>
          <dt>Ranking ogólny</dt>
          <dd>
            {{
              profile.overall.position
                ? `${profile.overall.position}. miejsce`
                : 'Niesklasyfikowany'
            }}
          </dd>
        </div>
        <div>
          <dt>Bieżący ranking miesięczny</dt>
          <dd>
            {{
              profile.monthly.position
                ? `${profile.monthly.position}. miejsce`
                : 'Niesklasyfikowany'
            }}
            · {{ formatNumber(profile.monthly.score) }} PS
          </dd>
        </div>
      </dl>
    </BaseCard>
    <BaseCard
      v-if="
        profile.joined !== undefined ||
        profile.currentStreak !== undefined ||
        profile.longestStreak !== undefined
      "
      ><h2>Na wspólnej drodze</h2>
      <dl class="stat-grid">
        <div v-if="profile.joined !== undefined">
          <dt>Data dołączenia</dt>
          <dd>{{ dateLabel(profile.joined) }}</dd>
        </div>
        <div v-if="profile.currentStreak !== undefined">
          <dt>Aktualna seria odbioru PS</dt>
          <dd>{{ profile.currentStreak }} dni</dd>
        </div>
        <div v-if="profile.longestStreak !== undefined">
          <dt>Najdłuższa seria odbioru PS</dt>
          <dd>{{ profile.longestStreak }} dni</dd>
        </div>
      </dl></BaseCard
    >
    <BaseCard v-if="profile.trophies !== undefined"
      ><h2>Pamiątkowe trofea</h2>
      <p v-if="!profile.trophies.length">Brak trofeów.</p>
      <ul class="trophy-grid">
        <li v-for="trophy in profile.trophies" :key="trophy.id">
          <AssetImage :asset="`trophy-${trophy.kind}`" :size="96" decorative /><strong
            >{{ trophy.position }}. miejsce · {{ monthLabel(trophy.month) }}</strong
          ><span>{{ formatNumber(trophy.score) }} PS</span>
        </li>
      </ul>
      <p class="muted">
        Pamiątki zamkniętych miesięcy. Nie wygasają i nie przyznają dodatkowych PS.
      </p></BaseCard
    >
    <BaseCard v-if="profile.achievements !== undefined"
      ><h2>Osiągnięcia</h2>
      <p v-if="!profile.achievements.length">Brak osiągnięć do wyświetlenia.</p>
      <ul class="trophy-grid">
        <li v-for="badge in profile.achievements" :key="badge.id">
          <AssetImage :asset="badge.asset" :size="80" decorative />{{ badge.name }}
        </li>
      </ul></BaseCard
    >
  </div>
</template>
