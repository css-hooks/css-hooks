/**
 * CSS Hooks core library
 *
 * @packageDocumentation
 */

export type { CSSPropertyConflicts } from "./css-property-conflicts.ts";

/**
 * A term or logical combination thereof
 *
 * @typeParam Term - The basic term type to enhance with Boolean operations
 *
 * @public
 */
export type Condition<Term> =
  | Term
  | { and: Condition<Term>[] }
  | { or: Condition<Term>[] }
  | { not: Condition<Term> };

/**
 * Converts a declaration value into a string.
 *
 * @remarks
 * Used for merging a conditional property value with the fallback value
 *
 * @param value - The value to stringify
 * @param propertyName - The property name corresponding to the value being
 *   stringified
 *
 * @returns The stringified value, or `null` if the value cannot be stringified
 *
 * @public
 */
export type StringifyFn = (
  value: unknown,
  propertyName: string,
) => string | null;

/**
 * A unit of CSS logic that can be used for conditional inline styles
 *
 * @remarks
 * Supported types include:
 *
 * 1. A selector hook, where `&` is used as a placeholder for the element for which
 *    the hook activates. The `&` character must appear somewhere.
 * 2. An at-rule hook beginning with `@media`, `@container`, `@supports`, or
 *    `@scope`, followed by a space. `@scope` requires an explicit scope root.
 * 3. The `@starting-style` at-rule hook with no additional parameters.
 * 4. A named Boolean flag hook beginning with `%`.
 *
 * @public
 */
export type Hook =
  | `${string}&${string}`
  | `@${"media" | "container" | "supports"} ${string}`
  | `@scope (${string})`
  | "@starting-style"
  | `%${string}`;

/**
 * Extracts the flags from a list of hooks.
 *
 * @typeParam Hooks - The hooks from which to extract flags
 */
type Flag<Hooks extends readonly Hook[]> = Extract<Hooks[number], `%${string}`>;

/** Style declarations that set a flag for an element and its descendants */
type FlagStyle = Record<never, never>;

const fallbackMarker = "var(--ch-revert-layer,revert-layer)";
const fallbackMarkerPattern = new RegExp(
  fallbackMarker.replace(/[-()]/g, x => `\\${x}`),
  "g",
);

/**
 * Extracts required keys.
 *
 * @typeParam Value - The value from which to extract required keys
 */
type RequiredKeys<Value> = Value extends object
  ? {
      [P in keyof Value]-?: Record<never, never> extends Pick<Value, P>
        ? never
        : P;
    }[keyof Value]
  : never;

/**
 * Marks conflicting keys as `never`.
 *
 * @typeParam Value - The object to validate
 * @typeParam Conflicts - A map from keys to the keys with which they conflict
 * @typeParam Previous - The preceding objects to check for conflicts
 */
type ConflictConstraint<
  Value extends object,
  Conflicts extends object,
  Previous,
> = {
  [P in RequiredKeys<Value> & keyof Value]: P extends keyof Conflicts
    ? Extract<Conflicts[P], RequiredKeys<Previous>> extends never
      ? Value[P]
      : never
    : Value[P];
};

/**
 * Combines two object types.
 *
 * @typeParam Base - The object to override
 * @typeParam Next - The override object
 */
type Override<Base, Next> = Omit<Base, RequiredKeys<Next>> & Next;

/** Values that represent an absent object */
type Absent = false | null | undefined;

/**
 * Applies an override.
 *
 * @typeParam Base - The object to override
 * @typeParam Next - The override object
 */
type ApplyOverride<Base, Next extends object | Absent> = Next extends Absent
  ? Base
  : Override<Base, Next>;

/**
 * Applies a series of overrides.
 *
 * @remarks
 * Overrides apply from left to right, giving the last one the highest
 * precedence.
 *
 * @typeParam Base - The object to override
 * @typeParam Values - The override objects
 */
type ApplyOverrides<
  Base,
  Values extends readonly (object | Absent)[],
> = Values extends readonly [
  infer Next extends object | Absent,
  ...infer Rest extends readonly (object | Absent)[],
]
  ? ApplyOverrides<ApplyOverride<Base, Next>, Rest>
  : Base;

