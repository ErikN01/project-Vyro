const PROJECT_ID = 'vyro-805eb';

export async function onRequest({ request }) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, debug: 'Bad request body' });
  }

  const { nickname, idToken } = body;
  if (!idToken) return json({ ok: false, debug: 'No idToken received' });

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
  } catch (e) {
    return json({ ok: false, debug: 'JWT decode failed: ' + e.message });
  }

  if (!uid) return json({ ok: false, debug: 'No uid in JWT' });

  const docUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}/profile_info/${uid}`;
  const authHeader = { 'Authorization': `Bearer ${idToken}` };

  // Step 1: check if document exists
  const getRes = await fetch(docUrl, { headers: authHeader });
  const docExists = getRes.ok;
  let getDetail = '';
  if (!getRes.ok) {
    getDetail = await getRes.text();
  }

  // Step 2: build patch request
  let patchUrl, patchBody;

  if (docExists) {
    patchUrl = docUrl + '?updateMask.fieldPaths=nickname';
    patchBody = JSON.stringify({
      fields: {
        nickname: nickname?.trim() ? { stringValue: nickname.trim() } : { nullValue: null },
      },
    });
  } else {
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
    const patchDetail = await patchRes.text();
    // Return as 200 so the frontend can read and display the exact Firestore error
    return json({
      ok: false,
      debug: `[uid=${uid}] docExists=${docExists} getErr=${getDetail} | patchStatus=${patchRes.status} patchErr=${patchDetail}`,
    });
  }

  return json({ ok: true });
}

function json(data) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
