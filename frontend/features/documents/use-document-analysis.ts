'use client';

import { useState } from 'react';
import { uploadFileSchema, type DocumentAnalysisDto } from '@/contracts/documents';
import { analyzeDocument, uploadDocument } from './api';

export function useDocumentAnalysis() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [results, setResults] = useState<DocumentAnalysisDto[]>([]);
  const [selectedId, setSelectedId] = useState('');

  function selectFile(selected: File | null) {
    setError('');
    if (selected) {
      const validation = uploadFileSchema.safeParse(selected);
      if (!validation.success) {
        setError(validation.error.issues[0].message);
        return;
      }
    }
    setFile(selected);
  }

  async function analyze() {
    if (!file || progress) return;
    setError('');
    setProgress('Uploading image…');
    try {
      const upload = await uploadDocument(file);
      setProgress('Analyzing report…');
      const result = await analyzeDocument(upload);
      setResults(current => [result, ...current]);
      setSelectedId(result.report.id);
      setFile(null);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Document analysis failed.');
    } finally {
      setProgress('');
    }
  }

  return {
    file, selectFile, progress, error, analyze, results, setSelectedId,
    selected: results.find(result => result.report.id === selectedId),
  };
}
