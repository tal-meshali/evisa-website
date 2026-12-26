import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { configHash, getCountry, getCountryVersion, hebrewFor, listCountries, listCountryVersions, publicProjection, type CountryConfig, type LocalizedText, type OfferedCountry } from '../index';

const sha256 = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');

/** Every text a traveler may read, with where it sits. */
function travelerTexts(c: CountryConfig): [string, LocalizedText][] {
  const out: [string, LocalizedText][] = [];
  const add = (path: string, text?: LocalizedText) => void (text && out.push([`${c.code} ${path}`, text]));
  add('name', c.content.name);
  add('adjective', c.content.adjective);
  add('summary', c.content.summary);
  (c.content.faqs ?? []).forEach((f, i) => (add(`faqs.${i}.q`, f.q), add(`faqs.${i}.a`, f.a)));
  for (const t of c.content.infoRequestTemplates ?? []) (add(`template ${t.key}`, t.label), add(`template ${t.key} body`, t.body));
  if (c.availability !== 'offered') return out;
  for (const p of c.products) add(`product ${p.code}`, p.name);
  for (const f of c.fields) {
    add(`field ${f.key}`, f.label);
    add(`field ${f.key} hint`, f.hint);
    for (const o of f.options ?? []) add(`field ${f.key} option ${o.value}`, o.label);
    for (const r of f.rules) add(`field ${f.key} rule ${r.name}`, r.message);
  }
  for (const d of c.documents) (add(`document ${d.kind}`, d.label), add(`document ${d.kind} hint`, d.hint));
  for (const d of c.declarations) add(`declaration ${d.key}`, d.text);
  return out;
}

/**
 * sha256 of the Hebrew of every declaration of the current configs. Consent records store the hash of the text the
 * traveler saw, so a version must always mean the same words.
 */
const DECLARATIONS: Record<string, string> = {
  'LK.detailsTrue.v1': '2f1eec64c695274c968f7d2410f96cd8d7d3eecb40b0140bfd788994c20d9a91',
  'LK.authorisedByTravelers.v1': 'e8f50ee98cd93ef3b3b793aa895e590fb14b682c99ab72a8e706e8c3445aad4e',
  'LK.submitToGovernment.v2': '31136064f247fea7c9247aad7ce4426daad8dd78010fe1d439f04a717f26d8de',
  'LK.privateService.v1': '77303d3273a79b3c18f106930182d43a4b058d7749bfca90feae0a7cc3c2dbb3',
  'LK.agencyMailbox.v2': '78966fda0e793987bf26f873676be233f9a4e79b512c123ea5181c464c988237',
  'LK.dataHandling.v1': 'b6cf94d5a2f1e038ca70fdc27a7768ce2ba2981e469062b759d09c02f7025879',
  'LK.lkConfirm.v2': 'b7cc6c02067e2622bf9c01c59bc7316d695309aafc0da65994796441beb6e8a0',
  'MA.detailsTrue.v1': '2f1eec64c695274c968f7d2410f96cd8d7d3eecb40b0140bfd788994c20d9a91',
  'MA.authorisedByTravelers.v1': 'e8f50ee98cd93ef3b3b793aa895e590fb14b682c99ab72a8e706e8c3445aad4e',
  'MA.submitToGovernment.v2': '17eb73d24bbd4ff189cce9dbd8a4875b0296657389936016dada0da117678b51',
  'MA.privateService.v1': 'd2d548b53b859ce5f75f5c7f5efa3a521f8e919ca8f11ef5fb1633078c11d659',
  'MA.agencyMailbox.v2': 'f472ed45b06a7f140f66cbe4cc5c4a10199829a54fbabad6e852c9650174605c',
  'MA.dataHandling.v1': 'b6cf94d5a2f1e038ca70fdc27a7768ce2ba2981e469062b759d09c02f7025879',
  'MA.maRefusedNotRefundable.v1': '4573cf7bb5b8e76a016b2c3f90e83a10b72d760f264273705309eba5523c2dbd',
  'MA.maTravelingForTourism.v1': '8e72e3d3ce0bbc5e74a46cc842b35cd2e1725c97b52f5a33f2f3cf6e0b3e4bab',
  'MA.maInformationAccurate.v1': 'c023be94e073dedd33c22bff720a33b5ddc975f490b40908c4be21f88b9925e8',
  'MA.maPassportValidOnExit.v1': '551bea4d4b80b025e98da9ab88aebcc6d14b9d9b2ec9d8d7146db2a01c5970d0',
  'MA.maHotelOrInvitation.v1': '7a833bd6ee7901b4259a76e386d886c674ad5a1d99662eb26f139c547eec5058',
  'MA.maReturnTicket.v1': '7b5faf5f91334f8e6dc25cf377d6408ec927d676516488d9ff807834040ac762',
  'MA.maSufficientFunds.v1': '83456da794f8a39301fc597b5d0cc2900b31e9adfe629daafd5208b909452a57',
  'VN.detailsTrue.v1': '2f1eec64c695274c968f7d2410f96cd8d7d3eecb40b0140bfd788994c20d9a91',
  'VN.authorisedByTravelers.v1': 'e8f50ee98cd93ef3b3b793aa895e590fb14b682c99ab72a8e706e8c3445aad4e',
  'VN.submitToGovernment.v2': '6fcde3af2867ce80f7c6a5b74683220c667f0548d6d73354ac2960d5ebf58dfa',
  'VN.privateService.v1': 'a2913bf2b31201192cc220f82f91bf08c2d97606b31cefc1cc22433508adcfbd',
  'VN.agencyMailbox.v2': '8bb9259821c837879751a430f7bfbc475eaa91845e5c2c503768f577d9768a9b',
  'VN.dataHandling.v1': 'b6cf94d5a2f1e038ca70fdc27a7768ce2ba2981e469062b759d09c02f7025879',
  'VN.vnInformationTrue.v1': '2c4107786759a54d785ebeafdc62ef8c6b47339bd2c9fb7de18dd90018531036',
  'VN.vnOutsideVietnam.v1': '752112d41356b98f2ea363c7f601201fd4819519e84ecc885b2f2f95f553c49f',
  'VN.vnDesignatedGates.v1': '0fbd3086dbd29d3cfb168200ae068d17d2be0ed40742be528f56e8b600de1022',
  'VN.vnNotArticle8.v1': 'a6aa1e2f8b0f53ea3e6d344691bf18bc3c98522dc264c648e91b32132f711e09',
  'VN.vnComplyWithLaw.v1': '7f2a516eb3735bdee7e1a9d269daa5025b67f6edb42888bde2d806ca38d2290b',
  'VN.vnReadInstructions.v1': '9ae8dac9e2f27fdb7ce66336f50a0b34ac6a4861f78c1f21650c0bee8c5995e4',
  'VN.vnDeclareResidence.v1': 'd9333f6f22eacba1b8471a7cfaefcf811359bbf2e5d5f27c994016cb9f5275ec',
};

