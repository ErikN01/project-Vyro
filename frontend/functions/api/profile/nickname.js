const PROJECT_ID = 'vyro-805eb';

export async function onRequest({ request }) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Bad request' }, 400);
  }

  const { nickname, idToken } = body;
  if (!idToken) return json({ error: 'Unauthorized' }, 401);

  // Decode Firebase JWT (base64url) to get uid, email, name
  let uid, email, displayName;
  try {
    const seg = idToken.split('.')[1];
    const b64 = seg.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    uid = payload.user_id || payload.sub;
    email = payload.email || '';
    displayName = payload.name || email;
  } catch {
    return json({ error: 'Invalid token' }, 401);
  }

  if (!uid) return json({ error: 'Invalid token - no uid' }, 401);

  const docUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}/profile_info/${uid}`;
  const authHeader = { 'Authorization': `Bearer ${idToken}` };

  // Check if document already exists
  const getRes = await fetch(docUrl, { headers: authHeader });

  let patchUrl, patchBody;

  if (getRes.ok) {
    // Document exists — patch only the nickname field
    patchUrl = docUrl + '?updateMask.fieldPaths=nickname';
    patchBody = JSON.stringify({
      fields: {
        nickname: nickname?.trim() ? { stringValue: nickname.trim() } : { nullValue: null },
      },
    });
  } else {
    // Document missing (registration was likely blocked) — create it now with full base fields
    patchUrl = docUrl;
    patchBody = JSON.stringify({
      fields: {
        name:      { stringValue: displayName },
        email:     { stringValue: email },
        points:    { integerValue: '0' },
        role:      { stringValue: 'user' },
        nickname:  nickname?.trim() ? { stringValue: nickname.trim() } : { nullValue: null },
        createdAt: { timestampValue: new Date().toISOString() },
      },
    });
  }

  const patchRes = await fetch(patchUrl, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeader },
    body: patchBody,
  });

  if (!patchRes.ok) {
    const detail = await patchRes.text();
    // Return the real Firestore error so it can be debugged
    return json({ error: 'Firestore write failed', status: patchRes.status, detail }, 502);
  }

  return json({ ok: true }, 200);
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
