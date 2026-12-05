import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Actions, Avatar, BackofficeHeader, BackofficeNav, BackofficeShell, Badge, Button, Card, Checkbox, Checklist, ChecklistItem,
  Chip, Cluster, CopyField, Data, DefinitionList, Dialog, DialogBody, DialogFooter, DialogHeader, DocPreview, Due,
  EmptyState, Faq, Field, FieldGroup, GroupLabel, FieldMessage, FieldsGrid, Fieldset, FileButton, GridAuto, Heading, Icon, InlineStatus, Input,
  KeyValueList, Label, LinkButton, Main, ModalDialog, Narrow, Notice, PageShell, PersonPick, RowBetween, SearchInput,
  Select, SelectField, SiteFooter, SiteHeader, Split, SplitAside, SplitMain, Stack, StatTile, StatusBadge, Stepper, Table,
  TableEmpty, Tabs, TBody, Td, Text, Textarea, TextareaField, TextField, Th, THead, Tiles, Timeline, Tr, UploadTile,
  applicationStatuses, iconNames,
} from '../index';

const html = (element: ReactElement) => renderToStaticMarkup(element);
const count = (text: string, needle: string) => text.split(needle).length - 1;

describe('Icon', () => {
  it('renders every icon of the set as a hidden svg', () => {
    expect(iconNames.length).toBeGreaterThanOrEqual(24);
    for (const name of iconNames) {
      const out = html(<Icon name={name} />);
      expect(out).toMatch(/^<svg class="dv-icon" viewBox="0 0 24 24" aria-hidden="true">/);
      expect(out).toMatch(/<(path|circle|rect) /);
    }
  });
  it('has a small size', () => {
    expect(html(<Icon name="check" size="sm" />)).toContain('class="dv-icon dv-icon--sm"');
  });
});

describe('Button / LinkButton', () => {
  it('renders the variants', () => {
    expect(html(<Button>Go</Button>)).toBe('<button type="button" class="dv-btn dv-btn--primary">Go</button>');
    expect(html(<Button variant="secondary">Go</Button>)).toContain('dv-btn dv-btn--secondary');
    expect(html(<Button variant="ghost">Go</Button>)).toContain('dv-btn dv-btn--ghost');
    expect(html(<Button variant="danger">Go</Button>)).toContain('dv-btn dv-btn--danger');
  });
  it('renders sm, block and the modifiers', () => {
    const out = html(<Button size="sm" block tap tight ink alignStart>Go</Button>);
    for (const cls of ['dv-btn--sm', 'dv-btn--block', 'dv-btn--tap', 'dv-btn--tight', 'dv-btn--ink', 'dv-btn--start']) expect(out).toContain(cls);
  });
  it('is a plain button by default and a submit button on request', () => {
    expect(html(<Button>Go</Button>)).toContain('type="button"');
    expect(html(<Button type="submit" form="f">Go</Button>)).toBe('<button type="submit" class="dv-btn dv-btn--primary" form="f">Go</button>');
  });
  it('marks disabled and busy states', () => {
    expect(html(<Button disabled>Go</Button>)).toContain('disabled=""');
    const busy = html(<Button busy>Go</Button>);
    expect(busy).toContain('aria-busy="true"');
    expect(busy).toContain('<span class="dv-spinner" aria-hidden="true"></span>');
  });
  it('LinkButton is an anchor with the same classes', () => {
    expect(html(<LinkButton href="/apply" variant="secondary" size="sm">Back</LinkButton>)).toBe(
      '<a class="dv-btn dv-btn--secondary dv-btn--sm" href="/apply">Back</a>',
    );
  });
  it('LinkButton passes linkProps to the link component', () => {
    expect(html(<LinkButton href="/x" linkProps={{ 'data-replace': 'true', style: { color: 'red' } }}>Go</LinkButton>)).toBe('<a class="dv-btn dv-btn--primary" href="/x" data-replace="true">Go</a>');
  });
  it('a disabled LinkButton has no href and says so', () => {
    const out = html(<LinkButton href="/apply" disabled>Back</LinkButton>);
    expect(out).not.toContain('href');
    expect(out).toContain('aria-disabled="true"');
  });
  it('LinkButton accepts a link component (next/link)', () => {
    const FakeLink = ({ href, className, children }: { href: string; className?: string; children?: React.ReactNode }) => (
      <a data-fake-link="" href={href} className={className}>{children}</a>
    );
    expect(html(<LinkButton href="/x" linkAs={FakeLink}>Go</LinkButton>)).toContain('data-fake-link=""');
  });
});

