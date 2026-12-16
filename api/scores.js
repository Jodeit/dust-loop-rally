// All-time best race and lap times, one small JSON file per track in Vercel Blob.
import { get, put } from '@vercel/blob';

const TRACKS = 6, KEEP = 10, FLOOR = { race: 15, lap: 5 };
const clean = v => String(v || '').replace(/[<>&"'`\u0000-\u001f]/g, '').trim().slice(0, 10);
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const trackOf = v => (Number.isInteger(+v) && v !== null && v !== '' && +v >= 0 && +v < TRACKS ? +v : null);
const path = t => `scores/track-${t}.json`;

async function load(track) {
  const hit = await get(path(track), { access: 'private', useCache: false });
  if (!hit) return { board: { race: [], lap: [] }, etag: null };
  return { board: await new Response(hit.stream).json(), etag: hit.blob.etag };
}

// Keeps each name's best time only.
export function merge(list, entries, floor) {
  const best = new Map();
  for (const e of [...list, ...entries]) {
    if (!e.name || !Number.isFinite(e.t) || e.t < floor || e.t > 3600) continue;
    const key = e.name.toLowerCase();
    if (!best.has(key) || e.t < best.get(key).t) best.set(key, e);
  }
  return [...best.values()].sort((a, b) => a.t - b.t).slice(0, KEEP);
}

export async function GET(request) {
  const track = trackOf(new URL(request.url).searchParams.get('track'));
  if (track === null) return json({ error: 'bad track' }, 400);
  try { return json((await load(track)).board); }
  catch (e) { console.error(e); return json({ error: 'storage unavailable' }, 503); }
}

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad body' }, 400); }
  const track = trackOf(body?.track);
  if (track === null || !Array.isArray(body.results)) return json({ error: 'bad body' }, 400);
  const results = body.results.slice(0, 4).map(r => ({ name: clean(r?.name), race: +r?.race, lap: +r?.lap }));
  const at = new Date().toISOString().slice(0, 10);
  const pick = kind => results.map(r => ({ name: r.name, t: Math.round(r[kind] * 100) / 100, at }));
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const { board, etag } = await load(track);
      const next = { race: merge(board.race, pick('race'), FLOOR.race), lap: merge(board.lap, pick('lap'), FLOOR.lap) };
      if (JSON.stringify(next) !== JSON.stringify(board)) {
        await put(path(track), JSON.stringify(next), { access: 'private', contentType: 'application/json', ...(etag ? { ifMatch: etag, allowOverwrite: true } : {}) });
      }
      return json(next);
    } catch (e) {
      // Another race saved at the same moment: read again and retry.
      if (attempt === 3) { console.error(e); return json({ error: 'storage unavailable' }, 503); }
    }
  }
}
