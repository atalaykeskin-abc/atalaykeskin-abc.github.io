// Sitelerim API — Cloudflare Worker + D1 (bağlantı adı: DB)
// Yalnızca aşağıdaki yöneticinin Firebase oturumu kabul edilir.
const ADMINLER = ['atalaykeskin@gmail.com'];
const PROJE = 'keskintekno-11267';
const KOKEN = 'https://atalaykeskin-abc.github.io';
const BOY = 10;

const coz = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(coz(s)));

async function yonetici(istek) {
  try {
    const [b, y, imza] = (istek.headers.get('Authorization') || '').replace('Bearer ', '').split('.');
    const bas = json(b), v = json(y), simdi = Date.now() / 1000;
    if (bas.alg !== 'RS256' || v.aud !== PROJE || v.iss !== 'https://securetoken.google.com/' + PROJE) return false;
    if (!v.sub || v.exp < simdi || !v.email_verified || !ADMINLER.includes(v.email)) return false;
    const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
      { cf: { cacheTtl: 3600, cacheEverything: true } });
    const jwk = (await r.json()).keys.find(k => k.kid === bas.kid);
    const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
    const anahtar = await crypto.subtle.importKey('jwk', jwk, alg, false, ['verify']);
    return await crypto.subtle.verify(alg, anahtar, coz(imza), new TextEncoder().encode(b + '.' + y));
  } catch { return false; }
}

export default {
  async fetch(istek, env) {
    const basliklar = {
      'Access-Control-Allow-Origin': KOKEN,
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS'
    };
    const cevap = (veri, status = 200) => Response.json(veri, { status, headers: basliklar });
    if (istek.method === 'OPTIONS') return new Response(null, { headers: basliklar });
    if (!await yonetici(istek)) return cevap({ hata: 'Yetkisiz' }, 401);

    try {
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS siteler (
        id INTEGER PRIMARY KEY AUTOINCREMENT, ad TEXT NOT NULL, url TEXT NOT NULL,
        kategori TEXT NOT NULL DEFAULT '', notu TEXT NOT NULL DEFAULT '',
        arama TEXT NOT NULL, tik INTEGER NOT NULL DEFAULT 0)`).run();
      const u = new URL(istek.url);

      if (istek.method === 'GET') {
        const q = '%' + (u.searchParams.get('q') || '').toLocaleLowerCase('tr').replace(/[\\%_]/g, '\\$&') + '%';
        const sayfa = Math.max(1, parseInt(u.searchParams.get('sayfa'), 10) || 1);
        const kat = u.searchParams.get('kategori'); // yoksa tümü, boşsa kategorisizler
        const kosul = "FROM siteler WHERE arama LIKE ?1 ESCAPE '\\' AND (?2 IS NULL OR kategori = ?2)";
        const { n } = await env.DB.prepare('SELECT COUNT(*) AS n ' + kosul).bind(q, kat).first();
        const { results } = await env.DB.prepare(
          `SELECT id, ad, url, kategori, notu, tik ${kosul} ORDER BY tik DESC, ad LIMIT ${BOY} OFFSET ?3`
        ).bind(q, kat, (sayfa - 1) * BOY).all();
        const kategoriler = (await env.DB.prepare(
          'SELECT kategori AS ad, COUNT(*) AS n FROM siteler GROUP BY kategori ORDER BY kategori').all()).results;
        return cevap({ satirlar: results, toplam: n, boy: BOY, kategoriler });
      }

      if (istek.method === 'DELETE') {
        await env.DB.prepare('DELETE FROM siteler WHERE id = ?1').bind(Number(u.searchParams.get('id'))).run();
        return cevap({ tamam: true });
      }

      if (istek.method === 'POST') {
        const g = await istek.json();
        if (u.pathname === '/tik') {
          await env.DB.prepare('UPDATE siteler SET tik = tik + 1 WHERE id = ?1').bind(Number(g.id)).run();
          return cevap({ tamam: true });
        }
        if (u.pathname === '/aktar') {
          // Tek sorgu: ücretsiz planın istek başına sorgu sınırına takılmaz
          const liste = (Array.isArray(g.liste) ? g.liste : []).slice(0, 500)
            .map(s => ({ ad: String(s.ad || s.url).slice(0, 100), url: String(s.url || ''), kategori: String(s.kategori || '').slice(0, 50) }))
            .filter(s => /^https?:\/\//i.test(s.url) && s.url.length <= 1000)
            .map(s => ({ ...s, arama: [s.ad, s.url, s.kategori].join(' ').toLocaleLowerCase('tr') }));
          const r = await env.DB.prepare(`INSERT INTO siteler (ad, url, kategori, arama)
            SELECT value->>'ad', value->>'url', value->>'kategori', value->>'arama' FROM json_each(?1)
            WHERE value->>'url' NOT IN (SELECT url FROM siteler)`).bind(JSON.stringify(liste)).run();
          return cevap({ eklenen: r.meta.changes });
        }
        const al = (x, n) => String(x || '').trim().slice(0, n);
        const d = [al(g.ad, 100), al(g.url, 1000), al(g.kategori, 50), al(g.notu, 300)];
        if (!d[0] || !/^https?:\/\//i.test(d[1])) return cevap({ hata: 'Ad ve geçerli bir adres gerekli' }, 400);
        d.push(d.join(' ').toLocaleLowerCase('tr'));
        const sql = g.id
          ? env.DB.prepare('UPDATE siteler SET ad=?1, url=?2, kategori=?3, notu=?4, arama=?5 WHERE id=?6').bind(...d, Number(g.id))
          : env.DB.prepare('INSERT INTO siteler (ad, url, kategori, notu, arama) VALUES (?1,?2,?3,?4,?5)').bind(...d);
        await sql.run();
        return cevap({ tamam: true });
      }
      return cevap({ hata: 'Desteklenmiyor' }, 405);
    } catch (e) {
      console.error(e);
      return cevap({ hata: 'Sunucu hatası: ' + e.message }, 500);
    }
  }
};
