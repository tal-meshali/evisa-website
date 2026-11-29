/* Every component in every state. Rendered by build.tsx into gallery/index.html, and by the tests. */
import type { ReactNode } from 'react';
import {
  Actions, Avatar, Backdrop, BackofficeHeader, BackofficeNav, BackofficeShell, Badge, Button, Card, Checkbox, Checklist,
  ChecklistItem, Chip, FieldGroup, GroupLabel, Cluster, CopyField, Data, DefinitionList, Dialog, DialogBody, DialogFooter, DialogHeader, DocPreview,
  Due, EmptyState, Faq, FeeSummary, Field, FieldMessage, FieldsGrid, Fieldset, FileButton, GridAuto, Heading, Icon,
  InlineStatus, Input, KeyValueList, Label, LinkButton, Main, Narrow, Notice, PageShell, PersonPick, RowBetween,
  SearchInput, Select, SelectField, SiteFooter, SiteHeader, Split, SplitAside, SplitMain, Stack, StatTile, StatusBadge,
  Stepper, Table, TableEmpty, TableMuted, Tabs, TBody, Td, Text, TextareaField, TextField, Th, THead, Tiles, Timeline, Tr,
  UploadTile, applicationStatuses, iconNames,
  type GovernmentFeeLine, type ServiceFeeLine,
} from '../src/index';

const gov: GovernmentFeeLine = {
  kind: 'government_fee',
  amountMinor: 56000,
  currency: 'ILS',
  note: 'Paid to the Moroccan government · 2 travelers',
  original: { amountMinor: 15400, currency: 'USD' },
  originalNote: 'government price',
};
const service: ServiceFeeLine = { kind: 'service_fee', amountMinor: 21000, currency: 'ILS', note: 'Checking and filing · 2 travelers' };
const total = { amountMinor: 77000, currency: 'ILS' };

const headerLinks = [
  { href: '#destinations', label: 'Destinations' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#help', label: 'Help' },
];
const footerLinks = [
  { href: '#pricing', label: 'Pricing' },
  { href: '#refunds', label: 'Refund policy' },
  { href: '#privacy', label: 'Privacy and your data' },
  { href: '#help', label: 'Help and contact' },
];
const boNav = [
  { href: '#applications', label: 'Applications', icon: 'list', current: true },
  { href: '#payments', label: 'Payments', icon: 'card' },
  { href: '#countries', label: 'Countries', icon: 'globe' },
  { href: '#staff', label: 'Staff', icon: 'people' },
  { href: '#reports', label: 'Reports', icon: 'chart' },
] as const;

function Section({ title, children, bo }: { title: string; children: ReactNode; bo?: boolean }) {
  return (
    <section className="g-section" data-gallery-section={title}>
      <h2 className="g-title">{title}</h2>
      <div className={bo ? 'g-body g-bo' : 'g-body'}>{children}</div>
    </section>
  );
}

function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader brand="Discovery Visas" homeHref="#" links={headerLinks} account={{ href: '#trips', label: 'My trips' }} />
      {children}
      <SiteFooter
        brand="Discovery Visas"
        tagline="We check and file eVisa applications for you."
        notGovernmentNotice="Discovery Visas is a private service, not a government site. We do not issue visas: the government decides and issues the visa."
        company={{ legalName: '[COMPANY NAME]', registrationNumber: '[REGISTRATION NUMBER]', address: '[ADDRESS]' }}
        links={footerLinks}
      />
    </>
  );
}