describe('form controls', () => {
  it('Field, Label and Input are tied by id', () => {
    const out = html(<Field><Label htmlFor="given">Given names</Label><Input id="given" /></Field>);
    expect(out).toBe('<div class="dv-field"><label class="dv-label" for="given">Given names</label><input type="text" class="dv-input" id="given"/></div>');
  });
  it('Input has latin, sm and invalid forms', () => {
    const out = html(<Input id="x" latin size="sm" invalid />);
    expect(out).toContain('class="dv-input dv-input--sm dv-input--latin"');
    expect(out).toContain('aria-invalid="true"');
    expect(html(<Input id="x" />)).not.toContain('aria-invalid');
  });
  it('Select wraps the control the way the design does', () => {
    expect(html(<Select id="nat"><option>Israel</option></Select>)).toBe(
      '<span class="dv-select"><select class="dv-input" id="nat"><option>Israel</option></select></span>',
    );
  });
  it('Textarea uses the input class', () => {
    expect(html(<Textarea id="msg" rows={4} />)).toBe('<textarea class="dv-input" id="msg" rows="4"></textarea>');
  });
  it('Checkbox puts the input inside its label', () => {
    expect(html(<Checkbox name="agree">I agree</Checkbox>)).toBe(
      '<label class="dv-check"><input type="checkbox" name="agree"/><span>I agree</span></label>',
    );
    expect(html(<Checkbox size="sm">x</Checkbox>)).toContain('dv-check dv-check--sm');
  });
  it('FieldMessage renders ok, error and hint', () => {
    expect(html(<FieldMessage tone="ok" id="m">Matches</FieldMessage>)).toMatch(/^<p class="dv-msg dv-msg--ok" id="m"><svg class="dv-icon"[^>]*>.*<\/svg><span>Matches<\/span><\/p>$/);
    expect(html(<FieldMessage tone="error">Too dark</FieldMessage>)).toContain('class="dv-msg dv-msg--error"');
    expect(html(<FieldMessage tone="hint" id="h">As printed</FieldMessage>)).toBe('<span class="dv-hint" id="h">As printed</span>');
  });
  it('FieldMessage announces only when asked', () => {
    expect(html(<FieldMessage tone="error">x</FieldMessage>)).not.toContain('role=');
    expect(html(<FieldMessage tone="error" live>x</FieldMessage>)).toContain('role="alert"');
  });
  it('FieldsGrid is the subgrid row, flush by default', () => {
    expect(html(<FieldsGrid />)).toBe('<div class="dv-fields dv-fields--flush"></div>');
    expect(html(<FieldsGrid flush={false} />)).toBe('<div class="dv-fields"></div>');
  });
  it('TextField wires hint and message through aria-describedby', () => {
    const out = html(<TextField id="num" label="Passport number" hint="Top right corner" latin message={{ tone: 'ok', text: 'Matches' }} />);
    expect(out).toContain('<label class="dv-label" for="num">Passport number</label>');
    expect(out).toContain('<span class="dv-hint" id="num-hint">Top right corner</span>');
    expect(out).toContain('aria-describedby="num-hint num-msg"');
    expect(out).toContain('<p class="dv-msg dv-msg--ok" id="num-msg">');
    expect(out).not.toContain('aria-invalid');
    // Order inside the field: label, hint, input, message (the subgrid rows depend on it)
    expect(out.indexOf('dv-label')).toBeLessThan(out.indexOf('dv-hint'));
    expect(out.indexOf('dv-hint')).toBeLessThan(out.indexOf('<input'));
    expect(out.indexOf('<input')).toBeLessThan(out.indexOf('dv-msg'));
  });
  it('TextField with an error message is invalid', () => {
    const out = html(<TextField id="exp" label="Expiry" message={{ tone: 'error', text: 'Too soon' }} />);
    expect(out).toContain('aria-invalid="true"');
    expect(out).toContain('aria-describedby="exp-msg"');
  });
  it('TextField without hint or message has no aria-describedby', () => {
    expect(html(<TextField id="a" label="A" />)).not.toContain('aria-describedby');
  });
  it('SelectField and TextareaField label their controls', () => {
    expect(html(<SelectField id="s" label="Visa"><option>eVisa</option></SelectField>)).toContain('<label class="dv-label" for="s">Visa</label><span class="dv-select"><select class="dv-input" id="s">');
    const area = html(<TextareaField id="t" label="Message" hint="Sent by email" />);
    expect(area).toContain('<textarea class="dv-input" id="t" aria-describedby="t-hint">');
    expect(area).toContain('<span class="dv-hint dv-hint--xs" id="t-hint">Sent by email</span>');
  });
  it('TextField turns autofill off only for passport-style fields', () => {
    expect(html(<TextField id="num" label="Passport number" latin />)).toContain('autoComplete="off"');
    expect(html(<TextField id="mail" label="Email" type="email" />)).not.toContain('autoComplete');
    expect(html(<TextField id="mail" label="Email" type="email" autoComplete="email" />)).toContain('autoComplete="email"');
  });
  it('FieldGroup names several controls with one label', () => {
    const out = html(<FieldGroup labelledBy="dob-l" aria-describedby="dob-h"><GroupLabel id="dob-l">Date of birth</GroupLabel><div className="dv-dateparts" /></FieldGroup>);
    expect(out).toBe('<div class="dv-field" role="group" aria-labelledby="dob-l" aria-describedby="dob-h"><span class="dv-label" id="dob-l">Date of birth</span><div class="dv-dateparts"></div></div>');
    expect(html(<FieldGroup labelledBy="q" role="radiogroup" />)).toContain('role="radiogroup"');
  });
  it('Fieldset names its group with a legend', () => {
    expect(html(<Fieldset legend="Passport details" />)).toBe('<fieldset class="dv-fieldset"><legend class="dv-legend">Passport details</legend></fieldset>');
    expect(html(<Fieldset legend="Fix" legendStyle="label" />)).toContain('<legend class="dv-label">');
  });
  it('SearchInput is a search box with a leading icon', () => {
    const out = html(<SearchInput aria-label="Search applications" size="sm" />);
    expect(out).toMatch(/^<span class="dv-input-icon"><svg class="dv-icon dv-icon--sm"/);
    expect(out).toContain('type="search"');
    expect(out).toContain('aria-label="Search applications"');
  });
  it('InlineStatus renders ok, error and muted', () => {
    expect(html(<InlineStatus tone="ok">Complete</InlineStatus>)).toMatch(/^<span class="dv-msg dv-msg--ok"><svg/);
    expect(html(<InlineStatus tone="error">Failed</InlineStatus>)).toContain('dv-msg--error');
    expect(html(<InlineStatus tone="muted">Typed</InlineStatus>)).toBe('<span class="dv-msg dv-msg--muted"><span>Typed</span></span>');
  });
});

