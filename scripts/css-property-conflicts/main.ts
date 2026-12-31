import {
  buildCSSPropertyConflictData,
  renderCSSPropertyConflicts,
} from "./generate.ts";

async function main() {
  const output = await renderCSSPropertyConflicts(
    buildCSSPropertyConflictData(),
  );
  process.stdout.write(output);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
