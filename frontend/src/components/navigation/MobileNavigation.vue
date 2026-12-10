<script setup lang="ts">
import { Ellipsis } from '@lucide/vue';
import { RouterLink, useRoute } from 'vue-router';
import { bottomPages, getPage } from '../../config/navigation';
import { usePortalUiStore } from '../../stores/portal-ui';
import NavigationIcon from './NavigationIcon.vue';
withDefaults(defineProps<{ preview?: boolean }>(), { preview: false });
const route = useRoute();
const ui = usePortalUiStore();
</script>
<template>
  <nav class="mobile-navigation" :class="{ 'is-preview': preview }" aria-label="Dolna nawigacja">
    <RouterLink
      v-for="page in bottomPages"
      :key="page.id"
      :to="{ name: page.id }"
      :aria-current="
        route.name === page.id || getPage(route.name)?.parent === page.id ? 'page' : undefined
      "
      ><NavigationIcon :icon="page.icon" :size="24" /><span>{{
        page.mobileLabel
      }}</span></RouterLink
    >
    <button
      type="button"
      :aria-expanded="ui.panel === 'menu'"
      aria-controls="portal-overlay"
      @click="ui.openPanel('menu')"
    >
      <Ellipsis :size="24" aria-hidden="true" /><span>Więcej</span>
    </button>
  </nav>
</template>
<style scoped lang="scss">
.mobile-navigation {
  position: fixed;
  inset: auto 0 0;
  z-index: 30;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 0.3rem max(0.25rem, env(safe-area-inset-right))
    calc(0.3rem + env(safe-area-inset-bottom)) max(0.25rem, env(safe-area-inset-left));
  background: var(--surface);
  border-top: 1px solid var(--border-strong);
  box-shadow: 0 -4px 20px var(--shadow-color);
  a,
  button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.1rem;
    min-width: 0;
    min-height: 54px;
    color: var(--text-secondary);
    font-size: 0.65rem;
    font-weight: 650;
    text-decoration: none;
    border: 1px solid transparent;
    border-radius: var(--radius-control);
    cursor: pointer;
  }
  [aria-current='page'],
  [aria-expanded='true'] {
    color: var(--primary);
    background: var(--gradient-accent);
    border-color: var(--border-decorative);
    box-shadow: inset 0 3px 0 var(--primary);
    font-weight: 800;
  }
}
@media (min-width: 768px) {
  .mobile-navigation {
    display: none;
  }
}
.mobile-navigation.is-preview {
  position: static;
  display: grid;
  padding-bottom: 0.3rem;
}
</style>
