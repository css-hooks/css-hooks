import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("next releases a patch when a fix PR contains internal breaking and feature merges", async t => {
  const repo = await createReleasedRepository(t);
  repo.mergeFixWithInternalExperiments();

  await repo.assertRelease("next", {
    version: "1.0.1-next.0",
    since: "v1.0.0",
    changes: ["fix: new fix (#3)"],
  });
});

test("next increments the prerelease and lists only PRs since the previous prerelease", async t => {
  const repo = await createReleasedRepository(t);
  repo.mergePullRequest("old-fix", "fix: old fix (#2)");
  repo.tagRelease("v1.0.1-next.0");

  repo.mergeFixWithInternalExperiments();

  await repo.assertRelease("next", {
    version: "1.0.1-next.1",
    since: "v1.0.1-next.0",
    changes: ["fix: new fix (#3)"],
  });
});

test("latest PR previews find the fix on next, not on latest's first-parent history", async t => {
  const repo = await createReleasedRepository(t);
  repo.mergeFixWithInternalExperiments();
  repo.tagRelease("v1.0.1-next.0");

  repo.git("checkout", "latest");
  repo.git("merge", "--no-ff", "next", "-m", "Merge next into latest");
  repo.git("update-ref", "refs/pull/4/merge", "HEAD");
  repo.git("checkout", "--detach", "refs/pull/4/merge");

  await repo.assertRelease("latest", {
    version: "1.0.1",
    since: "v1.0.0",
    changes: ["fix: new fix (#3)"],
  });
});

test("latest promotes the fix to a stable patch without listing internal experiments", async t => {
  const repo = await createReleasedRepository(t);
  repo.mergeFixWithInternalExperiments();
  repo.tagRelease("v1.0.1-next.0");

  repo.git("checkout", "latest");
  repo.git("merge", "--no-ff", "next", "-m", "misc: release latest (#4)");

  await repo.assertRelease("latest", {
    version: "1.0.1",
    since: "v1.0.0",
    changes: ["fix: new fix (#3)"],
  });
});

async function createReleasedRepository(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), "css-hooks-calculate-version-"));
  t.after(() => rm(root, { recursive: true, force: true }));

  const git = (...args: string[]) =>
    execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();

  function mergePullRequest(branch: string, message: string) {
    git("checkout", "-b", branch);
    git("commit", "--allow-empty", "-m", "feat: implementation detail");
    git("checkout", "next");
    git("merge", "--no-ff", branch, "-m", message);
  }

  function tagRelease(tag: string) {
    git("commit", "--allow-empty", "-m", `misc: release ${tag}`);
    git("tag", "--no-sign", tag);
  }

  function mergeFixWithInternalExperiments() {
    git("checkout", "-b", "new-fix");
    git("commit", "--allow-empty", "-m", "feat: implementation detail");
    for (const type of ["breaking", "feat"]) {
      git("checkout", "-b", `${type}-experiment`);
      git("commit", "--allow-empty", "-m", "misc: experiment");
      git("checkout", "new-fix");
      git(
        "merge",
        "--no-ff",
        `${type}-experiment`,
        "-m",
        `${type}: internal experiment`,
      );
    }
    git("checkout", "next");
    git("merge", "--no-ff", "new-fix", "-m", "fix: new fix (#3)");
  }

  git("init", "-b", "next");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.invalid");
  git("config", "commit.gpgsign", "false");
  git("config", "core.hooksPath", join(root, "no-hooks"));
  git("commit", "--allow-empty", "-m", "misc: seed");
  mergePullRequest("old-feature", "feat: old feature (#1)");
  tagRelease("v1.0.0");
  git("branch", "latest");

  async function assertRelease(
    branch: "next" | "latest",
    expected: { version: string; since: string; changes: string[] },
  ) {
    const output = join(root, "github-output");
    const result = spawnSync(
      process.execPath,
      [fileURLToPath(new URL("main.ts", import.meta.url)), branch],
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
        `NEW_VERSION=${expected.version}`,
        "RELEASE_BODY<<EOT",
        `## Changes since ${expected.since}`,
        ...expected.changes.map(change => `- ${change}`),
        "EOT",
        "",
      ].join("\n"),
    );
  }

  return {
    git,
    mergePullRequest,
    tagRelease,
    mergeFixWithInternalExperiments,
    assertRelease,
  };
}
