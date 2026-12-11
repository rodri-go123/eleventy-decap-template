import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const projectRoot = path.resolve(import.meta.dirname, "..");
const buildScript = path.join(projectRoot, "build.sh");
const packageJson = JSON.parse(
  readFileSync(path.join(projectRoot, "package.json"), "utf8")
);

test("build.sh dry run covers the production build pipeline", () => {
  const output = execFileSync(buildScript, [], {
    cwd: "/tmp",
    env: { ...process.env, BUILD_DRY_RUN: "1" },
    encoding: "utf8"
  });

  assert.equal(packageJson.scripts.build, "bash build.sh");
  assert.match(output, /would clean processed images/);
  assert.match(output, /Build complete!/);
});

test("build.sh contains the cwebp fallback and pinned Eleventy invocation", () => {
  const script = readFileSync(buildScript, "utf8");

  assert.match(script, /command -v cwebp/);
  assert.match(script, /compress-images-fallback\.mjs/);
  assert.match(script, /npx --no-install @11ty\/eleventy/);
});