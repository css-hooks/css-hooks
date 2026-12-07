import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

for (const [checkout, previous, version] of [
  ["next", "v1.0.0", "1.0.1-next.0"],
  ["next", "v1.0.1-next.0", "1.0.1-next.1"],
  ["preview", "v1.0.0", "1.0.1"],
  ["release", "v1.0.0", "1.0.1"],
] as const) {
  test(`only next PR merges affect ${checkout}, since ${previous}`, async t => {
    const root = await mkdtemp(join(tmpdir(), "css-hooks-calculate-version-"));
    t.after(() => rm(root, { recursive: true, force: true }));

    const git = (...args: string[]) =>
      execFileSync("git", args, {
        cwd: root,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }).trim();

    git("init", "-b", "next");
    git("config", "user.name", "Test");
    git("config", "user.email", "test@example.invalid");
    git("config", "commit.gpgsign", "false");
    git("config", "core.hooksPath", join(root, "no-hooks"));
    git("commit", "--allow-empty", "-m", "misc: seed");

    const merge = (branch: string, message: string) => {
      git("checkout", "-b", branch);
      git("commit", "--allow-empty", "-m", "feat: implementation detail");
      for (const type of ["breaking", "feat"]) {
        git("checkout", "-b", `${branch}-${type}`);
        git("commit", "--allow-empty", "-m", "misc: experiment");
        git("checkout", branch);
        git(
          "merge",
          "--no-ff",
          `${branch}-${type}`,
          "-m",
          `${type}: internal experiment`,
        );
      }
      git("checkout", "next");
      git("merge", "--no-ff", branch, "-m", message);
    };

    merge("old-feature", "feat: old feature (#1)");
    git("commit", "--allow-empty", "-m", "misc: release v1.0.0");
    git("tag", "--no-sign", "v1.0.0");
    git("branch", "latest");

    if (previous !== "v1.0.0") {
      merge("old-fix", "fix: old fix (#2)");
      git("commit", "--allow-empty", "-m", "misc: release v1.0.1-next.0");
      git("tag", "--no-sign", previous);
    }
    merge("new-fix", "fix: new fix (#3)");

    if (checkout !== "next") {
      git("commit", "--allow-empty", "-m", "misc: release v1.0.1-next.0");
      git("tag", "--no-sign", "v1.0.1-next.0");
      git("checkout", "latest");
      git(
        "merge",
        "--no-ff",
        "next",
        "-m",
        checkout === "preview"
          ? "Merge next into latest"
          : "misc: release latest (#4)",
      );
      assert.equal(git("rev-parse", "HEAD^2"), git("rev-parse", "next"));
      if (checkout === "preview") {
        git("update-ref", "refs/pull/4/merge", "HEAD");
        git("checkout", "--detach", "refs/pull/4/merge");
      }
    }

    const output = join(root, "github-output");
    const result = spawnSync(
      process.execPath,
      [
        fileURLToPath(new URL("main.ts", import.meta.url)),
        checkout === "next" ? "next" : "latest",
      ],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 30000,
        env: { ...process.env, GITHUB_OUTPUT: output },
      },
    );

    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.equal(
      await readFile(output, "utf8"),
      [
        `NEW_VERSION=${version}`,
        "RELEASE_BODY<<EOT",
        `## Changes since ${previous}`,
        "- fix: new fix (#3)",
        "EOT",
        "",
      ].join("\n"),
    );
  });
}
