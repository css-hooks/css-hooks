/**
 * CSS Hooks for {@link https://www.solidjs.com/ | Solid}
 *
 * @packageDocumentation
 */

import type {
  CSSPropertyConflicts as MixedCaseCSSPropertyConflicts,
  HooksSystem,
} from "@css-hooks/core";
import { createHooksSystem } from "@css-hooks/core";
import type { JSX } from "@solidjs/web" with { "resolution-mode": "import" };

export type * from "@css-hooks/core";

/** A map of conflicting CSS property names. @public */
export type CSSPropertyConflicts = {
  [
    K in Extract<
      keyof MixedCaseCSSPropertyConflicts,
      Lowercase<keyof MixedCaseCSSPropertyConflicts>
    >
  ]: MixedCaseCSSPropertyConflicts[K] &
    Extract<
      keyof MixedCaseCSSPropertyConflicts,
      Lowercase<keyof MixedCaseCSSPropertyConflicts>
    >;
};

const hooksSystem = createHooksSystem<
  JSX.CSSProperties,
  CSSPropertyConflicts
>();

/**
 * A hook factory configured to use Solid’s `JSX.CSSProperties` type and logic
 * for converting CSS values into strings
 *
 * @public
 */
export const createHooks = hooksSystem.createHooks;

/** A style merger configured to use Solid’s `JSX.CSSProperties` type. @public */
export const mergeStyles: HooksSystem<
  JSX.CSSProperties,
  CSSPropertyConflicts
>["mergeStyles"] = hooksSystem.mergeStyles;