/** p: a prefix that keeps ids unique when the sections are rendered twice (light and dark). */
export function ComponentSections({ p }: { p: string }) {
  return (
    <>
      <Section title="Button / LinkButton">
        <Cluster>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
          <Button busy>Loading</Button>
        </Cluster>
        <Cluster>
          <Button size="sm">Primary sm</Button>
          <Button size="sm" variant="secondary">Secondary sm</Button>
          <Button size="sm" variant="ghost">Ghost sm</Button>
          <Button size="sm" variant="ghost" tight>Assign to me</Button>
          <Button variant="ghost" alignStart><Icon name="plus" /><span>Add a traveler</span></Button>
        </Cluster>
        <Cluster>
          <LinkButton href="#next">Continue</LinkButton>
          <LinkButton href="#back" variant="secondary">Back</LinkButton>
          <LinkButton href="#edit" variant="ghost" size="sm" tap>Edit</LinkButton>
          <LinkButton href="#x" variant="secondary" disabled>Disabled link</LinkButton>
          <LinkButton href="#dl" variant="secondary"><Icon name="download" /><span>Download the ETA</span></LinkButton>
        </Cluster>
        <LinkButton href="#start" block>Start application (block)</LinkButton>
      </Section>

      <Section title="Field, Label, Input, Select, Textarea, Checkbox, FieldMessage, FieldsGrid">
        <FieldsGrid>
          <TextField id={`${p}-given`} label="Given names" hint="Exactly as printed in the passport." defaultValue="Daniel" />
          <TextField id={`${p}-num`} label="Passport number" hint="Top right corner of the photo page." latin defaultValue="AB7654321" message={{ tone: 'ok', text: 'Matches your passport scan' }} />
          <SelectField id={`${p}-nat`} label="Nationality"><option>Israel</option></SelectField>
          <TextField id={`${p}-exp`} label="Passport expiry date" defaultValue="14 Aug 2027" message={{ tone: 'error', text: 'Must be valid 6 months after you arrive.' }} />
          <TextField id={`${p}-pob`} label="Place of birth" placeholder="City and country" />
          <TextField id={`${p}-dis`} label="Disabled" defaultValue="Locked after payment" disabled />
        </FieldsGrid>
        <Field>
          <Label htmlFor={`${p}-raw`}>Built from parts</Label>
          <FieldMessage tone="hint" id={`${p}-raw-hint`}>A hint above the control.</FieldMessage>
          <Input id={`${p}-raw`} aria-describedby={`${p}-raw-hint`} />
        </Field>
        <TextareaField id={`${p}-msg`} label="Message to the lead traveler" hint="Sent by email. Never include passport details." rows={3} defaultValue="Please take the photo again in front of a white wall." />
        <Field>
          <Label htmlFor={`${p}-search`}>Search destinations</Label>
          <SearchInput id={`${p}-search`} placeholder="For example: Morocco" />
        </Field>
        <div>
          <Checkbox defaultChecked>The details above are correct and match the passports.</Checkbox>
          <Checkbox>I agree to how my data is stored and deleted, as described in <a href="#privacy">Privacy and your data</a>.</Checkbox>
          <Checkbox size="sm" defaultChecked>Small checkbox (back office)</Checkbox>
        </div>
        <FieldGroup labelledBy={`${p}-dob-label`} aria-describedby={`${p}-dob-hint`}>
          <GroupLabel id={`${p}-dob-label`}>Date of birth (FieldGroup with dv-dateparts)</GroupLabel>
          <FieldMessage tone="hint" id={`${p}-dob-hint`}>Day, month, year.</FieldMessage>
          <div className="dv-dateparts">
            <Input aria-label="Day" inputMode="numeric" defaultValue="3" />
            <Select aria-label="Month"><option>March</option></Select>
            <Input aria-label="Year" inputMode="numeric" defaultValue="2015" />
          </div>
        </FieldGroup>
        <Fieldset legend="Daniel Levi · passport details">
          <Cluster>
            <InlineStatus tone="ok">Complete</InlineStatus>
            <InlineStatus tone="error">1 check failed</InlineStatus>
            <InlineStatus tone="muted">Typed by traveler</InlineStatus>
          </Cluster>
        </Fieldset>
      </Section>

      <Section title="Notice">
        <Notice icon="lock">Your documents are stored encrypted and deleted [RETENTION PERIOD] after your trip. <a href="#keep">What we keep and why</a></Notice>
        <Notice tone="info" title="Save your details for next time">Create an account to track this order and reuse your travelers on the next trip.</Notice>
        <Notice tone="warning" role="status" title="We need a new photo for Daniel">The photo is too dark. <a href="#retake">Retake the photo</a> so we can file your Morocco application.</Notice>
        <Notice tone="success">Saving sets the status to <strong>Approved</strong> and emails the traveler the government’s file, unchanged.</Notice>
        <Notice tone="danger"><span className="dv-notice__title">1 check failed.</span> The face photo needs replacing before this can be filed.</Notice>
        <Notice icon="camera" title="Scan the passport to fill this in" action={<Button variant="secondary" size="sm" tap>Scan passport</Button>}>Take a photo of the photo page. We read the details and you confirm them.</Notice>
      </Section>

      <Section title="Badge / StatusBadge">
        <Cluster>
          {applicationStatuses.map((status) => <StatusBadge key={status} status={status} />)}
          <Badge>By hand</Badge>
        </Cluster>
        <Cluster>
          {applicationStatuses.map((status) => <StatusBadge key={status} status={status} labels={{ draft: 'Not finished', needs_info: 'We need something from you', ready_to_submit: 'We are checking', submitted: 'Filed with the government' }} />)}
        </Cluster>
      </Section>

      <Section title="Stepper">
        {[0, 1, 2, 3].map((current) => (
          <Stepper key={current} current={current} steps={[
            { key: 'trip', label: 'Trip', href: '#trip' },
            { key: 'travelers', label: 'Travelers', href: '#travelers' },
            { key: 'documents', label: 'Documents', href: '#documents' },
            { key: 'review', label: 'Review and pay' },
          ]} />
        ))}
        <div className="g-narrow"><Stepper current={1} /></div>
      </Section>

      <Section title="Card, headings, text">
        <Card as="section" gap={2}>
          <RowBetween>
            <Heading level={3}>Raised card (traveler site)</Heading>
            <LinkButton href="#edit" variant="ghost" size="sm" tap>Edit</LinkButton>
          </RowBetween>
          <Text size="sm" muted>Single entry · arriving 12 May 2027 · 2 travelers</Text>
        </Card>
        <Card variant="flat" gap={2}>
          <Heading level={2} look={4}>Flat card (back office)</Heading>
          <Text size="xs" muted>Everyone on order DV-20418 is filed together.</Text>
        </Card>
        <Stack gap={2}>
          <Heading level={1} look="display">Display heading</Heading>
          <Heading level={1}>Heading 1: Your trip</Heading>
          <Heading level={2}>Heading 2: Who needs it</Heading>
          <Heading level={3}>Heading 3: Morocco eVisa</Heading>
          <Heading level={4}>Heading 4: Applicant data</Heading>
          <Text size="lead" measure>Lead text. Fill in your details once, for everyone traveling.</Text>
          <Text measure>Body text. Tell us where and when. We use this to check the apply window for your dates.</Text>
          <Text size="sm" muted>Small muted text.</Text>
          <Text size="sm" className="dv-inline"><Icon name="check" size="sm" />Saved. You can leave and come back on any device.</Text>
        </Stack>
      </Section>

      <Section title="FeeSummary">
        <Card gap={3}>
          <Heading level={3}>Morocco eVisa</Heading>
          <FeeSummary governmentFee={gov} serviceFee={service} total={total} footnote="Government fee converted at the rate of 3 May 2027. Prices include VAT where it applies." />
        </Card>
        <Card gap={3}>
          <Heading level={3}>Compact, no total (destination card)</Heading>
          <FeeSummary size="sm" governmentFee={{ kind: 'government_fee', amountMinor: 28000, currency: 'ILS', original: { amountMinor: 7700, currency: 'USD' } }} serviceFee={{ kind: 'service_fee', amountMinor: 10500, currency: 'ILS' }} />
        </Card>
      </Section>

      <Section title="UploadTile">
        <GridAuto>
          <UploadTile state="empty" title="Passport page" hint="The page with the photo. All four corners visible, no glare." actions={<>
            <FileButton icon="camera" accept="image/*" capture="environment">Take a photo</FileButton>
            <FileButton icon="upload" variant="secondary" accept="image/*,application/pdf">Upload a file</FileButton>
          </>} />
          <UploadTile state="done" thumb="person" title="Face photo" message="Looks good. Background, brightness and face position all pass." actions={<Button variant="ghost" size="sm" tap>Replace</Button>} />
          <UploadTile state="error" thumb="person" title="Face photo" message="The photo is too dark. Face a window or turn on a light, then try again." actions={<FileButton icon="camera" variant="secondary" size="sm" tap accept="image/*" capture="user">Retake</FileButton>} />
          <UploadTile state="checking" title="Face photo" message="Checking the photo…" />
          <UploadTile state="uploading" title="passport-page.jpg" progress={60} progressLabel="Uploading passport-page.jpg" message="Uploading, 60%" actions={<Button variant="ghost" size="sm" tap>Cancel</Button>} />
          <UploadTile state="uploading" title="invitation.pdf" progressLabel="Uploading invitation.pdf" message="Uploading…" actions={<Button variant="ghost" size="sm" tap>Cancel</Button>} />
          <UploadTile state="processing" title="Passport page" message="Reading the passport page…" />
          <UploadTile state="failed" title="Passport page" message="The upload did not finish. Check your connection and try again." actions={<><Button variant="secondary" size="sm" tap>Try again</Button><FileButton variant="ghost" size="sm" tap accept="image/*">Choose another file</FileButton></>} />
          <UploadTile state="requested" title="Face photo" message="We need a new photo: the background is not plain white." hint="Stand in front of a white wall, facing the light." actions={<FileButton icon="camera" accept="image/*" capture="user">Take a photo</FileButton>} />
          <UploadTile state="done" compact title="eVisa-MA-2027-0048812.pdf" message="Stored exactly as downloaded from the portal" />
        </GridAuto>
      </Section>

      <Section title="DefinitionList">
        <Card gap={2}>
          <DefinitionList items={[
            { label: 'Visa', value: 'Morocco eVisa · single entry' },
            { label: 'Passport number', value: 'AB1234567', data: true },
            { label: 'Dates', value: '12 May to 24 May 2027' },
          ]} />
        </Card>
        <Card gap={0}>
          <DefinitionList variant="facts" items={[
            { label: 'Entries', value: 'Single' },
            { label: 'Valid for', value: '180 days' },
            { label: 'Stay', value: 'Up to 30 days' },
            { label: 'Typical decision', value: 'About 3 working days' },
          ]} />
        </Card>
      </Section>

      <Section title="Timeline">
        <Timeline items={[
          { state: 'done', title: 'Paid', meta: '3 May 2027, 14:02' },
          { state: 'action', title: 'We need a new photo for Daniel', meta: 'We file everyone on the order together, once the photo passes.' },
          { state: 'current', title: 'We check your application', meta: 'A person on our team checks every detail.' },
          { state: 'upcoming', title: 'Filed with the government', meta: 'We email you the government’s reference.' },
          { state: 'upcoming', title: 'Decision' },
        ]} />
        <Timeline items={[
          { state: 'done', title: 'Filed with the government', meta: <>20 Jan 2027, 09:15 · Reference <Data>LK-2027-118204</Data></> },
          { state: 'approved', title: 'Approved by the Sri Lankan government', meta: '21 Jan 2027 · the document below is exactly as issued' },
        ]} />
        <Timeline items={[
          { state: 'done', title: 'Filed with the government', meta: '20 Jan 2027, 09:15' },
          { state: 'rejected', title: 'Refused by the government', meta: '22 Jan 2027 · we emailed you the reason and your next steps' },
        ]} />
      </Section>

      <Section title="Avatar, PersonPick, Faq, EmptyState, Data">
        <Cluster>
          <Avatar icon="person" />
          <Avatar tone="brand">1</Avatar>
          <Avatar tone="success" size="lg" icon="check" />
          <Text>Order <Data>DV-20418</Data></Text>
        </Cluster>
        <Card compact gap={2}>
          <ul className="dv-list-plain dv-list-plain--stack">
            <li><PersonPick href="#noa" name="Noa Levi" meta="Lead traveler" end={<InlineStatus tone="ok">Complete</InlineStatus>} /></li>
            <li><PersonPick href="#daniel" name="Daniel Levi" meta="Child · 2 fields left" current /></li>
          </ul>
        </Card>
        <div>
          <Faq open question="Is this the official government site?">No. Discovery Visas is a private company. Only the Moroccan government decides and issues the eVisa.</Faq>
          <Faq question="What happens if the government refuses?">We tell you what the government said and what you can do next.</Faq>
        </div>
        <Card gap={0}>
          <EmptyState icon="globe" title="No trips yet" action={<LinkButton href="#destinations">See destinations</LinkButton>}>When you apply, your orders and the government’s documents appear here.</EmptyState>
        </Card>
      </Section>

      <Section title="Site layout classes: dv-prose, dv-country, dv-sticky, dv-only-wide / dv-only-narrow, dv-actions--stack">
        <div className="dv-prose">
          <h2 className="dv-h2">Refund policy</h2>
          <p>If the government refuses, see which fees are returned in <a href="#refunds">the table below</a>.</p>
          <ul><li>The government fee follows the government’s own rules.</li><li>Our service fee is returned if we made a mistake.</li></ul>
        </div>
        <div className="dv-country">
          <Card gap={2}><Heading level={3}>Top block</Heading><Text size="sm" muted>First in the DOM.</Text></Card>
          <Card gap={2} className="dv-sticky"><Heading level={3}>Aside</Heading><Text size="sm" muted>Second in the DOM; column 2 across both rows when wide.</Text></Card>
          <Card gap={2}><Heading level={3}>Rest</Heading><Text size="sm" muted>Third in the DOM.</Text><Text size="sm" className="dv-only-wide">Only when wide.</Text><Text size="sm" className="dv-only-narrow">Only when narrow.</Text></Card>
        </div>
        <Actions stack><LinkButton href="#back" variant="secondary">Back</LinkButton><LinkButton href="#next">Continue</LinkButton></Actions>
      </Section>

      <Section title="Icon set">
        <ul className="g-icons">
          {iconNames.map((name) => <li key={name}><Icon name={name} /><span>{name}</span></li>)}
        </ul>
      </Section>

      <Section title="Back office: Table, Chip, Due, StatTile" bo>
        <Tiles>
          <StatTile label="Overdue" value="1" tone="danger" />
          <StatTile label="Due today" value="3" tone="warning" />
          <StatTile label="Unassigned" value="4" />
        </Tiles>
        <Cluster gap={2} role="group" aria-label="Filter by status">
          <Chip pressed count={42}>All</Chip>
          <Chip pressed={false} count={6}>Draft</Chip>
          <Chip href="#needs-info" count={5}>Needs info (link)</Chip>
          <Chip href="#ready" current count={9}>Ready (current link)</Chip>
          <Chip pressed icon="check">Approved</Chip>
          <Chip pressed={false} icon="close">Refused</Chip>
        </Cluster>
        <Table label="Application queue">
          <THead><tr><Th>Applicant</Th><Th>Status</Th><Th sort="ascending" sortHref="#sort">File by</Th><Th>Agent</Th><Th>Order</Th></tr></THead>
          <TBody>
            <Tr><Td><a href="#1">Peretz, Eli</a></Td><Td><StatusBadge status="ready_to_submit" /></Td><Td><Due urgency="overdue">Overdue · 1 day</Due></Td><Td>Dana K.</Td><Td><Data>DV-20391</Data></Td></Tr>
            <Tr selected><Td><a href="#2">Levi, Noa</a> <TableMuted>+1</TableMuted></Td><Td><StatusBadge status="draft" /></Td><Td><Due urgency="today">Today, 17:00</Due></Td><Td>Dana K.</Td><Td><Data>DV-20418</Data></Td></Tr>
            <Tr><Td><a href="#3">Haddad, Rami</a></Td><Td><StatusBadge status="submitted" /></Td><Td><Due>Filed 4 May</Due></Td><Td><TableMuted>Unassigned</TableMuted> <Button variant="ghost" size="sm" tight>Assign to me</Button></Td><Td><Data>DV-20440</Data></Td></Tr>
          </TBody>
        </Table>
        <Table label="Empty queue">
          <THead><tr><Th>Applicant</Th><Th>Status</Th><Th>File by</Th></tr></THead>
          <TableEmpty colSpan={3}>No applications match these filters. <a href="#clear">Clear filters</a></TableEmpty>
        </Table>
      </Section>

      <Section title="Back office: Tabs, KeyValueList, DocPreview" bo>
        <Tabs label="Application sections" current="details" items={[
          { key: 'details', label: 'Details', href: '#details' },
          { key: 'activity', label: 'Activity', href: '#activity', count: 5 },
        ]} />
        <Cluster align="start">
          <PersonPick variant="boxed" href="#noa" name="Noa Levi" meta="Lead traveler" end={<StatusBadge status="ready_to_submit" />} />
          <PersonPick variant="boxed" href="#daniel" current name="Daniel Levi" meta="Child · 1 check failed" end={<StatusBadge status="draft" />} />
        </Cluster>
        <Card variant="flat" gap={2}>
          <Heading level={2} look={4}>Applicant data</Heading>
          <KeyValueList items={[
            { label: 'Given names', value: 'Daniel', check: { result: 'pass', text: 'Matches scan' } },
            { label: 'Passport number', value: 'AB7654321', data: true, check: { result: 'pass', text: 'Matches scan' } },
            { label: 'Passport expiry', value: '14 Aug 2027', check: { result: 'fail', text: 'Too soon' } },
            { label: 'Occupation', value: 'Student', check: { result: 'none', text: 'Typed by traveler' } },
            { label: 'Home address', value: '12 Dizengoff St, Tel Aviv-Yafo', detail: 'Typed in English letters by the traveler', check: { result: 'pass', text: 'In official lists' } },
          ]} />
        </Card>
        <Card variant="flat" gap={3}>
          <Heading level={2} look={4}>Filing</Heading>
          <KeyValueList plain items={[
            { label: 'Status', value: <StatusBadge status="draft" /> },
            { label: 'File by', value: <Due urgency="today">Today, 17:00</Due> },
            { label: 'Agent', value: <>Dana K. <Button variant="ghost" size="sm" tight>Reassign</Button></> },
          ]} />
        </Card>
        <Card variant="flat">
          <Heading level={2} look={4}>Documents</Heading>
          <Tiles min="md" gap={6}>
            <DocPreview title="Passport page" status={<InlineStatus tone="ok">Readable, details match</InlineStatus>} actions={<Button variant="secondary" size="sm">Open</Button>} />
            <DocPreview title="Face photo" icon="person" status={<InlineStatus tone="error">Background is not plain white</InlineStatus>} actions={<><Button variant="secondary" size="sm">Open</Button><LinkButton href="#request" size="sm">Request new photo</LinkButton></>} />
          </Tiles>
        </Card>
      </Section>

      <Section title="Back office: Checklist (submission panel), CopyField (assist panel)" bo>
        <Card variant="flat" gap={2}>
          <RowBetween><Heading level={2} look={4}>Submission · Morocco</Heading><Due urgency="today">Today, 17:00</Due></RowBetween>
          <Checklist>
            <ChecklistItem state="done" title="Data checked" meta="Dana K. · 8 May, 09:02" />
            <ChecklistItem state="done" title="Fill the official form" meta="Dana K. · 8 May, 09:21"><a href="https://example.com">Open the official portal</a></ChecklistItem>
            <ChecklistItem state="done" byHand title="Solve the CAPTCHA" meta="Dana K. · 8 May, 09:22" />
            <ChecklistItem state="current" index={4} byHand title="Final submit" meta="Tick after you pressed submit on the portal yourself" />
            <ChecklistItem state="upcoming" index={5} title="Pay the government fee" />
            <ChecklistItem state="blocked" title="Record the government reference" meta="Needed to mark as Submitted">
              <TextField id={`${p}-gov-ref`} label="Government reference" size="sm" latin messageSize="xs" message={{ tone: 'error', text: 'Paste the reference from the portal. It is required before Submitted.' }} />
            </ChecklistItem>
          </Checklist>
          <Button size="sm" block disabled>Mark as submitted</Button>
        </Card>
        <Card variant="flat" gap={2}>
          <Heading level={2} look={4}>Assist panel · page 1 of the official form</Heading>
          <div>
            <CopyField label="Surname" value="LEVI" />
            <CopyField label="Passport number" value="AB7654321" />
            <CopyField label="Address" value="12 Dizengoff St, Tel Aviv-Yafo" data={false} />
          </div>
        </Card>
      </Section>

      <Section title="Dialog (native dialog element)" bo>
        <Dialog titleId={`${p}-ri-title`} open className="g-dialog">
          <DialogHeader titleId={`${p}-ri-title`} title="Request info for Daniel Levi" closeHref="#close" />
          <DialogBody as="form" id={`${p}-ri-form`}>
            <SelectField id={`${p}-ri-tpl`} label="Template" size="sm"><option>Face photo: new photo needed</option></SelectField>
            <Fieldset legend="What the traveler must fix" legendStyle="label">
              <Checkbox size="sm" defaultChecked>Face photo</Checkbox>
              <Checkbox size="sm">Passport page</Checkbox>
            </Fieldset>
            <Notice>Sending changes the status to <strong>Needs info</strong> and emails the traveler a direct link to the fix.</Notice>
          </DialogBody>
          <DialogFooter>
            <LinkButton href="#cancel" variant="secondary" size="sm">Cancel</LinkButton>
            <Button type="submit" form={`${p}-ri-form`} size="sm">Send request</Button>
          </DialogFooter>
        </Dialog>
        <Dialog titleId={`${p}-rd-title`} open wide className="g-dialog">
          <DialogHeader titleId={`${p}-rd-title`} title="Record the government’s decision" />
          <DialogBody>
            <Text muted>Golan Shira · Vietnam e-Visa · order <Data>DV-20402</Data></Text>
            <Notice tone="danger">Saving sets the status to <strong>Rejected</strong> and emails the traveler the reason and their next steps.</Notice>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" size="sm">Cancel</Button>
            <Button variant="danger" size="sm">Record refusal</Button>
          </DialogFooter>
        </Dialog>
      </Section>

      <Section title="SiteHeader / SiteFooter">
        <div className="g-frame"><SiteChrome><span /></SiteChrome></div>
      </Section>

      <Section title="BackofficeNav / BackofficeHeader" bo>
        <div className="g-frame">
          <BackofficeShell nav={<BackofficeNav brand="Discovery Visas" product="Back office" items={boNav} user="Dana K. · Agent" />}>
            <BackofficeHeader breadcrumb={<><a href="#queue">Applications</a> / <Data>DV-20418</Data></>} title="Daniel Levi" status={<StatusBadge status="draft" />} meta="Morocco eVisa · single entry · arriving 12 May 2027" />
            <BackofficeHeader title="Applications" actions={<SearchInput size="sm" wrapClassName="dv-app__search" aria-label="Search applications" placeholder="Name, passport, order or government reference" />} />
          </BackofficeShell>
        </div>
      </Section>
    </>
  );
}

