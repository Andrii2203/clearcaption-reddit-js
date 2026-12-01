# clearcaption-reddit (JS/TS) — search all of Reddit by keyword, no Reddit account

Zero-dependency client for [Reddit Search by ClearCaption](https://apify.com/clearcaption/reddit-search) on Apify — Node 18+, Deno, Bun, edge runtimes.
No Reddit login, no OAuth app, no cookies. A post matching several queries is returned once, with `matchedQueries`, and billed once.

```bash
npm i clearcaption-reddit
export APIFY_TOKEN=...   # free account: https://console.apify.com/sign-up
```

```js
import { search } from 'clearcaption-reddit';

const leads = await search('looking for a crm', { days: 7, match: 'phrase' });
const top = await search(['n8n', 'zapier'], { subreddits: ['SaaS', 'startups'], days: 30, sort: 'top', maxItems: 300 });
for (const p of leads) console.log(p.createdAt, p.subreddit, p.title, p.permalink);
```

CLI (JSON lines):
```bash
npx clearcaption-reddit "looking for a crm" --phrase -d 7 > leads.jsonl
npx clearcaption-reddit pricing -r SaaS -r startups -d 30 -s top
```

Options: `subreddits`, `days` (1–30; global search covers posts since 29 Nov 2026), `sort` (`new` | `top` | `comments`), `maxItems`, `match` (`all` | `phrase`), `includeNsfw`, `token`.
Errors throw `ScrapeError`; posts saved before a failure are in `err.items`.

**Price:** $1.50 per 1,000 unique posts on the Apify Free plan ($1.25 Bronze, $1.10 Silver, $1.00 Gold+) plus $0.002 per run. Billed by Apify; no subscription.
**AI agents (MCP):** `https://mcp.apify.com?tools=clearcaption/reddit-search` · Python: `pip install clearcaption-reddit`

Test: `npm test` (fake API, no token, no cost). MIT license.
