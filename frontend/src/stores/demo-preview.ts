import { computed, readonly, ref } from 'vue';
import { defineStore } from 'pinia';
import { demoUser, resolvePreviewMode, type PreviewMode } from '../demo/fixtures';
export const useDemoPreviewStore = defineStore('demo-preview', () => {
  const enabled = import.meta.env.DEV;
  const mode = ref<PreviewMode>(resolvePreviewMode(enabled, window.location.search));
  function setMode(value: PreviewMode) {
    mode.value = enabled && value === 'member' ? 'member' : 'guest';
  }
  const member = computed(() => enabled && mode.value === 'member');
  return { enabled, mode: readonly(mode), member, user: demoUser, setMode };
});
