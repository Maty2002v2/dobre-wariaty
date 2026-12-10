<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { getPage, menuGroups, menuPages } from '../../config/navigation';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import NavigationIcon from './NavigationIcon.vue';
withDefaults(defineProps<{ compact?: boolean }>(), { compact: false });
const emit = defineEmits<{ navigate: [] }>();
const route = useRoute();
const preview = useDemoPreviewStore();
const pages = computed(() => menuPages(preview.member));
const current = computed(() => getPage(route.name));
const tip = ref<string | null>(null);
const tipId = useId();
const tipTop = ref(0);
const tipLeft = ref(80);
function showTip(id: string, event: Event) {
  tip.value = id;
  if (event.currentTarget instanceof HTMLElement) {
    const box = event.currentTarget.getBoundingClientRect();
    tipTop.value = box.top;
    tipLeft.value = box.right + 8;
  }
}
</script>
<template>
  <div class="navigation-groups" :class="{ 'is-compact': compact }">
    <section
      v-for="group in menuGroups.filter((group) => pages.some((page) => page.group === group.id))"
      :key="group.id"
      :aria-label="group.label"
    >
      <h2 class="nav-group-label" :class="{ 'visually-hidden': compact }">{{ group.label }}</h2>
      <ul>
        <li
          v-for="page in pages.filter((page) => page.group === group.id)"
          :key="page.id"
          @mouseenter="showTip(page.id, $event)"
          @mouseleave="tip = null"
        >
          <RouterLink
            :to="{ name: page.id }"
            class="navigation-link"
            :class="{ 'is-current': current?.id === page.id || current?.parent === page.id }"
            :aria-label="page.label"
            :aria-current="
              current?.id === page.id || current?.parent === page.id ? 'page' : undefined
            "
            :aria-describedby="compact && tip === page.id ? `${tipId}-${page.id}` : undefined"
            @click="
              emit('navigate');
              tip = null;
            "
            @focus="showTip(page.id, $event)"
            @blur="tip = null"
            @keydown.esc="tip = null"
          >
            <NavigationIcon :icon="page.icon" :size="26" /><span v-if="!compact">{{
              page.label
            }}</span
            ><span v-else class="visually-hidden">{{ page.label }}</span>
          </RouterLink>
          <span
            v-if="compact && tip === page.id"
            :id="`${tipId}-${page.id}`"
            role="tooltip"
            class="nav-tooltip"
            :style="{ top: `${tipTop}px`, left: `${tipLeft}px` }"
            >{{ page.label }}</span
          >
        </li>
      </ul>
    </section>
    <div v-if="!preview.member && !compact" class="nav-invitation">
      <p class="font-bold">Twoja droga zacznie się tutaj</p>
      <p>Dołącz do ludzi, którzy robią coś dobrego.</p>
      <RouterLink :to="{ name: 'register' }" @click="emit('navigate')"
        >Poznaj społeczność →</RouterLink
      >
    </div>
  </div>
</template>
<style scoped lang="scss">
.navigation-groups {
  display: grid;
  gap: 1rem;
}
.nav-group-label {
  margin: 0.1rem 0.75rem 0.5rem;
  color: var(--text-secondary);
  font-size: 0.65rem;
  font-weight: 750;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.navigation-groups section + section {
  padding-top: 1rem;
  border-top: 1px solid var(--border);
}
ul {
  display: grid;
  gap: 0.2rem;
}
.navigation-link {
  display: flex;
  align-items: center;
  min-height: 46px;
  gap: 0.7rem;
  padding: 0.5rem 0.7rem;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  &:hover {
    background: var(--surface-elevated);
    color: var(--text-primary);
    border-color: var(--border);
  }
  &.is-current {
    color: var(--primary);
    background: var(--gradient-accent);
    border-color: var(--border-decorative);
    box-shadow:
      inset 3px 0 0 var(--primary),
      var(--shadow-small);
    font-weight: 800;
  }
}
.is-compact {
  .navigation-link {
    justify-content: center;
    padding: 0.4rem;
  }
  section + section {
    padding-top: 0.65rem;
  }
}
.nav-tooltip {
  position: fixed;
  left: 80px;
  z-index: 40;
  padding: 0.6rem 0.9rem;
  max-width: 16rem;
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-control);
  box-shadow: var(--shadow-medium);
  font-size: 0.8rem;
  pointer-events: auto;
  &::before {
    content: '';
    position: absolute;
    inset: 0 100% 0 auto;
    width: 10px;
  }
}
.nav-invitation {
  padding: 1rem 0.75rem;
  background: var(--card-light), var(--surface-elevated);
  border: 1px solid var(--border-decorative);
  border-radius: var(--radius-card);
  font-size: 0.75rem;
  p + p {
    margin-top: 0.5rem;
    color: var(--text-secondary);
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: 0.5rem;
    font-weight: 700;
  }
}
</style>
