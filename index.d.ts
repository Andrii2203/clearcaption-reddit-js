export interface Post { id: string; title: string; body?: string; author?: string; subreddit: string; createdAt: string; score?: number; numComments?: number; url?: string; permalink: string; flair?: string; nsfw?: boolean; matchedQueries: string[]; scoreUpdatedAt?: number; [k: string]: unknown; }
export interface SearchOpts { token?: string; subreddits?: string | string[]; days?: number; sort?: 'new' | 'top' | 'comments'; maxItems?: number; match?: 'all' | 'phrase'; includeNsfw?: boolean; }
export class ScrapeError extends Error { items: Post[]; }
export function run(input: Record<string, unknown>, opts?: { token?: string; pollMs?: number; timeoutMs?: number }): Promise<Post[]>;
export function search(queries: string | string[], opts?: SearchOpts): Promise<Post[]>;
