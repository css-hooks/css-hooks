import type { CSSPropertyConflicts } from "../src/index.ts";
import { createHooks, mergeStyles } from "../src/index.ts";

"margin-top" satisfies CSSPropertyConflicts["margin"];
// @ts-expect-error Solid's conflict lists exclude camelCase spellings
"marginTop" satisfies CSSPropertyConflicts["margin"];

{
  const { on } = createHooks("&");
  mergeStyles(
    { margin: "0px" },
    // @ts-expect-error generated kebab-case shorthand/longhand conflict
    on("&", { "margin-top": "1px" }),
  );
}

// flag declarations work in merged and conditional styles
{
  const { on, enable, disable } = createHooks("%dark");
  mergeStyles({}, enable("%dark"));
  on("%dark", disable("%dark"));
}
