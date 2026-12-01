#!/usr/bin/env node
// clearcaption-reddit "looking for a crm" [--phrase] [-d 7] [-s new|top|comments] [-n 100] [-r SaaS -r startups]  -> JSON lines
import { search, ScrapeError } from './index.js';
const a = process.argv.slice(2);
const opt = (k) => { const i = a.indexOf(k); if (i < 0) return undefined; const v = a[i + 1]; a.splice(i, 2); return v; };
const subs = [];
for (let s = opt('-r'); s !== undefined; s = opt('-r')) subs.push(s);
const days = Number(opt('-d') ?? 7), sort = opt('-s') ?? 'new', maxItems = Number(opt('-n') ?? 100);
const pi = a.indexOf('--phrase');
const match = pi >= 0 ? (a.splice(pi, 1), 'phrase') : 'all';
if (!a.length) { console.error('usage: clearcaption-reddit <queries...> [--phrase] [-d days] [-s new|top|comments] [-n N] [-r subreddit]'); process.exit(2); }
try {
  for (const p of await search(a, { subreddits: subs.length ? subs : undefined, days, sort, maxItems, match })) console.log(JSON.stringify(p));
} catch (e) {
  if (e instanceof ScrapeError) { e.items.forEach((p) => console.log(JSON.stringify(p))); console.error(`error: ${e.message}`); process.exit(1); }
  throw e;
}
