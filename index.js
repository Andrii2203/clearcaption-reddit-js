// clearcaption-reddit: search all of Reddit by keyword from Node / Deno / Bun / edge. Zero dependencies (fetch).
// Runs on Apify (Reddit Search by ClearCaption): no Reddit login; $1.50 per 1,000 unique posts on the Free plan ($1.00 Gold).
const API = 'https://api.apify.com/v2';
const ACTOR = (globalThis.process?.env?.CLEARCAPTION_REDDIT_ACTOR) || 'clearcaption~reddit-search';

export class ScrapeError extends Error {
  constructor(msg, items = []) { super(msg); this.name = 'ScrapeError'; this.items = items; }
}

const tok = (t) => t || globalThis.process?.env?.APIFY_TOKEN || (() => { throw new Error('APIFY_TOKEN is not set'); })();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(url, token, init = {}) {
  const r = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
  if (!r.ok) throw new ScrapeError(`Apify API ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

/** Any actor input -> array of posts. */
export async function run(input, { token, pollMs = 5000, timeoutMs = 3600000 } = {}) {
  const t = tok(token);
  const { data } = await call(`${API}/acts/${ACTOR}/runs`, t, { method: 'POST', body: JSON.stringify(input) });
  const t0 = Date.now();
  let st = data;
  while (['READY', 'RUNNING'].includes(st.status)) {
    if (Date.now() - t0 > timeoutMs) throw new ScrapeError(`run ${data.id} still running after ${timeoutMs} ms`);
    await sleep(pollMs);
    st = (await call(`${API}/actor-runs/${data.id}`, t)).data;
  }
  const items = [];
  for (let off = 0; ; off += 1000) {
    const page = await call(`${API}/datasets/${st.defaultDatasetId}/items?clean=true&limit=1000&offset=${off}`, t);
    items.push(...page);
    if (page.length < 1000) break;
  }
  if (st.status !== 'SUCCEEDED') throw new ScrapeError(`${st.status}: ${st.statusMessage || ''}`.trim(), items);
  return items;
}

/** Reddit posts matching keyword(s). opts: subreddits, days (1-30), sort (new|top|comments), maxItems, match (all|phrase), includeNsfw */
export function search(queries, opts = {}) {
  const { token, subreddits, days = 7, sort = 'new', maxItems = 100, match = 'all', includeNsfw = false } = opts;
  const input = { searchQueries: [].concat(queries), days, sort, maxItems, match, includeNsfw };
  if (subreddits) input.subreddits = [].concat(subreddits).map((s) => s.replace(/^r\//, ''));
  return run(input, { token });
}
