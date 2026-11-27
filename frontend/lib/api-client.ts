import type { z } from 'zod';

const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

export async function apiRequest<T>(path: string, schema: z.ZodType<T>, options?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}/api/v1${path}`, { ...options, cache: 'no-store' }).catch(error => {
    if (options?.signal?.aborted) throw error;
    throw new ApiError('Could not connect to the LabLens API.');
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
      ? body.error : 'The request failed. Try again.';
    throw new ApiError(message, response.status);
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiError('The LabLens API returned an unexpected response.', response.status);
  return result.data;
}

export function jsonPost(body: unknown): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}
