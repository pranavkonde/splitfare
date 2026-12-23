import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const layout = readFileSync(new URL("../app/layout.tsx", import.meta.url), "utf8");
const manifest = JSON.parse(readFileSync(new URL("../public/manifest.json", import.meta.url), "utf8"));

test("PWA metadata references existing local assets", () => {
  const assets = [...manifest.icons, ...(manifest.screenshots ?? [])].map(item => item.src);
  for (const match of layout.matchAll(/["'](\/[^"']+\.(?:png|svg|json))["']/g)) assets.push(match[1]);
  for (const src of new Set(assets)) {
    if (src.startsWith("/")) assert.ok(existsSync(new URL("../public" + src, import.meta.url)), src);
  }
});

test("mobile metadata allows zoom", () => {
  assert.doesNotMatch(layout, /userScalable:\s*false|maximumScale:\s*1\b|user-scalable=(?:no|0)/);
});
