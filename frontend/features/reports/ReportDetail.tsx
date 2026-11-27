'use client';

import Link from 'next/link';
import { ArrowLeft, ChartNoAxesCombined, FileSearch, Files, LoaderCircle, RefreshCw } from 'lucide-react';
import AnalysisPanel from '@/components/AnalysisPanel';
import ResultTable from '@/components/reports/ResultTable';
import Feedback from '@/components/ui/Feedback';
import BiomarkerChart from './BiomarkerChart';
import ReportHeader from './ReportHeader';
import ReportStatusSummary from './ReportStatusSummary';
import { useReport } from './use-report';

const ReportsLink = () => <Link href="/#reports" className="inline-action report-back"><ArrowLeft aria-hidden="true" /> My reports</Link>;

export default function ReportDetail({ id }: { id: string }) {
  const { report, history, error, historyError, loading, historyLoading, isAnalyzing, analyze, notFound, retry } = useReport(id);

  if (!report) {
    const title = loading ? 'Loading report' : notFound ? 'Report not found' : 'Report unavailable';
    return (
      <section className="shell section-space state-page">
        <ReportsLink />
        <h1>{title}</h1>
        {loading ? (
          <div role="status"><Feedback icon={LoaderCircle} description="Retrieving your saved measurements." /></div>
        ) : (
          <div role="alert">
            <Feedback icon={FileSearch} description={notFound ? 'This saved report could not be found.' : error} tone="warning">
              {notFound ? (
                <Link href="/#reports" className="button button--primary">Go to my reports</Link>
              ) : (
                <button type="button" className="button button--outline" onClick={retry}><RefreshCw aria-hidden="true" /> Try again</button>
              )}
            </Feedback>
          </div>
        )}
      </section>
    );
  }

  const seriesById = new Map(history.map(series => [series.biomarkerId, series]));
  const trends = report.biomarkers.flatMap(biomarker => {
    const series = seriesById.get(biomarker.id);
    return series && series.points.length > 1 ? [{ biomarker, series }] : [];
  });

  return (
    <article className="shell detail-page">
      <ReportsLink />
      <ReportHeader report={report} isAnalyzing={isAnalyzing} analyze={analyze} error={error} />
      <ReportStatusSummary biomarkers={report.biomarkers} />
      <section className="detail-section" aria-labelledby="measurements-title">
        <div className="detail-section-heading">
          <span className="surface-icon"><Files aria-hidden="true" /></span>
          <div><h2 id="measurements-title">Laboratory measurements</h2><p>Check recorded values and units against the original report.</p></div>
        </div>
        <ResultTable rows={report.biomarkers} history={seriesById} />
      </section>
      <section className="detail-section" aria-labelledby="trends-title">
        <div className="detail-section-heading">
          <span className="surface-icon"><ChartNoAxesCombined aria-hidden="true" /></span>
          <div><h2 id="trends-title">Historical trends</h2><p>Comparable measurements from earlier saved reports.</p></div>
        </div>
        {historyLoading ? <p className="muted" role="status">Loading comparable measurements…</p> : historyError ? (
          <div role="alert"><Feedback icon={ChartNoAxesCombined} tone="warning" description={historyError} /></div>
        ) : trends.length ? (
          <div className="chart-grid">
            {trends.map(({ biomarker, series }) => <BiomarkerChart key={biomarker.id} biomarker={biomarker} series={series} />)}
          </div>
        ) : <Feedback icon={ChartNoAxesCombined} title="No comparable history" description="This report has no earlier matching measurements available." />}
      </section>
      {report.aiAnalysis && <AnalysisPanel title="AI explanation" analysis={report.aiAnalysis} />}
    </article>
  );
}