/**
 * Checks an override for keys that conflict with previous objects.
 *
 * @remarks
 * The outer `Value &` preserves inference of supplied keys, preventing fallback
 * to an all-optional style type that would bypass conflict checks.
 *
 * @typeParam Conflicts - A map from keys to the keys with which they conflict
 * @typeParam Previous - A tuple of earlier argument types
 * @typeParam Value - The current argument type, either an object or an absent
 *   value
 */
type CheckedOverride<
  Conflicts extends object,
  Previous extends readonly unknown[],
  Value extends object | Absent,
> = Value &
  (Value extends Absent
    ? Value
    : object & ConflictConstraint<Value & object, Conflicts, Previous[number]>);

/**
 * Determines the merged object type.
 *
 * @typeParam Values - The objects to merge from left to right
 */
type MergedObjects<Values extends readonly (object | Absent)[]> =
  ApplyOverrides<object, Values>;

/**
 * Merges style objects.
 *
 * @typeParam CSSProperties - The style object type
 * @typeParam CSSPropertyConflicts - A map from CSS properties to the properties
 *   with which they conflict
 */
type MergeStylesFn<
  CSSProperties extends object,
  CSSPropertyConflicts extends object,
> = {
  <const A extends CSSProperties | Absent>(a: A): MergedObjects<[A]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
  ): MergedObjects<[A, B]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
  ): MergedObjects<[A, B, C]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
  ): MergedObjects<[A, B, C, D]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
  ): MergedObjects<[A, B, C, D, E]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
  ): MergedObjects<[A, B, C, D, E, F]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
  ): MergedObjects<[A, B, C, D, E, F, G]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
  ): MergedObjects<[A, B, C, D, E, F, G, H]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L, M]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L, M, N]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L, M, N, O]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
  ): MergedObjects<[A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S]>;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
    const T extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
    t: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S],
      T
    >,
  ): MergedObjects<
    [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T]
  >;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
    const T extends CSSProperties | Absent,
    const U extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
    t: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S],
      T
    >,
    u: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T],
      U
    >,
  ): MergedObjects<
    [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U]
  >;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
    const T extends CSSProperties | Absent,
    const U extends CSSProperties | Absent,
    const V extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
    t: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S],
      T
    >,
    u: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T],
      U
    >,
    v: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U],
      V
    >,
  ): MergedObjects<
    [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V]
  >;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
    const T extends CSSProperties | Absent,
    const U extends CSSProperties | Absent,
    const V extends CSSProperties | Absent,
    const W extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
    t: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S],
      T
    >,
    u: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T],
      U
    >,
    v: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U],
      V
    >,
    w: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V],
      W
    >,
  ): MergedObjects<
    [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W]
  >;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
    const T extends CSSProperties | Absent,
    const U extends CSSProperties | Absent,
    const V extends CSSProperties | Absent,
    const W extends CSSProperties | Absent,
    const X extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
    t: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S],
      T
    >,
    u: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T],
      U
    >,
    v: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U],
      V
    >,
    w: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V],
      W
    >,
    x: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W],
      X
    >,
  ): MergedObjects<
    [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X]
  >;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
    const T extends CSSProperties | Absent,
    const U extends CSSProperties | Absent,
    const V extends CSSProperties | Absent,
    const W extends CSSProperties | Absent,
    const X extends CSSProperties | Absent,
    const Y extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
    t: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S],
      T
    >,
    u: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T],
      U
    >,
    v: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U],
      V
    >,
    w: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V],
      W
    >,
    x: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W],
      X
    >,
    y: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X],
      Y
    >,
  ): MergedObjects<
    [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y]
  >;
  <
    const A extends CSSProperties | Absent,
    const B extends CSSProperties | Absent,
    const C extends CSSProperties | Absent,
    const D extends CSSProperties | Absent,
    const E extends CSSProperties | Absent,
    const F extends CSSProperties | Absent,
    const G extends CSSProperties | Absent,
    const H extends CSSProperties | Absent,
    const I extends CSSProperties | Absent,
    const J extends CSSProperties | Absent,
    const K extends CSSProperties | Absent,
    const L extends CSSProperties | Absent,
    const M extends CSSProperties | Absent,
    const N extends CSSProperties | Absent,
    const O extends CSSProperties | Absent,
    const P extends CSSProperties | Absent,
    const Q extends CSSProperties | Absent,
    const R extends CSSProperties | Absent,
    const S extends CSSProperties | Absent,
    const T extends CSSProperties | Absent,
    const U extends CSSProperties | Absent,
    const V extends CSSProperties | Absent,
    const W extends CSSProperties | Absent,
    const X extends CSSProperties | Absent,
    const Y extends CSSProperties | Absent,
    const Z extends CSSProperties | Absent,
  >(
    a: A,
    b: CheckedOverride<CSSPropertyConflicts, [A], B>,
    c: CheckedOverride<CSSPropertyConflicts, [A, B], C>,
    d: CheckedOverride<CSSPropertyConflicts, [A, B, C], D>,
    e: CheckedOverride<CSSPropertyConflicts, [A, B, C, D], E>,
    f: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E], F>,
    g: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F], G>,
    h: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G], H>,
    i: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H], I>,
    j: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I], J>,
    k: CheckedOverride<CSSPropertyConflicts, [A, B, C, D, E, F, G, H, I, J], K>,
    l: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K],
      L
    >,
    m: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L],
      M
    >,
    n: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M],
      N
    >,
    o: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N],
      O
    >,
    p: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O],
      P
    >,
    q: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P],
      Q
    >,
    r: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q],
      R
    >,
    s: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R],
      S
    >,
    t: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S],
      T
    >,
    u: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T],
      U
    >,
    v: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U],
      V
    >,
    w: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V],
      W
    >,
    x: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W],
      X
    >,
    y: CheckedOverride<
      CSSPropertyConflicts,
      [A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, Q, R, S, T, U, V, W, X],
      Y
    >,
    z: CheckedOverride<
      CSSPropertyConflicts,
      [
        A,
        B,
        C,
        D,
        E,
        F,
        G,
        H,
        I,
        J,
        K,
        L,
        M,
        N,
        O,
        P,
        Q,
        R,
        S,
        T,
        U,
        V,
        W,
        X,
        Y,
      ],
      Z
    >,
  ): MergedObjects<
    [
      A,
      B,
      C,
      D,
      E,
      F,
      G,
      H,
      I,
      J,
      K,
      L,
      M,
      N,
      O,
      P,
      Q,
      R,
      S,
      T,
      U,
      V,
      W,
      X,
      Y,
      Z,
    ]
  >;
};

