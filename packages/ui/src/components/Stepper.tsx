import type { ElementType, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type LinkExtraProps } from '../props';
import type { LinkComponent } from './Button';
import { Icon } from './Icon';

export interface StepperStep {
  key: string;
  label: ReactNode;
  /** Finished steps link back when an href is given. */
  href?: string;
}

/** The four apply steps, with English labels. Apps pass their own labels and hrefs. */
export const defaultApplySteps: readonly StepperStep[] = [
  { key: 'trip', label: 'Trip' },
  { key: 'travelers', label: 'Travelers' },
  { key: 'documents', label: 'Documents' },
  { key: 'review', label: 'Review and pay' },
];

export interface StepperProps {
  steps?: readonly StepperStep[];
  /** Zero-based index of the current step. */
  current: number;
  /** Accessible name of the <nav>. */
  label?: string;
  /** Text of the compact form, shown under 480px of own width. Default: "Step 2 of 4". */
  stepOfLabel?: (step: number, total: number) => string;
  /** Centered, 720px wide, darker labels: how every apply screen places it. */
  page?: boolean;
  linkAs?: LinkComponent;
  /** Extra props for the linkAs component (next/link: prefetch, replace, scroll). */
  linkProps?: LinkExtraProps;
  className?: string;
}

export function Stepper({
  steps = defaultApplySteps,
  current,
  label = 'Application progress',
  stepOfLabel = (step, total) => `Step ${step} of ${total}`,
  page = true,
  linkAs,
  linkProps,
  className,
}: StepperProps) {
  const Link: ElementType = linkAs ?? 'a';
  const currentStep = steps[current];
  return (
    <nav className={cx('dv-stepper', page && 'dv-stepper--page', className)} aria-label={label}>
      <ol>
        {steps.map((step, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'upcoming';
          const inner = (
            <>
              <span className="dv-step__dot">{state === 'done' ? <Icon name="check" /> : index + 1}</span>
              <span className="dv-step__label">{step.label}</span>
            </>
          );
          return (
            <li key={step.key} className="dv-step" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
              {state === 'done' && step.href ? <Link href={step.href} {...noStyle(linkProps)}>{inner}</Link> : inner}
            </li>
          );
        })}
      </ol>
      {currentStep ? (
        <p className="dv-stepper__compact">
          <strong>{stepOfLabel(current + 1, steps.length)}</strong> · {currentStep.label}
        </p>
      ) : null}
    </nav>
  );
}