describe('Notice', () => {
  it('maps the five tones to the design classes', () => {
    expect(html(<Notice>n</Notice>)).toMatch(/^<div class="dv-notice"><svg/);
    expect(html(<Notice tone="info">n</Notice>)).toContain('class="dv-notice dv-notice--info"');
    expect(html(<Notice tone="warning">n</Notice>)).toContain('class="dv-notice dv-notice--action"');
    expect(html(<Notice tone="success">n</Notice>)).toContain('class="dv-notice dv-notice--success"');
    expect(html(<Notice tone="danger">n</Notice>)).toContain('class="dv-notice dv-notice--error"');
  });
  it('renders title, body and action', () => {
    const out = html(<Notice title="Scan the passport" action={<Button size="sm">Scan</Button>}>Take a photo.</Notice>);
    expect(out).toContain('dv-notice--wrap');
    expect(out).toContain('<div class="dv-notice__body"><p class="dv-notice__title">Scan the passport</p><p>Take a photo.</p></div>');
    expect(out).toMatch(/<\/div><button[^>]*>Scan<\/button><\/div>$/);
  });
  it('has no role unless one is given', () => {
    expect(html(<Notice>n</Notice>)).not.toContain('role=');
    expect(html(<Notice tone="warning" role="status">n</Notice>)).toContain('role="status"');
  });
});

describe('Badge / StatusBadge', () => {
  it('Badge is neutral by default', () => {
    expect(html(<Badge>By hand</Badge>)).toBe('<span class="dv-badge">By hand</span>');
  });
  it('renders the eight statuses with class, icon and label', () => {
    const expected: Record<string, [string, string]> = {
      draft: ['dv-badge', 'Draft'],
      paid: ['dv-badge', 'Paid'],
      needs_fixes: ['dv-badge dv-badge--needs-info', 'Needs fixes'],
      filing: ['dv-badge dv-badge--ready', 'Filing'],
      submitted: ['dv-badge dv-badge--submitted', 'Submitted'],
      in_process: ['dv-badge dv-badge--submitted', 'In process'],
      approved: ['dv-badge dv-badge--approved', 'Approved'],
      rejected: ['dv-badge dv-badge--rejected', 'Rejected'],
    };
    expect(applicationStatuses).toEqual(Object.keys(expected));
    for (const status of applicationStatuses) {
      const out = html(<StatusBadge status={status} />);
      const [cls, label] = expected[status] as [string, string];
      expect(out).toContain(`class="${cls}" data-status="${status}"`);
      expect(out).toContain('<svg class="dv-icon"');
      expect(out).toMatch(new RegExp(`</svg>${label}</span>$`));
    }
  });
  it('takes traveler-facing labels by status, with a fallback', () => {
    const labels = { filing: 'We are checking', submitted: 'Filed with the government' };
    expect(html(<StatusBadge status="filing" labels={labels} />)).toMatch(/<\/svg>We are checking<\/span>$/);
    expect(html(<StatusBadge status="approved" labels={labels} />)).toMatch(/<\/svg>Approved<\/span>$/);
    expect(html(<StatusBadge status="submitted" labels={labels} label="Sent" />)).toMatch(/<\/svg>Sent<\/span>$/);
  });
  it('takes a translated label', () => {
    expect(html(<StatusBadge status="approved" label="אושר" />)).toContain('אושר');
  });
});

describe('Stepper', () => {
  const steps = [
    { key: 'trip', label: 'Trip', href: '/apply/trip' },
    { key: 'travelers', label: 'Travelers', href: '/apply/travelers' },
    { key: 'documents', label: 'Documents', href: '/apply/documents' },
    { key: 'review', label: 'Review and pay', href: '/apply/review' },
  ];
  it('renders four steps with done, current and upcoming states', () => {
    const out = html(<Stepper steps={steps} current={2} />);
    expect(out).toMatch(/^<nav class="dv-stepper dv-stepper--page" aria-label="Application progress"><ol>/);
    expect(count(out, 'class="dv-step"')).toBe(4);
    expect(count(out, 'data-state="done"')).toBe(2);
    expect(count(out, 'data-state="current"')).toBe(1);
    expect(count(out, 'data-state="upcoming"')).toBe(1);
    expect(count(out, 'aria-current="step"')).toBe(1);
    expect(out).toContain('<li class="dv-step" data-state="current" aria-current="step"><span class="dv-step__dot">3</span><span class="dv-step__label">Documents</span></li>');
  });
  it('links only the finished steps', () => {
    const out = html(<Stepper steps={steps} current={2} />);
    expect(out).toContain('<a href="/apply/trip"><span class="dv-step__dot"><svg');
    expect(out).toContain('<a href="/apply/travelers">');
    expect(out).not.toContain('href="/apply/documents"');
    expect(out).not.toContain('href="/apply/review"');
  });
  it('has the compact form', () => {
    expect(html(<Stepper current={0} />)).toContain('<p class="dv-stepper__compact"><strong>Step 1 of 4</strong> · Trip</p>');
    expect(html(<Stepper current={3} stepOfLabel={(n, t) => `שלב ${n} מתוך ${t}`} />)).toContain('<strong>שלב 4 מתוך 4</strong> · Review and pay');
  });
});

describe('Card', () => {
  it('is the raised traveler card by default', () => {
    expect(html(<Card>c</Card>)).toBe('<div class="dv-card dv-card--raised dv-stack">c</div>');
  });
  it('has flat, compact, floating and gap forms, on any element', () => {
    expect(html(<Card variant="flat" gap={2} as="section">c</Card>)).toBe('<section class="dv-card dv-stack dv-gap-2">c</section>');
    expect(html(<Card compact floating gap={0}>c</Card>)).toBe('<div class="dv-card dv-card--raised dv-card--compact dv-card--floating">c</div>');
  });
});

