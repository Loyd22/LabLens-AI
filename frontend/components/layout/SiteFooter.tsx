import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Brand from './Brand';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-main">
          <div>
            <Brand />
            <p>Turn a laboratory report into organized measurements and a plain-language explanation.</p>
          </div>
          <nav className="footer-nav" aria-label="Footer navigation">
            <Link href="/">Home</Link>
            <Link href="/#how-it-works">How It Works</Link>
            <Link href="/#reports">My Reports</Link>
            <Link href="/#analyze">Analyze Report <ArrowUpRight aria-hidden="true" /></Link>
          </nav>
        </div>
        <div className="footer-notes">
          <p>For information only. Consult a qualified healthcare professional for medical decisions.</p>
          <p><span className="status-dot" aria-hidden="true" /> Local development · Synthetic reports only</p>
        </div>
      </div>
    </footer>
  );
}
