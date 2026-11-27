import { documentAnalysisSchema, uploadResponseSchema } from '@/contracts/documents';
import { apiRequest, jsonPost } from '@/lib/api-client';

export function uploadDocument(file: File) {
  const body = new FormData();
  body.append('file', file);
  return apiRequest('/documents/upload', uploadResponseSchema, { method: 'POST', body });
}

export function analyzeDocument({ documentId }: { documentId: string }) {
  return apiRequest('/documents/analyze', documentAnalysisSchema, jsonPost({ documentId }));
}
