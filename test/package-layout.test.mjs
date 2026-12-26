// The package lists what ships, and no tooling state is tracked: Spillproof's current-file
// rules (tarball-no-files-field, disallowed-dir) read these.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("package.json has a files field naming SKILL.md and the folders the skill reads", () => {
  const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  assert.ok(Array.isArray(pkg.files));
  for (const f of ["SKILL.md", "scripts", "references"]) assert.ok(pkg.files.includes(f), f);
});

test("no tooling state folder is tracked", () => {
  assert.equal(existsSync(resolve(root, ".ossemble")), false);
});

test("the repository settings allow only the two tooling files, each with a reason", () => {
  const cfg = JSON.parse(readFileSync(resolve(root, ".github/spillproof.json"), "utf8"));
  assert.deepEqual(cfg.pathAllow.map((e) => e.glob).sort(), [".editorconfig", ".pre-commit-config.yaml"]);
  for (const e of cfg.pathAllow) assert.ok(e.reason && e.rules.includes("disallowed-file"));
});
