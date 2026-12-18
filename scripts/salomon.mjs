// 살로몬 한국·일본 공식몰(쇼피파이 공개 상품 목록) 수집 → data/salomon.json, data/history-salomon.json
import { writeFile, readFile } from "node:fs/promises";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SITES = { kr: "https://salomon.co.kr", jp: "https://salomon.jp" };

async function getJson(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
      if (r.ok) return await r.json();
      console.log(`  ${r.status} ${url}`);
    } catch (e) { console.log(`  error ${e}`); }
    await sleep(2000);
  }
  return null;
}

// 품번: SKU나 handle에서 L로 시작하는 9자리 코드 (예: L47452900, LC3003100)
const codeOf = (p, v) => {
  for (const s of [v?.sku, p.handle, ...(p.variants || []).map((x) => x.sku)]) {
    const m = String(s || "").toUpperCase().match(/L[A-Z0-9]\d{7}/);
    if (m) return m[0];
  }
  return null;
};

async function collect(key) {
  const base = SITES[key];
  const out = new Map();
  let logged = 0;
  for (let page = 1; page <= 40; page++) {
    const j = await getJson(`${base}/products.json?limit=250&page=${page}`);
    const ps = j?.products;
    if (!Array.isArray(ps) || !ps.length) break;
    for (const p of ps) {
      const vs = (p.variants || []).filter((v) => v.price != null);
      if (!vs.length) continue;
      const code = codeOf(p, vs[0]);
      if (logged < 3) { console.log(`${key} sample: handle=${p.handle} sku=${vs[0].sku} code=${code} price=${vs[0].price} type=${p.product_type}`); logged++; }
      if (!code) continue;
      const avail = vs.filter((v) => v.available !== false);
      const use = avail.length ? avail : vs;
      const now = Math.min(...use.map((v) => +v.price));
      const base_ = Math.max(...use.map((v) => +(v.compare_at_price || v.price)));
      const prev = out.get(code);
      if (prev && prev.now <= now) continue;
      out.set(code, {
        code, name: p.title || "", handle: p.handle, type: [p.product_type, ...(p.tags || [])].filter(Boolean).join(" ").slice(0, 160),
        now: Math.round(now), base: Math.round(Math.max(base_, now)),
        img: p.images?.[0]?.src || "", imgs: (p.images || []).slice(0, 6).map((x) => x.src),
        soldout: !avail.length,
      });
    }
    await sleep(500);
  }
  console.log(`salomon ${key}: ${out.size} items`);
  return out;
}

let [kr, jp] = await Promise.all([collect("kr"), collect("jp")]);

// 한국몰 목록이 막히면 마지막으로 정상 수집한 한국 가격을 그대로 유지 (덮어쓰지 않음)
let prev = null, krUpdated = new Date().toISOString();
try { prev = JSON.parse(await readFile("data/salomon.json", "utf8")); } catch {}
if (!kr.size && prev) {
  krUpdated = prev.krUpdated || "2026-12-15T13:49:32.554Z";
  for (const r of prev.items || []) if (r[3]) kr.set(r[0], { code: r[0], name: r[1], now: r[3], base: r[4], img: r[7], handle: r[8], type: r[10] || "", imgs: (r[11] || "").split("|").filter(Boolean), soldout: false });
  console.log(`salomon kr blocked: kept ${kr.size} items from ${krUpdated}`);
}
const rows = [];
for (const k of kr.values()) {
  const j = jp.get(k.code);
  rows.push([k.code, k.name, j?.name || "", k.now, k.base, j?.now ?? null, j?.base ?? null, k.img || j?.img || "", k.handle, j?.handle || "", (k.type + " " + (j?.type || "")).trim(), (k.imgs.length ? k.imgs : j?.imgs || []).join("|")]);
}
for (const j of jp.values()) if (!kr.has(j.code)) rows.push([j.code, "", j.name, null, null, j.now, j.base, j.img, "", j.handle, j.type, j.imgs.join("|")]);
const matched = rows.filter((r) => r[3] && r[5]).length;
console.log(`salomon done: kr ${kr.size}, jp ${jp.size}, matched ${matched}`);

if (rows.length) {
  const updated = new Date().toISOString();
  await writeFile("data/salomon.json", JSON.stringify({ updated, krUpdated, brand: "salomon", fields: ["code", "nameKr", "nameJp", "krw", "krwBase", "jpy", "jpyBase", "img", "krHandle", "jpHandle", "type", "imgs"], items: rows }));
  let hist = {};
  try { hist = JSON.parse(await readFile("data/history-salomon.json", "utf8")); } catch {}
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  for (const r of rows) {
    const [code, , , krw, , jpy] = r;
    const h = (hist[code] ||= []);
    const last = h[h.length - 1];
    if (last && last[1] === krw && last[2] === jpy) continue;
    if (last && last[0] === day) h[h.length - 1] = [day, krw, jpy]; else h.push([day, krw, jpy]);
  }
  await writeFile("data/history-salomon.json", JSON.stringify(hist));
}
