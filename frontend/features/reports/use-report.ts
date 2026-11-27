'use client';

import { useEffect, useState } from 'react';
import type { ReportDto, ReportHistory } from '@/contracts/reports';
import { ApiError } from '@/lib/api-client';
import { analyzeReport, fetchHistory, fetchReport } from './api';

export function useReport(id: string) {
  const [report, setReport] = useState<ReportDto>();
  const [history, setHistory] = useState<ReportHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetchReport(id, signal)
      .then(current => { if (!signal.aborted) setReport(current); })
      .catch(error => {
        if (!signal.aborted) {
          setNotFound(error instanceof ApiError && error.status === 404);
          setError(error instanceof Error ? error.message : 'Could not load the report.');
        }
      })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    fetchHistory(id, signal)
      .then(items => { if (!signal.aborted) setHistory(items); })
      .catch(error => {
        if (!signal.aborted) setHistoryError(error instanceof Error ? error.message : 'Could not load historical trends.');
      })
      .finally(() => { if (!signal.aborted) setHistoryLoading(false); });
    return () => controller.abort();
  }, [id, attempt]);

  function retry() {
    setLoading(true);
    setHistoryLoading(true);
    setError('');
    setHistoryError('');
    setNotFound(false);
    setAttempt(current => current + 1);
  }

  async function analyze() {
    if (!report || isAnalyzing) return;
    setIsAnalyzing(true);
    setError('');
    try {
      const { analysis, report: updated } = await analyzeReport(id);
      setReport(current => current && { ...current, aiAnalysis: analysis, updatedAt: updated.updatedAt });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  }

  return { report, history, loading, historyLoading, isAnalyzing, error, historyError, analyze, notFound, retry };
}
