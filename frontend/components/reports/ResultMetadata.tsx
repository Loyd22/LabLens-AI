import { formatReportDate } from '@/lib/report-date';

type ReportMetadata = {
  reportDate: string | null;
  patientName: string | null;
  labName: string | null;
  notes: string | null;
};

export default function ResultMetadata({ report }: { report: ReportMetadata }) {
  return (
    <dl className="metadata-list">
      <div><dt>Report date</dt><dd className="numeric">{formatReportDate(report.reportDate)}</dd></div>
      <div><dt>Laboratory</dt><dd>{report.labName || 'Unavailable'}</dd></div>
      <div><dt>Patient name</dt><dd>{report.patientName || 'Unavailable'}</dd></div>
      {report.notes && <div className="metadata-notes"><dt>Report notes</dt><dd>{report.notes}</dd></div>}
    </dl>
  );
}