describe('UploadTile', () => {
  it('empty: title, hint and actions, dashed', () => {
    const out = html(<UploadTile state="empty" title="Passport page" hint="No glare." actions={<FileButton accept="image/*" capture="environment" icon="camera">Take a photo</FileButton>} />);
    expect(out).toMatch(/^<div class="dv-upload" data-state="empty"><p class="dv-upload__title">Passport page<\/p><p class="dv-upload__hint">No glare.<\/p><div class="dv-upload__actions">/);
    expect(out).toContain('<label class="dv-btn dv-btn--primary">');
    expect(out).toContain('<input class="dv-visually-hidden" type="file" accept="image/*" capture="environment"/>');
  });
  it('done: thumbnail and pass message', () => {
    const out = html(<UploadTile state="done" title="Face photo" thumb="person" message="Looks good." />);
    expect(out).toContain('class="dv-upload dv-upload--done" data-state="done"');
    expect(out).toContain('<span class="dv-upload__thumb"><svg');
    expect(out).toContain('<p class="dv-msg dv-msg--ok">');
    expect(out).not.toContain('role="alert"');
  });
  it('error: message is announced', () => {
    const out = html(<UploadTile state="error" title="Face photo" message="Too dark." />);
    expect(out).toContain('class="dv-upload dv-upload--error" data-state="error"');
    expect(out).toContain('<p class="dv-msg dv-msg--error" role="alert">');
  });
  it('checking and processing: spinner and a polite status, no controls needed', () => {
    for (const state of ['checking', 'processing'] as const) {
      const out = html(<UploadTile state={state} title="Face photo" message="Working…" />);
      expect(out).toBe(`<div class="dv-upload dv-upload--busy" data-state="${state}" aria-busy="true"><p class="dv-upload__title">Face photo</p><p class="dv-upload__status" role="status"><span class="dv-spinner" aria-hidden="true"></span><span>Working…</span></p></div>`);
    }
  });
  it('uploading: a native progress bar with a name, clamped, no inline style', () => {
    const out = html(<UploadTile state="uploading" title="a.jpg" progress={60.4} progressLabel="Uploading a.jpg" message="Uploading, 60%" actions={<Button size="sm">Cancel</Button>} />);
    expect(out).toContain('<progress class="dv-progress" max="100" value="60" aria-label="Uploading a.jpg"></progress>');
    expect(out).toContain('<p class="dv-upload__status" role="status"><span>Uploading, 60%</span></p>');
    expect(out).toContain('<div class="dv-upload__actions">');
    expect(out).not.toContain('style=');
    expect(html(<UploadTile state="uploading" title="a" progress={140} progressLabel="x" />)).toContain('value="100"');
    expect(html(<UploadTile state="uploading" title="a" progress={-3} progressLabel="x" />)).toContain('value="0"');
    // No value: indeterminate
    expect(html(<UploadTile state="uploading" title="a" progressLabel="x" />)).toContain('<progress class="dv-progress" max="100" aria-label="x"></progress>');
  });
  it('failed: error look, announced, distinct state', () => {
    const out = html(<UploadTile state="failed" title="Passport page" message="The upload did not finish." />);
    expect(out).toContain('class="dv-upload dv-upload--error" data-state="failed"');
    expect(out).toContain('<p class="dv-msg dv-msg--error" role="alert">');
  });
  it('requested: asked for again by the agent', () => {
    const out = html(<UploadTile state="requested" title="Face photo" message="Background is not white." hint="Use a white wall." />);
    expect(out).toContain('class="dv-upload dv-upload--requested" data-state="requested"');
    expect(out).toContain('<p class="dv-msg dv-msg--action"><svg');
    expect(out).toContain('<p class="dv-upload__hint">Use a white wall.</p>');
  });
  it('marks the drop target while dragging', () => {
    expect(html(<UploadTile state="empty" title="x" dragOver />)).toContain('data-dragover="true"');
  });
  it('compact form', () => {
    expect(html(<UploadTile state="done" compact title="file.pdf" message="Stored" />)).toContain('dv-upload dv-upload--done dv-upload--compact');
  });
});

describe('DefinitionList / KeyValueList', () => {
  it('rows: dt and dd pairs inside divs', () => {
    const out = html(<DefinitionList items={[{ label: 'Visa', value: 'eVisa' }, { label: 'Passport number', value: 'AB1234567', data: true }]} />);
    expect(out).toBe(
      '<dl class="dv-deflist"><div class="dv-deflist__row"><dt>Visa</dt><dd>eVisa</dd></div><div class="dv-deflist__row"><dt>Passport number</dt><dd class="dv-data">AB1234567</dd></div></dl>',
    );
  });
  it('facts', () => {
    expect(html(<DefinitionList variant="facts" items={[{ label: 'Stay', value: '30 days' }]} />)).toBe(
      '<dl class="dv-facts"><div class="dv-facts__item"><dt>Stay</dt><dd>30 days</dd></div></dl>',
    );
  });
  it('KeyValueList shows check results and flags a failure', () => {
    const out = html(<KeyValueList items={[
      { label: 'Surname', value: 'Levi', check: { result: 'pass', text: 'Matches scan' } },
      { label: 'Expiry', value: '2027', check: { result: 'fail', text: 'Too soon' } },
      { label: 'Occupation', value: 'Student', check: { result: 'none', text: 'Typed by traveler' } },
    ]} />);
    expect(out).toMatch(/^<dl class="dv-kv">/);
    expect(count(out, 'class="dv-kv__row"')).toBe(3);
    expect(out).toContain('data-check="fail"><dt>Expiry</dt>');
    // Only dt and dd inside a row: the check result is a second dd
    expect(out).toContain('<dt>Surname</dt><dd>Levi</dd><dd class="dv-kv__check"><span class="dv-msg dv-msg--ok">');
    expect(out.replace(/<dd[^>]*>.*?<\/dd>|<dt>.*?<\/dt>/g, '')).toBe('<dl class="dv-kv"><div class="dv-kv__row" data-check="pass"></div><div class="dv-kv__row" data-check="fail"></div><div class="dv-kv__row"></div></dl>');
    expect(out).toContain('dv-msg dv-msg--ok');
    expect(out).toContain('dv-msg dv-msg--error');
    expect(out).toContain('dv-msg dv-msg--muted');
    const second = html(<KeyValueList items={[{ label: 'Address', value: '12 Dizengoff St', detail: 'Typed in English letters' }]} />);
    expect(second).toContain('<dd>12 Dizengoff St<span class="dv-kv__sub">Typed in English letters</span></dd>');
    expect(html(<KeyValueList plain items={[]} />)).toBe('<dl class="dv-kv dv-kv--plain"></dl>');
  });
});

