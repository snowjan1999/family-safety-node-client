import test from "node:test";
import assert from "node:assert";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FaceApiClient, normalise } from "../src/client.mjs";

test("normalise sorts and skips junk", () => {
  const out = normalise({ results: [{ score: 0.2, url: "a" }, { score: 0.9, url: "b" }, { nope: 1 }] });
  assert.deepStrictEqual(out.map((r) => r.url), ["b", "a"]);
});

test("cache hit avoids the network", async () => {
  const dir = mkdtempSync(join(tmpdir(), "fa-"));
  const img = join(dir, "q.jpg");
  writeFileSync(img, "123");
  const c = new FaceApiClient({ url: "http://invalid.example", cacheDir: join(dir, "c") });
  writeFileSync(c.cachePath(Buffer.from("123")), JSON.stringify({ results: [] }));
  assert.deepStrictEqual(await c.search(img), { results: [] });
});

test("missing url is explained", async () => {
  const dir = mkdtempSync(join(tmpdir(), "fa-"));
  const img = join(dir, "q.jpg");
  writeFileSync(img, "1");
  const c = new FaceApiClient({ url: "", cacheDir: join(dir, "c") });
  await assert.rejects(() => c.search(img), /FACE_API_URL/);
});
