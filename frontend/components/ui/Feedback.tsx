import type { LucideIcon } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  title?: string;
  description: string;
  tone?: 'neutral' | 'warning';
  children?: React.ReactNode;
};

export default function Feedback({ icon: Icon, title, description, tone = 'neutral', children }: Props) {
  return (
    <div className={`feedback feedback--${tone}`}>
      <span className="surface-icon"><Icon strokeWidth={1.7} aria-hidden="true" /></span>
      <div>
        {title && <p className="feedback-title">{title}</p>}
        <p className="muted">{description}</p>
        {children && <div className="feedback-actions">{children}</div>}
      </div>
    </div>
  );
}
