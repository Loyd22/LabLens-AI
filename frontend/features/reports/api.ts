import { z } from 'zod';
import { historySchema, reportAnalysisSchema, reportListSchema, reportSchema } from '@/contracts/reports';
import { apiRequest } from '@/lib/api-client';

export function fetchReports(signal: AbortSignal) {
  return apiRequest('/reports', reportListSchema, { signal });
}

export function fetchReport(id: string, signal: AbortSignal) {
  return apiRequest(`/reports/${encodeURIComponent(id)}`, reportSchema, { signal });
}

export function fetchHistory(id: string, signal: AbortSignal) {
  return apiRequest(`/reports/${encodeURIComponent(id)}/history`, historySchema, { signal });
}

export function analyzeReport(id: string) {
  return apiRequest(`/reports/${encodeURIComponent(id)}/analyze`, reportAnalysisSchema, { method: 'POST' });
}

export async function deleteReport(id: string) {
  await apiRequest(`/reports/${encodeURIComponent(id)}`, z.null(), { method: 'DELETE' });
}
