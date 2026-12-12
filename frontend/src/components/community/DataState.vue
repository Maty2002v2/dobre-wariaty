<script setup lang="ts">
import BaseButton from '../BaseButton.vue';
import type { SectionStatus } from '../../home/types';
defineProps<{ status: SectionStatus }>();
defineEmits<{ retry: [] }>();
</script>
<template>
  <div v-if="status !== 'ready'" class="data-state" :role="status === 'error' ? 'alert' : 'status'">
    <template v-if="status === 'loading'">Ładowanie danych…</template>
    <template v-else-if="status === 'error'"
      >Nie udało się odczytać danych.
      <BaseButton variant="secondary" @click="$emit('retry')"
        >Spróbuj ponownie</BaseButton
      ></template
    >
    <template v-else>Brak danych. Wyniki pojawią się po podłączeniu źródła danych.</template>
  </div>
  <slot v-else />
</template>
