import DocumentDashboard from '@/features/documents/DocumentDashboard';
import SavedReports from '@/features/reports/SavedReports';
import { Capabilities, Hero, HowItWorks } from '@/features/landing/LandingSections';

export default function Home() {
  return (
    <>
      <Hero />
      <Capabilities />
      <HowItWorks />
      <DocumentDashboard />
      <SavedReports />
    </>
  );
}