describe('Data', () => {
  it('is mono and always left to right', () => {
    expect(html(<Data>DV-20418</Data>)).toBe('<span class="dv-data" dir="ltr" translate="no">DV-20418</span>');
  });
});

describe('Table primitives', () => {
  const table = (
    <Table label="Application queue">
      <THead><tr><Th>Applicant</Th><Th sort="ascending" sortHref="?sort=file_by">File by</Th><Th sort="none" sortButton={{ name: 'sort', value: 'agent' }}>Agent</Th></tr></THead>
      <TBody><Tr selected><Td>Levi, Noa</Td><Td><Due urgency="overdue">Overdue</Due></Td><Td>Dana K.</Td></Tr></TBody>
    </Table>
  );
  it('sits in a labelled, focusable scroll region', () => {
    expect(html(table)).toMatch(/^<div class="dv-table-wrap" role="region" aria-label="Application queue" tabindex="0"><table class="dv-table">/);
  });
  it('column headers have scope and sort state', () => {
    const out = html(table);
    expect(out).toContain('<th scope="col">Applicant</th>');
    expect(out).toContain('<th scope="col" aria-sort="ascending"><a class="dv-table__sort" href="?sort=file_by">File by<svg');
    expect(out).toContain('<th scope="col"><button type="button" value="agent" class="dv-table__sort" name="sort">Agent<svg');
  });
  it('marks the selected row', () => {
    expect(html(table)).toContain('<tr aria-selected="true">');
  });
  it('TableEmpty spans the columns', () => {
    expect(html(<table><TableEmpty colSpan={7}>Nothing</TableEmpty></table>)).toContain('<td colSpan="7" class="dv-table__empty">Nothing</td>');
  });
  it('Due has overdue, today and plain forms', () => {
    expect(html(<Due urgency="overdue">Overdue</Due>)).toMatch(/^<span class="dv-due dv-due--overdue"><svg/);
    expect(html(<Due urgency="today">Today</Due>)).toMatch(/^<span class="dv-due dv-due--today"><svg/);
    expect(html(<Due>Filed 4 May</Due>)).toBe('<span>Filed 4 May</span>');
  });
  it('Chip is a toggle button or a link', () => {
    expect(html(<Chip pressed count={42}>All</Chip>)).toBe('<button type="button" class="dv-chip" aria-pressed="true">All<span class="dv-chip__count">42</span></button>');
    expect(html(<Chip pressed={false}>Draft</Chip>)).toContain('aria-pressed="false"');
    expect(html(<Chip href="?status=draft" current>Draft</Chip>)).toBe('<a class="dv-chip" href="?status=draft" aria-current="true">Draft</a>');
    // The link form keeps extra attributes and takes link-only ones
    expect(html(<Chip href="/x" id="c1" data-testid="chip" aria-label="Drafts" target="_blank" rel="noreferrer">Draft</Chip>)).toBe(
      '<a class="dv-chip" href="/x" id="c1" data-testid="chip" aria-label="Drafts" target="_blank" rel="noreferrer">Draft</a>',
    );
    expect(html(<Chip href="/x" linkProps={{ 'data-prefetch': 'false' }}>Draft</Chip>)).toContain('data-prefetch="false"');
  });
  it('StatTile shows a tone', () => {
    expect(html(<StatTile label="Overdue" value="1" tone="danger" />)).toBe(
      '<div class="dv-card dv-stat"><p class="dv-stat__label">Overdue</p><p class="dv-stat__value" data-tone="danger">1</p></div>',
    );
  });
});

describe('Tabs', () => {
  it('is a nav of links with the current page marked', () => {
    const out = html(<Tabs label="Application sections" current="activity" items={[{ key: 'details', label: 'Details', href: '/a' }, { key: 'activity', label: 'Activity', href: '/a/activity', count: 5 }]} />);
    expect(out).toBe(
      '<nav aria-label="Application sections"><ul class="dv-tabs"><li><a class="dv-chip" href="/a">Details</a></li><li><a class="dv-chip" href="/a/activity" aria-current="page">Activity<span class="dv-chip__count">5</span></a></li></ul></nav>',
    );
  });
});

