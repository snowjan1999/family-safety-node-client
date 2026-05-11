import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

/**
 * Small client for a hosted face-search / OSINT HTTP API.
 * Endpoint, key and field name come from the provider's docs and your environment:
 *   FACE_API_URL, FACE_API_KEY, FACE_API_FIELD (default "image")
 */
export class FaceApiClient {
  constructor({ url = process.env.FACE_API_URL, key = process.env.FACE_API_KEY, field = process.env.FACE_API_FIELD || "image", cacheDir = ".cache", perMinute = 20 } = {}) {
    this.url = url;
    this.key = key;
    this.field = field;
    this.cacheDir = cacheDir;
    this.gap = 60000 / perMinute;
    this.last = 0;
    mkdirSync(cacheDir, { recursive: true });
  }

  cachePath(bytes) {
    return join(this.cacheDir, createHash("sha256").update(bytes).digest("hex") + ".json");
  }

  async wait() {
    const delay = this.last + this.gap - Date.now();
    if (delay > 0) await new Promise((r) => setTimeout(r, delay));
    this.last = Date.now();
  }

  async search(path, retries = 3) {
    if (!this.url) throw new Error("FACE_API_URL is not set; copy it from the provider's API docs");
    const bytes = readFileSync(path);
    const cached = this.cachePath(bytes);
    if (existsSync(cached)) return JSON.parse(readFileSync(cached, "utf8"));
    for (let attempt = 0; attempt < retries; attempt++) {
      await this.wait();
      const form = new FormData();
      form.append(this.field, new Blob([bytes]), basename(path));
      const res = await fetch(this.url, { method: "POST", body: form, headers: this.key ? { Authorization: `Bearer ${this.key}` } : {} });
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 2 ** attempt * 1000));
        continue;
      }
      if (!res.ok) throw new Error(`provider answered ${res.status}`);
      const body = await res.json();
      writeFileSync(cached, JSON.stringify(body));
      return body;
    }
    throw new Error("provider kept failing; try again later");
  }
}

/** Pull {score, url} pairs out of whatever list the provider returned. */
export function normalise(body, scoreKey = "score", urlKey = "url") {
  const items = Array.isArray(body) ? body : body?.results ?? [];
  return items
    .filter((i) => i && typeof i === "object" && urlKey in i)
    .map((i) => ({ score: Number(i[scoreKey] ?? 0), url: i[urlKey] }))
    .sort((a, b) => b.score - a.score);
}
