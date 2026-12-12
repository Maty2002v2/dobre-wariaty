<script setup lang="ts">
import BaseButton from '../BaseButton.vue';
defineProps<{ page: number; pages: number; label: string }>();
defineEmits<{ change: [page: number] }>();
</script>
<template>
  <nav class="list-pagination" :aria-label="label">
    <BaseButton variant="secondary" :disabled="page <= 1" @click="$emit('change', page - 1)"
      >Poprzednia</BaseButton
    >
    <span aria-live="polite">Strona {{ page }} z {{ pages }}</span>
    <BaseButton variant="secondary" :disabled="page >= pages" @click="$emit('change', page + 1)"
      >Następna</BaseButton
    >
  </nav>
</template>
