import { computed, onScopeDispose, ref } from 'vue';
import { defineStore } from 'pinia';
export const SIDEBAR_STORAGE_KEY = 'dw-sidebar-v1';
export type PortalPanel = 'menu' | 'wallet' | 'streak' | 'notifications' | 'user' | 'join' | null;
export function readSidebarPreference(): boolean {
  try {
    const raw = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (!raw || raw.length > 256) return false;
    const value: unknown = JSON.parse(raw);
    return typeof value === 'object' &&
      value !== null &&
      'version' in value &&
      value.version === 1 &&
      'collapsed' in value &&
      typeof value.collapsed === 'boolean'
      ? value.collapsed
      : false;
  } catch {
    return false;
  }
}
export const usePortalUiStore = defineStore('portal-ui', () => {
  const preferredCollapsed = ref(readSidebarPreference());
  const width = ref(window.innerWidth);
  const panel = ref<PortalPanel>(null);
  const joinContext = ref('osobistej części portalu');
  const mobile = computed(() => width.value < 768);
  const automaticCompact = computed(() => width.value >= 768 && width.value < 1100);
  const collapsed = computed(() => preferredCollapsed.value || width.value < 1100);
  function toggleSidebar() {
    if (automaticCompact.value) return;
    preferredCollapsed.value = !preferredCollapsed.value;
    try {
      localStorage.setItem(
        SIDEBAR_STORAGE_KEY,
        JSON.stringify({ version: 1, collapsed: preferredCollapsed.value }),
      );
    } catch {
      /* Optional local preference. */
    }
  }
  function resize() {
    width.value = window.innerWidth;
    if (!mobile.value && panel.value === 'menu') panel.value = null;
  }
  function openPanel(value: Exclude<PortalPanel, null>) {
    panel.value = value;
  }
  function closePanel() {
    panel.value = null;
  }
  function invite(context: string) {
    joinContext.value = context;
    panel.value = 'join';
  }
  window.addEventListener('resize', resize);
  onScopeDispose(() => window.removeEventListener('resize', resize));
  return {
    preferredCollapsed,
    mobile,
    automaticCompact,
    collapsed,
    panel,
    joinContext,
    toggleSidebar,
    openPanel,
    closePanel,
    invite,
  };
});
