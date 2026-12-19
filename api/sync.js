// La app manda sus próximos avisos (máximo 3 días) y los que ya no hacen falta.
// QStash guarda cada uno y llama a /api/push a la hora exacta.
import { Client } from '@upstash/qstash';
import { APP, validSub, json } from './_lib.js';

export async function POST(request) {
  if (!process.env.QSTASH_TOKEN) return json({ error: 'not_configured' }, 503);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const sub = b?.sub;
  if (!validSub(sub)) return json({ error: 'bad_sub' }, 400);
  const add = Array.isArray(b.add) ? b.add.slice(0, 30) : [];
  const cancel = (Array.isArray(b.cancel) ? b.cancel : []).filter(x => typeof x === 'string' && x.length < 200).slice(0, 60);
  const now = Date.now();
  const qs = new Client({ token: process.env.QSTASH_TOKEN, ...(process.env.QSTASH_URL ? { baseUrl: process.env.QSTASH_URL } : {}) });

  if (cancel.length) { try { await qs.messages.cancel(cancel); } catch { /* ya enviados o vencidos */ } }

  const ids = [];
  for (const a of add) {
    const at = Number(a?.at);
    if (!(at > now + 30e3 && at < now + 3 * 864e5)) { ids.push(null); continue; }
    const msg = {
      sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
      title: String(a.title || 'Fuego').slice(0, 60),
      body: String(a.body || '').slice(0, 200),
      tag: String(a.tag || 'fuego').slice(0, 40),
      url: String(a.url || './#hoy').startsWith('./#') ? String(a.url).slice(0, 30) : './#hoy'
    };
    try {
      const r = await qs.publishJSON({ url: `${APP}/api/push`, body: msg, notBefore: Math.floor(at / 1000), retries: 2 });
      ids.push(r.messageId);
    } catch { ids.push(null); }
  }
  if (add.length && ids.every(x => x === null)) return json({ error: 'publish_failed', ids }, 502);
  return json({ ids });
}
