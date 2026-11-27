'use client';

import { Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReportDto } from '@/contracts/reports';
import { formatReportDate } from '@/lib/report-date';

export default function DeleteReportDialog({
  report, remove, onClose,
}: { report: ReportDto; remove: (id: string) => Promise<void>; onClose: (deleted: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const completed = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  async function confirm() {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      await remove(report.id);
      completed.current = true;
      dialog.current?.close();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not delete the report.');
      setPending(false);
    }
  }

  return (
    <dialog className="confirm-dialog" ref={dialog} aria-labelledby="delete-title" aria-describedby="delete-description"
      onClose={() => onClose(completed.current)} onCancel={event => { if (pending) event.preventDefault(); }}>
      <span className="surface-icon dialog-icon"><Trash2 aria-hidden="true" /></span>
      <h3 id="delete-title">Delete saved report?</h3>
      <p id="delete-description" className="muted">
        The report for {report.patientName || 'this patient'} dated {formatReportDate(report.reportDate)} and its measurements will be permanently removed.
      </p>
      {error && <p role="alert" className="inline-error">{error}</p>}
      <div className="dialog-actions">
        <button type="button" className="button button--outline" autoFocus disabled={pending} onClick={() => dialog.current?.close()}>
          Cancel
        </button>
        <button type="button" className="button button--danger" disabled={pending} onClick={confirm}>
          {pending ? <><span className="spinner" aria-hidden="true" /> Deleting…</> : 'Delete report'}
        </button>
      </div>
      {pending && <p role="status" className="sr-only">Deleting report…</p>}
    </dialog>
  );
}
