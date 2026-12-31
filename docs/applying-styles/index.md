---
title: Applying styles
description: Implementing conditional style declarations with CSS Hooks
order: 4
---

# Applying styles

With CSS Hooks, styling stays in the `style` prop. The `mergeStyles` and `on`
functions make that possible. This guide explains how they work together to
construct style objects with conditional overrides.

```tsx
// src/button.tsx

import { and, mergeStyles, on } from "./css";

export function Button() {
  return (
    <button
      style={mergeStyles(
        {
          background: "#666",
          color: "white",
          transition: "background 150ms, transform 75ms",
        },
        on(and("@media (hover: hover)", "&:hover"), {
          background: "#009",
        }),
        on("&:hover", {
          transform: "scale(0.98)",
        }),
      )}
    >
      Save changes
    </button>
  );
}
```

## Style object composition

The `mergeStyles` function processes style objects from left to right. Each
object’s properties move to the end of the result, overriding matching
properties from earlier objects. `mergeStyles` also resolves each conditional
property against the value it overrides.

> [!WARNING] Always use the `mergeStyles` function to combine base and
> conditional styles. Object spread does not resolve conditional declarations'
> fallback values.

## Conditional overrides

The `on` function encodes a hook or condition in a style object. `mergeStyles`
then resolves each declaration’s fallback from the corresponding value
accumulated from earlier style object arguments.

In the preceding example, `on(and("@media (hover: hover)", "&:hover"), ...)`
changes the background on hover-capable devices, while `on("&:hover", ...)`
scales the button on any device.

## Nesting conditions

Because `on` returns a plain style object, calls can be nested. The declarations
apply only when every enclosing condition matches:

<!-- prettier-ignore -->
```typescript
on("@media (hover: hover)", on("&:hover", { background: "#009" }))
```

This is equivalent to:

<!-- prettier-ignore -->
```typescript
on(and("@media (hover: hover)", "&:hover"), { background: "#009" })
```

Use `mergeStyles` inside an `on` call to group declarations and nested overrides
under a single condition:

<!-- prettier-ignore -->
```typescript
mergeStyles(
  { background: "#eee", color: "#333" },
  on(
    "@media (hover: hover)",
    mergeStyles(
      { background: "#ddd" },
      on("&:hover", { color: "#009" }),
    ),
  ),
)
```

## Override priority

The `mergeStyles` function prioritizes later arguments over earlier ones. This
means that conditional styles should be ordered from broader conditions to more
specific ones. Consumer styles (for example, the `style` prop value passed to a
custom component) should generally be passed as the last argument so internal
component styles do not override them unexpectedly.

```tsx
<button
  style={mergeStyles(
    { background: "#666" },
    on("&:hover", { background: "#009" }),
    on("&:active", { background: "#900" }),
    on("&:disabled", { background: "#aaa" }),
    consumerStyle,
  )}
/>
```

This example shows how order matters. The `:hover` and `:disabled`
pseudo-classes can both be active at the same time, but in that case the
disabled style should usually override the hover style. Likewise, the pressed
style should generally be prioritized over the hover style when the element is
pressed.

The final `consumerStyle` argument represents a value passed to a custom
component’s `style` prop. It overrides the previous value for each property
unconditionally.

## Property conflicts

Certain combinations of CSS properties can produce unexpected results at
runtime. Notable conflicts include shorthand properties and their longhand
equivalents, physical and logical properties that affect the same edge, and
aliases. The `mergeStyles` function produces a compiler error when style
arguments contain incompatible properties.

Conflict checking requires the specific keys of each style object to be
retained. Use `satisfies` instead of a type annotation to ensure that the style
object is compatible with your framework's `CSSProperties` (or equivalent) type
without widening:

```typescript
const baseStyle = {
  color: "black",
} satisfies CSSProperties;
```

Conflict checking is automatically enabled for the React, Preact, Solid, and
Qwik framework integrations. To enable it in a custom integration built with
`@css-hooks/core`, pass `CSSPropertyConflicts` as the second type argument to
`createHooksSystem`:

```typescript
import type { CSSPropertyConflicts } from "@css-hooks/core";
import { createHooksSystem } from "@css-hooks/core";

const { createHooks, mergeStyles } = createHooksSystem<
  CSSProperties,
  CSSPropertyConflicts
>();
```
