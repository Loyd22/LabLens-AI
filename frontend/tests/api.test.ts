import assert from 'node:assert/strict';
import test from 'node:test';
import { documentAnalysisSchema, uploadFileSchema } from '../contracts/documents';
import { deleteReport, fetchReport } from '../features/reports/api';
import { analyzeDocument, uploadDocument } from '../features/documents/api';
import { ApiError } from '../lib/api-client';

test('document workflow posts multipart and then an opaque ID to FastAPI', async context => {
  const documentId = 'a'.repeat(32);
  const fetch = context.mock.method(globalThis, 'fetch', async (_url: RequestInfo | URL, options?: RequestInit) => {
    if (options?.body instanceof FormData) {
      assert.ok(options.body.get('file') instanceof File);
      return Response.json({ documentId, fileSize: 3, fileType: 'image/png' }, { status: 201 });
    }
    assert.deepEqual(JSON.parse(String(options?.body)), { documentId });
    return Response.json({
      report: { id: 'temp-1', reportDate: null, patientName: null, labName: null, notes: null, biomarkers: [{
        name: 'Synthetic marker', category: 'Synthetic', value: null, unit: null,
        referenceMin: null, referenceMax: null, direction: null, changePercent: null, previousValue: null, status: 'UNKNOWN',
      }] },
      analysis: 'Synthetic explanation', extractedText: '',
    });
  });
  const file = new File(['png'], 'synthetic.png', { type: 'image/png' });
  assert.equal(uploadFileSchema.safeParse(file).success, true);
  const result = await analyzeDocument(await uploadDocument(file));
  assert.equal(result.report.reportDate, null);
  assert.equal(result.report.biomarkers[0].status, 'UNKNOWN');
  assert.match(String(fetch.mock.calls[0].arguments[0]), /\/api\/v1\/documents\/upload$/);
  assert.match(String(fetch.mock.calls[1].arguments[0]), /\/api\/v1\/documents\/analyze$/);
});

test('report client handles HTTP failure, networking errors, and contract drift', async context => {
  const fetch = context.mock.method(globalThis, 'fetch', async () => Response.json(
    { error: 'Report not found.' }, { status: 404 },
  ));
  const signal = new AbortController().signal;
  await assert.rejects(fetchReport('test', signal), (error: unknown) => error instanceof ApiError && error.status === 404);
  fetch.mock.mockImplementation(async () => Response.json({ unexpected: true }));
  await assert.rejects(fetchReport('test', signal), /unexpected response/);
  fetch.mock.mockImplementation(async () => { throw new Error('Network error'); });
  await assert.rejects(fetchReport('test', signal), /Could not connect/);
  assert.equal(documentAnalysisSchema.safeParse({ report: {} }).success, false);
});

test('saved report deletion calls FastAPI and accepts its empty response', async context => {
  const fetch = context.mock.method(globalThis, 'fetch', async (_url: RequestInfo | URL, options?: RequestInit) => {
    assert.equal(options?.method, 'DELETE');
    return new Response(null, { status: 204 });
  });
  await deleteReport('saved/id');
  assert.match(String(fetch.mock.calls[0].arguments[0]), /\/api\/v1\/reports\/saved%2Fid$/);
  fetch.mock.mockImplementation(async () => Response.json({ error: 'Report storage is unavailable.' }, { status: 503 }));
  await assert.rejects(deleteReport('saved/id'), (error: unknown) => error instanceof ApiError && error.status === 503);
});
