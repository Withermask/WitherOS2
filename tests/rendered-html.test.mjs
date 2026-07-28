import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("build contains the WAOS PWA shell", async () => {
  const html = await readFile(new URL("../dist/static/index.html", import.meta.url), "utf8");
  assert.match(html, /WAOS/);
  assert.match(html, /manifest\.webmanifest/);
  await access(new URL("../dist/static/sw.js", import.meta.url));
  await access(new URL("../dist/static/version.json", import.meta.url));
  await access(new URL("../dist/static/apps/bubble-clock.wa", import.meta.url));
});

test("Cloudflare static assets use Workers SPA routing", async () => {
  const headers = await readFile(new URL("../dist/static/_headers", import.meta.url));
  const wrangler = JSON.parse(
    await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
  );

  assert.equal(headers.subarray(0, 2).toString("utf8"), "/*");
  await assert.rejects(access(new URL("../dist/static/_redirects", import.meta.url)));
  assert.equal(wrangler.name, "witheros");
  assert.equal(wrangler.assets.directory, "./dist/static");
  assert.equal(wrangler.assets.not_found_handling, "single-page-application");
});

test("README does not expose deployment-specific identity", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  assert.doesNotMatch(readme, /withermask|witheros|os\.withermask/i);
});

test("window dragging stays off the React render path", async () => {
  const frame = await readFile(new URL("../src/components/WindowFrame.tsx", import.meta.url), "utf8");
  assert.match(frame, /setPointerCapture/);
  assert.match(frame, /requestAnimationFrame/);
  assert.doesNotMatch(frame, /addEventListener\(["']pointermove/);
});
