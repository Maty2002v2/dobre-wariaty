<script setup lang="ts">
defineProps<{ id: string; number: string; title: string; description?: string }>();
</script>
<template>
  <section :id="id" class="gallery-section" :aria-labelledby="`${id}-title`">
    <div class="section-heading mb-6 flex items-start gap-4">
      <span class="section-number" aria-hidden="true">{{ number }}</span>
      <div>
        <h2 :id="`${id}-title`" class="text-2xl font-bold sm:text-3xl">{{ title }}</h2>
        <p v-if="description" class="mt-2 max-w-3xl text-sm text-secondary">{{ description }}</p>
      </div>
    </div>
    <slot />
  </section>
</template>
<style scoped lang="scss">
.gallery-section {
  scroll-margin-top: 1.5rem;
}
.section-number {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border: 1px solid var(--border-decorative);
  border-radius: var(--radius-control);
  color: var(--primary);
  background: var(--surface);
  font: 800 0.8rem var(--font-body);
}
</style>
