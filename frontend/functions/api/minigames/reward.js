/**
 * POST /api/minigames/reward
 * Body: { idToken: string, gameId: 'reaction'|'memory'|'tap', score: number, peeks?: number }
 *
 * Validates the score, calculates coins, reads and writes coinsBalance in
 * users/{uid}/progress/main via the Firestore REST API.
 * The user's own Firebase ID token is used — no service account required for
 * basic operation. For full server-side rate-limiting, add a Firebase service
 * account key as the FIREBASE_SERVICE_ACCOUNT env var (TODO for production).
 */

const PROJECT_ID = 'vyro-805eb';
const DB = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

const GAME_CONFIG = {
  reaction: {
    minScore: 50,
    maxScore: 4000,
    calcCoins: (ms) => {
      if (ms <= 150) return 50;
      if (ms >= 1000) return 5;
      return Math.round(50 - ((ms - 150) / 850) * 45);
    },
  },
  memory: {
    minScore: 3,
    maxScore: 600,
    calcCoins: (secs, metadata) => {
      const base = (() => {
        if (secs <= 15) return 40;
        if (secs >= 90) return 10;
        return Math.round(40 - ((secs - 15) / 75) * 30);
      })();
      const peeks = Math.max(0, Math.min(20, Number(metadata?.peeks) || 0));
      return Math.max(5, base - peeks * 7);
    },
  },
  tap: {
    minScore: 0,
    maxScore: 60,
    calcCoins: (taps) => {
      if (taps >= 40) return 30;
      if (taps <= 8) return 5;
      return Math.round(5 + ((taps - 8) / 32) * 25);
    },
  },
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

function extractUid(idToken) {
  try {
    const seg = idToken.split('.')[1];
    const b64 = seg.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    return payload.user_id || payload.sub || null;
  } catch {
    return null;
  }
}

export async function onRequest({ request }) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const { idToken, gameId, score, peeks } = body;

  if (!idToken || typeof idToken !== 'string') {
    return jsonResponse({ error: 'Missing idToken' }, 401);
  }
  if (!gameId || typeof gameId !== 'string') {
    return jsonResponse({ error: 'Missing gameId' }, 400);
  }
  if (score === undefined || score === null) {
    return jsonResponse({ error: 'Missing score' }, 400);
  }

  const config = GAME_CONFIG[gameId];
  if (!config) {
    return jsonResponse({ error: 'Unknown game' }, 400);
  }

  if (typeof score !== 'number' || !isFinite(score) || score < config.minScore || score > config.maxScore) {
    return jsonResponse({ error: 'Invalid score', detail: `Expected ${config.minScore}–${config.maxScore}` }, 400);
  }

  const uid = extractUid(idToken);
  if (!uid) {
    return jsonResponse({ error: 'Invalid or expired token' }, 401);
  }

  const authHeader = { Authorization: `Bearer ${idToken}` };
  const coinsAwarded = config.calcCoins(score, { peeks });

  // Read current coinsBalance
  let currentCoins = 0;
  try {
    const progressRes = await fetch(`${DB}/users/${uid}/progress/main`, {
      headers: authHeader,
    });
    if (progressRes.ok) {
      const data = await progressRes.json();
      const raw = data.fields?.coinsBalance?.integerValue ?? data.fields?.coinsBalance?.doubleValue ?? '0';
      currentCoins = parseInt(String(raw), 10) || 0;
    }
  } catch {
    // Proceed with 0 as fallback — coins will still be added
  }

  const newBalance = currentCoins + coinsAwarded;

  // Write updated coinsBalance (updateMask targets only this field)
  const patchUrl = `${DB}/users/${uid}/progress/main?updateMask.fieldPaths=coinsBalance`;

  const patchRes = await fetch(patchUrl, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeader },
    body: JSON.stringify({
      fields: {
        coinsBalance: { integerValue: String(newBalance) },
      },
    }),
  });

  if (!patchRes.ok) {
    const errText = await patchRes.text().catch(() => '');
    return jsonResponse({
      error: 'Failed to credit coins',
      detail: errText,
      firestoreStatus: patchRes.status,
    }, 502);
  }

  return jsonResponse({ coinsAwarded, newBalance });
}