/**
 * An object containing the functions needed to support and use the configured
 * hooks
 *
 * @typeParam ConfiguredHooks - The tuple of configured hooks
 * @typeParam CSSProperties - The type of a style object, typically defined by
 *   an app framework (e.g., React’s `CSSProperties` type)
 *
 * @public
 */
export type Hooks<ConfiguredHooks extends readonly Hook[], CSSProperties> = {
  /** Creates a style object with conditional declarations. */
  on: <const Style extends CSSProperties>(
    condition: Condition<ConfiguredHooks[number]>,
    style: Style,
  ) => Style;

  /**
   * Combines a list of conditions into a single condition which is true when
   * all of the specified conditions are true.
   *
   * @typeParam Conditions - The type of the conditions which must all be true
   *   in order for the condition to be true
   *
   * @param conditions - The conditions which must all be true in order for the
   *   condition to be true
   *
   * @returns A condition that is true when all of the specified conditions are
   *   true
   */
  and: <Conditions extends Condition<ConfiguredHooks[number]>[]>(
    ...conditions: Conditions
  ) => {
    and: Conditions;
  };

  /**
   * Combines a list of conditions into a single condition which is true when
   * any of the specified conditions are true.
   *
   * @typeParam Conditions - The type of the conditions any one of which must be
   *   true in order for the condition to be true
   *
   * @param conditions - The conditions any one of which must be true in order
   *   for the condition to be true
   *
   * @returns A condition that is true when any of the specified conditions are
   *   true
   */
  or: <Conditions extends Condition<ConfiguredHooks[number]>[]>(
    ...conditions: Conditions
  ) => {
    or: Conditions;
  };

  /**
   * Negates a condition.
   *
   * @typeParam ConditionValue - The type of the condition which must be false
   *   in order for the resulting condition to be true
   *
   * @param condition - The condition which must be false in order for the
   *   resulting condition to be true
   *
   * @returns A condition that is true when the specified condition is false.
   */
  not: <ConditionValue extends Condition<ConfiguredHooks[number]>>(
    condition: ConditionValue,
  ) => {
    not: ConditionValue;
  };

  /** Returns the stylesheet required to support the declared hooks. */
  styleSheet: () => string;
} & (`%${string}` extends Flag<ConfiguredHooks>
  ? unknown
  : [Flag<ConfiguredHooks>] extends [never]
    ? unknown
    : {
        /**
         * Returns style declarations that enable flags for the element and its
         * descendants.
         */
        enable: (
          flag: Flag<ConfiguredHooks>,
          ...flags: Flag<ConfiguredHooks>[]
        ) => FlagStyle;

        /**
         * Returns style declarations that disable flags for the element and its
         * descendants.
         */
        disable: (
          flag: Flag<ConfiguredHooks>,
          ...flags: Flag<ConfiguredHooks>[]
        ) => FlagStyle;
      });

