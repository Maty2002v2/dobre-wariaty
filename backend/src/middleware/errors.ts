import type { ErrorHandler, NotFoundHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ApiErrorResponse } from '@dobre-wariaty/shared';
import type { WorkerEnv } from '../config/env';

export const notFound: NotFoundHandler<WorkerEnv> = (context) =>
  context.json(
    {
      error: {
        code: 'NOT_FOUND',
        message: 'Nie znaleziono endpointu.',
        requestId: context.get('requestId'),
      },
    } satisfies ApiErrorResponse,
    404,
  );

export const handleError: ErrorHandler<WorkerEnv> = (error, context) => {
  const status = error instanceof HTTPException ? error.status : 500;
  return context.json(
    {
      error: {
        code: status >= 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR',
        message: status >= 500 ? 'Wewnętrzny błąd serwera.' : 'Nie można obsłużyć żądania.',
        requestId: context.get('requestId'),
      },
    } satisfies ApiErrorResponse,
    status,
  );
};
