'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Select } from '@evisa/ui';

/** The Visa select of the Trip step. With an order it saves on change and re-quotes; before one it is a plain form control. */
export function ProductSelect({ id, value, options, update }: { id: string; value: string; options: { code: string; label: string }[]; update?: (code: string) => Promise<boolean> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Select
      id={id}
      name="product"
      defaultValue={value}
      aria-busy={pending || undefined}
      onChange={
        update
          ? (event) => {
              const code = event.target.value;
              start(async () => {
                await update(code);
                router.refresh();
              });
            }
          : undefined
      }
    >
      {options.map((o) => (
        <option key={o.code} value={o.code}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}
