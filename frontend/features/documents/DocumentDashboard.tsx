'use client';

import { ArrowRight, ShieldAlert } from 'lucide-react';
import DocumentUpload from './DocumentUpload';
import DocumentResults from './DocumentResults';
import { useDocumentAnalysis } from './use-document-analysis';

export default function DocumentDashboard() {
  const { file, selectFile, progress, error, analyze, results, selected, setSelectedId } = useDocumentAnalysis();

  return (
    <section id="analyze" className="workspace-section" aria-labelledby="workspace-title">
      <div className="shell section-space">
        <div className="section-intro section-intro--wide workspace-intro">
          <div>
            <p className="eyebrow">Analysis workspace</p>
            <h2 id="workspace-title">Analyze a report.</h2>
            <p>Upload a laboratory report image and review the measurements LabLens extracts.</p>
          </div>
          <a href="#reports" className="inline-action">Go to saved reports <ArrowRight aria-hidden="true" /></a>
        </div>
        <p className="workspace-notice"><ShieldAlert aria-hidden="true" /> Use synthetic reports only. Keep personal and patient information out of uploads.</p>
        <div className="workspace-grid">
          <DocumentUpload file={file} selectFile={selectFile} progress={progress} analyze={analyze} error={error} />
          <DocumentResults results={results} selected={selected} select={setSelectedId} />
        </div>
      </div>
    </section>
  );
}
