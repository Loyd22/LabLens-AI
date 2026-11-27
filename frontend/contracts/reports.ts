import { z } from 'zod';

const timestamp = z.iso.datetime({ offset: true });
const direction = z.enum(['INCREASED', 'DECREASED', 'UNCHANGED']);
const status = z.enum(['NORMAL', 'HIGH', 'LOW', 'UNKNOWN']);

const comparison = z.object({
  direction: direction.nullable(),
  changePercent: z.number().nullable(),
});

export const biomarkerSchema = comparison.extend({
  name: z.string(),
  value: z.number().nullable(),
  unit: z.string().nullable(),
  referenceMin: z.number().nullable(),
  referenceMax: z.number().nullable(),
  category: z.string(),
  status,
  previousValue: z.number().nullable(),
});

export const recordSchema = z.object({
  id: z.string(),
  reportDate: timestamp,
  patientKey: z.guid().nullable(),
  patientName: z.string().nullable(),
  labName: z.string().nullable(),
  notes: z.string().nullable(),
  aiAnalysis: z.string().nullable(),
  summary: z.string().nullable(),
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const reportSchema = recordSchema.extend({
  biomarkers: z.array(biomarkerSchema.extend({ id: z.string(), reportId: z.string(), createdAt: timestamp })),
});
export const reportListSchema = z.array(reportSchema);

export const historySchema = z.array(comparison.extend({
  biomarkerId: z.string(),
  points: z.array(z.object({ reportDate: timestamp, value: z.number() })),
}));

export const reportAnalysisSchema = z.object({ analysis: z.string(), report: recordSchema });

export type Comparison = z.infer<typeof comparison>;
export type Biomarker = z.infer<typeof biomarkerSchema>;
export type ReportDto = z.infer<typeof reportSchema>;
export type ReportBiomarker = ReportDto['biomarkers'][number];
export type ReportHistory = z.infer<typeof historySchema>[number];
