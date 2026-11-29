import type { HTMLAttributes } from 'react';
import { cx } from '../cx';

/**
 * Machine-readable text: passport numbers, order numbers, government references.
 * Mono, never wraps, and always left to right, also inside right-to-left text.
 */
export function Data({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('dv-data', className)} dir="ltr" translate="no" {...rest} />;
}
