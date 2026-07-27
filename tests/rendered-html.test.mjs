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

test("Cloudflare entrypoint serves bound static assets", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(new Request("https://os.withermask.net/"), { ASSETS: { fetch: async () => new Response("WAOS", { status: 200 }) } });
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "WAOS");
});