/**
 * Represents the function used to declare hooks and related configuration.
 *
 * @remarks
 * When the declared hooks are known to include one or more `%<name>` values,
 * the return type also exposes `enable` and `disable` functions restricted to
 * those flags.
 *
 * @typeParam CSSProperties - The type of a style object, typically defined by
 *   an app framework (e.g., React’s `CSSProperties` type)
 * @typeParam ConfiguredHooks - The tuple of hooks to declare
 *
 * @param hooks - The hooks to declare
 *
 * @returns An object containing the functions needed to support and use the
 *   declared hooks
 *
 * @public
 */
export type CreateHooksFn<CSSProperties> = <
  const ConfiguredHooks extends Hook[],
>(
  ...hooks: ConfiguredHooks
) => Hooks<ConfiguredHooks, CSSProperties>;

/**
 * The functions configured by `createHooksSystem` for a specific app framework
 *
 * @typeParam CSSProperties - The type of a style object, typically defined by
 *   an app framework (e.g., React’s `CSSProperties` type)
 * @typeParam CSSPropertyConflicts - A map from CSS properties to the properties
 *   with which they conflict
 *
 * @public
 */
export type HooksSystem<
  CSSProperties extends object,
  CSSPropertyConflicts extends object = object,
> = {
  /** Creates functions for the declared hooks. */
  createHooks: CreateHooksFn<CSSProperties>;

  /**
   * Merges style objects from left to right.
   *
   * @remarks
   * Conflicting arguments produce compiler errors. Styles conflict when they
   * contain incompatible properties defined by `CSSPropertyConflicts`, such as
   * overlapping shorthand/longhand declarations.
   *
   * These checks use known-present properties. Broad types such as
   * `CSSProperties` do not expose which properties are present, so their
   * conflicts cannot be detected.
   */
  mergeStyles: MergeStylesFn<CSSProperties, CSSPropertyConflicts>;
};

/**
 * Creates a flavor of CSS Hooks tailored to a specific app framework.
 *
 * @remarks
 * Primarily for internal use, advanced use cases, or when an appropriate
 * framework integration is not provided
 *
 * @typeParam CSSProperties - The type of a style object, typically defined by
 *   an app framework (e.g., React’s `CSSProperties` type)
 * @typeParam CSSPropertyConflicts - A map from CSS properties to the properties
 *   with which they conflict
 *
 * @param stringify - The function used to stringify values when merging
 *   override styles
 *
 * @returns The functions used to bootstrap CSS Hooks within an app or component
 *   library
 *
 * @public
 */
export function createHooksSystem<
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  CSSProperties extends { [P: string]: any } = object,
  CSSPropertyConflicts extends object = object,
