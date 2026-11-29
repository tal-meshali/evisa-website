import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';

type Gap = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10;

/** Standard HTML attributes (id, role, aria-*, data-*, event handlers) plus the element to render. No style. */
export interface BoxProps extends Attrs<HTMLAttributes<HTMLElement>> {
  /** Element to render. */
  as?: ElementType;
  children?: ReactNode;
}

function box(base: string, { as, className, ...rest }: BoxProps & { 'data-theme'?: string }, extra?: string | false) {
  const Comp: ElementType = as ?? 'div';
  return <Comp className={cx(base, extra, className)} {...noStyle(rest)} />;
}

export interface PageShellProps extends BoxProps {
  /** Force a theme on this subtree; leave out to follow the device setting. */
  theme?: 'light' | 'dark';
}

/** .dv-page.dv-shell: the container every traveler page sits in (header, content, footer). */
export function PageShell({ theme, ...rest }: PageShellProps) {
  return box('dv-page dv-shell', { 'data-theme': theme, ...rest });
}

export interface MainProps extends BoxProps {
  /** More space above (confirmation page). */
  topLarge?: boolean;
  gap?: Gap;
}

/** <main class="dv-wrap dv-main">: the padded page column. */
export function Main({ topLarge, gap, as = 'main', ...rest }: MainProps) {
  return box('dv-wrap dv-main', { as, ...rest }, cx(topLarge && 'dv-main--top-lg', gap && `dv-gap-${gap}`));
}

/** Hook for the decorative photo behind the apply flow. Ships without an image (see README). */
export function Backdrop(props: BoxProps) {
  return box('dv-backdrop', props);
}

export interface SplitProps extends BoxProps {
  /** 'page' (apply, country), 'hero' (home, centred), 'dense' (back office detail). */
  variant?: 'page' | 'hero' | 'dense';
}

export function Split({ variant = 'page', ...rest }: SplitProps) {
  return box('dv-split', rest, variant !== 'page' && `dv-split--${variant}`);
}

export interface SplitMainProps extends BoxProps {
  /** Marks the part that animates between screens (.dv-screen). Default true. */
  screen?: boolean;
  gap?: Gap;
}

export function SplitMain({ screen = true, gap, ...rest }: SplitMainProps) {
  return box('dv-split__main', rest, cx(screen && 'dv-screen', gap && `dv-gap-${gap}`));
}

export interface SplitAsideProps extends BoxProps {
  /** Show the aside before the main part (traveler picker). */
  first?: boolean;
  /** Required: an <aside> needs an accessible name. */
  'aria-label': string;
}

export function SplitAside({ first, as = 'aside', ...rest }: SplitAsideProps) {
  return box('dv-split__aside', { as, ...rest }, first && 'dv-split__aside--first');
}

export interface NarrowProps extends BoxProps {
  /** 'form' 640px, 'md' 720px, 'lg' 880px. */
  width?: 'form' | 'md' | 'lg';
}

export function Narrow({ width = 'form', ...rest }: NarrowProps) {
  return box('dv-narrow', rest, width !== 'form' && `dv-narrow--${width}`);
}

export interface StackProps extends BoxProps {
  gap?: Gap;
}

/** Vertical flow. Default gap 16px. */
export function Stack({ gap, ...rest }: StackProps) {
  return box('dv-stack', rest, gap && gap !== 4 && `dv-gap-${gap}`);
}

export interface ClusterProps extends BoxProps {
  gap?: Gap;
  align?: 'center' | 'start';
}

/** Wrapping row. Default gap 12px. */
export function Cluster({ gap, align, ...rest }: ClusterProps) {
  return box('dv-cluster', rest, cx(gap && gap !== 3 && `dv-gap-${gap}`, align === 'start' && 'dv-cluster--start'));
}

export interface RowBetweenProps extends BoxProps {
  align?: 'center' | 'baseline' | 'end';
  wrap?: boolean;
  gap?: Gap;
}

/** Two ends pushed apart: a heading and its action. */
export function RowBetween({ align = 'center', wrap, gap, ...rest }: RowBetweenProps) {
  return box('dv-row-between', rest, cx(align !== 'center' && `dv-row-between--${align}`, wrap && 'dv-row-between--wrap', gap && gap !== 3 && `dv-gap-${gap}`));
}

export interface ActionsProps extends BoxProps {
  /** On narrow pages: full-width buttons in a column, the primary (last) one on top. */
  stack?: boolean;
}

/** Back / Continue row at the end of an apply step. With one child, put an empty <span /> first. */
export function Actions({ stack, ...rest }: ActionsProps) {
  return box('dv-actions', rest, stack && 'dv-actions--stack');
}

export interface TilesProps extends BoxProps {
  /** Minimum tile width: 'sm' 150px, 'md' 240px. */
  min?: 'sm' | 'md';
  gap?: Gap;
}

export function Tiles({ min = 'sm', gap, ...rest }: TilesProps) {
  return box('dv-tiles', rest, cx(min === 'md' && 'dv-tiles--md', gap && gap !== 4 && `dv-gap-${gap}`));
}

/** As many 300px columns as fit: upload tiles. */
export function GridAuto(props: BoxProps) {
  return box('dv-grid-auto', props);
}

export interface HeadingProps extends Attrs<HTMLAttributes<HTMLHeadingElement>> {
  /** The tag: document outline. */
  level: 1 | 2 | 3 | 4;
  /** The look. Default: same as the level. 'display' is the home page hero. */
  look?: 1 | 2 | 3 | 4 | 'display';
}

/** Heading whose tag (outline) and look (size) are chosen separately, as the design does. */
export function Heading({ level, look, className, ...rest }: HeadingProps) {
  const Comp = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4';
  const appearance = look ?? level;
  return <Comp className={cx(appearance === 'display' ? 'dv-display' : `dv-h${appearance}`, className)} {...noStyle(rest)} />;
}

export interface TextProps extends BoxProps {
  size?: 'lead' | 'md' | 'sm' | 'xs';
  muted?: boolean;
  /** Limit the line length to about 60 characters. */
  measure?: boolean;
}

const textClass = { lead: 'dv-lead', md: 'dv-text', sm: 'dv-text-sm', xs: 'dv-text-xs' } as const;

/** A paragraph in one of the four text sizes. */
export function Text({ size = 'md', muted, measure, as = 'p', ...rest }: TextProps) {
  return box(textClass[size], { as, ...rest }, cx(muted && 'dv-muted', measure && 'dv-measure'));
}