describe('Dialog', () => {
  const dialog = (
    <Dialog titleId="ri-title" open>
      <DialogHeader titleId="ri-title" title="Request info" />
      <DialogBody as="form" id="ri-form">body</DialogBody>
      <DialogFooter><Button type="submit" form="ri-form" size="sm">Send</Button></DialogFooter>
    </Dialog>
  );
  it('is a native dialog named by its title', () => {
    const out = html(dialog);
    expect(out).toMatch(/^<dialog class="dv-dialog" aria-labelledby="ri-title" open="">/);
    expect(out).toContain('<h2 class="dv-dialog__title" id="ri-title">Request info</h2>');
    expect(out).toContain('<form class="dv-dialog__body" id="ri-form">body</form>');
    expect(out).toContain('<div class="dv-dialog__footer">');
  });
  it('closes without JavaScript through a method="dialog" form, or by a link', () => {
    expect(html(dialog)).toContain('<form class="dv-dialog__close" method="dialog"><button type="submit" class="dv-btn dv-btn--ghost dv-btn--sm dv-btn--ink" aria-label="Close">');
    expect(html(<DialogHeader titleId="t" title="T" closeHref="/back" closeLabel="סגירה" />)).toContain('<a class="dv-btn dv-btn--ghost dv-btn--sm dv-btn--ink" href="/back" aria-label="סגירה">');
  });
  it('has a wide form (880px)', () => {
    expect(html(<Dialog titleId="w" wide><p>x</p></Dialog>)).toBe('<dialog class="dv-dialog dv-dialog--wide" aria-labelledby="w"><p>x</p></dialog>');
    expect(html(<ModalDialog titleId="w" wide><p>x</p></ModalDialog>)).toContain('class="dv-dialog dv-dialog--wide"');
  });
  it('ModalDialog renders the same element (opened by showModal in the browser)', () => {
    const out = html(<ModalDialog titleId="x-title"><p>hi</p></ModalDialog>);
    expect(out).toBe('<dialog class="dv-dialog" aria-labelledby="x-title"><p>hi</p></dialog>');
  });
});

describe('Timeline', () => {
  it('renders every state with its marker', () => {
    const out = html(<Timeline items={[
      { state: 'done', title: 'Paid', meta: '3 May' },
      { state: 'current', title: 'Checking' },
      { state: 'action', title: 'New photo needed' },
      { state: 'upcoming', title: 'Decision' },
      { state: 'approved', title: 'Approved' },
      { state: 'rejected', title: 'Refused' },
    ]} />);
    expect(out).toMatch(/^<ol class="dv-timeline">/);
    for (const state of ['done', 'current', 'action', 'upcoming', 'approved', 'rejected']) {
      expect(out).toContain(`<li class="dv-timeline__item" data-state="${state}"`);
    }
    expect(out).toContain('<p class="dv-timeline__title">Paid</p><p class="dv-timeline__meta">3 May</p>');
    expect(out).toContain('data-state="current" aria-current="step"><span class="dv-timeline__dot"></span>');
    expect(count(out, '<svg')).toBe(4);
  });
  it('dense form', () => {
    expect(html(<Timeline dense items={[]} />)).toBe('<ol class="dv-timeline dv-timeline--dense"></ol>');
  });
});

describe('Checklist', () => {
  it('renders states, numbers and the by-hand marker', () => {
    const out = html(
      <Checklist>
        <ChecklistItem state="done" title="Data checked" meta="Dana K." />
        <ChecklistItem state="current" index={2} byHand title="Solve the CAPTCHA" />
        <ChecklistItem state="upcoming" index={3} title="Final submit" byHand byHandLabel="ידני" />
        <ChecklistItem state="blocked" title="Record the reference"><input id="ref" /></ChecklistItem>
      </Checklist>,
    );
    expect(out).toMatch(/^<ol class="dv-checklist">/);
    expect(out).toContain('<li class="dv-checklist__item" data-state="done"><span class="dv-checklist__mark"><svg');
    expect(out).toContain('<li class="dv-checklist__item" data-state="current" data-by-hand="true" aria-current="step"><span class="dv-checklist__mark">2</span>');
    expect(out).toContain('<span class="dv-badge dv-checklist__byhand">By hand</span>');
    expect(out).toContain('<span class="dv-badge dv-checklist__byhand">ידני</span>');
    expect(out).toContain('data-state="blocked"');
    expect(out).toContain('<input id="ref"/>');
    expect(count(out, 'data-by-hand="true"')).toBe(2);
  });
});

describe('CopyField', () => {
  it('shows the exact value and a named copy button', () => {
    const out = html(<CopyField label="Passport number" value="AB7654321" />);
    expect(out).toContain('<span class="dv-copy__label">Passport number</span>');
    expect(out).toContain('<span class="dv-data dv-copy__value" dir="ltr" translate="no">AB7654321</span>');
    // Named by its visible text plus a hidden field name, so the name always contains what is shown
    expect(out).toContain('<button type="button" class="dv-btn dv-btn--secondary dv-btn--sm dv-copy__btn">');
    expect(out).toContain('<span>Copy<span class="dv-visually-hidden"> Passport number</span></span>');
    expect(out).not.toContain('aria-label');
    expect(html(<CopyField label={<b>Surname</b>} buttonLabel="Surname" value="LEVI" />)).toContain('<span class="dv-visually-hidden"> Surname</span>');
    expect(out).toContain('<span class="dv-visually-hidden" role="status"></span>');
  });
  it('plain text values are not forced left to right', () => {
    expect(html(<CopyField label="Address" value="12 Dizengoff St" data={false} />)).toContain('<span class="dv-data dv-copy__value dv-copy__value--text" translate="no">');
  });
});

