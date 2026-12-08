import { onScopeDispose, ref } from 'vue';
import { fetchHealth } from '../services/api';

export function useApiHealth() {
  const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle');
  let controller: AbortController | undefined;

  async function check() {
    controller?.abort();
    const request = new AbortController();
    controller = request;
    status.value = 'loading';
    try {
      await fetchHealth(request.signal);
      if (!request.signal.aborted) status.value = 'success';
    } catch {
      if (!request.signal.aborted) status.value = 'error';
    }
  }

  onScopeDispose(() => controller?.abort());
  return { status, check };
}
