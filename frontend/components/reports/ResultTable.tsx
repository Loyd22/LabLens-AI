import { ArrowDown, ArrowUp, CircleCheck, CircleHelp } from 'lucide-react';
import type { Biomarker, ReportHistory } from '@/contracts/reports';
import { groupBiomarkers } from '@/features/reports/presentation';
import BiomarkerChange from '@/components/BiomarkerChange';

const statuses = {
  NORMAL: { icon: CircleCheck, text: 'Within range', className: 'normal' },
  HIGH: { icon: ArrowUp, text: 'Above range', className: 'high' },
  LOW: { icon: ArrowDown, text: 'Below range', className: 'low' },
  UNKNOWN: { icon: CircleHelp, text: 'Verify result', className: 'unknown' },
};

type Row = Biomarker & { id?: string };

function ranges({ referenceMin: min, referenceMax: max }: Biomarker) {
  if (min != null && max != null) return min <= max ? `${min} to ${max}` : 'Invalid bounds';
  if (min != null) return `Lower bound ${min}`;
  if (max != null) return `Upper bound ${max}`;
  return 'Unavailable';
}

export default function ResultTable({
  rows, heading: Heading = 'h3', history,
}: { rows: Row[]; heading?: 'h3' | 'h5'; history?: ReadonlyMap<string, ReportHistory> }) {
  if (!rows.length) return <p className="muted">This report has no measurements.</p>;

  return (
    <div className="result-tables">
      {groupBiomarkers(rows).map(([category, markers]) => (
        <section className="result-group" key={category}>
          <Heading className="category-name">{category}</Heading>
          <table className="result-table" role="table" aria-label={`${category} measurements`}>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">Biomarker</th><th role="columnheader" scope="col">Result</th>
                <th role="columnheader" scope="col">Reference range</th><th role="columnheader" scope="col">Status</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {markers.map((marker, index) => {
                const { icon: Icon, text, className } = statuses[marker.status];
                const comparison = marker.id ? history?.get(marker.id) : undefined;
                return (
                  <tr role="row" key={marker.id ?? index}>
                    <th scope="row" role="rowheader">
                      <span>{marker.name}</span>
                      {comparison && <BiomarkerChange comparison={comparison} />}
                    </th>
                    <td role="cell" className="numeric">
                      <span className="mobile-cell-label" aria-hidden="true">Result</span>
                      {marker.value == null ? <span className="missing-value">Unavailable</span> : <strong>{marker.value}</strong>}
                      {marker.unit && <span className="value-unit">{marker.unit}</span>}
                    </td>
                    <td role="cell" className="numeric">
                      <span className="mobile-cell-label" aria-hidden="true">Reference range</span>
                      {ranges(marker)}
                    </td>
                    <td role="cell"><span className={`result-status result-status--${className}`}><Icon aria-hidden="true" />{text}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
