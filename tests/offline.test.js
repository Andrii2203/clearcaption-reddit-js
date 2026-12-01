// Offline test ($0): fake fetch -> inputs, polling, paging, partial data on failure. Run: node tests/offline.test.js
import * as cr from '../index.js';
const calls = []; const st = { status: 'SUCCEEDED', polls: 0, n: 2500 };
globalThis.setTimeout = (f) => f();
globalThis.fetch = async (url, init = {}) => {
  calls.push([init.method || 'GET', url, init.body && JSON.parse(init.body)]);
  const ok = (d) => ({ ok: true, json: async () => d });
  if (init.method === 'POST') return ok({ data: { id: 'RUN1', status: 'READY' } });
  if (url.includes('/actor-runs/')) { st.polls++; return ok({ data: { status: st.polls < 2 ? 'RUNNING' : st.status, defaultDatasetId: 'DS', statusMessage: 'copy unavailable' } }); }
  const off = Number(new URL(url).searchParams.get('offset'));
  return ok(Array.from({ length: Math.max(0, Math.min(1000, st.n - off)) }, (_, i) => ({ id: String(off + i) })));
};
let pass = 0;
const rows = await cr.search('looking for a crm', { token: 'T', maxItems: 2500, match: 'phrase' });
pass += JSON.stringify(calls[0][2]) === JSON.stringify({ searchQueries: ['looking for a crm'], days: 7, sort: 'new', maxItems: 2500, match: 'phrase', includeNsfw: false });
pass += rows.length === 2500 && new Set(rows.map((r) => r.id)).size === 2500;
calls.length = 0; Object.assign(st, { polls: 0, n: 40 });
await cr.search(['n8n', 'zapier'], { token: 'T', subreddits: ['r/SaaS', 'startups'], days: 30, sort: 'top' });
pass += JSON.stringify(calls[0][2].subreddits) === '["SaaS","startups"]' && calls[0][2].sort === 'top' && calls[0][2].days === 30;
pass += calls[0][1].includes('clearcaption~reddit-search');
Object.assign(st, { polls: 0, n: 7, status: 'FAILED' });
try { await cr.search('x', { token: 'T' }); } catch (e) { pass += e instanceof cr.ScrapeError && e.items.length === 7 && /copy unavailable/.test(e.message); }
console.log(`PASSED ${pass} of 5`);
