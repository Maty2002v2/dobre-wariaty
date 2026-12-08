<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { brand } from '../config/brand';
import ThemeSwitcher from './ThemeSwitcher.vue';
</script>

<template>
  <header class="app-header">
    <div class="page-container flex flex-wrap items-center justify-between gap-4 py-4">
      <RouterLink to="/" class="brand-link"
        >{{ brand.name }}<span class="brand-dot" aria-hidden="true">.</span></RouterLink
      >
      <ThemeSwitcher />
    </div>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}
.brand-link {
  color: var(--text-primary);
  font-size: 1.25rem;
  font-weight: 800;
  text-decoration: none;
  letter-spacing: -0.04em;
}
.brand-dot {
  color: var(--primary);
}
</style>
