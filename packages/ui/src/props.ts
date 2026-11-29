/**
 * Shared prop helpers. A strict content security policy is a goal, so no component accepts an inline
 * style: `Attrs` removes it from the types (passing it is a compile error) and `noStyle` drops it at
 * runtime (for plain JavaScript callers and casts).
 */

/** Standard HTML attributes of an element, without `style`. */
export type Attrs<T> = Omit<T, 'style'> & { style?: never };

/** Extra props for the link component given as `linkAs` (next/link: prefetch, replace, scroll). */
export type LinkExtraProps = Record<string, unknown>;

/** Returns the props without `style`. */
export function noStyle<T extends object>(props: T | undefined): Omit<T, 'style'> {
  if (!props) return {} as Omit<T, 'style'>;
  if (!('style' in props)) return props;
  const { style: _dropped, ...rest } = props as T & { style?: unknown };
  void _dropped;
  return rest as Omit<T, 'style'>;
}
