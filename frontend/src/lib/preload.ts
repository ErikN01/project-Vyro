import axios from 'axios';

const KEY_CHALLENGES = 'vyro_cache_challenges';
const KEY_PRODUCTS   = 'vyro_cache_products';

function read(key: string): any[] | null {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
  catch { return null; }
}

function write(key: string, data: any[]) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
}

// Seed in-memory cache from localStorage on module load — instant, no network needed.
let challenges: any[] | null = read(KEY_CHALLENGES);
let products:   any[] | null = read(KEY_PRODUCTS);

export function getCachedChallenges() { return challenges; }
export function getCachedProducts()   { return products; }

export function preloadAll() {
  // Fetch fresh data in the background; update both memory and localStorage when done.
  axios.get('/api/challenges').then(r => {
    challenges = r.data;
    write(KEY_CHALLENGES, r.data);
  }).catch(() => {});

  axios.get('/api/shop').then(r => {
    products = r.data;
    write(KEY_PRODUCTS, r.data);
  }).catch(() => {});
}
