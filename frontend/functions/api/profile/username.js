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

  const { username, idToken } = body;
  if (!idToken) return json({ error: 'Unauthorized' }, 401);

  let uid;
  try {
    const seg = idToken.split('.')[1];
    const b64 = seg.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    uid = payload.user_id || payload.sub;
  } catch {
    return json({ error: 'Invalid token' }, 401);
  }

  if (!uid) return json({ error: 'Invalid token' }, 401);

  const trimmed = username?.trim() ?? '';
  const docUrl =
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents` +
    `/users/${uid}/profile_info/${uid}`;
  const authHeader = { 'Authorization': `Bearer ${idToken}` };
  const nowMs = Date.now().toString();

  // Check if document already exists
  const getRes = await fetch(docUrl, { headers: authHeader });

  let patchUrl, patchBody;

  if (getRes.ok) {
    // Document exists — update only username, usernameLower, updatedAtMs
    patchUrl =
      docUrl +
      '?updateMask.fieldPaths=username' +
      '&updateMask.fieldPaths=usernameLower' +
      '&updateMask.fieldPaths=updatedAtMs';
    patchBody = JSON.stringify({
      fields: {
        username:      { stringValue: trimmed },
        usernameLower: { stringValue: trimmed.toLowerCase() },
        updatedAtMs:   { integerValue: nowMs },
      },
    });
  } else {
    // Document missing — create with the exact fields the security rules allow
    patchUrl = docUrl;
    patchBody = JSON.stringify({
      fields: {
        username:      { stringValue: trimmed },
        usernameLower: { stringValue: trimmed.toLowerCase() },
        isPremiumUser: { booleanValue: false },
        createdAtMs:   { integerValue: nowMs },
        updatedAtMs:   { integerValue: nowMs },
      },
    });
  }

  const patchRes = await fetch(patchUrl, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeader },
    body: patchBody,
  });

  if (!patchRes.ok) {
    const errBody = await patchRes.text().catch(() => '');
    return json({ error: 'Failed to save', firestoreStatus: patchRes.status, detail: errBody }, 502);
  }

  return json({ ok: true }, 200);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
