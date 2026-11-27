import Image from 'next/image';
import { ArrowDown, ArrowRight, ScanLine } from 'lucide-react';
import FocusCorners from '@/components/ui/FocusCorners';
import { capabilities, steps } from './content';

export function Hero() {
  return (
    <section className="shell hero-section" aria-labelledby="home-title">
      <div className="hero-stage">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><ScanLine aria-hidden="true" /> Intelligent laboratory analysis</p>
          <h1 id="home-title">Clarity for<br /> <span>every result.</span></h1>
          <p className="hero-description">Turn complex laboratory reports into organized measurements and understandable explanations with AI-assisted analysis.</p>
          <div className="hero-actions">
            <a href="#analyze" className="button button--accent">Analyze Your Report <ArrowRight aria-hidden="true" /></a>
            <a href="#how-it-works" className="hero-link">How It Works <ArrowDown aria-hidden="true" /></a>
          </div>
          <p className="hero-note"><span className="status-dot" aria-hidden="true" /> Local workspace · Synthetic reports only</p>
        </div>
        <div className="hero-image">
          <Image src="/images/lab-microscope.webp" alt="An optical microscope beside frosted laboratory windows"
            fill sizes="(max-width: 780px) 94vw, (max-width: 1700px) 53vw, 880px" preload />
          <FocusCorners />
        </div>
      </div>
    </section>
  );
}

export function Capabilities() {
  return (
    <section className="shell section-space capabilities" aria-labelledby="capabilities-title">
      <div className="section-intro">
        <p className="eyebrow">What LabLens does</p>
        <h2 id="capabilities-title">A closer look at your report.</h2>
      </div>
      <div className="capability-grid">
        <div className="capability-image">
          <Image src="/images/lab-vials.webp" alt="Clear specimen vials arranged in a stainless steel laboratory rack"
            fill sizes="(max-width: 780px) 94vw, (max-width: 1700px) 47vw, 740px" />
        </div>
        <ul className="capability-list">
          {capabilities.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span className="surface-icon"><Icon strokeWidth={1.7} aria-hidden="true" /></span>
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="steps-section" aria-labelledby="steps-title">
      <div className="shell section-space">
        <div className="section-intro section-intro--wide">
          <h2 id="steps-title">How it works.</h2>
          <a href="#analyze" className="button button--outline">Open the workspace <ArrowRight aria-hidden="true" /></a>
        </div>
        <ol className="steps-grid">
          {steps.map(({ title, text }, index) => (
            <li key={title}>
              <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3><p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
