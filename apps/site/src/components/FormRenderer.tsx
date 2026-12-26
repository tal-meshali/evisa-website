'use client';

/**
 * The config-driven form renderer (DESIGN section 4). One component renders any list of config fields:
 * trip fields, one traveler's fields, or the subset an info request names. A new country adds no component.
 *
 * - Validation is core's (`@evisa/core`), the same in the browser and on the server; this file adds no rule.
 * - Saving: on blur, one request in flight per form, with the per-traveler version; invalid values are
 *   saved too. The server is the only store: nothing goes to localStorage, sessionStorage or a URL.
 * - A version conflict reloads the server's answers and never overwrites in either direction silently.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { checkApplyWindow, checkPassportValidity, daysBetween, isFieldActive, isIsoDate, mrzNamesMayBeTruncated, type Answers, type AnswerValue, type RuleContext, type Td3Reading, type ValidationIssue } from '@evisa/core';
import type { PublicField, Timing } from '@evisa/countries/public';
import { Button, FieldMessage, Heading, Input, Select, Textarea } from '@evisa/ui';
import { hasUnsaved, registerScope, reportScope, type SavePhase } from '@/client/saveStore';
import type { CountryOption } from '@/lib/countryNames';
import { fieldId, fieldLabel, issueMessage, validateFields } from '@/lib/issues';
import { sameValues, type ReuseGroup, type ReuseOption } from '@/lib/reuse';
import { isWide } from '@/lib/sections';
import { useMessages } from '#use-messages';
import { DatePartsFields, joinDateParts, splitIsoDate, type DatePartsValue } from './DatePartsFields';
import { PassportScan, type PassportScanProps, type ScanApplyResult, type ScanRow } from './PassportScan';

export type SaveOutcome =
  | { ok: true; version: number; issues: ValidationIssue[]; savedAt: number }
  | { ok: false; code: 'version_conflict'; currentVersion: number }
  | { ok: false; code: 'signed_out' | 'not_editable' | 'not_found' | 'failed' };

export type ScanOutcome = { ok: true; version: number } | { ok: false; code: 'version_conflict' | 'unreadable' | 'signed_out' | 'not_editable' | 'failed' };

/** MRZ country codes that are not ISO 3166-1 alpha-3 (ICAO 9303 part 3). */
const MRZ_COUNTRY: Record<string, string> = { D: 'DEU' };

/**
 * Answers a passport's MRZ gives, by field key. Only keys the form has and only values its controls accept are
 * used by the caller. Issue date, place of birth and issuing authority are not in the MRZ.
 */
export function answersFromMrz(reading: Td3Reading): Record<string, string> {
  const m = reading.mrz;
  const country = (code: string) => MRZ_COUNTRY[code] ?? code;
  const out: Record<string, string> = {
    surname: m.surname,
    givenNames: m.givenNames,
    'passport.number': m.passportNumber,
    nationality: country(m.nationality),
    'passport.issuingCountry': country(m.issuingState),
  };
  if (m.dateOfBirth) out.dateOfBirth = m.dateOfBirth;
  if (m.expiryDate) out['passport.expiryDate'] = m.expiryDate;
  if (m.sex === 'M' || m.sex === 'F') out.sex = m.sex;
  // "P" alone (or "P<") is an ordinary passport; PD, PS, PO are diplomatic, service, official.
  if (m.documentType === 'P' || m.documentType === 'PP') out['passport.type'] = 'ordinary';
  return out;
}

export interface RendererSection {
  id: string;
  title?: string;
  intro?: string;
  fields: PublicField[];
}

