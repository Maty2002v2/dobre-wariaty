<script setup lang="ts">
import { PanelLeftClose, PanelLeftOpen } from '@lucide/vue';
import { brand } from '../../config/brand';
import { RouterLink } from 'vue-router';
import { usePortalUiStore } from '../../stores/portal-ui';
import BrandLogo from '../portal/BrandLogo.vue';
import NavigationLinks from './NavigationLinks.vue';
const ui = usePortalUiStore();
</script>
<template>
  <aside
    class="desktop-sidebar"
    :class="{ 'is-collapsed': ui.collapsed }"
    aria-label="Menu boczne"
    data-testid="desktop-sidebar"
  >
    <div class="sidebar-top">
      <RouterLink :to="{ name: 'home' }" :aria-label="`${brand.name} — strona główna`"
        ><BrandLogo :size="ui.collapsed ? 52 : 176" eager
      /></RouterLink>
      <button
        class="sidebar-toggle"
        type="button"
        :aria-label="ui.collapsed ? 'Rozwiń menu' : 'Zwiń menu'"
        :aria-expanded="!ui.collapsed"
        aria-controls="desktop-navigation"
        :disabled="ui.automaticCompact"
        :title="ui.automaticCompact ? 'Pełne menu jest dostępne od szerokości 1100 px' : undefined"
        @click="ui.toggleSidebar"
      >
        <component
          :is="ui.collapsed ? PanelLeftOpen : PanelLeftClose"
          :size="20"
          aria-hidden="true"
        />
      </button>
    </div>
    <nav id="desktop-navigation" class="sidebar-scroll" aria-label="Główna nawigacja">
      <NavigationLinks :compact="ui.collapsed" />
    </nav>
    <div v-if="!ui.collapsed" class="sidebar-footer">
      <span class="eyebrow-label">Dobre rzeczy. Każdego dnia.</span>
    </div>
  </aside>
</template>
<style scoped lang="scss">
.desktop-sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 20;
  width: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border-decorative);
  background: var(--card-light), var(--sidebar-background);
  box-shadow: var(--card-inset), var(--shadow-medium);
  transition: width 200ms ease;
}
.sidebar-top {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1.15rem 0.5rem 0.5rem;
  gap: 0.25rem;
  flex-shrink: 0;
}
.sidebar-toggle {
  display: grid;
  place-items: center;
  min-width: 44px;
  min-height: 44px;
  color: var(--text-secondary);
  background: var(--surface-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  cursor: pointer;
  &:disabled {
    cursor: default;
    opacity: 0.6;
  }
}
.sidebar-scroll {
  overflow: auto;
  overscroll-behavior: contain;
  min-height: 0;
  flex: 1;
  padding: 0.75rem;
  scrollbar-width: thin;
}
.sidebar-footer {
  padding: 1rem;
  border-top: 1px solid var(--border);
  .eyebrow-label {
    font-size: 0.56rem;
  }
}
.is-collapsed .sidebar-scroll {
  padding: 0.5rem;
}
@media (max-width: 767px) {
  .desktop-sidebar {
    display: none;
  }
}
</style>