/** A whole traveler screen (Apply: Trip) to compare with the design. */
export function ApplyTripScreen({ p, theme }: { p: string; theme: 'light' | 'dark' }) {
  return (
    <PageShell theme={theme} className="g-screen">
      <SiteChrome>
        <Backdrop>
          <Main>
            <Stepper current={0} />
            <Split>
              <SplitMain>
                <Stack gap={2}>
                  <Heading level={1}>Your trip</Heading>
                  <Text measure>Tell us where and when. We use this to check the apply window for your dates.</Text>
                </Stack>
                <Card as="form">
                  <FieldsGrid>
                    <SelectField id={`${p}-t-dest`} label="Destination"><option>Morocco</option></SelectField>
                    <SelectField id={`${p}-t-prod`} label="Visa"><option>eVisa · single entry</option></SelectField>
                    <TextField id={`${p}-t-arr`} label="Arrival date" defaultValue="12 May 2027" message={{ tone: 'ok', text: 'Inside the apply window. Apply by 5 May 2027.' }} />
                    <TextField id={`${p}-t-dep`} label="Departure date" defaultValue="24 May 2027" />
                    <SelectField id={`${p}-t-port`} label="Port of entry"><option>Marrakech Menara Airport</option></SelectField>
                    <TextField id={`${p}-t-stay`} label="Where you will stay" placeholder="Hotel name or address in Morocco" />
                  </FieldsGrid>
                </Card>
                <Actions><span /><LinkButton href="#travelers">Continue</LinkButton></Actions>
              </SplitMain>
              <SplitAside aria-label="Order summary">
                <Card gap={3}>
                  <Heading level={2} look={3}>Morocco eVisa</Heading>
                  <Text size="sm" muted>Single entry · arriving 12 May 2027 · 2 travelers</Text>
                  <FeeSummary governmentFee={gov} serviceFee={service} total={total} />
                </Card>
                <Text size="sm" className="dv-inline"><Icon name="check" size="sm" />Saved. You can leave and come back on any device.</Text>
              </SplitAside>
            </Split>
          </Main>
        </Backdrop>
      </SiteChrome>
    </PageShell>
  );
}

