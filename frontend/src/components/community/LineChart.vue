<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{
  title: string;
  labels: string[];
  values: (number | null)[];
  caption: string;
}>();
const max = computed(() => Math.max(1, ...props.values.map((v) => v ?? 0)));
const points = computed(() =>
  props.values.map((value, i) =>
    value === null
      ? null
      : `${20 + (i / Math.max(1, props.values.length - 1)) * 560},${140 - (value / max.value) * 120}`,
  ),
);
const segments = computed(() => {
  const lines: string[][] = [[]];
  for (const point of points.value) {
    if (point === null) lines.push([]);
    else lines.at(-1)!.push(point);
  }
  return lines.filter((line) => line.length).map((line) => line.join(' '));
});
</script>
<template>
  <figure class="line-chart">
    <figcaption>
      <h3>{{ title }}</h3>
      <p class="muted">{{ caption }}</p>
    </figcaption>
    <svg
      viewBox="0 0 600 170"
      role="img"
      :aria-label="`${title}. Szczegóły w tabeli pod wykresem.`"
    >
      <path d="M20 20V140H580" fill="none" stroke="var(--border-strong)" />
      <polyline
        v-for="(line, i) in segments"
        :key="i"
        :points="line"
        fill="none"
        stroke="var(--primary)"
        stroke-width="3"
        stroke-linejoin="round"
      />
      <circle
        v-for="(point, i) in points"
        :key="i"
        :cx="point?.split(',')[0]"
        :cy="point?.split(',')[1]"
        :r="point ? 2 : 0"
        fill="var(--primary)"
      />
      <text x="20" y="162">{{ labels[0] }}</text>
      <text x="580" y="162" text-anchor="end">{{ labels.at(-1) }}</text>
    </svg>
    <p class="muted">
      Zakres: 0–{{ max.toLocaleString('pl-PL', { useGrouping: true }) }}. Przerwa linii oznacza brak
      danych.
    </p>
    <details>
      <summary>Dane tabelaryczne — {{ title }}</summary>
      <div class="chart-table">
        <table>
          <caption>
            {{
              title
            }}
          </caption>
          <thead>
            <tr>
              <th scope="col">Dzień / data</th>
              <th scope="col">Wartość</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(value, i) in values" :key="i">
              <th scope="row">{{ labels[i] }}</th>
              <td>
                {{
                  value === null
                    ? 'Brak danych'
                    : value.toLocaleString('pl-PL', { useGrouping: true })
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </figure>
</template>
