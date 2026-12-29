// Bystrík – AI cez server (Supabase Edge Function „ai“)
// Kľúč Gemini je len na serveri: Supabase → Edge Functions → Secrets → GEMINI_API_KEY (nikdy nie v kóde ani v repozitári).
// Voliteľne: AI_DAILY_TOKENS (denný limit tokenov na jeden rodičovský účet, predvolene 60000).
// SUPABASE_URL a SUPABASE_SERVICE_ROLE_KEY dodá Supabase automaticky.
// Volá ju len prihlásený používateľ (overenie JWT je zapnuté). Obsah otázok ani fotiek sa neukladá – iba počet tokenov za deň (tabuľka ai_usage).
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const KEY = Deno.env.get('GEMINI_API_KEY') || '';
const LIMIT = +(Deno.env.get('AI_DAILY_TOKENS') || 60000);
const MODELS = ['gemini-flash-latest', 'gemini-flash-lite-latest'];
const ORIGINS = ['https://sebastiankoncek88-alt.github.io', 'http://localhost:8080', 'http://127.0.0.1:8080'];
const MAX_IMAGES = 3, MAX_IMAGE_B64 = 3_000_000, MAX_TEXT = 40_000, MAX_OUT = 4000;

function cors(req: Request) {
  const o = req.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}
const out = (req: Request, status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'content-type': 'application/json' } });
const fail = (req: Request, status: number, code: string, message: string) => out(req, status, { error: { code, message } });

type Msg = { role: string; content: string };
type Img = { mime: string; data: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return fail(req, 405, 'method', 'Len POST.');

  // kto volá
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const { data: u, error: ue } = await db.auth.getUser(token);
  if (ue || !u?.user) return fail(req, 401, 'not_granted', 'Treba sa prihlásiť.');
  const uid = u.user.id;

  let body: { ping?: boolean; messages?: Msg[]; images?: Img[]; max?: number; json?: boolean };
  try { body = await req.json(); } catch { return fail(req, 400, 'bad_request', 'Zlá požiadavka.'); }

  const day = new Date().toISOString().slice(0, 10);
  const { data: row } = await db.from('ai_usage').select('tokens').eq('user_id', uid).eq('day', day).maybeSingle();
  const used = row?.tokens || 0;
  if (body.ping) return out(req, 200, { ok: !!KEY, used, limit: LIMIT });
  if (!KEY) return fail(req, 503, 'no_server_key', 'AI na serveri ešte nie je zapnutá.');
  if (used >= LIMIT) return fail(req, 429, 'ai_limit', 'Denný limit AI je minutý.');

  // kontrola vstupu
  const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-20)
    .map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', text: String(m.content ?? '') }));
  if (!msgs.length) return fail(req, 400, 'bad_request', 'Chýba otázka.');
  if (msgs.reduce((a, m) => a + m.text.length, 0) > MAX_TEXT) return fail(req, 413, 'too_big', 'Otázka je príliš dlhá.');
  const imgs = (Array.isArray(body.images) ? body.images : []).slice(0, MAX_IMAGES);
  for (const im of imgs) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(im.mime) || typeof im.data !== 'string' || im.data.length > MAX_IMAGE_B64) return fail(req, 413, 'too_big', 'Fotka je príliš veľká alebo nemá správny formát.');
  }

  const contents = msgs.map((m) => ({ role: m.role, parts: [{ text: m.text }] as Record<string, unknown>[] }));
  const last = contents[contents.length - 1];
  if (imgs.length) last.parts = [...imgs.map((im) => ({ inline_data: { mime_type: im.mime, data: im.data } })), ...last.parts];
  const gen = { contents, generationConfig: { maxOutputTokens: Math.min(MAX_OUT, Math.max(200, +(body.max || 2000))), ...(body.json ? { responseMimeType: 'application/json' } : {}) } };

  let lastErr = 'api_error';
  for (const model of MODELS) {
    let r: Response;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(gen),
      });
    } catch { return fail(req, 502, 'network', 'AI služba neodpovedá.'); }
    if (!r.ok) { lastErr = r.status === 429 ? 'rate_limited' : 'api_error'; if (r.status === 404 || r.status === 429 || r.status >= 500) continue; return fail(req, 502, lastErr, 'AI služba vrátila chybu ' + r.status + '.'); }
    const j = await r.json();
    const c = (j.candidates || [])[0];
    if (!c || ['SAFETY', 'PROHIBITED_CONTENT'].includes(c.finishReason) || j.promptFeedback?.blockReason) return fail(req, 422, 'refused', 'refusal');
    const text = ((c.content?.parts) || []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text || '').join('').trim();
    const tokens = j.usageMetadata?.totalTokenCount || Math.ceil(text.length / 3.5) + 1500 * imgs.length;
    await db.from('ai_usage').upsert({ user_id: uid, day, tokens: used + tokens }, { onConflict: 'user_id,day' });
    return out(req, 200, { text, tokens, model });
  }
  return fail(req, lastErr === 'rate_limited' ? 429 : 502, lastErr, 'AI je teraz preťažená, skús to o chvíľu.');
});
