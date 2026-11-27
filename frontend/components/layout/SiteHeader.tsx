'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useRef, useState } from 'react';
import Brand from './Brand';

const links = [
  { label: 'Home', href: '/' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'My Reports', href: '/#reports' },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  return (
    <header className="site-header" onKeyDown={event => {
      if (open && event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <div className="shell header-inner">
        <Brand />
        <button className="menu-toggle icon-button" type="button" ref={menuButton} aria-controls="site-nav"
          aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen(current => !current)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav className={`site-nav${open ? ' site-nav--open' : ''}`} id="site-nav" aria-label="Main navigation">
          {links.map(link => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}
              aria-current={link.href === '/' && path === '/' ? 'page'
                : link.href === '/#reports' && path.startsWith('/report/') ? 'location' : undefined}>
              {link.label}
            </Link>
          ))}
          <Link className="button button--primary nav-mobile-cta" href="/#analyze" onClick={() => setOpen(false)}>
            Analyze Report <ArrowUpRight aria-hidden="true" />
          </Link>
        </nav>
        <Link className="button button--primary nav-desktop-cta" href="/#analyze">
          Analyze Report <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
