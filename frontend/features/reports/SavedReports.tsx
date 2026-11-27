'use client';

import Link from 'next/link';
import { ArrowUpRight, Database, FileText, FolderOpen, RefreshCw, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import Feedback from '@/components/ui/Feedback';
import type { ReportDto } from '@/contracts/reports';
import { formatReportDate } from '@/lib/report-date';
import DeleteReportDialog from './DeleteReportDialog';
import { useSavedReports } from './use-saved-reports';

export default function SavedReports() {
  const { reports, error, retry, remove } = useSavedReports();
  const [target, setTarget] = useState<ReportDto>();
  const [announcement, setAnnouncement] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);

  return (
    <section id="reports" className="shell section-space saved-section" aria-labelledby="saved-heading">
      <div className="section-intro">
        <h2 id="saved-heading" tabIndex={-1} ref={heading}>My reports.</h2>
        <p>Open or manage reports saved in the local workspace.</p>
      </div>
      <p className="sr-only" role="status">{announcement}</p>
      {error ? (
        <div role="alert">
          <Feedback icon={Database} tone="warning" title="Saved reports are temporarily unavailable"
            description={error}>
            <button type="button" className="button button--outline" onClick={retry}><RefreshCw aria-hidden="true" /> Try again</button>
          </Feedback>
        </div>
      ) : !reports ? (
        <div role="status"><Feedback icon={FolderOpen} title="Loading saved reports" description="Connecting to report storage." /></div>
      ) : reports.length === 0 ? (
        <Feedback icon={FolderOpen} title="No saved reports yet"
          description="Reports saved in the local database will appear here. Uploaded analyses are available in the workspace during this session.">
          <a className="inline-action" href="#analyze">Open analysis workspace <ArrowUpRight aria-hidden="true" /></a>
        </Feedback>
      ) : (
        <ul className="saved-list">
          {reports.map(report => {
            const name = report.patientName || 'Unidentified patient';
            const date = formatReportDate(report.reportDate);
            return (
              <li key={report.id} className="saved-entry">
                <span className="surface-icon"><FileText aria-hidden="true" /></span>
                <div className="saved-entry-details">
                  <h3>{name}</h3>
                  <p className="muted numeric">{date} <span aria-hidden="true">·</span> {report.labName || 'Laboratory unavailable'}</p>
                  <p className="entry-count">{report.biomarkers.length} {report.biomarkers.length === 1 ? 'measurement' : 'measurements'}</p>
                </div>
                <div className="saved-entry-actions">
                  <Link href={`/report/${encodeURIComponent(report.id)}`} className="button button--outline"
                    aria-label={`View report for ${name} on ${date}`}>View report <ArrowUpRight aria-hidden="true" /></Link>
                  <button type="button" className="icon-button" aria-label={`Delete report for ${name} on ${date}`}
                    title="Delete report" onClick={() => { setAnnouncement(''); setTarget(report); }}>
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {target && (
        <DeleteReportDialog report={target} remove={remove} onClose={deleted => {
          setTarget(undefined);
          if (deleted) {
            setAnnouncement('Report deleted.');
            heading.current?.focus();
          }
        }} />
      )}
    </section>
  );
}
