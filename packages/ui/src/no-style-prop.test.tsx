import type { ComponentType, ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as ui from './index';
import { Button, Card, Chip, DialogBody, LinkButton, Stack, Text, noStyle } from './index';

/**
 * CONTRACTS.md: no inline style in shipped components (a strict content security policy is a goal).
 * The types refuse a `style` prop, and the components drop it at runtime for callers that get past
 * the types (plain JavaScript, casts, spreads of unknown objects).
 */

const fee = { governmentFee: { kind: 'government_fee', amountMinor: 100, currency: 'ILS' }, serviceFee: { kind: 'service_fee', amountMinor: 100, currency: 'ILS' } };
const company = { legalName: 'x', registrationNumber: 'x', address: 'x' };

/** The smallest valid props for every exported component. A new component must be added here. */
const minimalProps: Record<string, Record<string, unknown>> = {
  Icon: { name: 'check' },
  Button: {}, LinkButton: { href: '/x' },
  Field: {}, FieldsGrid: {}, FieldGroup: { labelledBy: 'l' }, GroupLabel: { id: 'l' }, Label: { htmlFor: 'i' }, Input: {}, Select: {}, Textarea: {},
  Checkbox: { children: 'c' }, FieldMessage: { tone: 'ok', children: 'm' }, InlineStatus: { tone: 'ok', children: 'm' },
  Fieldset: { legend: 'l' }, SearchInput: { 'aria-label': 's' },
  TextField: { id: 'a', label: 'l' }, SelectField: { id: 'b', label: 'l' }, TextareaField: { id: 'c', label: 'l' },
  Notice: { children: 'n' }, Badge: { children: 'b' }, StatusBadge: { status: 'draft' },
  Stepper: { current: 1, steps: [{ key: 'a', label: 'A', href: '/a' }, { key: 'b', label: 'B' }] },
  Card: {}, FeeSummary: fee,
  UploadTile: { state: 'uploading', title: 't', progress: 10, progressLabel: 'p' }, FileButton: { children: 'f' },
  DefinitionList: { items: [{ label: 'a', value: 'b' }] }, KeyValueList: { items: [{ label: 'a', value: 'b', check: { result: 'pass', text: 'ok' } }] },
  Data: { children: 'd' },
  Table: { label: 't' }, THead: {}, TBody: {}, Tr: {}, Th: { sortHref: '/s' }, Td: {}, TableMuted: {}, TableEmpty: { colSpan: 1, children: 'e' },
  Due: { urgency: 'today', children: 'd' }, Chip: { children: 'c' }, StatTile: { label: 'l', value: 'v' },
  Tabs: { label: 't', current: 'a', items: [{ key: 'a', label: 'A', href: '/a' }] },
  Dialog: { titleId: 't', children: 'd' }, DialogHeader: { titleId: 't', title: 'T', closeHref: '/c' }, DialogBody: {}, DialogFooter: {}, ModalDialog: { titleId: 't', children: 'd' },
  Timeline: { items: [{ state: 'done', title: 't' }] },
  Checklist: {}, ChecklistItem: { state: 'done', title: 't' },
  CopyField: { label: 'l', value: 'v' },
  EmptyState: { title: 't' },
  SiteHeader: { brand: 'b', links: [{ href: '/', label: 'l' }], account: { href: '/t', label: 'a' } }, SiteHeaderMenu: { children: null },
  SiteFooter: { brand: 'b', tagline: 't', notGovernmentNotice: 'n', company, links: [{ href: '/', label: 'l' }] },
  BackofficeNav: { brand: 'b', product: 'p', items: [{ href: '/', label: 'l', icon: 'list' }] }, BackofficeShell: { nav: null, children: 'c' }, BackofficeHeader: { title: 't' },
  Avatar: {}, PersonPick: { href: '/p', name: 'n' }, DocPreview: { title: 't' }, Faq: { question: 'q', children: 'a' },
  PageShell: {}, Main: {}, Backdrop: {}, Split: {}, SplitMain: {}, SplitAside: { 'aria-label': 'a' }, Narrow: {}, Stack: {}, Cluster: {},
  RowBetween: {}, Actions: {}, Tiles: {}, GridAuto: {}, Heading: { level: 2 }, Text: {},
};

const components = Object.entries(ui).filter(([name, value]) => /^[A-Z]/.test(name) && typeof value === 'function' && name !== 'FeeSummaryError') as Array<
  [string, ComponentType<Record<string, unknown>>]
>;

describe('no component lets an inline style through', () => {
  it('the table below covers every exported component', () => {
    expect(components.map(([name]) => name).sort()).toEqual(Object.keys(minimalProps).sort());
    expect(components.length).toBeGreaterThan(70);
  });

  it.each(components)('%s drops a style prop', (name, Component) => {
    const props = { ...minimalProps[name], style: { color: 'red' }, linkProps: { style: { color: 'red' } }, sortButton: undefined };
    const out = renderToStaticMarkup(<Component {...props} />);
    expect(out.length).toBeGreaterThan(0);
    expect(out).not.toMatch(/\sstyle=/);
    expect(out).not.toContain('color:red');
  });

  it('also on the paths that spread a nested object', () => {
    const cast = (element: unknown) => renderToStaticMarkup(element as ReactElement);
    expect(cast(<ui.Th sortButton={{ style: { color: 'red' } } as never}>x</ui.Th>)).not.toMatch(/\sstyle=/);
    expect(cast(<Chip href="/x" {...({ style: { color: 'red' } } as object)}>x</Chip>)).not.toMatch(/\sstyle=/);
    expect(cast(<Card as="form" {...({ style: { color: 'red' } } as object)} />)).not.toMatch(/\sstyle=/);
  });

  it('noStyle removes only style', () => {
    expect(noStyle({ id: 'a', style: { color: 'red' }, className: 'b' })).toEqual({ id: 'a', className: 'b' });
    expect(noStyle(undefined)).toEqual({});
  });

  it('the types refuse style and misspelt props', () => {
    const probes = [
      // @ts-expect-error style is not accepted
      <Button style={{ color: 'red' }}>x</Button>,
      // @ts-expect-error style is not accepted
      <LinkButton href="/x" style={{ color: 'red' }}>x</LinkButton>,
      // @ts-expect-error style is not accepted
      <Stack style={{ color: 'red' }} />,
      // @ts-expect-error style is not accepted
      <Card style={{ color: 'red' }} />,
      // @ts-expect-error style is not accepted
      <DialogBody style={{ color: 'red' }} />,
      // @ts-expect-error a misspelt prop is an error (no index signature)
      <Stack gapp={3} />,
      // @ts-expect-error a misspelt prop is an error (no index signature)
      <Text sise="sm">x</Text>,
      // @ts-expect-error a misspelt prop is an error (no index signature)
      <Card floatin />,
      // @ts-expect-error pressed belongs to the button form of Chip
      <Chip href="/x" pressed>x</Chip>,
      // Allowed: standard attributes, data-*, aria-*, and form or link attributes on Card
      <Stack id="a" role="group" aria-label="b" data-x="1" />,
      <Card as="form" action="/save" method="post" />,
      <Card as="a" href="/x" />,
      <DialogBody as="form" id="f" action="/save" />,
    ];
    expect(probes.length).toBe(13);
  });
});
