<script setup lang="ts">
import { Menu, Bell, Settings2 } from '@lucide/vue';
import { RouterLink, useRoute } from 'vue-router';
import { getPage } from '../../config/navigation';
import { brand } from '../../config/brand';
import { usePortalUiStore } from '../../stores/portal-ui';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import BrandLogo from '../portal/BrandLogo.vue';
import PointsAmount from '../portal/PointsAmount.vue';
import ItemImage from '../portal/ItemImage.vue';
const ui = usePortalUiStore();
const preview = useDemoPreviewStore();
const route = useRoute();
</script>
<template>
  <header
    class="portal-header"
    :class="{ 'has-member': preview.member }"
    data-testid="portal-header"
  >
    <div class="header-identity">
      <button
        type="button"
        class="icon-control mobile-menu-trigger"
        aria-label="Otwórz menu"
        :aria-expanded="ui.panel === 'menu'"
        aria-controls="portal-overlay"
        @click="ui.openPanel('menu')"
      >
        <Menu :size="24" aria-hidden="true" />
      </button>
      <RouterLink
        class="mobile-brand"
        :to="{ name: 'home' }"
        :aria-label="`${brand.name} — strona główna`"
        ><BrandLogo :size="88" eager
      /></RouterLink>
      <div class="desktop-page-label">
        <p class="eyebrow-label">{{ brand.name }}</p>
        <p>{{ getPage(route.name)?.label ?? route.meta.title ?? 'Nieznana ścieżka' }}</p>
      </div>
    </div>
    <div v-if="preview.member" class="header-stats">
      <button
        type="button"
        class="stat-control"
        aria-label="Otwórz portfel Punktów Stylu"
        :aria-expanded="ui.panel === 'wallet'"
        aria-controls="portal-overlay"
        @click="ui.openPanel('wallet')"
      >
        <PointsAmount :amount="preview.user.points" :size="30" />
      </button>
      <button
        type="button"
        class="stat-control"
        aria-label="Otwórz panel serii"
        :aria-expanded="ui.panel === 'streak'"
        aria-controls="portal-overlay"
        @click="ui.openPanel('streak')"
      >
        <ItemImage variant="flame" :size="30" decorative /><span class="number-display"
          >{{ preview.user.streakDays.toLocaleString('pl-PL') }}
          <span class="text-secondary font-normal">dni</span></span
        >
      </button>
      <span class="demo-indicator">Dane demo</span>
    </div>
    <div class="header-actions">
      <template v-if="preview.member">
        <button
          type="button"
          class="icon-control"
          aria-label="Otwórz powiadomienia"
          :aria-expanded="ui.panel === 'notifications'"
          aria-controls="portal-overlay"
          @click="ui.openPanel('notifications')"
        >
          <Bell :size="22" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="avatar-control"
          :aria-label="`Menu użytkownika ${preview.user.name} — demo`"
          :aria-expanded="ui.panel === 'user'"
          aria-controls="portal-overlay"
          @click="ui.openPanel('user')"
        >
          <span aria-hidden="true">{{ preview.user.initials }}</span><span class="avatar-name">{{
            preview.user.name
          }}</span>
        </button>
      </template>
      <template v-else>
        <RouterLink :to="{ name: 'settings' }" class="icon-control" aria-label="Ustawienia wyglądu"
          ><Settings2 :size="22" aria-hidden="true"
        /></RouterLink>
        <RouterLink :to="{ name: 'login' }" class="login-link">Zaloguj</RouterLink>
      </template>
    </div>
  </header>
</template>
<style scoped lang="scss">
.portal-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  background: var(--header-background);
  box-shadow: var(--card-inset), var(--shadow-small);
}
.header-identity,
.header-actions,
.header-stats {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 0.4rem;
}
.desktop-page-label {
  display: none;
  p:last-child {
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin-top: 0.2rem;
  }
}
.icon-control,
.avatar-control,
.stat-control {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  gap: 0.4rem;
  min-width: 44px;
  min-height: 44px;
  padding: 0.35rem;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  color: var(--text-primary);
  cursor: pointer;
  text-decoration: none;
  &:hover,
  &[aria-expanded='true'] {
    background: var(--surface-elevated);
    border-color: var(--border-strong);
  }
}
.avatar-control {
  background: var(--gradient-accent);
  border-color: var(--border-decorative);
  font-weight: 800;
}
.avatar-name {
  display: none;
  max-width: 8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.header-stats {
  grid-column: 1 / -1;
  grid-row: 2;
  border-top: 1px solid var(--border);
  padding-top: 0.3rem;
  justify-content: space-between;
}
.stat-control {
  max-width: 50%;
  min-width: 0;
  font-size: 0.8rem;
  :deep(.points-amount) {
    font-size: 1em;
  }
  :deep(.number-display) {
    overflow-wrap: anywhere;
  }
}
.demo-indicator {
  color: var(--text-secondary);
  font-size: 0.6rem;
}
.login-link {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.7rem;
  font-size: 0.8rem;
  font-weight: 750;
  border: 1px solid var(--button-edge);
  border-radius: var(--radius-control);
  background: var(--gradient-primary);
  color: var(--text-on-primary);
  text-decoration: none;
  box-shadow:
    var(--button-gloss),
    0 2px 0 var(--button-relief);
}
@media (min-width: 768px) {
  .portal-header {
    padding: 0.75rem 1rem;
  }
  .mobile-menu-trigger,
  .mobile-brand {
    display: none;
  }
  .desktop-page-label {
    display: block;
  }
  .has-member {
    grid-template-columns: minmax(0, 1fr) auto auto;
  }
  .header-stats {
    grid-column: auto;
    grid-row: auto;
    border: 0;
    padding: 0;
    gap: 0.5rem;
  }
  .stat-control {
    max-width: 10rem;
  }
  .demo-indicator {
    display: none;
  }
}
@media (min-width: 1280px) {
  .avatar-name {
    display: inline;
  }
  .avatar-control {
    padding-inline: 0.6rem;
  }
}
</style>
