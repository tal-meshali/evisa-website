'use client';

/**
 * Form plumbing shared by every screen: a form bound to a server action, the error notice with focus
 * (DESIGN.md 1.3 "Error (action)"), the pending button, and per-field errors.
 * No passport value is ever written to the console, to storage or to the URL from here.
 */
import { createContext, useActionState, useContext, useEffect, useRef, type FormHTMLAttributes, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Button, Notice, SelectField, TextareaField, TextField, type ButtonProps, type SelectFieldProps, type TextareaFieldProps, type TextFieldProps } from '@evisa/ui';
import { stepUpAction } from '@/app/(auth)/actions';
import { t } from '@/messages/en';
import { announce } from './LiveRegion';

export interface FormState {
  /** Shown in an alert at the top of the form. */
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Announced in the polite live region. */
  ok?: string;
  /** The action needs a fresh authenticator code (DESIGN section 2, rule 8). */
  stepUp?: boolean;
  /** The data changed under the agent: offer Reload. */
  conflict?: boolean;
  /** Changes on every result so effects run again for an identical message. */
  at?: number;
  data?: Record<string, unknown>;
}
export type FormAction = (prev: FormState, data: FormData) => Promise<FormState>;

const Ctx = createContext<FormState>({});
export const useFormResult = (): FormState => useContext(Ctx);

export interface ActionFormProps extends Omit<FormHTMLAttributes<HTMLFormElement>, 'action' | 'style'> {
  action: FormAction;
  children: ReactNode;
  /** Called after a result without an error. */
  onDone?: (state: FormState) => void;
  reloadLabel?: string;
  /** Rendered instead of the plain error when the action asks for a fresh code. */
  stepUp?: ReactNode;
}

export function ActionForm({ action, children, onDone, reloadLabel = 'Reload', stepUp, ...rest }: ActionFormProps) {
  const [state, run] = useActionState(action, {});
  const alertRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!state.at) return;
    if (state.error) {
      alertRef.current?.focus();
      return;
    }
    if (state.fieldErrors && Object.keys(state.fieldErrors).length) {
      const first = Object.keys(state.fieldErrors)[0]!;
      (formRef.current?.elements.namedItem(first) as HTMLElement | null)?.focus?.();
      return;
    }
    if (state.ok) announce(state.ok);
    done.current?.(state);
  }, [state]);
  return (
    <Ctx.Provider value={state}>
      {state.error ? (
        <div ref={alertRef} tabIndex={-1} role="alert" data-testid="form-error" className="bo-form-alert">
          <Notice tone="danger" icon="alert" action={state.conflict ? <Button size="sm" variant="secondary" onClick={() => router.refresh()}>{reloadLabel}</Button> : undefined}>
            {state.error}
          </Notice>
          {/* Outside the form on purpose: the step-up control is a form of its own. */}
          {state.stepUp ? stepUp ?? <StepUpForm /> : null}
        </div>
      ) : null}
      {/* React resets a form after its action. Successful actions here navigate away; after a refusal the
          person's input must stay, and a reset controlled <select> or checkbox would show one value while
          React state holds another (and the next press would send the shown one). */}
      <form ref={formRef} action={run} noValidate onReset={(e) => e.preventDefault()} {...rest}>
        {children}
      </form>
    </Ctx.Provider>
  );
}

/** A fresh authenticator code for a sensitive action (DESIGN section 2, rule 8). After it, the agent presses the action again. */
export function StepUpForm() {
  const [state, run] = useActionState(stepUpAction, {});
  useEffect(() => { if (state.ok) announce(state.ok); }, [state]);
  if (state.ok) return <p className="dv-msg dv-msg--ok" role="status" data-testid="step-up-done">{state.ok}</p>;
  return (
    <form action={run} className="bo-row" data-testid="step-up">
      <TextField id="step-up-code" name="code" label={t('stepUp.code')} inputMode="numeric" autoComplete="one-time-code" size="sm" message={state.error ? { tone: 'error', text: state.error } : undefined} />
      <SubmitButton size="sm" variant="secondary">{t('stepUp.submit')}</SubmitButton>
    </form>
  );
}

/** The pressed button shows the spinner, is `aria-busy` and ignores further presses. */
export function SubmitButton({ children, disabled, ...rest }: ButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" busy={pending} disabled={disabled || pending} {...rest}>
      {children}
    </Button>
  );
}

/** Error text of one field, tied to the control with `aria-describedby={`${name}-error`}`. */
export function FieldError({ name }: { name: string }) {
  const message = useFormResult().fieldErrors?.[name];
  if (!message) return null;
  return (
    <p className="dv-msg dv-msg--error" id={`${name}-error`} data-testid={`error-${name}`}>
      {message}
    </p>
  );
}

/** `aria-invalid` and `aria-describedby` for a control, from the last result. */
export function useFieldProps(name: string, describedBy?: string): { 'aria-invalid'?: true; 'aria-describedby'?: string } {
  const bad = !!useFormResult().fieldErrors?.[name];
  const ids = [describedBy, bad ? `${name}-error` : undefined].filter(Boolean).join(' ');
  return { ...(bad ? { 'aria-invalid': true as const } : {}), ...(ids ? { 'aria-describedby': ids } : {}) };
}

// ---- fields that show the error of the last result ----


type Named<T> = Omit<T, 'id' | 'name' | 'message'> & { name: string; id?: string };

export function TextInput({ name, id, ...rest }: Named<TextFieldProps>) {
  const error = useFormResult().fieldErrors?.[name];
  return <TextField id={id ?? name} name={name} message={error ? { tone: 'error', text: error } : undefined} {...(rest as Omit<TextFieldProps, 'id'>)} />;
}

export function SelectInput({ name, id, ...rest }: Named<SelectFieldProps>) {
  const error = useFormResult().fieldErrors?.[name];
  return <SelectField id={id ?? name} name={name} message={error ? { tone: 'error', text: error } : undefined} {...(rest as Omit<SelectFieldProps, 'id'>)} />;
}

export function TextAreaInput({ name, id, ...rest }: Named<TextareaFieldProps>) {
  const error = useFormResult().fieldErrors?.[name];
  return <TextareaField id={id ?? name} name={name} message={error ? { tone: 'error', text: error } : undefined} {...(rest as Omit<TextareaFieldProps, 'id'>)} />;
}
