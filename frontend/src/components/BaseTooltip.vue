<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, useId } from 'vue';
const props = defineProps<{ text: string; label: string }>();
const id = useId();
const visible = ref(false);
const root = ref<HTMLElement>();
function outside(event: PointerEvent) {
  if (event.target instanceof Node && !root.value?.contains(event.target)) visible.value = false;
}
onMounted(() => document.addEventListener('pointerdown', outside));
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside));
</script>
<template>
  <span
    ref="root"
    class="tooltip-root"
    @pointerenter="visible = true"
    @pointerleave="visible = false"
    ><button
      type="button"
      class="tooltip-trigger"
      :aria-describedby="visible ? id : undefined"
      @focus="visible = true"
      @blur="visible = false"
      @click="visible = true"
      @keydown.esc.prevent.stop="visible = false"
    >
      {{ props.label }}</button
    ><span v-show="visible" :id="id" role="tooltip" class="tooltip-bubble">{{
      props.text
    }}</span></span
  >
</template>
<style scoped lang="scss">
.tooltip-root {
  position: relative;
  display: inline-block;
  max-width: 100%;
}
.tooltip-trigger {
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-control);
  border: 1px dashed var(--border-strong);
  background: var(--surface-elevated);
  color: var(--primary);
  cursor: help;
}
.tooltip-bubble {
  position: absolute;
  bottom: calc(100% + 0.5rem);
  left: 0;
  z-index: var(--layer-popover);
  width: min(15rem, 70vw);
  padding: 0.75rem;
  border-radius: var(--radius-control);
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 0.875rem;
  box-shadow: var(--card-inset), var(--shadow-medium);
  border-top: 3px solid var(--primary);
  &::after {
    content: '';
    position: absolute;
    top: 100%;
    inset-inline: 0;
    height: 0.5rem;
  }
}
</style>
