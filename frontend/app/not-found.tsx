import Link from 'next/link';
import { ArrowLeft, ScanSearch } from 'lucide-react';
import Feedback from '@/components/ui/Feedback';

export default function NotFound() {
  return (
    <section className="shell section-space state-page">
      <h1>Page not found</h1>
      <Feedback icon={ScanSearch} description="This address does not lead to a LabLens page.">
        <Link href="/" className="button button--primary"><ArrowLeft aria-hidden="true" /> Go to home</Link>
      </Feedback>
    </section>
  );
}
