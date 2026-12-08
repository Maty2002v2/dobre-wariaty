<template>
  <section class="base-card">
    <slot />
  </section>
</template>

<style scoped lang="scss">
.base-card {
  min-width: 0;
  padding: clamp(1.25rem, 3vw, 2rem);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-card);
}
</style>