describe('SiteHeader', () => {
  const header = <SiteHeader brand="Discovery Visas" links={[{ href: '/', label: 'Destinations', current: true }, { href: '/pricing', label: 'Pricing' }]} account={{ href: '/trips', label: 'My trips' }} />;
  it('renders a banner with brand, main nav and account link', () => {
    const out = html(header);
    expect(out).toMatch(/^<header class="dv-site-header"><div class="dv-wrap dv-site-header__bar"><a class="dv-site-header__brand" href="\/">Discovery Visas<\/a>/);
    expect(out).toContain('<nav aria-label="Main" class="dv-site-header__nav dv-hide-narrow"><a href="/" aria-current="page">Destinations</a><a href="/pricing">Pricing</a></nav>');
    expect(out).toContain('<a class="dv-btn dv-btn--secondary dv-btn--sm dv-btn--tap" href="/trips">My trips</a>');
  });
  it('has a no-JavaScript menu for narrow screens with a named control', () => {
    const out = html(header);
    expect(out).toContain('<details class="dv-site-header__menu"><summary class="dv-btn dv-btn--ghost dv-btn--tap dv-btn--ink" aria-label="Open menu">');
    expect(out).toContain('class="dv-site-header__panel"');
  });
});

describe('SiteFooter', () => {
  const footer = (
    <SiteFooter
      brand="Discovery Visas"
      tagline="We check and file eVisa applications for you."
      notGovernmentNotice="A private service, not a government site. The government decides and issues the visa."
      company={{ legalName: '[COMPANY NAME]', registrationNumber: '[REGISTRATION NUMBER]', address: '[ADDRESS]' }}
      links={[{ href: '/refunds', label: 'Refund policy' }]}
    />
  );
  it('always carries the not-a-government-site notice', () => {
    const out = html(footer);
    expect(out).toContain('<p class="dv-site-footer__notice" data-not-government="">A private service, not a government site. The government decides and issues the visa.</p>');
  });
  it('shows the company placeholders passed in and the footer nav', () => {
    const out = html(footer);
    expect(out).toContain('[COMPANY NAME] · [REGISTRATION NUMBER] · [ADDRESS]');
    expect(out).toContain('<nav aria-label="Footer" class="dv-site-footer__nav"><a href="/refunds">Refund policy</a></nav>');
    expect(out).toMatch(/^<footer class="dv-site-footer">/);
  });
});

describe('back office chrome', () => {
  it('BackofficeNav marks the current page', () => {
    const out = html(<BackofficeNav brand="Discovery Visas" product="Back office" user="Dana K. · Agent" items={[{ href: '/queue', label: 'Applications', icon: 'list', current: true }, { href: '/staff', label: 'Staff', icon: 'people' }]} />);
    expect(out).toMatch(/^<nav class="dv-sidenav" aria-label="Back office"><p class="dv-sidenav__brand">Discovery Visas<span>Back office<\/span><\/p><a href="\/queue" aria-current="page"><svg/);
    expect(out).toContain('<p class="dv-sidenav__end">Dana K. · Agent</p>');
  });
  it('BackofficeShell sets the product and holds main', () => {
    expect(html(<BackofficeShell nav={<nav />}>x</BackofficeShell>)).toBe('<div class="dv-app" data-product="backoffice"><nav></nav><main class="dv-app__main">x</main></div>');
  });
  it('BackofficeHeader renders breadcrumb, h1, status and meta', () => {
    const out = html(<BackofficeHeader breadcrumb={<a href="/queue">Applications</a>} title="Daniel Levi" status={<StatusBadge status="draft" />} meta="Morocco eVisa" />);
    expect(out).toContain('<nav aria-label="Breadcrumb" class="dv-muted"><a href="/queue">Applications</a></nav>');
    expect(out).toContain('<div class="dv-app__header"><h1 class="dv-app__title">Daniel Levi</h1><span class="dv-badge" data-status="draft">');
    expect(out).toContain('<span class="dv-app__meta">Morocco eVisa</span>');
    expect(html(<BackofficeHeader title="Applications" actions={<span>search</span>} />)).toContain('dv-app__header dv-app__header--between');
  });
});

describe('EmptyState, Avatar, PersonPick, DocPreview, Faq', () => {
  it('EmptyState', () => {
    expect(html(<EmptyState title="No trips yet" action={<a href="/">See destinations</a>}>Your orders appear here.</EmptyState>)).toBe(
      '<div class="dv-empty"><h2 class="dv-empty__title">No trips yet</h2><p class="dv-empty__text">Your orders appear here.</p><a href="/">See destinations</a></div>',
    );
  });
  it('Avatar', () => {
    expect(html(<Avatar tone="brand">1</Avatar>)).toBe('<span class="dv-avatar dv-avatar--brand">1</span>');
    expect(html(<Avatar tone="success" size="lg" icon="check" />)).toMatch(/^<span class="dv-avatar dv-avatar--success dv-avatar--lg"><svg/);
  });
  it('PersonPick marks the current traveler', () => {
    const out = html(<PersonPick href="/t/2" name="Daniel Levi" meta="Child" current />);
    expect(out).toMatch(/^<a class="dv-pick" href="\/t\/2" aria-current="true"><span class="dv-avatar">/);
    expect(out).toContain('<span class="dv-pick__name">Daniel Levi</span><span class="dv-pick__meta">Child</span>');
    expect(html(<PersonPick variant="boxed" href="/t/1" name="Noa" />)).toMatch(/^<a class="dv-pick dv-pick--boxed" href="\/t\/1"><span class="dv-pick__body">/);
  });
  it('DocPreview', () => {
    const out = html(<DocPreview title="Face photo" icon="person" status={<InlineStatus tone="error">Not white</InlineStatus>} actions={<Button size="sm">Open</Button>} />);
    expect(out).toMatch(/^<div class="dv-doc"><span class="dv-doc__thumb"><svg/);
    expect(out).toContain('<p class="dv-doc__title">Face photo</p>');
    expect(out).toContain('<div class="dv-doc__actions">');
  });
  it('Faq is a native details element', () => {
    expect(html(<Faq question="Is this official?" open>No.</Faq>)).toBe('<details class="dv-faq" open=""><summary>Is this official?</summary><p>No.</p></details>');
  });
});