describe('Hebrew', () => {
  it.each(listCountries().map((c) => [c.code, c] as const))('%s: every text a traveler reads has Hebrew', (_code, c) => {
    const missing = travelerTexts(c).filter(([, t]) => !t.he || !/[\u05d0-\u05ea]/.test(t.he)).map(([where, t]) => `${where}: ${t.en}`);
    expect(missing).toEqual([]);
  });

  it('keeps the tone: no exclamation marks, no "אנא"', () => {
    for (const [where, t] of listCountries().flatMap(travelerTexts)) expect(t.he, where).not.toMatch(/!|אנא/);
  });

  it('keeps every number of the English', () => {
    const numbers = (s: string) => (s.match(/\d+/g) ?? []).sort();
    for (const [where, t] of listCountries().flatMap(travelerTexts)) expect(numbers(t.he!), where).toEqual(numbers(t.en));
  });

  it('gives different options of one question different names', () => {
    for (const c of listCountries()) if (c.availability === 'offered')
      for (const f of c.fields) expect(new Set(f.options?.map((o) => o.label.he)).size, `${c.code} ${f.key}`).toBe(f.options?.length ?? 0);
  });

  it('a label that is safe in an email in English is safe in Hebrew (letters and light punctuation, as in @evisa/emails)', () => {
    const safe = /^\p{L}[\p{L} .'’/(),&-]*$/u;
    for (const c of listCountries()) {
      expect(c.content.name.he).toMatch(/^\p{L}[\p{L} .'’-]*$/u);
      if (c.availability === 'offered') for (const x of [...c.fields, ...c.documents]) if (safe.test(x.label.en)) expect(x.label.he, x.label.en).toMatch(safe);
    }
  });

  it('names the government of each country in its own statements', () => {
    for (const c of listCountries()) if (c.availability === 'offered') {
      const text = c.declarations.find((d) => d.key === 'submitToGovernment')!.text.he!;
      expect(text).toContain(`ממשלת ${c.content.adjective.he}`);
    }
  });

  it('reaches the browser through the public projection, and staff steps stay English', () => {
    const ma = getCountry('MA') as OfferedCountry;
    const pub = publicProjection(ma);
    expect(pub.content.name).toEqual({ en: 'Morocco', he: 'מרוקו' });
    expect(pub.fields.find((f) => f.key === 'surname')!.label.he).toBe('שם משפחה');
    expect(pub.declarations.every((d) => d.text.he)).toBe(true);
    expect(ma.portal.steps.some((s) => s.label.he)).toBe(false);
  });

  it('superseded versions get what the catalog knows and stay English elsewhere', () => {
    const old = getCountryVersion('MA', 1) as OfferedCountry;
    expect(old.content.name.he).toBe('מרוקו');
    expect(old.declarations.find((d) => d.key === 'submitToGovernment')!.text.he).toContain('ממשלת מרוקו');
    expect(hebrewFor('no such text')).toBeUndefined();
    expect(listCountryVersions().length).toBeGreaterThan(listCountries().length);
  });

  it('does not count in the config hash', () => {
    const c = structuredClone(getCountry('LK')!) as CountryConfig;
    const before = configHash(c);
    c.content.name.he = 'אחר';
    expect(configHash(c)).toBe(before);
    c.content.name.en = 'Other';
    expect(configHash(c)).not.toBe(before);
  });

  it('guard: the Hebrew of a declaration changes only with its version', () => {
    const now = Object.fromEntries(
      listCountries().flatMap((c) => (c.availability === 'offered' ? c.declarations.map((d) => [`${c.code}.${d.key}.v${d.version}`, sha256(d.text.he!)]) : [])),
    );
    for (const [key, hash] of Object.entries(now)) {
      expect(DECLARATIONS[key], `${key} has no pinned Hebrew. Add '${key}': '${hash}' to DECLARATIONS.`).toBeDefined();
      expect(hash, `The Hebrew of ${key} changed. Bump the version of this declaration in the country config, then pin the new hash.`).toBe(DECLARATIONS[key]);
    }
  });
});
