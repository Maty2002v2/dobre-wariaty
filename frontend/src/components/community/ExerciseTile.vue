<script setup lang="ts">
import BaseProgressBar from '../BaseProgressBar.vue';
defineProps<{ exercise: 'pushups' | 'pullups'; done: number | undefined; goal: number }>();
</script>
<template>
  <article class="exercise-tile">
    <svg
      viewBox="0 0 64 48"
      width="64"
      height="48"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <g v-if="exercise === 'pushups'">
        <path d="M5 41h54M14 30l22-9 12 10 5 10M33 23l-2 17h9M14 30l-7 11" />
        <circle cx="46" cy="16" r="5" />
      </g>
      <g v-else>
        <path d="M8 5h48M15 5v10l10 9M49 5v10L39 24M26 23h12l-2 15-7 6M36 38l9 5" />
        <circle cx="32" cy="14" r="5" />
      </g>
    </svg>
    <div class="exercise-heading">
      <h3>{{ exercise === 'pushups' ? 'Pompki' : 'Podciągnięcia' }}</h3>
      <p class="exercise-value">
        <strong>{{ done ?? '?' }}</strong><span>/ {{ goal }}</span>
      </p>
    </div>
    <BaseProgressBar
      :label="exercise === 'pushups' ? 'Dzisiejsze pompki' : 'Dzisiejsze podciągnięcia'"
      :value="((done ?? 0) / goal) * 100"
      :value-text="`${done ?? 'Brak danych'} / ${goal}`"
    />
    <p class="muted">
      {{
        done === undefined
          ? 'Wykonanie niepotwierdzone'
          : done >= goal
            ? 'Cel wykonany'
            : 'W trakcie · dzień jeszcze trwa'
      }}
    </p>
  </article>
</template>
