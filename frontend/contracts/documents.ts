import { z } from 'zod';
import { biomarkerSchema } from './reports';

const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/tiff'];
const documentId = z.string().regex(/^[a-f0-9]{32}$/);

// This client check gives early feedback. The backend verifies the decoded content.
export const uploadFileSchema = z.file({ error: 'No file uploaded' })
  .min(1, 'The uploaded file is empty.')
  .max(10 * 1024 * 1024, 'File too large. Maximum size is 10 MB.')
  .refine(file => imageTypes.includes(file.type) || file.type === '', 'Upload a JPEG, PNG, GIF, or TIFF image.');

export const uploadResponseSchema = z.object({
  documentId, fileSize: z.number().int().positive(), fileType: z.string(),
});

export const documentAnalysisSchema = z.object({
  report: z.object({
    id: z.string(),
    reportDate: z.iso.date().nullable(),
    patientName: z.string().nullable(),
    labName: z.string().nullable(),
    notes: z.string().nullable(),
    biomarkers: z.array(biomarkerSchema),
  }),
  analysis: z.string(),
  extractedText: z.string(),
});

export type DocumentAnalysisDto = z.infer<typeof documentAnalysisSchema>;
