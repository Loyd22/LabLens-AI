'use client';

import { useEffect, useState } from 'react';
import type { ReportDto } from '@/contracts/reports';
import { deleteReport, fetchReports } from './api';

export function useSavedReports() {
  const [reports, setReports] = useState<ReportDto[]>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetchReports(signal)
      .then(items => { if (!signal.aborted) setReports(items); })
      .catch(error => {
        if (!signal.aborted) setError(error instanceof Error ? error.message : 'Could not load saved reports.');
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setReports(undefined);
    setError('');
    setAttempt(current => current + 1);
  }

  async function remove(id: string) {
    await deleteReport(id);
    setReports(current => current?.filter(report => report.id !== id));
  }

  return { reports, error, retry, remove };
}
