import { createApp, type Component, type Plugin } from 'vue';
import { afterEach } from 'vitest';

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

export function mountComponent(component: Component, plugins: Plugin[] = []) {
  const element = document.createElement('div');
  document.body.append(element);
  const app = createApp(component);
  for (const plugin of plugins) app.use(plugin);
  app.mount(element);
  let mounted = true;
  const unmount = () => {
    if (mounted) app.unmount();
    mounted = false;
    element.remove();
  };
  cleanups.push(unmount);
  return { element, unmount };
}
