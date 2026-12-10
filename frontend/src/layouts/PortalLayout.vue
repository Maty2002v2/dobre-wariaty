<script setup lang="ts">
import { nextTick, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import DesktopSidebar from '../components/navigation/DesktopSidebar.vue';
import MobileNavigation from '../components/navigation/MobileNavigation.vue';
import PortalHeader from '../components/layout/PortalHeader.vue';
import PortalEnvironment from '../components/layout/PortalEnvironment.vue';
import PortalPanels from '../components/layout/PortalPanels.vue';
import { usePortalUiStore } from '../stores/portal-ui';
import { useDemoPreviewStore } from '../stores/demo-preview';
import { brand } from '../config/brand';
const ui = usePortalUiStore();
const preview = useDemoPreviewStore();
const route = useRoute();
watch(
  () => route.path,
  async () => {
    ui.closePanel();
    await nextTick();
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>('#main-content h1')?.focus({ preventScroll: true }),
    );
  },
);
</script>
<template>
  <div
    class="portal-layout"
    :class="{ 'sidebar-collapsed': ui.collapsed }"
    data-testid="portal-layout"
  >
    <a class="skip-link portal-skip" href="#main-content">Przejdź do treści</a>
    <PortalEnvironment />
    <DesktopSidebar />
    <div class="portal-shell">
      <PortalHeader />
      <main id="main-content" tabindex="-1" class="portal-main"><RouterView /></main>
      <footer class="portal-footer">
        <p>{{ brand.creator }} · Każdego dnia o krok dalej</p>
        <p>
          {{
            preview.member
              ? 'Podgląd użytkownika · dane demonstracyjne'
              : 'Portal w budowie · widok gościa'
          }}
        </p>
        <div class="flex flex-wrap gap-x-5">
          <RouterLink :to="{ name: 'settings' }">Ustawienia wyglądu</RouterLink
          ><RouterLink :to="{ name: 'design-system' }"
            >Otwórz galerię systemu wizualnego</RouterLink
          >
        </div>
      </footer>
    </div>
    <MobileNavigation />
    <PortalPanels />
  </div>
</template>
<style scoped lang="scss">
.portal-layout {
  --sidebar-width: 240px;
  min-height: 100dvh;
  isolation: isolate;
}
.sidebar-collapsed {
  --sidebar-width: 72px;
}
.portal-shell {
  position: relative;
  z-index: 1;
  padding: 1rem 0.75rem calc(8rem + env(safe-area-inset-bottom));
  min-width: 0;
}
.portal-main {
  margin: 1.5rem auto 0;
  min-width: 0;
  max-width: 80rem;
}
.portal-footer {
  display: grid;
  gap: 0.5rem;
  margin: 2rem auto 0;
  padding: 1rem;
  max-width: 80rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  font-size: 0.7rem;
  color: var(--text-secondary);
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
}
.portal-skip {
  z-index: 50;
}
@media (min-width: 768px) {
  .portal-shell {
    margin-left: var(--sidebar-width);
    padding: 1.5rem clamp(1.25rem, 3vw, 3rem) 12rem;
    transition: margin-left 200ms ease;
  }
  .portal-main {
    margin-top: 2rem;
  }
}
</style>
