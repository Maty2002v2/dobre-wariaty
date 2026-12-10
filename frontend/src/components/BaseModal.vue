<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { X } from '@lucide/vue';
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title: string;
    placement?: 'center' | 'drawer' | 'panel';
    dismissOnBackdrop?: boolean;
  }>(),
  { placement: 'center', dismissOnBackdrop: false },
);
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();
const dialog = ref<HTMLDialogElement>();
const closeButton = ref<HTMLButtonElement>();
const titleId = useId();
let previousFocus: HTMLElement | null = null;
let previousOverflow = '';
let locked = false;
function restore() {
  if (!locked) return;
  document.body.style.overflow = previousOverflow;
  locked = false;
  if (previousFocus?.isConnected && previousFocus.getClientRects().length) previousFocus.focus();
  else document.querySelector<HTMLElement>('#main-content')?.focus({ preventScroll: true });
}
let startedOutside = false;
function outside(event: MouseEvent | PointerEvent) {
  const box = dialog.value?.getBoundingClientRect();
  return (
    !!box &&
    (event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom)
  );
}
function onBackdrop(event: MouseEvent) {
  if (props.dismissOnBackdrop && startedOutside && outside(event)) close();
  startedOutside = false;
}
function close() {
  emit('update:modelValue', false);
}
function containFocus(event: KeyboardEvent) {
  if (event.key !== 'Tab' || !dialog.value) return;
  const controls = Array.from(
    dialog.value.querySelectorAll<HTMLElement>(
      'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.getClientRects().length > 0);
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (!first || !last) {
    event.preventDefault();
    dialog.value.focus();
    return;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
watch(
  () => props.modelValue,
  async (open) => {
    await nextTick();
    if (!dialog.value) return;
    if (open && !dialog.value.open) {
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      previousOverflow = document.body.style.overflow;
      dialog.value.showModal();
      document.body.style.overflow = 'hidden';
      locked = true;
      closeButton.value?.focus();
    } else if (!open) {
      dialog.value.close();
      restore();
    }
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  dialog.value?.close();
  restore();
});
</script>
<template>
  <dialog
    ref="dialog"
    class="base-modal"
    :class="`base-modal--${placement}`"
    :aria-labelledby="titleId"
    aria-modal="true"
    @pointerdown="startedOutside = outside($event)"
    @click="onBackdrop"
    @keydown="containFocus"
    @cancel.prevent="close"
    @close="
      restore();
      close();
    "
  >
    <div class="mb-6 flex items-start justify-between gap-4">
      <h2 :id="titleId" class="text-2xl font-bold">{{ title }}</h2>
      <button
        ref="closeButton"
        type="button"
        class="modal-close"
        aria-label="Zamknij okno"
        @click="close"
      >
        <X :size="24" aria-hidden="true" />
      </button>
    </div>
    <slot />
  </dialog>
</template>
<style scoped lang="scss">
.base-modal {
  width: min(36rem, calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  overflow: auto;
  margin: auto;
  padding: clamp(1rem, 4vw, 2rem);
  border-radius: var(--radius-card);
  border: 1px solid var(--border-strong);
  background: var(--card-light), var(--surface);
  color: var(--text-primary);
  box-shadow: var(--card-inset), var(--shadow-large);
  border-top: 3px solid var(--primary);
  &::backdrop {
    background: var(--overlay);
  }
}
.base-modal--drawer {
  margin: 0;
  width: min(21rem, calc(100vw - 2.5rem));
  max-width: none;
  height: 100dvh;
  max-height: 100dvh;
  padding: 1.25rem;
  padding-bottom: max(1.25rem, env(safe-area-inset-bottom));
  border-radius: 0 1.5rem 1.5rem 0;
  overscroll-behavior: contain;
  &[open] {
    animation: drawer-arrive 200ms ease-out;
  }
}
.base-modal--panel {
  width: min(27rem, calc(100vw - 2rem));
  @media (min-width: 768px) {
    margin: 6rem 1.5rem auto auto;
  }
}
@keyframes drawer-arrive {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
}
.modal-close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-control);
  color: var(--text-primary);
  background: var(--surface-elevated);
  cursor: pointer;
}
</style>
