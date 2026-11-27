import type { ReportBiomarker } from '@/contracts/reports';
import { summarizeStatus } from './presentation';

export default function ReportStatusSummary({ biomarkers }: { biomarkers: ReportBiomarker[] }) {
  const { normal, abnormal, unknown } = summarizeStatus(biomarkers);
  const entries = [
    { label: 'Total measurements', value: biomarkers.length },
    { label: 'Within range', value: normal },
    { label: 'Outside range', value: abnormal },
    { label: 'Verify result', value: unknown },
  ];

  return (
    <dl className="report-summary" aria-label="Measurement summary">
      {entries.map(({ label, value }) => (
        <div key={label}><dt>{label}</dt><dd className="numeric">{value}</dd></div>
      ))}
    </dl>
  );
}