export interface FormRendererProps {
  /** Application id, or "trip". Used in control ids and as the save scope. */
  scope: string;
  sections: RendererSection[];
  /** Every field of the country config (public projection): rules refer to other fields. */
  allFields: PublicField[];
  initialAnswers: Answers;
  initialVersion: number;
  /** Traveler forms: the order's trip answers and dates, for rules that look at them. */
  tripAnswers?: Answers;
  arrivalDate?: string | null;
  exitDate?: string | null;
  today: string;
  countryOptions: CountryOption[];
  headingLevel: 2 | 3;
  /** Show every error at once (after Continue was refused). */
  showAllErrors?: boolean;
  /** Messages the server computed for a posted form (step one, before an order exists). */
  serverErrors?: Record<string, string>;
  /** Absent before an order exists: nothing is saved until Continue. */
  save?: (changes: Answers, expectedVersion: number) => Promise<SaveOutcome>;
  reload?: () => Promise<{ answers: Answers; version: number } | null>;
  /** Trip form: the apply-window message under the arrival date and the stay check under the exit date. */
  trip?: { dateKeys: { arrival: string; exit: string }; timing: Timing; stayDays: number };
  /** Traveler form: the passport-validity message under the expiry date. */
  passport?: { timing: Timing; country: string };
  /** autocomplete="tel" only for the first traveler. */
  firstTraveler?: boolean;
  supportEmail: string;
  /** Rendered inside the first section's grid, before its fields (the read-only rows of the Trip step). */
  lead?: ReactNode;
  /** Hints with markup (links) that replace a field's plain config hint, by field key. */
  richHints?: Record<string, ReactNode>;
  /**
   * Fields not to render (religion / health answers before the traveler's consent, Tal's decision A): the
   * first active one is replaced by `node` (the notice and its box), the others are left out. A field that is
   * not rendered is never sent. `before`: shown above the first of `keys` when they are rendered.
   */
  gate?: { keys: readonly string[]; node?: ReactNode; before?: ReactNode };
  /** Traveler form: answers of the order's other travelers that may be copied into this one (lib/reuse.ts). */
  reuse?: readonly ReuseGroup[];
  /** Traveler form: "Fill in from a passport photo". Saves the MRZ lines read in the browser. */
  scanPassport?: (lines: string[], expectedVersion: number) => Promise<ScanOutcome>;
  /** Where a scanned photo is kept as the passport page (the country's passportPage document). */
  scanPassportPage?: PassportScanProps['passportPage'];
}

/** Passport fields the MRZ does not hold: named on the scan's confirm step so the traveler types them. */
const NOT_IN_MRZ = ['passport.issueDate', 'passport.issuingAuthority', 'placeOfBirth', 'countryOfBirth'];

const EMAIL_FIXES: Record<string, string> = { 'gmial.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmai.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com', 'walla.co': 'walla.co.il' };
const RETRY_MS = [2000, 5000, 15000];

const toText = (v: AnswerValue | undefined): string => (v === null || v === undefined ? '' : String(v));
function toAnswer(field: PublicField, raw: string): AnswerValue {
  const text = raw.trim();
  if (text === '') return null;
  if (field.type === 'boolean') return text === 'true';
  if (field.type === 'number') return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : text;
  return text;
}
const same = (a: AnswerValue | undefined, b: AnswerValue | undefined) => (a ?? null) === (b ?? null);

interface Note {
  tone: 'ok' | 'error' | 'info';
  text: string;
}

