import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const publicFile = (name) => readFile(new URL(`../public/${name}`, import.meta.url), "utf8");

test("publishes only a closed private-systems notice", async () => {
  const html = await publicFile("index.html");
  assert.match(html, /Private systems operation/);
  assert.match(html, /not taking new clients right now, and we are not accepting users, investors, or access requests/);
  assert.match(html, /Nothing on this site is an offer of investment, advisory, brokerage, or\s+trading services/);
  assert.match(html, /mailto:cpenrod@grovextech\.com/);
  assert.match(html, /noindex, nofollow, noarchive, noimageindex/);
  assert.doesNotMatch(html, /googletagmanager|gtag\(/i);
  assert.match(html, /pathname === "\/sw\.js"/);
  assert.match(html, /retiredCachePrefixes\.some/);
  assert.doesNotMatch(html, /registrations\.map/);
  assert.doesNotMatch(html, /names\.map\(\(name\) => caches\.delete/);
});

test("blocks crawlers and replaces legacy routes with the notice", async () => {
  assert.equal(await publicFile("robots.txt"), "User-agent: *\nDisallow: /\n");
  assert.equal(await publicFile("_redirects"), "/* /index.html 200\n");
});

test("publishes the Plaid bank-connection privacy policy at /privacy", async () => {
  const html = await publicFile("privacy.html");
  assert.match(html, /<title>GroveX Privacy Policy \(Bank Connection\)<\/title>/);
  assert.match(html, /Effective December 8, 2026/);
  assert.match(html, /<link rel="canonical" href="https:\/\/grovextech\.com\/privacy" \/>/);
  assert.match(html, /<meta name="robots" content="noindex/);
  for (const heading of ["Who we are", "Where Plaid is used", "What we collect", "How we use it", "Consent", "How we protect it", "Retention and deletion", "Changes", "Contact"]) {
    assert.match(html, new RegExp(`<h2>${heading}</h2>`));
  }
  assert.match(html, /href="mailto:info@grovextech\.com"/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /style=/i);
});
