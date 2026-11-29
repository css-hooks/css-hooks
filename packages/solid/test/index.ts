import { createHooks, mergeStyles } from "../src/index.ts";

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