>(
  stringify: StringifyFn = String,
): HooksSystem<CSSProperties, CSSPropertyConflicts> {
  // Hoists a long resolved value so conditional branches share a reference.
  const hoist = (
    value: string,
    extraDecls: Record<string, unknown>,
  ): string => {
    // shortcut: unresolved chains can still grow; retain their property context before hoisting.
    // CSS resets must resolve on the original property; escapes may hide them.
    if (
      value.includes(fallbackMarker) ||
      value.length <= 32 ||
      /\\|\b(?:initial|inherit|unset|revert(?:-layer)?)\b/i.test(value)
    ) {
      return value;
    }
    const hash = createHash(value);
    extraDecls[`--${hash}`] = value;
    return `var(--${hash})`;
  };

  const mergeStyles = (...styles: (object | Absent)[]): object => {
    let result: Record<PropertyKey, unknown> = {};
    for (const style of styles) {
      if (!style) {
        continue;
      }
      const merged = { ...result };
      for (const key of Reflect.ownKeys(style)) {
        if (!Object.prototype.propertyIsEnumerable.call(style, key)) {
          continue;
        }
        Reflect.deleteProperty(merged, key);
        const value = (style as Record<PropertyKey, unknown>)[key];
        if (
          typeof key === "string" &&
          typeof value === "string" &&
          value.includes(fallbackMarker)
        ) {
          // Preserve missing fallbacks so enclosing merges can supply them.
          const fallbackValue = hoist(
            key in result
              ? (stringify(result[key], key) ?? "revert-layer")
              : fallbackMarker,
            merged,
          );
          merged[key] = value.replace(
            fallbackMarkerPattern,
            () => fallbackValue,
          );
        } else {
          merged[key] = value;
        }
      }
      result = merged;
    }
    return result;
  };

  const createHooks: CreateHooksFn<CSSProperties> = <
    const Hooks extends Hook[],
  >(
    ...hooks: Hooks
  ) => {
    let space = "";
    let newline = "";
    try {
      // @ts-expect-error bundler expected to replace `process.env.NODE_ENV` expression
      if (process.env.NODE_ENV === "development") {
        space = " ";
        newline = "\n";
      }
    } catch {
      // `process.env.NODE_ENV` is absent in unbundled browser environments
    }

    /**
     * The "off" value for flag variables.
     *
     * @remarks
     * It resolves to a truly-empty value (so `var()` treats it as empty rather
     * than substituting its fallback), without introducing whitespace that
     * would accumulate when composed through nested `var()` expressions.
     * `--ch-empty` is never defined.
     */
    const empty = "var(--ch-empty, )";

    const hashHook = (hook: string) =>
      `${hook.startsWith("%") ? "ch-flag-" : ""}${createHash(hook)}`;

    const hookHashes = new Map<string, string>(
      hooks.map(hook => [hook, hashHook(hook)]),
    );

    /**
     * Provides the name of the custom property corresponding to a given
     * hook/suffix.
     */
    const hookVar = (hash: string, suffix = ""): string => `--${hash}${suffix}`;

    const flagVars = (hash: string) =>
      [
        "0", // off
        "1", // on
        "0s", // off (seed)
        "1s", // on (seed)
      ].map(suffix => hookVar(hash, suffix));

    const flagDeclarations = (flags: string[], enabled: boolean) => {
      if (flags.length === 0) {
        throw new RangeError("At least one flag is required");
      }
      return Object.fromEntries(
        flags.flatMap(flag => {
          const hash = hookHashes.get(flag);
          if (!flag.startsWith("%") || !hash) {
            throw new RangeError(`Unknown flag: ${flag}`);
          }
          const [off, on, offSeed, onSeed] = flagVars(hash);
          return [
            [off, enabled ? empty : "initial"],
            [on, enabled ? "initial" : empty],
            [offSeed, enabled ? empty : "initial"],
            [onSeed, enabled ? "initial" : empty],
          ];
        }),
      ) as FlagStyle;
    };

    /**
     * Builds the `var()` expression that selects `valueIfTrue` when the
     * condition matches and `valueIfFalse` otherwise.
     *
     * @remarks
     * `suffix` is `"i"` when the condition should read the inherited flag
     * variables (`--ch-flag-{hash}*i`) rather than the element's own
     * (`--ch-flag-{hash}*`).
     */
    const buildExpression = (
      condition: string | Condition<string>,
      valueIfTrue: string,
      valueIfFalse: string,
      suffix: "" | "i" = "",
    ): [string, Record<string, string>] => {
      if (typeof condition === "string") {
        const extraDecls: Record<string, string> = {};
        const valTrue = hoist(valueIfTrue, extraDecls);
        const valFalse = hoist(valueIfFalse, extraDecls);
        const hookHash = hookHashes.get(condition) || hashHook(condition);
        const conditionSuffix = condition.startsWith("%") ? suffix : "";
        return [
          `var(${hookVar(hookHash, `1${conditionSuffix}`)},${valTrue})var(${hookVar(hookHash, `0${conditionSuffix}`)},${valFalse})`,
          extraDecls,
        ];
      }
      if ("and" in condition) {
        const [head, ...tail] = condition.and;
        if (!head) {
          return [valueIfTrue, {}];
        }
        if (tail.length === 0) {
          return buildExpression(head, valueIfTrue, valueIfFalse, suffix);
        }
        const [tailExpr, tailDecls] = buildExpression(
          { and: tail },
          valueIfTrue,
          valueIfFalse,
          suffix,
        );
        const [expr, decls] = buildExpression(
          head,
          tailExpr,
          valueIfFalse,
          suffix,
        );
        return [expr, { ...decls, ...tailDecls }];
      }
      if ("or" in condition) {
        // De Morgan: `a || b` is equivalent to `!(¬a && ¬b)`.
        return buildExpression(
          { and: condition.or.map(c => ({ not: c })) },
          valueIfFalse,
          valueIfTrue,
          suffix,
        );
      }
      if (condition.not) {
        return buildExpression(
          condition.not,
          valueIfFalse,
          valueIfTrue,
          suffix,
        );
      }
      throw new Error(`Invalid condition: ${JSON.stringify(condition)}`);
    };

    let styleSheet: string | null = null;

    return {
      enable: (...flags: [string, ...string[]]) =>
        flagDeclarations(flags, true),
      disable: (...flags: [string, ...string[]]) =>
        flagDeclarations(flags, false),
      styleSheet() {
        if (styleSheet !== null) {
          return styleSheet;
        }

        type Ruleset = [string[], { [P: string]: string } | Ruleset];

        const parityVariable = "--ch-parity";
        const evenQuery = `@container not style(${parityVariable}:${space})`;
        const oddQuery = `@container style(${parityVariable}:${space})`;

        return (styleSheet = hooks
          .flatMap((hook): Ruleset[] => {
            const hookHash = hookHashes.get(hook)!;

            const offVariable = hookVar(hookHash, "0");
            const onVariable = hookVar(hookHash, "1");

            if (hook.startsWith("%")) {
              const rulesets: Ruleset[] = ["0", "1"].flatMap(lane => {
                const valueVariable = hookVar(hookHash, lane);
                const evenVariable = hookVar(hookHash, lane + "e");
                const oddVariable = hookVar(hookHash, lane + "o");
                const seedVariable = hookVar(hookHash, lane + "s");
                const inheritedVariable = hookVar(hookHash, lane + "i");
                return [
                  [
                    [evenQuery],
                    [
                      ["*"],
                      {
                        [evenVariable]: `var(${seedVariable})`,
                        [inheritedVariable]: `var(${oddVariable})`,
                      },
                    ],
                  ],
                  [
                    [oddQuery],
                    [
                      ["*"],
                      {
                        [oddVariable]: `var(${seedVariable})`,
                        [inheritedVariable]: `var(${evenVariable})`,
                      },
                    ],
                  ],
                  [
                    ["*"],
                    {
                      [valueVariable]: `var(${inheritedVariable})`,
                    },
                  ],
                ];
              });
              // Initialize each flag to its "off" state on the root element, so
              // that when no ancestor ever enables or disables it, it reads as
              // "off" rather than "unset". These custom properties inherit, so
              // the default propagates to the whole tree unless overridden.
              rulesets.push([
                [":root"],
                {
                  [hookVar(hookHash, "0s")]: "initial",
                  [hookVar(hookHash, "1s")]: empty,
                  // The root has no query container to initialize these lanes.
                  [hookVar(hookHash, "0i")]: "initial",
                  [hookVar(hookHash, "1i")]: empty,
                  [hookVar(hookHash, "0o")]: `var(${hookVar(hookHash, "0s")})`,
                  [hookVar(hookHash, "1o")]: `var(${hookVar(hookHash, "1s")})`,
                },
              ]);
              return rulesets;
            }

            const offDeclarations = {
              [offVariable]: "initial",
              [onVariable]: empty,
            };
            const onDeclarations = {
              [offVariable]: empty,
              [onVariable]: "initial",
            };

            const rulesets: Ruleset[] = [[["*"], offDeclarations]];

            if (hook.startsWith("@")) {
              const target = ["*"];
              if (hook.startsWith("@scope")) {
                target.push(":scope");
              }
              rulesets.push([[hook], [target, onDeclarations]]);
            } else {
              rulesets.push([
                [`:where(${replaceSelectorAmpersands(hook)})`],
                onDeclarations,
              ]);
            }

            return rulesets;
          })
          .concat(
            hooks.some(hook => hook.startsWith("%"))
              ? [
                  [[evenQuery], [["*"], { [parityVariable]: space }]],
                  [[oddQuery], [["*"], { [parityVariable]: "initial" }]],
                ]
              : [],
          )
          .map(
            unary(function render(ruleset: Ruleset, level: number = 0): string {
              const [headers, declarations] = ruleset;
              const indent = Array(level * 2)
                .fill(space)
                .join("");
              if (Array.isArray(declarations)) {
                return `${indent}${headers.join(`,${space}`)}${space}{${newline}${render(
                  declarations,
                  level + 1,
                )}${newline}${indent}}`;
              }
              return `${indent}${headers.join(`,${space}`)}${space}{${newline}${Object.entries(
                declarations,
              )
                .map(
                  ([property, value]) =>
                    `${indent}${space}${property}:${space}${value};`,
                )
                .join(newline)}${newline}${indent}}`;
            }),
          )
          .join(newline));
      },
      and: (...and) => ({ and }),
      or: (...or) => ({ or }),
      not: not => ({ not }),
      on(condition, inputStyle) {
        const style = {} as CSSProperties;
        for (const property in inputStyle) {
          const inputStyleValue = inputStyle[property];
          if (inputStyleValue === undefined) {
            continue;
          }
          const overrideValue = stringify(inputStyleValue, property);
          if (overrideValue === null) {
            continue;
          }

          const [value, extraDecls] = buildExpression(
            condition,
            overrideValue,
            fallbackMarker,
            property.startsWith("--ch-flag-") ? "i" : "",
          );
          Object.assign(style, { [property]: value }, extraDecls);
        }
        return style as typeof inputStyle;
      },
    };
  };

  return {
    createHooks,
    mergeStyles: mergeStyles as HooksSystem<
      CSSProperties,
      CSSPropertyConflicts
    >["mergeStyles"],
  };
}

