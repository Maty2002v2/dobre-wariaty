export interface Bindings {
  DB: D1Database;
  STORAGE: R2Bucket;
  LOG_LEVEL?: 'info' | 'error' | 'silent';
}

export interface WorkerEnv {
  Bindings: Bindings;
  Variables: { requestId: string };
}
