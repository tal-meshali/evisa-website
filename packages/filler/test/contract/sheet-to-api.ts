/**
 * Contract-test helper: build the mock's request body for one target step from an assist sheet.
 * Every value comes from the sheet (already in the target's format) or from a target constant.
 */
import {
  AGENCY_MAILBOX_KEY,
  isAutomatedStep,
  type AssistSheet,
  type AutomatedStep,
  type Target,
} from '../../src/index';

export interface BuiltBody {
  body: Record<string, any>;
  /** API name -> where the value came from. */
  sources: Record<string, string>;
  /** Target fields the sheet could not supply (no entry, empty, or a transform problem). */
  missing: string[];
}

export function stepOf(target: Target, key: string): AutomatedStep {
  const step = target.steps.find((s) => s.key === key);
  if (!step || !isAutomatedStep(step)) throw new Error(`Target ${target.id} has no automated step "${key}"`);
  return step;
}

function setPath(obj: Record<string, any>, dotted: string, value: unknown): void {
  const parts = dotted.split('.');
  let at = obj;
  for (const p of parts.slice(0, -1)) at = at[p] ??= {};
  at[parts.at(-1) as string] = value;
}

export function getPath(obj: any, dotted: string): unknown {
  return dotted.split('.').reduce((at, p) => (at == null ? undefined : at[p]), obj);
}

export function bodyFromSheet(
  sheet: AssistSheet,
  step: AutomatedStep,
  travelerIndex: number,
  ctx: { product: string },
  into: BuiltBody = { body: {}, sources: {}, missing: [] },
): BuiltBody {
  for (const f of step.fields) {
    if (!f.api) continue;
    if (f.key === AGENCY_MAILBOX_KEY) {
      if (!sheet.mailbox.address) into.missing.push(f.key);
      setPath(into.body, f.api, sheet.mailbox.address);
      into.sources[f.api] = 'sheet.mailbox';
      if (f.confirmApi) {
        setPath(into.body, f.confirmApi, sheet.mailbox.address);
        into.sources[f.confirmApi] = 'sheet.mailbox';
      }
      continue;
    }
    // Main entry of the field: in this traveler's section, or (trip-level, once-only pages) anywhere.
    let found;
    for (const page of sheet.pages)
      for (const section of page.sections)
        for (const e of section.entries)
          if (e.key === f.key && !e.again && (e.level === 'trip' || section.traveler?.index === travelerIndex)) found ??= { e, page };
    if (!found || found.e.empty || found.e.problem) {
      into.missing.push(f.key);
      continue;
    }
    setPath(into.body, f.api, found.e.value);
    into.sources[f.api] = `sheet: ${f.key} on "${found.page.name}" (${found.e.transform})`;
  }
  for (const c of step.constants) {
    if (!c.api) continue;
    const value = c.value ?? c.byProduct?.[ctx.product] ?? (sheet.travelers.length > 1 ? c.byTravelerCount?.many : c.byTravelerCount?.one);
    if (value === undefined) into.missing.push(`constant ${c.name}`);
    setPath(into.body, c.api, value);
    into.sources[c.api] = `target constant: ${c.reason}`;
  }
  return into;
}

/** Prints the findings of one contract test in a form that can be pasted into a report. */
export function reportFindings(title: string, lines: string[]): void {
  console.info(`\n[contract findings] ${title}\n${lines.map((l) => `  - ${l}`).join('\n')}\n`);
}
