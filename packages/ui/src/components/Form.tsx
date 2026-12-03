import type {
  FieldsetHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';
import { Icon, type IconName } from './Icon';

/** One labelled control: label, optional hint, control, optional message. */
export function Field({ className, ...rest }: Attrs<HTMLAttributes<HTMLDivElement>>) {
  return <div className={cx('dv-field', className)} {...noStyle(rest)} />;
}

export interface FieldsGridProps extends Attrs<HTMLAttributes<HTMLDivElement>> {
  /** Remove the space reserved under the last row (default true: the design does this on every grid). */
  flush?: boolean;
}

/** A row of fields whose labels, hints, controls and messages line up (CSS subgrid). */
export function FieldsGrid({ flush = true, className, ...rest }: FieldsGridProps) {
  return <div className={cx('dv-fields', flush && 'dv-fields--flush', className)} {...noStyle(rest)} />;
}

export interface FieldGroupProps extends Omit<Attrs<HTMLAttributes<HTMLDivElement>>, 'role'> {
  /** id of the element that names the group (a Label rendered with as="span", or any element with that id). */
  labelledBy: string;
  /** 'group' for several controls under one label (date parts); 'radiogroup' for radio buttons. */
  role?: 'group' | 'radiogroup';
}

/**
 * A field made of several controls under one label: date parts, a Yes / No radio group. Same
 * div.dv-field structure as Field, so it lines up inside FieldsGrid; put the controls in one child
 * (for dates: <div class="dv-dateparts">) so the row order stays label, hint, controls, message.
 */
export function FieldGroup({ labelledBy, role = 'group', className, ...rest }: FieldGroupProps) {
  return <div className={cx('dv-field', className)} role={role} aria-labelledby={labelledBy} {...noStyle(rest)} />;
}

/** The visible name of a FieldGroup: looks like a Label but is not tied to one control. */
export function GroupLabel({ className, ...rest }: Attrs<HTMLAttributes<HTMLSpanElement>> & { id: string }) {
  return <span className={cx('dv-label', className)} {...noStyle(rest)} />;
}

export interface LabelProps extends Attrs<LabelHTMLAttributes<HTMLLabelElement>> {
  /** id of the control this label names. Required: every label is tied to its input. */
  htmlFor: string;
}

export function Label({ className, ...rest }: LabelProps) {
  return <label className={cx('dv-label', className)} {...noStyle(rest)} />;
}

type ControlSize = 'md' | 'sm';

function inputClassName(size: ControlSize | undefined, latin: boolean | undefined, className?: string) {
  return cx('dv-input', size === 'sm' && 'dv-input--sm', latin && 'dv-input--latin', className);
}

export interface InputProps extends Omit<Attrs<InputHTMLAttributes<HTMLInputElement>>, 'size'> {
  size?: ControlSize;
  /** Passport-style value: Latin letters, left to right, upper case, in every language. */
  latin?: boolean;
  /** Sets aria-invalid="true" (red border). Pair with a FieldMessage tone="error" via aria-describedby. */
  invalid?: boolean;
}

export function Input({ size, latin, invalid, className, type = 'text', ...rest }: InputProps) {
  return <input type={type} className={inputClassName(size, latin, className)} aria-invalid={invalid ? 'true' : undefined} {...noStyle(rest)} />;
}

export interface SelectProps extends Omit<Attrs<SelectHTMLAttributes<HTMLSelectElement>>, 'size'> {
  size?: ControlSize;
  invalid?: boolean;
  /** Class for the wrapping span (for example a flex-basis). */
  wrapClassName?: string;
}

export function Select({ size, invalid, className, wrapClassName, children, ...rest }: SelectProps) {
  return (
    <span className={cx('dv-select', wrapClassName)}>
      <select className={inputClassName(size, false, className)} aria-invalid={invalid ? 'true' : undefined} {...noStyle(rest)}>
        {children}
      </select>
    </span>
  );
}

export interface TextareaProps extends Attrs<TextareaHTMLAttributes<HTMLTextAreaElement>> {
  size?: ControlSize;
  invalid?: boolean;
}

export function Textarea({ size, invalid, className, ...rest }: TextareaProps) {
  return <textarea className={inputClassName(size, false, className)} aria-invalid={invalid ? 'true' : undefined} {...noStyle(rest)} />;
}

export interface CheckboxProps extends Omit<Attrs<InputHTMLAttributes<HTMLInputElement>>, 'type' | 'size'> {
  /** The visible label; the input sits inside the <label>, so they are tied without an id. */
  children: ReactNode;
  size?: ControlSize;
  labelClassName?: string;
}

export function Checkbox({ children, size, labelClassName, ...rest }: CheckboxProps) {
  return (
    <label className={cx('dv-check', size === 'sm' && 'dv-check--sm', labelClassName)}>
      <input type="checkbox" {...noStyle(rest)} />
      <span>{children}</span>
    </label>
  );
}

export type FieldMessageTone = 'ok' | 'error' | 'hint';

export interface FieldMessageProps extends Attrs<HTMLAttributes<HTMLElement>> {
  tone: FieldMessageTone;
  /** Smaller text (back office). */
  size?: 'md' | 'xs';
  /** Announce immediately (role="alert"). Use for errors that appear without the user moving focus. */
  live?: boolean;
  children: ReactNode;
}

/**
 * Text tied to a control through the control's aria-describedby (give this an id).
 * 'hint' renders above the control (span.dv-hint); 'ok' and 'error' render below it with an icon.
 */
export function FieldMessage({ tone, size, live, className, children, ...rest }: FieldMessageProps) {
  if (tone === 'hint') {
    return (
      <span className={cx('dv-hint', size === 'xs' && 'dv-hint--xs', className)} {...noStyle(rest)}>
        {children}
      </span>
    );
  }
  return (
    <p className={cx('dv-msg', `dv-msg--${tone}`, size === 'xs' && 'dv-msg--xs', className)} role={live ? 'alert' : undefined} {...noStyle(rest)}>
      <Icon name={tone === 'ok' ? 'check' : 'alert'} />
      <span>{children}</span>
    </p>
  );
}

export interface InlineStatusProps extends Attrs<HTMLAttributes<HTMLSpanElement>> {
  tone: 'ok' | 'error' | 'muted';
  size?: 'md' | 'xs';
  children: ReactNode;
}

/** The same look as a field message, as an inline <span>: "Complete", "Matches scan", "Typed by traveler". */
export function InlineStatus({ tone, size, className, children, ...rest }: InlineStatusProps) {
  return (
    <span className={cx('dv-msg', `dv-msg--${tone}`, size === 'xs' && 'dv-msg--xs', className)} {...noStyle(rest)}>
      {tone === 'muted' ? null : <Icon name={tone === 'ok' ? 'check' : 'alert'} />}
      <span>{children}</span>
    </span>
  );
}

export interface FieldsetProps extends Attrs<FieldsetHTMLAttributes<HTMLFieldSetElement>> {
  legend: ReactNode;
  /** 'heading' is the 18px group title of the traveler form; 'label' looks like a field label. */
  legendStyle?: 'heading' | 'label';
}

export function Fieldset({ legend, legendStyle = 'heading', className, children, ...rest }: FieldsetProps) {
  return (
    <fieldset className={cx('dv-fieldset', className)} {...noStyle(rest)}>
      <legend className={legendStyle === 'heading' ? 'dv-legend' : 'dv-label'}>{legend}</legend>
      {children}
    </fieldset>
  );
}

export interface SearchInputProps extends Omit<InputProps, 'type'> {
  /** Class for the wrapping span. */
  wrapClassName?: string;
  icon?: IconName;
}

/** Search box with a leading icon. Give it an aria-label or tie a Label to its id. */
export function SearchInput({ wrapClassName, icon = 'search', size, ...rest }: SearchInputProps) {
  return (
    <span className={cx('dv-input-icon', wrapClassName)}>
      <Icon name={icon} size={size === 'sm' ? 'sm' : 'md'} />
      <Input type="search" size={size} autoComplete="off" spellCheck={false} {...noStyle(rest)} />
    </span>
  );
}

interface FieldShortcutBase {
  /** id of the control; the hint gets `${id}-hint` and the message `${id}-msg`. */
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  message?: { tone: 'ok' | 'error'; text: ReactNode };
  messageSize?: 'md' | 'xs';
}

function describedBy(id: string, hint: ReactNode, message: FieldShortcutBase['message'], extra?: string) {
  return cx(extra, hint ? `${id}-hint` : undefined, message ? `${id}-msg` : undefined) || undefined;
}

export type TextFieldProps = FieldShortcutBase & Omit<InputProps, 'id'>;

/**
 * Field + Label + hint + Input + message, with ids and aria-describedby wired the way the design has them.
 * Passport-style fields (`latin`) default to autoComplete="off"; for email, phone, name and address pass
 * the matching autoComplete token so browsers can fill them in.
 */
export function TextField({ id, label, hint, message, messageSize, invalid, ...input }: TextFieldProps) {
  return (
    <Field>
      <Label htmlFor={id}>{label}</Label>
      {hint ? <FieldMessage tone="hint" id={`${id}-hint`}>{hint}</FieldMessage> : null}
      <Input
        id={id}
        autoComplete={input.latin ? 'off' : undefined}
        {...noStyle(input)}
        invalid={invalid ?? message?.tone === 'error'}
        aria-describedby={describedBy(id, hint, message, input['aria-describedby'])}
      />
      {message ? <FieldMessage tone={message.tone} size={messageSize} id={`${id}-msg`}>{message.text}</FieldMessage> : null}
    </Field>
  );
}

export type SelectFieldProps = FieldShortcutBase & Omit<SelectProps, 'id'>;

export function SelectField({ id, label, hint, message, messageSize, invalid, children, ...select }: SelectFieldProps) {
  return (
    <Field>
      <Label htmlFor={id}>{label}</Label>
      {hint ? <FieldMessage tone="hint" id={`${id}-hint`}>{hint}</FieldMessage> : null}
      <Select
        id={id}
        {...noStyle(select)}
        invalid={invalid ?? message?.tone === 'error'}
        aria-describedby={describedBy(id, hint, message, select['aria-describedby'])}
      >
        {children}
      </Select>
      {message ? <FieldMessage tone={message.tone} size={messageSize} id={`${id}-msg`}>{message.text}</FieldMessage> : null}
    </Field>
  );
}

export type TextareaFieldProps = FieldShortcutBase & Omit<TextareaProps, 'id'>;

/** In the design the hint of a textarea sits under it (request-info dialog), so it renders after the control. */
export function TextareaField({ id, label, hint, message, messageSize, invalid, ...textarea }: TextareaFieldProps) {
  return (
    <Field>
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        {...noStyle(textarea)}
        invalid={invalid ?? message?.tone === 'error'}
        aria-describedby={describedBy(id, hint, message, textarea['aria-describedby'])}
      />
      {hint ? <FieldMessage tone="hint" size="xs" id={`${id}-hint`}>{hint}</FieldMessage> : null}
      {message ? <FieldMessage tone={message.tone} size={messageSize} id={`${id}-msg`}>{message.text}</FieldMessage> : null}
    </Field>
  );
}
