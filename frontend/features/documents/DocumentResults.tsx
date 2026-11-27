import { FileSearch, ScanText } from 'lucide-react';
import AnalysisPanel from '@/components/AnalysisPanel';
import ResultMetadata from '@/components/reports/ResultMetadata';
import ResultTable from '@/components/reports/ResultTable';
import Feedback from '@/components/ui/Feedback';
import type { DocumentAnalysisDto } from '@/contracts/documents';
import { formatReportDate } from '@/lib/report-date';

type Props = {
  results: DocumentAnalysisDto[];
  selected?: DocumentAnalysisDto;
  select: (id: string) => void;
};

export default function DocumentResults({ results, selected, select }: Props) {
  return (
    <section className="work-panel result-panel" aria-labelledby="document-results-title">
      <div className="panel-heading">
        <span className="surface-icon"><ScanText aria-hidden="true" /></span>
        <div><h3 id="document-results-title">Analysis results</h3><p>Uploads stay in this page session.</p></div>
      </div>
      {!selected ? (
        <Feedback icon={FileSearch} title="Ready when you are"
          description="Choose an image and run the analysis. Extracted measurements and an AI explanation will appear here." />
      ) : (
        <div className="stack">
          <p role="status" className="sr-only">Analysis complete. Measurements and explanation available.</p>
          {results.length > 1 && (
            <ul className="session-list" aria-label="Reports analyzed during this session">
              {results.map(({ report }, index) => (
                <li key={report.id}>
                  <button type="button" className="button button--outline" aria-pressed={selected.report.id === report.id}
                    onClick={() => select(report.id)}>
                    {report.patientName || `Upload ${results.length - index}`} · {formatReportDate(report.reportDate)}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <ResultMetadata report={selected.report} />
          <div className="stack measurement-stack">
            <div>
              <h4 className="mini-heading">Extracted measurements</h4>
              <p className="muted data-note">AI-extracted readings. Check values and units against the original report.</p>
            </div>
            <ResultTable rows={selected.report.biomarkers} heading="h5" />
          </div>
          {selected.extractedText && (
            <details className="transcript">
              <summary>View extracted text</summary>
              <pre>{selected.extractedText}</pre>
            </details>
          )}
          <AnalysisPanel title="AI explanation" analysis={selected.analysis} heading="h4" />
        </div>
      )}
    </section>
  );
}