/** A whole back-office screen (queue) to compare with the design. */
export function QueueScreen({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <BackofficeShell theme={theme} className="g-screen" nav={<BackofficeNav brand="Discovery Visas" product="Back office" items={boNav} user="Dana K. · Agent" />}>
      <BackofficeHeader title="Applications" actions={<SearchInput size="sm" wrapClassName="dv-app__search" aria-label="Search applications" placeholder="Name, passport, order or government reference" />} />
      <Tiles>
        <StatTile label="Overdue" value="1" tone="danger" />
        <StatTile label="Due today" value="3" tone="warning" />
        <StatTile label="Unassigned" value="4" />
        <StatTile label="Dana K." value="12 open" />
        <StatTile label="Yoav R." value="9 open" />
        <StatTile label="Michal S." value="7 open" />
      </Tiles>
      <Cluster gap={2} role="group" aria-label="Filter by status">
        <Chip pressed count={42}>All</Chip>
        <Chip pressed={false} count={6}>Draft</Chip>
        <Chip pressed={false} count={5}>Needs info</Chip>
        <Chip pressed={false} count={9}>Ready to submit</Chip>
        <Chip pressed={false} count={18}>Submitted</Chip>
        <span className="dv-spacer" />
        <Select size="sm" wrapClassName="dv-filter" aria-label="Country"><option>All countries</option></Select>
        <Select size="sm" wrapClassName="dv-filter" aria-label="Agent"><option>All agents</option></Select>
      </Cluster>
      <Table label="Application queue">
        <THead><tr><Th>Applicant</Th><Th>Country</Th><Th>Status</Th><Th>Arrival</Th><Th sort="ascending" sortButton={{}}>File by</Th><Th>Agent</Th><Th>Order</Th></tr></THead>
        <TBody>
          <Tr><Td><a href="#1">Peretz, Eli</a></Td><Td>India</Td><Td><StatusBadge status="ready_to_submit" /></Td><Td>9 May 2027</Td><Td><Due urgency="overdue">Overdue · 1 day</Due></Td><Td>Dana K.</Td><Td><Data>DV-20391</Data></Td></Tr>
          <Tr><Td><a href="#2">Levi, Noa</a> <TableMuted>+1</TableMuted></Td><Td>Morocco</Td><Td><StatusBadge status="ready_to_submit" /></Td><Td>12 May 2027</Td><Td><Due urgency="today">Today, 17:00</Due></Td><Td>Dana K.</Td><Td><Data>DV-20418</Data></Td></Tr>
          <Tr><Td><a href="#3">Cohen, Amir</a></Td><Td>Vietnam</Td><Td><StatusBadge status="needs_info" /></Td><Td>20 May 2027</Td><Td>Waiting for traveler</Td><Td>Yoav R.</Td><Td><Data>DV-20425</Data></Td></Tr>
          <Tr><Td><a href="#4">Friedman, Maya</a> <TableMuted>+2</TableMuted></Td><Td>Tanzania</Td><Td><StatusBadge status="approved" /></Td><Td>30 May 2027</Td><Td>Decided 6 May</Td><Td>Yoav R.</Td><Td><Data>DV-20446</Data></Td></Tr>
          <Tr><Td><a href="#5">Golan, Shira</a></Td><Td>Vietnam</Td><Td><StatusBadge status="rejected" /></Td><Td>25 May 2027</Td><Td>Decided 5 May</Td><Td>Michal S.</Td><Td><Data>DV-20402</Data></Td></Tr>
        </TBody>
      </Table>
      <RowBetween className="dv-muted">
        <p>Showing 5 of 42, soonest filing deadline first</p>
        <Cluster gap={2}><Button variant="secondary" size="sm" disabled>Previous</Button><Button variant="secondary" size="sm">Next</Button></Cluster>
      </RowBetween>
    </BackofficeShell>
  );
}

