import type { Metadata } from 'next';
import ReportDetail from '@/features/reports/ReportDetail';

export const metadata: Metadata = {
  title: 'Saved laboratory report',
  description: 'Review saved laboratory measurements, recorded reference ranges, and available history.',
};

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReportDetail key={id} id={id} />;
}