export function FormRenderer(props: FormRendererProps) {
  const m = useMessages();
  const { t, formatDate, loc, plural } = m;
  const { scope, sections, allFields, save, reload, today, trip, passport } = props;
  const fields = useMemo(() => sections.flatMap((s) => s.fields), [sections]);
  const byKey = useMemo(() => new Map(fields.map((f) => [f.key, f])), [fields]);

  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.key, toText(props.initialAnswers[f.key])])));
  const [dateParts, setDateParts] = useState<Record<string, DatePartsValue>>(() =>
    Object.fromEntries(fields.filter((f) => f.type === 'date').map((f) => [f.key, splitIsoDate(toText(props.initialAnswers[f.key]))])),
  );
  const [errors, setErrors] = useState<Record<string, string | null>>(() => ({ ...(props.serverErrors ?? {}) }));
  const [notes, setNotes] = useState<Record<string, Note | null>>({});
  const [conflicts, setConflicts] = useState<Record<string, AnswerValue>>({});
  const [suggestion, setSuggestion] = useState<string | null>(null);
  /** Fields filled from a passport scan, with the value filled in: the mark stays while the value is unchanged. */
  const [scanned, setScanned] = useState<Record<string, { value: string; name: boolean }>>({});

  /** The "use another traveler's" box that has the focus: it stays until the focus leaves, even when used up. */
  const [reuseFocus, setReuseFocus] = useState<string | null>(null);

  // Mutable save machinery (not render state).
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const confirmed = useRef<Answers>({ ...props.initialAnswers });
  const version = useRef(props.initialVersion);
  const inFlight = useRef<Promise<boolean> | null>(null);
  const failures = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phase = useRef<SavePhase>('idle');
  const savedAt = useRef<number | null>(null);
  const conflictsRef = useRef(conflicts);
  conflictsRef.current = conflicts;
  const live = useRef<string | null>(null);

  const answersOf = useCallback(
    (source: Record<string, string>): Answers => {
      const out: Answers = { ...confirmed.current };
      for (const f of fields) out[f.key] = toAnswer(f, source[f.key] ?? '');
      return out;
    },
    [fields],
  );
  const contextOf = useCallback(
    (source: Record<string, string>): RuleContext => {
      const answers = answersOf(source);
      if (trip) {
        return { today, answers, tripAnswers: answers, arrivalDate: toText(answers[trip.dateKeys.arrival]) || undefined, exitDate: toText(answers[trip.dateKeys.exit]) || undefined };
      }
      return { today, answers, tripAnswers: props.tripAnswers ?? {}, arrivalDate: props.arrivalDate ?? undefined, exitDate: props.exitDate ?? undefined };
    },
    [answersOf, trip, today, props.tripAnswers, props.arrivalDate, props.exitDate],
  );
  const messageFor = useCallback(
    (key: string, source: Record<string, string>): string | null => {
      const field = byKey.get(key);
      if (!field) return null;
      return validateFields(m, allFields, [field], contextOf(source), { supportEmail: props.supportEmail })[0]?.message ?? null;
    },
    [m, allFields, byKey, contextOf, props.supportEmail],
  );

  const dirtyKeys = useCallback((): string[] => fields.filter((f) => !(f.key in conflictsRef.current) && !same(toAnswer(f, valuesRef.current[f.key] ?? ''), confirmed.current[f.key])).map((f) => f.key), [fields]);

  const report = useCallback(
    (next?: SavePhase) => {
      if (next) phase.current = next;
      if (Object.keys(conflictsRef.current).length > 0) phase.current = 'conflict';
      reportScope(scope, { phase: phase.current, savedAt: savedAt.current, dirty: save ? dirtyKeys().length > 0 : false });
    },
    [scope, save, dirtyKeys],
  );

  const applyServerIssues = useCallback(
    (keys: string[], issues: ValidationIssue[]) => {
      setErrors((prev) => {
        const next = { ...prev };
        for (const key of keys) {
          const field = byKey.get(key);
          const issue = issues.find((i) => i.fieldKey === key);
          // An empty required field that was just cleared is not shouted at until Continue.
          next[key] = field && issue && issue.rule !== 'required' ? issueMessage(m, issue, field, allFields, { supportEmail: props.supportEmail }) : issue && prev[key] ? prev[key] : null;
        }
        return next;
      });
    },
    [m, allFields, byKey, props.supportEmail],
  );

  /** Sends the dirty keys. Resolves true when nothing is left unsaved. */
  const send = useCallback((): Promise<boolean> => {
    if (!save) return Promise.resolve(true);
    if (inFlight.current) return inFlight.current;
    const keys = dirtyKeys();
    if (keys.length === 0) return Promise.resolve(Object.keys(conflictsRef.current).length === 0);
    const changes: Answers = {};
    for (const key of keys) changes[key] = toAnswer(byKey.get(key)!, valuesRef.current[key] ?? '');
    const wasFailing = failures.current > 0;
    report('saving');
    const run = (async (): Promise<boolean> => {
      let outcome: SaveOutcome;
      try {
        outcome = await save(changes, version.current);
      } catch {
        outcome = { ok: false, code: 'failed' };
      }
      inFlight.current = null;
      if (outcome.ok) {
        version.current = outcome.version;
        Object.assign(confirmed.current, changes);
        savedAt.current = outcome.savedAt;
        failures.current = 0;
        applyServerIssues(keys, outcome.issues);
        report(wasFailing ? 'recovered' : 'saved');
        return dirtyKeys().length > 0 ? send() : true;
      }
      if (outcome.code === 'version_conflict' && reload) {
        const fresh = await reload().catch(() => null);
        if (!fresh) {
          report('failed');
          return false;
        }
        const found: Record<string, AnswerValue> = {};
        const updated: string[] = [];
        for (const f of fields) {
          const theirs = fresh.answers[f.key] ?? null;
          const base = confirmed.current[f.key] ?? null;
          const mine = toAnswer(f, valuesRef.current[f.key] ?? '');
          if (same(theirs, base)) continue; // not changed elsewhere
          if (same(theirs, mine)) continue; // changed elsewhere to the same answer
          if (keys.includes(f.key)) found[f.key] = theirs;
          else updated.push(f.key); // changed elsewhere, not being edited here: update in place
        }
        version.current = fresh.version;
        for (const f of fields) if (!(f.key in found)) confirmed.current[f.key] = fresh.answers[f.key] ?? null;
        if (updated.length > 0) {
          setValues((prev) => ({ ...prev, ...Object.fromEntries(updated.map((k) => [k, toText(fresh.answers[k])])) }));
          setDateParts((prev) => ({ ...prev, ...Object.fromEntries(updated.filter((k) => byKey.get(k)?.type === 'date').map((k) => [k, splitIsoDate(toText(fresh.answers[k]))])) }));
          setNotes((prev) => ({ ...prev, ...Object.fromEntries(updated.map((k) => [k, { tone: 'info', text: t('conflict.updated') } as Note])) }));
          for (const k of updated) valuesRef.current = { ...valuesRef.current, [k]: toText(fresh.answers[k]) };
        }
        if (Object.keys(found).length > 0) {
          conflictsRef.current = { ...conflictsRef.current, ...found };
          setConflicts(conflictsRef.current);
          live.current = Object.keys(found)[0]!;
        }
        report('saved');
        // Keys without a real conflict go again with the new version, silently.
        return dirtyKeys().length > 0 ? send() : Object.keys(conflictsRef.current).length === 0;
      }
      if (outcome.code === 'signed_out') {
        report('signedOut');
        return false;
      }
      failures.current += 1;
      report('failed');
      const wait = RETRY_MS[failures.current - 1];
      if (wait && outcome.code === 'failed') {
        if (retryTimer.current) clearTimeout(retryTimer.current);
        retryTimer.current = setTimeout(() => void send(), wait);
      }
      return false;
    })();
    inFlight.current = run;
    return run;
  }, [save, reload, dirtyKeys, byKey, fields, report, applyServerIssues, t]);

  // Register with the page: Continue flushes through this, "Try again" retries.
  useEffect(() => {
    if (!save) return;
    report();
    return registerScope(
      scope,
      async () => {
        const ok = await send();
        return ok && dirtyKeys().length === 0;
      },
      () => {
        failures.current = 0;
        void send();
      },
    );
  }, [scope, save, send, report, dirtyKeys]);

  // Flush when the tab is hidden; warn before leaving with unsaved answers; flush before following a link.
  useEffect(() => {
    if (!save) return;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') void send();
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (dirtyKeys().length > 0 || inFlight.current) event.preventDefault();
    };
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || anchor.target === '_blank') return;
      if (anchor.origin !== window.location.origin || (anchor.pathname === window.location.pathname && anchor.search === window.location.search)) return;
      if (!hasUnsaved() && dirtyKeys().length === 0) return;
      event.preventDefault();
      void send().then(() => {
        window.location.assign(anchor.href);
      });
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
      if (retryTimer.current) clearTimeout(retryTimer.current);
    };
  }, [save, send, dirtyKeys]);

  // After Continue was refused the server asks for every error at once.
  useEffect(() => {
    if (!props.showAllErrors) return;
    const ctx = contextOf(valuesRef.current);
    const found = validateFields(m, allFields, fields, ctx, { supportEmail: props.supportEmail });
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(found.map((e) => [e.key, e.message])) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.showAllErrors]);

  // The language was switched while the form is open: what was typed stays, the messages on screen change language.
  const shownIn = useRef(m.locale);
  useEffect(() => {
    if (shownIn.current === m.locale) return;
    shownIn.current = m.locale;
    setErrors((prev) => Object.fromEntries(Object.entries(prev).map(([key, text]) => [key, text ? messageFor(key, valuesRef.current) : null])));
    setNotes({});
  }, [m.locale, messageFor]);

  const setValue = (key: string, raw: string) => {
    const next = { ...valuesRef.current, [key]: raw };
    valuesRef.current = next;
    setValues(next);
    setNotes((prev) => (prev[key] ? { ...prev, [key]: null } : prev));
    // A field that is showing an error is re-checked on each input; the error goes the moment the value passes.
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: messageFor(key, next) }));
  };

  /** Leaving a field: client rules run when there is a value, and the value is sent either way. */
  const commit = (key: string, raw?: string) => {
    const source = raw === undefined ? valuesRef.current : { ...valuesRef.current, [key]: raw };
    if (raw !== undefined) {
      valuesRef.current = source;
      setValues(source);
    }
    const hasValue = (source[key] ?? '').trim() !== '';
    live.current = key;
    setErrors((prev) => ({ ...prev, [key]: hasValue || prev[key] ? messageFor(key, source) : null }));
    if (key === 'email' && !save) {
      const domain = (source[key] ?? '').split('@')[1]?.toLowerCase();
      const fix = domain ? EMAIL_FIXES[domain] : undefined;
      setSuggestion(fix ? `${(source[key] ?? '').split('@')[0]}@${fix}` : null);
    }
    report();
    void send();
  };

  /** The [key, value] pairs a reading would fill: fields this form shows, values their controls accept. */
  const scanCandidates = (reading: Td3Reading): [string, string][] => {
    const ctx = contextOf(valuesRef.current);
    const accepts = (field: PublicField, value: string) =>
      field.type === 'country' ? props.countryOptions.some((c) => c.code === value) : field.type === 'select' ? !!field.options?.some((o) => o.value === value) : value !== '';
    return Object.entries(answersFromMrz(reading)).filter(([key, value]) => {
      const field = byKey.get(key);
      return !!field && !(key in conflictsRef.current) && isFieldActive(field as never, ctx) && accepts(field, value);
    });
  };

  const describeScan = (reading: Td3Reading): { rows: ScanRow[]; missing: string[] } => {
    const ctx = contextOf(valuesRef.current);
    const rows = scanCandidates(reading).map(([key, value]): ScanRow => {
      const field = byKey.get(key)!;
      const typed = toAnswer(field, valuesRef.current[key] ?? '');
      return { key, label: fieldLabel(m, field), value: display(field, value), replaces: typed !== null && !same(typed, toAnswer(field, value)) ? display(field, typed) : undefined };
    });
    const missing = NOT_IN_MRZ.map((k) => byKey.get(k)).filter((f): f is PublicField => !!f && isFieldActive(f as never, ctx)).map((f) => fieldLabel(m, f));
    return { rows, missing };
  };

  /**
   * A passport was read: save the MRZ lines (after any pending answers, so the version is current), then fill the
   * fields it gives and save them like typed answers. Fields the traveler typed differently are replaced: the scan
   * passed every check digit, and each filled field is marked for the traveler to check.
   */
  const applyScan = async (reading: Td3Reading): Promise<ScanApplyResult> => {
    const scanPassport = props.scanPassport;
    if (!scanPassport) return { ok: false, error: 'failed' };
    await send();
    let outcome = await scanPassport(reading.lines, version.current).catch((): ScanOutcome => ({ ok: false, code: 'failed' }));
    if (!outcome.ok && outcome.code === 'version_conflict' && reload) {
      const fresh = await reload().catch(() => null);
      if (fresh) {
        version.current = fresh.version;
        outcome = await scanPassport(reading.lines, version.current).catch((): ScanOutcome => ({ ok: false, code: 'failed' }));
      }
    }
    if (!outcome.ok) return { ok: false, error: outcome.code === 'not_editable' ? 'notEditable' : outcome.code === 'signed_out' ? 'signedOut' : 'failed' };
    version.current = outcome.version;

    const found = scanCandidates(reading);
    if (found.length === 0) return { ok: true, filled: 0 };
    const next = { ...valuesRef.current, ...Object.fromEntries(found) };
    valuesRef.current = next;
    setValues(next);
    setDateParts((prev) => ({ ...prev, ...Object.fromEntries(found.filter(([k]) => byKey.get(k)?.type === 'date').map(([k, v]) => [k, splitIsoDate(v)])) }));
    const cut = mrzNamesMayBeTruncated(reading.lines[0]);
    setScanned(Object.fromEntries(found.map(([k, v]) => [k, { value: v, name: cut && (k === 'surname' || k === 'givenNames') }])));
    setNotes((prev) => ({ ...prev, ...Object.fromEntries(found.map(([k]) => [k, null])) }));
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(found.map(([k]) => [k, messageFor(k, next)])) }));
    report();
    await send();
    return { ok: true, filled: found.length };
  };

  /** Copies another traveler's answer: every field of the group at once, then checked and saved like typed answers. */
  const applyReuse = (group: ReuseGroup, option: ReuseOption) => {
    const next = { ...valuesRef.current, ...Object.fromEntries(group.keys.map((k) => [k, toText(option.values[k])])) };
    valuesRef.current = next;
    setValues(next);
    setDateParts((prev) => ({ ...prev, ...Object.fromEntries(group.keys.filter((k) => byKey.get(k)?.type === 'date').map((k) => [k, splitIsoDate(next[k]!)])) }));
    setNotes((prev) => ({ ...prev, ...Object.fromEntries(group.keys.map((k) => [k, null])) }));
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(group.keys.map((k) => [k, messageFor(k, next)])) }));
    report();
    void send();
  };

  const resolveConflict = (key: string, choice: 'mine' | 'theirs') => {
    const theirs = conflictsRef.current[key] ?? null;
    const rest = { ...conflictsRef.current };
    delete rest[key];
    confirmed.current[key] = theirs;
    conflictsRef.current = rest;
    setConflicts(rest);
    if (choice === 'theirs') {
      const next = { ...valuesRef.current, [key]: toText(theirs) };
      valuesRef.current = next;
      setValues(next);
      if (byKey.get(key)?.type === 'date') setDateParts((prev) => ({ ...prev, [key]: splitIsoDate(toText(theirs)) }));
    }
    phase.current = 'saved';
    report();
    void send();
  };

  const display = (field: PublicField, value: AnswerValue): string => {
    if (value === null) return '';
    if (field.type === 'date' && typeof value === 'string') return formatDate(value);
    if (field.type === 'boolean') return value ? t('form.yes') : t('form.no');
    if (field.type === 'select') return loc(field.options?.find((o) => o.value === value)?.label) || String(value);
    if (field.type === 'country') return props.countryOptions.find((c) => c.code === value)?.name ?? String(value);
    return String(value);
  };

  /** Messages that are not rule failures: the apply window, the stay length, passport validity. */
  const extra = (field: PublicField): Note | null => {
    const value = values[field.key] ?? '';
    if (trip && field.key === trip.dateKeys.arrival && isIsoDate(value)) {
      const w = checkApplyWindow(trip.timing, value, today);
      if (w.state === 'open') return { tone: 'ok', text: t('trip.window.ok', { applyBy: formatDate(w.lastSafeApplyDate) }) };
      if (w.state === 'too_early') return { tone: 'info', text: t('trip.window.early', { opensOn: formatDate(w.earliestApplyDate) }) };
      return { tone: 'error', text: t('trip.window.late', { applyBy: formatDate(w.lastSafeApplyDate) }) };
    }
    if (trip && field.key === trip.dateKeys.exit && isIsoDate(value)) {
      const arrival = values[trip.dateKeys.arrival] ?? '';
      if (isIsoDate(arrival) && value >= arrival) {
        const nights = daysBetween(arrival, value);
        if (nights > trip.stayDays) return { tone: 'error', text: t('trip.stay.tooLong', { days: trip.stayDays, actual: plural('time.days', nights) }) };
      }
    }
    if (passport && field.key === 'passport.expiryDate' && isIsoDate(value) && props.arrivalDate) {
      const v = checkPassportValidity(passport.timing, { passportExpiry: value, arrivalDate: props.arrivalDate, exitDate: props.exitDate });
      if (v.ok) return { tone: 'ok', text: t('rule.passportValidity.ok') };
      if (v.reason === 'expires_too_soon') return { tone: 'error', text: t('rule.passportValidity', { country: passport.country, date: formatDate(v.requiredUntil) }) };
    }
    return null;
  };

  const ctxNow = contextOf(values);
  const gated = props.gate ? fields.filter((f) => props.gate!.keys.includes(f.key) && isFieldActive(f as never, ctxNow)) : [];
  const firstGated = gated[0]?.key;

  /** The box before a group's first shown field. None when nothing differs from the form or a conflict is open. */
  const renderReuse = (field: PublicField): ReactNode => {
    const group = props.reuse?.find((g) => g.keys.includes(field.key));
    if (!group || group.keys.find((k) => byKey.has(k) && isFieldActive(byKey.get(k) as never, ctxNow)) !== field.key) return null;
    if (group.keys.some((k) => !byKey.has(k) || k in conflicts || props.gate?.keys.includes(k))) return null;
    const chosen = group.options.findIndex((o) => sameValues(group.keys, o.values, ctxNow.answers));
    if (group.options.length === 1 && chosen === 0 && reuseFocus !== group.id) return null;
    const id = `reuse-${scope}-${group.id}`;
    const text = (o: ReuseOption) => {
      // The one-line address repeats its parts: shown only where a country asks for nothing else.
      const filled = group.keys.filter((k) => o.values[k] !== null);
      const value = (filled.length > 1 ? filled.filter((k) => k !== 'homeAddress') : filled).map((k) => display(byKey.get(k)!, o.values[k]!)).join(', ');
      return t('travelers.reuse.option', { name: o.names.length > 1 ? plural('travelers.reuse.names', o.names.length - 1, { name: o.names[0]! }) : o.names[0]!, value });
    };
    return (
      <div key={id} className={group.keys.length > 1 || isWide(field) ? 'dv-field site-field-wide' : 'dv-field'} data-reuse={group.id}>
        <label className="dv-label" htmlFor={id}>
          {t(`travelers.reuse.${group.id}`)}
        </label>
        <Select
          id={id}
          value={chosen < 0 ? '' : String(chosen)}
          onFocus={() => setReuseFocus(group.id)}
          onBlur={() => setReuseFocus(null)}
          onChange={(e) => {
            const option = group.options[Number(e.target.value)];
            if (e.target.value !== '' && option) applyReuse(group, option);
          }}
        >
          <option value="">{t('form.select.prompt')}</option>
          {group.options.map((o, i) => (
            <option key={i} value={String(i)}>
              {text(o)}
            </option>
          ))}
        </Select>
        <p className="dv-msg dv-msg--muted" role="status">
          {chosen >= 0 ? <span>{t('travelers.reuse.done')}</span> : null}
        </p>
      </div>
    );
  };

  const renderField = (field: PublicField): ReactNode => {
    if (!isFieldActive(field as never, ctxNow)) return null;
    const box = renderReuse(field);
    if (box) return [box, renderOne(field)];
    if (props.gate?.node && gated.some((f) => f.key === field.key)) {
      return field.key === firstGated ? <div key={field.key} className="site-field-wide">{props.gate.node}</div> : null;
    }
    if (props.gate?.before && field.key === firstGated) return [<div key={`${field.key}-before`} className="site-field-wide">{props.gate.before}</div>, renderOne(field)];
    return renderOne(field);
  };

  const renderOne = (field: PublicField) => {
    const id = fieldId(scope, field.key);
    const value = values[field.key] ?? '';
    const error = errors[field.key] ?? null;
    const conflict = field.key in conflicts ? conflicts[field.key]! : undefined;
    const scan = scanned[field.key]?.value === value ? scanned[field.key] : undefined;
    const note = error ? null : (notes[field.key] ?? extra(field));
    const extraError = !error && note?.tone === 'error';
    const richHint = props.richHints?.[field.key];
    const hint: ReactNode = richHint ?? loc(field.hint);
    const label = field.required ? fieldLabel(m, field) : t('form.optional', { label: fieldLabel(m, field) });
    const describedBy = [hint ? `${id}-hint` : null, scan ? `${id}-scan` : null, error || note || conflict !== undefined ? `${id}-msg` : null].filter(Boolean).join(' ') || undefined;
    const invalid = !!error || extraError;
    const common = { id, name: field.key, 'aria-describedby': describedBy, 'aria-required': field.required || undefined, invalid };
    const wide = isWide(field);
    const grouped = field.type === 'date' || field.type === 'boolean';
    const onGroupBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
      if (field.type !== 'date') return;
      const result = joinDateParts(dateParts[field.key] ?? { day: '', month: '', year: '' });
      if (result.state === 'ok') return commit(field.key, result.iso);
      if (result.state === 'empty') return commit(field.key, '');
      live.current = field.key;
      // One or two parts, or an impossible date: say so and save nothing.
      setErrors((prev) => ({ ...prev, [field.key]: t(result.state === 'incomplete' ? 'form.date.incomplete' : result.state === 'yearDigits' ? 'form.date.yearDigits' : 'form.date.invalid') }));
    };

    let control: ReactNode;
    switch (field.type) {
      case 'date':
        control = (
          <>
            <DatePartsFields
              id={id}
              name={field.key}
              value={dateParts[field.key] ?? { day: '', month: '', year: '' }}
              invalid={invalid}
              onPart={(part, v) => {
                setDateParts((prev) => ({ ...prev, [field.key]: { ...(prev[field.key] ?? { day: '', month: '', year: '' }), [part]: v } }));
                if (errors[field.key]) setErrors((prev) => ({ ...prev, [field.key]: null }));
              }}
            />
            <input type="hidden" name={field.key} value={value} />
          </>
        );
        break;
      case 'boolean':
        control = (
          <div className="site-radio-row">
            {(['true', 'false'] as const).map((option) => (
              <label key={option} className="dv-check">
                <input type="radio" name={field.key} id={`${id}-${option}`} value={option} checked={value === option} onChange={() => commit(field.key, option)} aria-describedby={describedBy} />
                <span>{t(option === 'true' ? 'form.yes' : 'form.no')}</span>
              </label>
            ))}
          </div>
        );
        break;
      case 'select':
      case 'country': {
        const options = field.type === 'country' ? props.countryOptions.map((c) => ({ value: c.code, label: c.name })) : (field.options ?? []).map((o) => ({ value: o.value, label: loc(o.label) }));
        control = (
          <Select {...common} value={value} onChange={(e) => commit(field.key, e.target.value)}>
            <option value="" disabled={field.required && value !== ''}>
              {t('form.select.prompt')}
            </option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        );
        break;
      }
      case 'textarea': {
        const max = field.rules?.find((r) => r.name === 'maxLength')?.params?.max;
        const left = typeof max === 'number' ? max - value.length : null;
        control = (
          <>
            <Textarea {...common} rows={4} dir="auto" value={value} onChange={(e) => setValue(field.key, e.target.value)} onBlur={() => commit(field.key)} />
            {left !== null && left < 20 && left >= 0 ? <span className="dv-hint">{plural('form.textarea.count', left)}</span> : null}
          </>
        );
        break;
      }
      default: {
        const latin = field.type === 'latinText' || field.type === 'phone' || field.type === 'number' || field.key === 'passport.number';
        control = (
          <Input
            {...common}
            type={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
            latin={latin}
            dir={field.type === 'text' && !latin ? 'auto' : 'ltr'}
            inputMode={field.type === 'phone' ? 'tel' : field.type === 'email' ? 'email' : field.type === 'number' ? 'numeric' : undefined}
            autoComplete={field.type === 'email' ? 'email' : field.type === 'phone' && props.firstTraveler ? 'tel' : 'off'}
            autoCapitalize={field.type === 'email' ? 'none' : field.key === 'passport.number' ? 'characters' : field.type === 'latinText' ? 'words' : undefined}
            autoCorrect="off"
            spellCheck={false}
            placeholder={field.type === 'phone' ? t('form.phone.placeholder') : undefined}
            value={value}
            onChange={(e) => setValue(field.key, e.target.value)}
            onBlur={() => commit(field.key)}
          />
        );
      }
    }

    const message =
      conflict !== undefined ? (
        <div id={`${id}-msg`} className="dv-msg dv-msg--error site-conflict" role="alert">
          <span>{t('conflict.field', { value: display(field, conflict) })}</span>
          <Button variant="secondary" size="sm" tap onClick={() => resolveConflict(field.key, 'mine')}>
            {t('conflict.keepMine')}
          </Button>
          <Button variant="secondary" size="sm" tap onClick={() => resolveConflict(field.key, 'theirs')}>
            {t('conflict.useOther')}
          </Button>
        </div>
      ) : error ? (
        <FieldMessage tone="error" id={`${id}-msg`} live={live.current === field.key}>
          {error}
        </FieldMessage>
      ) : note ? (
        note.tone === 'info' ? (
          <p className="dv-msg dv-msg--muted" id={`${id}-msg`}>
            <span>{note.text}</span>
          </p>
        ) : (
          <FieldMessage tone={note.tone} id={`${id}-msg`}>
            {note.text}
          </FieldMessage>
        )
      ) : null;

    return (
      <div
        key={field.key}
        className={[wide ? 'dv-field site-field-wide' : 'dv-field', scan ? 'site-field--scanned' : null].filter(Boolean).join(' ')}
        role={grouped ? (field.type === 'boolean' ? 'radiogroup' : 'group') : undefined}
        aria-labelledby={grouped ? `${id}-label` : undefined}
        aria-describedby={grouped ? describedBy : undefined}
        onBlur={grouped ? onGroupBlur : undefined}
        data-field={field.key}
      >
        {grouped ? (
          <span className="dv-label" id={`${id}-label`}>
            {label}
          </span>
        ) : (
          <label className="dv-label" htmlFor={id}>
            {label}
          </label>
        )}
        {/* The scan mark shares the hint's row: the field grid has one row each for label, hint, control, message. */}
        {hint || scan ? (
          <span className="dv-hint">
            {hint ? <span id={`${id}-hint`}>{hint}</span> : null}
            {scan ? (
              <span className="site-scan-mark" id={`${id}-scan`}>
                {t(scan.name ? 'scan.field.name' : 'scan.field.read')}
              </span>
            ) : null}
          </span>
        ) : null}
        {control}
        {message}
        {field.key === 'email' && suggestion && !error ? (
          <p className="dv-msg site-conflict">
            <span>{t('trip.email.suggest', { suggestion })}</span>
            <Button
              variant="secondary"
              size="sm"
              tap
              onClick={() => {
                setValue('email', suggestion);
                setSuggestion(null);
              }}
            >
              {t('trip.email.suggest.use', { suggestion })}
            </Button>
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <>
      {sections.map((section, index) => (
        <section key={section.id} className="dv-stack" aria-labelledby={section.title ? `${scope}-${section.id}-title` : undefined}>
          {section.title ? (
            <Heading level={props.headingLevel} look={3} id={`${scope}-${section.id}-title`}>
              {section.title}
            </Heading>
          ) : null}
          {section.intro ? <p className="dv-text-sm dv-muted">{section.intro}</p> : null}
          <div className="dv-fields dv-fields--flush">
            {index === 0 && props.scanPassport && sections.some((sec) => sec.fields.some((f) => f.key === 'passport.number')) ? <PassportScan id={`scan-${scope}`} describe={describeScan} apply={applyScan} passportPage={props.scanPassportPage} /> : null}
            {index === 0 ? props.lead : null}
            {section.fields.map(renderField)}
          </div>
        </section>
      ))}
    </>
  );
}
