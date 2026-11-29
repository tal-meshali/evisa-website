/**
 * Target against config: is the target consistent with the country config, and where does the target
 * (in this release: a mock) differ from what the config maps? Pure functions.
 */
import { AUTOMATABLE_STEP_KINDS, HAND_STEP_KINDS, type OfferedCountry } from '@evisa/countries';
import type { MappingOverride } from './assist-sheet';
import { AGENCY_MAILBOX_KEY, isAutomatedStep, type AutomatedStep, type Target } from './target-schema';

const automated = (t: Target): AutomatedStep[] => t.steps.filter(isAutomatedStep);

/**
 * The overrides to pass to `buildAssistSheet(config, data, { overrides })` so the sheet comes out in this
 * target's format. Throws when two steps of the target want different formats for the same field.
 */
export function targetOverrides(target: Target): Record<string, MappingOverride> {
  const out: Record<string, MappingOverride> = {};
  for (const step of automated(target))
    for (const f of step.fields) {
      if (!f.override) continue;
      const before = out[f.key];
      if (before && JSON.stringify(before) !== JSON.stringify(f.override))
        throw new Error(`Target "${target.id}": field "${f.key}" has two different overrides`);
      out[f.key] = f.override;
    }
  return out;
}

/**
 * Rules a target must keep with its config. An empty list means consistent; every entry is a hard error.
 *
 *  - Every automated step names a config portal step (`configStep`) that exists, is not done by hand and
 *    is of an automatable kind (`fill`, `upload`, `navigate`).
 *  - A hand-off that names a config step has that step's kind.
 *  - A `checkbox` field is allowed only for a config field of type `boolean`.
 *  - Fields, products and documents must exist in the config.
 *  - LIVE targets: every hand-kind step of the config is modelled by a hand-off with the same key and kind,
 *    in config order. (For a mock this is only a `handStepNotInTarget` finding of `mappingFindings`.)
 */
export function checkTargetAgainstConfig(target: Target, config: OfferedCountry): string[] {
  const issues: string[] = [];
  if (target.country !== config.code) issues.push(`Target is for ${target.country}, config is ${config.code}`);
  const hand = new Set<string>(HAND_STEP_KINDS);
  const automatable = new Set<string>(AUTOMATABLE_STEP_KINDS);
  const fields = new Map(config.fields.map((f) => [f.key, f]));
  const products = new Set(config.products.map((p) => p.code));
  const sent = new Set(config.documents.filter((d) => d.sentToGovernment).map((d) => d.kind));
  let overrides: Record<string, MappingOverride> = {};
  try {
    overrides = targetOverrides(target);
  } catch (e) {
    issues.push((e as Error).message);
  }

  for (const step of target.steps) {
    if (isAutomatedStep(step) && !step.configStep)
      issues.push(`Step "${step.key}" is automated but names no config portal step`);
    const cs = step.configStep ? config.portal.steps.find((s) => s.key === step.configStep) : undefined;
    if (step.configStep && !cs) issues.push(`Step "${step.key}": the config has no portal step "${step.configStep}"`);
    if (cs && isAutomatedStep(step) && (cs.byHand || hand.has(cs.kind)))
      issues.push(`Step "${step.key}" is automated but the config's step "${cs.key}" is done by hand`);
    else if (cs && isAutomatedStep(step) && !automatable.has(cs.kind))
      issues.push(`Step "${step.key}" is automated but the config's step "${cs.key}" is of kind ${cs.kind}, which is not automatable`);
    if (cs && !isAutomatedStep(step) && cs.kind !== step.kind)
      issues.push(`Step "${step.key}" is a ${step.kind} hand-off but the config's step "${cs.key}" is ${cs.kind}`);
    if (!isAutomatedStep(step)) continue;
    for (const f of step.fields) {
      if (f.key === AGENCY_MAILBOX_KEY) continue;
      const field = fields.get(f.key);
      if (!field) issues.push(`Step "${step.key}": the config has no field "${f.key}"`);
      else if (f.control === 'checkbox' && field.type !== 'boolean')
        issues.push(`Step "${step.key}": field "${f.key}" is a ${field.type}, so it may not be ticked as a checkbox`);
      else if (!field.official && !(overrides[f.key]?.page && overrides[f.key]?.name))
        issues.push(`Step "${step.key}": field "${f.key}" has no official mapping and the target gives no page and name`);
    }
    for (const c of step.constants)
      for (const code of Object.keys(c.byProduct ?? {}))
        if (!products.has(code)) issues.push(`Step "${step.key}": constant "${c.name}" names unknown product "${code}"`);
    for (const c of step.constants)
      if (c.byProduct) for (const p of products) if (!(p in c.byProduct)) issues.push(`Step "${step.key}": constant "${c.name}" has no value for product "${p}"`);
    for (const file of step.files)
      if (!sent.has(file.documentKind))
        issues.push(`Step "${step.key}": the config sends no "${file.documentKind}" file to the government`);
  }

  if (target.environment === 'live') {
    const handoffs = target.steps.filter((s) => !isAutomatedStep(s));
    let lastIndex = -1;
    for (const cs of config.portal.steps) {
      if (!hand.has(cs.kind)) continue;
      const at = target.steps.findIndex((s) => !isAutomatedStep(s) && s.configStep === cs.key);
      if (at < 0) {
        issues.push(`Live target: the config's hand step "${cs.key}" (${cs.kind}) has no hand-off in the target`);
        continue;
      }
      if ((target.steps[at] as { kind: string }).kind !== cs.kind) continue; // reported above
      if (at < lastIndex) issues.push(`Live target: the hand-off for "${cs.key}" comes earlier than in the config's order`);
      lastIndex = Math.max(lastIndex, at);
    }
    if (handoffs.length === 0) issues.push('Live target: no hand-off steps');
  }
  return issues;
}

export interface MappingFinding {
  kind:
    /** The target wants another format than the config's official mapping. */
    | 'formatDiffers'
    /** The target needs a field the config collects but gives no official mapping. */
    | 'notMappedInConfig'
    /** The config maps the field to the official form but the target has no place for it. */
    | 'notInTarget'
    /** A hand step of the config that the target does not model. */
    | 'handStepNotInTarget';
  key: string;
  detail: string;
}

/** Differences between what the config maps and what the target takes. For reports; never throws. */
export function mappingFindings(target: Target, config: OfferedCountry): MappingFinding[] {
  const out: MappingFinding[] = [];
  const overrides = targetOverrides(target);
  const inTarget = new Set(automated(target).flatMap((s) => s.fields.map((f) => f.key)));
  for (const field of config.fields) {
    const o = overrides[field.key];
    if (inTarget.has(field.key) && !field.official)
      out.push({ kind: 'notMappedInConfig', key: field.key, detail: 'collected, no official mapping; the target supplies page and name' });
    if (field.official && o?.transform && o.transform !== field.official.transform)
      out.push({ kind: 'formatDiffers', key: field.key, detail: `config ${field.official.transform}, target ${o.transform}` });
    if (field.official && !inTarget.has(field.key))
      out.push({ kind: 'notInTarget', key: field.key, detail: `"${field.official.name}" on page "${field.official.page}"` });
  }
  const modelled = new Set(target.steps.map((s) => s.configStep).filter(Boolean));
  for (const s of config.portal.steps)
    if (s.byHand && !modelled.has(s.key)) out.push({ kind: 'handStepNotInTarget', key: s.key, detail: `${s.kind}: ${s.label.en}` });
  return out;
}
