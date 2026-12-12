<script setup lang="ts">
import { computed } from 'vue';
import type { Challenge } from '../../community/challenge';
import { statusLabels, statusSymbols, trainingDay } from '../../community/challenge';
import { challengeLifecycle } from '../../community/lifecycle';
import { dateLabel } from '../../community/calendar';
import { safeVideoUrl } from '../../home/presentation';
import type { Publication } from '../../community/sync';
const props = defineProps<{
  challenge: Challenge;
  date: string;
  publications: Pick<Publication, 'id' | 'platform' | 'day' | 'title' | 'url' | 'available'>[];
}>();
const lifecycle = computed(() => challengeLifecycle(props.challenge));
const isEnd = computed(() => day.value.day === lifecycle.value.endDay);
const day = computed(() => trainingDay(props.challenge, props.date));
const videos = computed(() => props.publications.filter((p) => p.day === day.value.day));
</script>
<template>
  <section id="szczegoly-dnia" class="day-details" aria-live="polite">
    <h2>Szczegóły dnia · {{ dateLabel(date) }}</h2>
    <p>
      <strong>{{
        isEnd
          ? '× Koniec wyzwania'
          : day.status === 'progress'
            ? '? Oczekuje na potwierdzenie'
            : `${statusSymbols[day.status]} ${statusLabels[day.status]}`
      }}</strong><span v-if="day.day > 0 && day.status !== 'outside'"> · Dzień {{ day.day }}</span>
    </p>
    <dl v-if="day.day > 0 && day.status !== 'outside'" class="stat-grid">
      <div>
        <dt>Pompki · wykonano / cel</dt>
        <dd>{{ day.record?.pushups ?? 'Brak danych' }} / {{ day.goal }}</dd>
      </div>
      <div>
        <dt>Podciągnięcia · wykonano / cel</dt>
        <dd>{{ day.record?.pullups ?? 'Brak danych' }} / {{ day.goal }}</dd>
      </div>
    </dl>
    <p v-if="isEnd" class="ending-reason">
      Potwierdzony niepełny cel: {{ lifecycle.reason }}. Ten dzień kończy wyzwanie.
    </p>
    <p v-if="day.status === 'progress' || day.status === 'unknown'" class="muted">
      Wynik oczekuje na potwierdzenie pełnego celu obu ćwiczeń. Brak danych nie oznacza zera.
    </p>
    <p v-if="day.status === 'outside'" class="muted">
      Poza okresem wyzwania. Ewentualny zapis źródłowy zachowano w warsztacie; nie zwiększa
      statystyk.
    </p>
    <p v-if="day.record?.note">{{ day.record.note }}</p>
    <p v-if="day.record" class="muted">
      Źródło:
      {{
        day.record.source === 'manual'
          ? 'Ręczne potwierdzenie'
          : day.record.source === 'sync'
            ? 'Synchronizacja demonstracyjna'
            : 'Przykładowy zapis'
      }}
      · Aktualizacja: {{ day.record.updatedAt }}
    </p>
    <h3>Materiały tego dnia</h3>
    <ul>
      <li v-for="video in videos" :key="`${video.platform}:${video.id}`">
        <a
          v-if="video.available && safeVideoUrl(video.url, video.platform)"
          :href="safeVideoUrl(video.url, video.platform)"
          target="_blank"
          rel="noopener noreferrer"
          >{{ video.title }} · {{ video.platform }} (nowa karta)</a
        ><span v-else
          >{{ video.title }} · {{ video.platform }} ·
          {{ video.available ? 'Przykład bez adresu filmu' : 'Materiał niedostępny' }}</span
        >
      </li>
    </ul>
    <p v-if="!videos.length" class="muted">Brak powiązanych materiałów.</p>
  </section>
</template>
