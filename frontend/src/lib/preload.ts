import axios from 'axios';

// Module-level cache — survives React re-renders, cleared only on full page reload.
// Populated as soon as the app mounts so data is ready before the user navigates.
let challenges: any[] | null = null;
let products:   any[] | null = null;

export function getCachedChallenges() { return challenges; }
export function getCachedProducts()   { return products; }

export function preloadAll() {
  axios.get('/api/challenges').then(r => { challenges = r.data; }).catch(() => {});
  axios.get('/api/shop').then(r       => { products   = r.data; }).catch(() => {});
}