describe('layout primitives', () => {
  it('PageShell and Main', () => {
    expect(html(<PageShell theme="dark">x</PageShell>)).toBe('<div class="dv-page dv-shell" data-theme="dark">x</div>');
    expect(html(<PageShell>x</PageShell>)).toBe('<div class="dv-page dv-shell">x</div>');
    expect(html(<Main topLarge gap={6}>x</Main>)).toBe('<main class="dv-wrap dv-main dv-main--top-lg dv-gap-6">x</main>');
  });
  it('Split with a named aside', () => {
    const out = html(<Split><SplitMain>m</SplitMain><SplitAside aria-label="Order summary" first>a</SplitAside></Split>);
    expect(out).toBe('<div class="dv-split"><div class="dv-split__main dv-screen">m</div><aside class="dv-split__aside dv-split__aside--first" aria-label="Order summary">a</aside></div>');
    expect(html(<Split variant="dense" />)).toBe('<div class="dv-split dv-split--dense"></div>');
    expect(html(<Split variant="hero" />)).toBe('<div class="dv-split dv-split--hero"></div>');
  });
  it('Stack, Cluster, RowBetween, Actions, Tiles, GridAuto, Narrow', () => {
    expect(html(<Stack gap={2} as="section">x</Stack>)).toBe('<section class="dv-stack dv-gap-2">x</section>');
    expect(html(<Stack>x</Stack>)).toBe('<div class="dv-stack">x</div>');
    expect(html(<Cluster gap={2} align="start" role="group" aria-label="Filter">x</Cluster>)).toBe('<div class="dv-cluster dv-gap-2 dv-cluster--start" role="group" aria-label="Filter">x</div>');
    expect(html(<RowBetween align="baseline" wrap>x</RowBetween>)).toBe('<div class="dv-row-between dv-row-between--baseline dv-row-between--wrap">x</div>');
    expect(html(<Actions>x</Actions>)).toBe('<div class="dv-actions">x</div>');
    expect(html(<Actions stack>x</Actions>)).toBe('<div class="dv-actions dv-actions--stack">x</div>');
    expect(html(<Tiles min="md" gap={8} as="ol">x</Tiles>)).toBe('<ol class="dv-tiles dv-tiles--md dv-gap-8">x</ol>');
    expect(html(<GridAuto>x</GridAuto>)).toBe('<div class="dv-grid-auto">x</div>');
    expect(html(<Narrow width="lg">x</Narrow>)).toBe('<div class="dv-narrow dv-narrow--lg">x</div>');
  });
  it('Heading separates level from look', () => {
    expect(html(<Heading level={1}>Your trip</Heading>)).toBe('<h1 class="dv-h1">Your trip</h1>');
    expect(html(<Heading level={2} look={3}>Morocco eVisa</Heading>)).toBe('<h2 class="dv-h3">Morocco eVisa</h2>');
    expect(html(<Heading level={1} look="display">Hero</Heading>)).toBe('<h1 class="dv-display">Hero</h1>');
    expect(html(<Heading level={2} look={4}>Applicant data</Heading>)).toBe('<h2 class="dv-h4">Applicant data</h2>');
  });
  it('Text sizes', () => {
    expect(html(<Text size="lead" measure>x</Text>)).toBe('<p class="dv-lead dv-measure">x</p>');
    expect(html(<Text size="sm" muted>x</Text>)).toBe('<p class="dv-text-sm dv-muted">x</p>');
    expect(html(<Text size="xs" as="span">x</Text>)).toBe('<span class="dv-text-xs">x</span>');
    expect(html(<Text>x</Text>)).toBe('<p class="dv-text">x</p>');
  });
});

describe('every class a component writes exists in the stylesheets', async () => {
  const { readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { ComponentSections, ApplyTripScreen, QueueScreen, ConfirmationScreen } = await import('../../gallery/sections');
  const read = (name: string) => readFileSync(fileURLToPath(new URL(`../styles/${name}`, import.meta.url)), 'utf8');
  const css = read('theme.css') + read('components.css') + read('layout.css');
  const out = html(
    <>
      <ComponentSections p="t" />
      <ApplyTripScreen p="s" theme="light" />
      <ConfirmationScreen theme="light" />
      <QueueScreen theme="dark" />
    </>,
  );

  it('the gallery renders all components', () => {
    expect(out.length).toBeGreaterThan(20000);
  });

  it('no dv- class is used without a rule', () => {
    const used = new Set<string>();
    for (const match of out.matchAll(/class="([^"]*)"/g)) {
      for (const cls of (match[1] as string).split(/\s+/)) if (cls.startsWith('dv-')) used.add(cls);
    }
    expect(used.size).toBeGreaterThan(100);
    const missing = [...used].filter((cls) => !new RegExp(`\\.${cls}(?![\\w-])`).test(css));
    expect(missing).toEqual([]);
  });

  it('the rendered HTML has no style attribute and no inline event handler', () => {
    expect(out).not.toMatch(/\sstyle=/);
    expect(out).not.toMatch(/\son[a-z]+=/);
  });

  it('ids are unique and every label points at a control', () => {
    const ids = [...out.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1] as string);
    expect(new Set(ids).size).toBe(ids.length);
    const idSet = new Set(ids);
    for (const match of out.matchAll(/<label class="dv-label" for="([^"]+)"/g)) expect(idSet.has(match[1] as string), match[1]).toBe(true);
    for (const match of out.matchAll(/aria-(?:describedby|labelledby)="([^"]+)"/g)) {
      for (const id of (match[1] as string).split(' ')) expect(idSet.has(id), id).toBe(true);
    }
  });
});
