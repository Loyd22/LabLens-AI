import { ArrowDown, MessageSquareText } from 'lucide-react';
import ResultMetadata from '@/components/reports/ResultMetadata';
import type { ReportDto } from '@/contracts/reports';

type Props = {
  report: ReportDto;
  isAnalyzing: boolean;
  analyze: () => void;
  error: string;
};

export default function ReportHeader({ report, isAnalyzing, analyze, error }: Props) {
  return (
    <header className="report-header">
      <div className="report-header-top">
        <div>
          <p className="eyebrow">Saved report</p>
          <h1>Laboratory results.</h1>
        </div>
        <div className="report-actions">
          <button type="button" className="button button--primary" disabled={isAnalyzing} onClick={analyze}>
            {isAnalyzing ? <span className="spinner" aria-hidden="true" /> : <MessageSquareText aria-hidden="true" />}
            {isAnalyzing ? 'Generating explanation…' : report.aiAnalysis ? 'Regenerate explanation' : 'Generate AI explanation'}
          </button>
          {report.aiAnalysis && <a className="inline-action" href="#ai-explanation">Read explanation <ArrowDown aria-hidden="true" /></a>}
        </div>
      </div>
      <ResultMetadata report={report} />
      <p className="sr-only" role="status">{isAnalyzing ? 'Generating AI explanation.' : report.aiAnalysis ? 'AI explanation available.' : ''}</p>
      {error && <p className="inline-error" role="alert">{error}</p>}
    </header>
  );
}
