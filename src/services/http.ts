import type { ZodType } from 'zod';
import { apiError } from '@/domain/contracts';

export const baseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
export const endpoints = {
  destinations: '/destinations',
  packages: '/packages',
  itineraries: '/itineraries',
  trips: '/trips',
  favorites: '/favorites',
  preview: '/booking-preview',
};
export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
  }
}
interface Options {
  signal?: AbortSignal;
  method?: 'GET' | 'PUT' | 'POST' | 'DELETE';
  body?: unknown;
}
export async function request<T>(
  path: string,
  model: ZodType<T>,
  { signal, method = 'GET', body }: Options = {},
): Promise<T> {
  const response = await fetch(baseUrl + path, {
    signal,
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const problem = apiError.safeParse(payload);
    throw new HttpError(
      problem.data?.message ?? 'Unable to complete this request.',
      response.status,
      problem.data?.code ?? 'HTTP_ERROR',
    );
  }
  const result = model.safeParse(payload);
  if (!result.success)
    throw new HttpError(
      'Unexpected data from the travel service.',
      response.status,
      'INVALID_RESPONSE',
    );
  return result.data;
}
