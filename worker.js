// بنورك نرى نورًا — العامل: يقدّم ملفات الموقع، ويدير التعليقات (D1)
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const hex = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const same = async (a, b) => (await hex('k:' + a)) === (await hex('k:' + b));
let ready;
async function db(env) {
  if (!env.DB) return null;
  ready ??= env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY AUTOINCREMENT, page TEXT NOT NULL, name TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', ip TEXT, created INTEGER NOT NULL)"),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS c_page ON comments(page, status)'),
  ]).catch((e) => { ready = null; throw e; });
  await ready;
  return env.DB;
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname;
    if (p === '/googlea35b93c89da96803.html') return new Response('google-site-verification: googlea35b93c89da96803.html', { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    let D;
    try { D = await db(env); } catch (e) { return J({ error: 'db' }, 503); }
    if (!D) return J({ error: 'off' }, 503);
    if (p === '/api/comments' && req.method === 'GET') {
      const k = u.searchParams.get('page') || '';
      if (!/^[a-z0-9-]{1,60}$/.test(k)) return J({ error: 'page' }, 400);
      const r = await D.prepare("SELECT name, body, created FROM comments WHERE page = ? AND status = 'ok' ORDER BY created").bind(k).all();
      return J(r.results);
    }
    if (p === '/api/comments' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch { return J({ error: 'json' }, 400); }
      if (b.website) return J({ ok: true });
      const k = String(b.page || ''), n = String(b.name || '').trim().slice(0, 60), t = String(b.body || '').trim();
      if (!/^(post|book|work)-[a-z0-9-]{1,50}$/.test(k) || !n || t.length < 2 || t.length > 1500) return J({ error: 'invalid' }, 400);
      const ip = await hex((req.headers.get('cf-connecting-ip') || '') + (env.ADMIN_KEY || 'binourak'));
      const r = await D.prepare('SELECT COUNT(*) AS c FROM comments WHERE ip = ? AND created > ?').bind(ip, Date.now() - 600000).first();
      if (r.c >= 5) return J({ error: 'slow' }, 429);
      const q = await D.prepare("SELECT COUNT(*) AS c FROM comments WHERE status = 'pending'").first();
      if (q.c >= 500) return J({ error: 'full' }, 503);
      await D.prepare('INSERT INTO comments(page, name, body, ip, created) VALUES(?, ?, ?, ?, ?)').bind(k, n, t, ip, Date.now()).run();
      return J({ ok: true });
    }
    if (p.startsWith('/api/admin/')) {
      if (!env.ADMIN_KEY) return J({ error: 'nokey' }, 503);
      if (!(await same(req.headers.get('x-key') || '', env.ADMIN_KEY))) return J({ error: 'key' }, 401);
      if (p === '/api/admin/list') {
        const st = u.searchParams.get('status') === 'ok' ? 'ok' : 'pending';
        const r = await D.prepare('SELECT id, page, name, body, created FROM comments WHERE status = ? ORDER BY created DESC LIMIT 300').bind(st).all();
        return J(r.results);
      }
      if (p === '/api/admin/act' && req.method === 'POST') {
        let b; try { b = await req.json(); } catch { return J({ error: 'json' }, 400); }
        const id = Number(b.id);
        if (b.act === 'ok') await D.prepare("UPDATE comments SET status = 'ok' WHERE id = ?").bind(id).run();
        else if (b.act === 'del') await D.prepare('DELETE FROM comments WHERE id = ?').bind(id).run();
        else return J({ error: 'act' }, 400);
        return J({ ok: true });
      }
    }
    return J({ error: 'nf' }, 404);
  },
};