const hashAlphabet = "abcdefghijklmnopqrstuvwxyz0123456789-_";
const hashAlphabetLength = hashAlphabet.length;

function createHash(value: string) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;

  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x9e3779b1);
    h2 = Math.imul(h2 ^ code, 0x5f356495);
  }

  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 0x85ebca6b) ^
    Math.imul(h2 ^ (h2 >>> 13), 0xc2b2ae35);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 0x85ebca6b) ^
    Math.imul(h1 ^ (h1 >>> 13), 0xc2b2ae35);

  let hash = (h1 >>> 0) + 0x100000000 * (h2 & 0xf);
  let encoded = "";

  for (let i = 0; i < 7; i++) {
    encoded = hashAlphabet.charAt(hash % hashAlphabetLength) + encoded;
    hash = Math.floor(hash / hashAlphabetLength);
  }

  return encoded;
}

/**
 * Replaces `&` placeholders in a selector hook with the universal selector.
 *
 * @remarks
 * Ampersands inside quoted strings (e.g. `&[href*="?a=1&b=2"]`), comments, and
 * escape sequences are literal text, not placeholders, so they are left
 * untouched.
 *
 * @param selector - The selector hook to rewrite
 *
 * @returns The selector with each placeholder `&` replaced by `*`
 */
function replaceSelectorAmpersands(selector: string): string {
  let result = "";
  let quote: string | null = null;
  for (let i = 0; i < selector.length; i++) {
    const char = selector[i];
    if (quote !== null) {
      result += char;
      if (char === "\\" && i + 1 < selector.length) {
        result += selector[++i];
      } else if (char === quote) {
        quote = null;
      }
    } else if (char === '"' || char === "'") {
      quote = char;
      result += char;
    } else if (char === "/" && selector[i + 1] === "*") {
      const end = selector.indexOf("*/", i + 2);
      const commentEnd = end === -1 ? selector.length : end + 2;
      result += selector.slice(i, commentEnd);
      i = commentEnd - 1;
    } else if (char === "\\" && i + 1 < selector.length) {
      result += char + selector[++i];
    } else {
      result += char === "&" ? "*" : char;
    }
  }
  return result;
}

function unary<Argument, Result>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fn: (a: Argument, ...rest: any) => Result,
): (a: Argument) => Result {
  return (a: Argument) => fn(a);
}
