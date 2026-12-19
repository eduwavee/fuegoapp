// QStash llama acá a la hora programada; mandamos la notificación al teléfono.
import { Receiver } from '@upstash/qstash';
import { setVapidDetails, sendNotification } from 'web-push';
import { APP, validSub, json } from './_lib.js';

export async function POST(request) {
  const body = await request.text();
  const receiver = new Receiver({ currentSigningKey: process.env.QSTASH_CURRENT_SIGNING_KEY, nextSigningKey: process.env.QSTASH_NEXT_SIGNING_KEY });
  let ok = false;
  try { ok = await receiver.verify({ signature: request.headers.get('upstash-signature') || '', body, url: `${APP}/api/push` }); } catch { ok = false; }
  if (!ok) return json({ error: 'bad_signature' }, 401);

  let m;
  try { m = JSON.parse(body); } catch { return json({ error: 'bad_json' }, 400); }
  if (!validSub(m?.sub)) return json({ error: 'bad_sub' }, 400);

  setVapidDetails(APP, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  try {
    await sendNotification(m.sub, JSON.stringify({ title: m.title, body: m.body, tag: m.tag, url: m.url }), { TTL: 3600, urgency: 'high' });
  } catch (e) {
    // 404/410: el teléfono ya no acepta avisos. Respondemos 200 para que QStash no reintente.
    if (e?.statusCode === 404 || e?.statusCode === 410) return json({ gone: true });
    return json({ error: 'push_failed', status: e?.statusCode || 0 }, 502);
  }
  return json({ sent: true });
}
