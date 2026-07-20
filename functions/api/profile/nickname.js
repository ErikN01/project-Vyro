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

  // Decode Firebase JWT payload (base64url) to extract UID.
  // Firestore will independently verify the token server-side.
  let uid;
  try {
    const b64 = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(b64));
    uid = payload.user_id || payload.sub;
  } catch {
    return json({ error: 'Invalid token' }, 401);
  }

  if (!uid) return json({ error: 'Invalid token' }, 401);

  const docPath = `users/${uid}/profile_info/${uid}`;
  const url =
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/${docPath}` +
    `?updateMask.fieldPaths=nickname`;

  const nicknameField = nickname?.trim()
    ? { stringValue: nickname.trim() }
    : { nullValue: null };

  const firestoreRes = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
    body: JSON.stringify({ fields: { nickname: nicknameField } }),
  });

  if (!firestoreRes.ok) {
    const err = await firestoreRes.text();
    return json({ error: 'Firestore error', detail: err }, 502);
  }

  return json({ ok: true }, 200);
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