/** The confirmation screen: narrow column, timeline, receipt. */
export function ConfirmationScreen({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <PageShell theme={theme} className="g-screen">
      <SiteChrome>
        <Main topLarge>
          <Narrow className="dv-screen dv-stack dv-gap-6">
            <Stack gap={3}>
              <Avatar tone="success" size="lg" icon="check" />
              <Heading level={1}>Payment received</Heading>
              <Text size="lead">Thank you, Noa. Your order number is <Data className="dv-strong">DV-20418</Data>. We sent the receipt to noa@example.com.</Text>
            </Stack>
            <Card as="section">
              <Heading level={2} look={3}>What happens next</Heading>
              <Timeline items={[
                { state: 'done', title: 'Paid', meta: '3 May 2027, 14:02' },
                { state: 'current', title: 'We check your application', meta: 'A person on our team checks every detail, usually within one working day.' },
                { state: 'upcoming', title: 'Filed with the government', meta: 'We email you the government’s reference.' },
                { state: 'upcoming', title: 'Decision', meta: 'The Moroccan government decides. We send you its document exactly as issued.' },
              ]} />
            </Card>
            <Card as="section" gap={2}>
              <Heading level={2} look={3}>Receipt</Heading>
              <FeeSummary governmentFee={gov} serviceFee={service} total={total} />
            </Card>
            <Cluster className="dv-stack-narrow">
              <LinkButton href="#track">Track this order</LinkButton>
              <LinkButton href="#account" variant="secondary">Create an account</LinkButton>
            </Cluster>
          </Narrow>
        </Main>
      </SiteChrome>
    </PageShell>
  );
}
