import Link from 'next/link';
import { Scan } from 'lucide-react';

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="LabLens AI home">
      <span className="brand-mark" aria-hidden="true"><Scan strokeWidth={1.7} /><i /></span>
      <span>LabLens <b>AI</b></span>
    </Link>
  );
}
