# Compliance follow-ups: assumptions and open items

## Needs the lawyer (all wording is a draft; the site shows "[LEGAL REVIEW] Draft, not reviewed by a lawyer")
1. **Legal basis.** That explicit consent is the right basis for religion and COVID-19 answers under the
   Privacy Protection Law (Amendment 13) and, for EU residents, GDPR art. 9(2)(a); and whether "required by
   the destination government" adds or changes anything.
2. **The notice** (`packages/legal/src/special-category.ts`, version 1): every sentence, especially "We
   would not ask otherwise", "we never send it by email", the retention sentence, and the withdrawal promise
   ("we then delete the answer and cannot file").
3. **The checkbox text**: "I agree that you collect this to file my application." It is ticked per traveler,
   often by the lead traveler for others. The `onBehalf` sentence ("tick only if you are their parent or
   legal guardian, or they asked you to apply for them and agree") needs approval, including whether another
   adult's consent can be given this way at all, and the age at which a minor consents for themselves.
4. **Privacy policy line** (`APPROVAL_ITEMS.specialCategoryData`) and the collection-notice line
   (`COLLECTION_NOTICE_ITEMS.specialCategories`).
5. **Withdrawal mechanics**: withdrawal today is "write to support"; there is no button. A withdrawal
   should delete the answer; no code path does that yet (an admin would clear it by hand, and a consent row
   cannot be deleted by design).
6. Whether the privacy policy should name the destination governments as recipients of this data
   specifically (it names them for all application data).
7. "Crops or converts ... we keep the file you uploaded as well": confirm the wording and that keeping
   both is acceptable under the retention schedule (both are deleted together).

## Needs Tal
- Whether withdrawal after payment refunds anything (the notice says only that we cannot file).
- The admin also sees the answer (the notice says "and an administrator if needed"); confirm.

## Assumed (built this way)
- `officialOptional: false` for both fields. Not verified on the live portals: the Vietnamese mock and the
  existing filler always send a religion ("None" is accepted as an answer); the Sri Lankan COVID-19 pop-up
  is recorded as Yes/No and was never watched live. If a portal accepts an empty answer, set
  `officialOptional: true` (config version bump) and add a "prefer not to say" option.
- Consent covers every special category the country asks for that traveler (one notice, one box).
- The seed writes a consent whose hash is of the fixed text "SEED (fake): special-category notice not shown to anyone".
- Orders pinned to LK v1 / VN v1 (only dev data) have no special-category marker; unpaid drafts are
  re-pinned to v2 on resume. Paid v1 orders would not be gated; none exist outside development.
- Paid orders: if an agent asks (info request) for the religion of a traveler who has no consent, the fix
  page's save is refused (shown as "can't edit"). Not expected: every saved religion now has a consent.
- `FILE_ENCRYPTION_KEY` is required everywhere `createDbFromEnv` runs (apps, seed, scripts). The local
  repo `.env` got a generated dev key (`FILE_ENCRYPTION_KEY_ID=dev1`).
- Production storage: this envelope runs in front of any bucket; storage-side encryption on the bucket is
  extra. Production keys come from a KMS / secret store (not built).

## Not done / follow-ups for other squads
- No automated crop/convert tool: the copy says a person on the team does it (Tal: "yes"). The back office
  has no "upload derived file" UI in this change.
- Contract update proposal (commander): CONTRACTS.md "Files" could say "local-disk dev implementation in
  `@evisa/db`, sealed with AES-256-GCM"; "consent record" now also has the per-traveler kind.
- A flaky `57P01` (connection terminated at drop) was seen once in a full parallel `@evisa/db` run while
  several agents used the same Postgres; not reproduced in two reruns or file by file.
