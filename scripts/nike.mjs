// 나이키 한국·일본 공식몰 상품/가격 수집 → data/nike.json, data/history-nike.json
import { writeFile, readFile } from "node:fs/promises";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const CH = "d9a5bc42-4b9c-4976-858a-f159cf99c647";
const COUNT = 50;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
      if (r.ok) return await r.json();
      console.log(`  ${r.status} ${url.slice(0, 120)}`);
    } catch (e) { console.log(`  error ${e}`); }
    await sleep(1500);
  }
  return null;
}

async function collect(market, lang) {
  const out = new Map();
  let anchor = 0, total = Infinity, logged = false;
  while (anchor < total && anchor < 8000) {
    const url = `https://api.nike.com/product_feed/rollup_threads/v2?filter=marketplace(${market})&filter=language(${lang})&filter=employeePrice(true)&anchor=${anchor}&consumerChannelId=${CH}&count=${COUNT}`;
    const j = await getJson(url);
    const objs = j?.objects;
    if (!Array.isArray(objs) || !objs.length) break;
    total = j?.pages?.totalResources ?? total;
    for (const o of objs) {
      const card = o?.publishedContent?.properties?.productCard?.properties || {};
      for (const p of o.productInfo || []) {
        if (!logged) { console.log(`${market} productInfo keys: ${Object.keys(p).join(",")}`); logged = true; }
        const code = p?.merchProduct?.styleColor;
        const now = p?.merchPrice?.currentPrice, base = p?.merchPrice?.fullPrice;
        if (!code || now == null) continue;
        if (p?.merchProduct?.status && p.merchProduct.status !== "ACTIVE") continue;
        const c = p.productContent || {};
        out.set(code, {
          code, name: c.fullTitle || c.title || "", sub: c.subtitle || "",
          now: Math.round(now), base: Math.round(base ?? now),
          img: p?.imageUrls?.productImageUrl || card.squarishURL || "",
          slug: c.slug || "",
          colors: (o.productInfo || []).length,
        });
      }
    }
    anchor += objs.length;
    await sleep(300);
  }
  console.log(`nike ${market}: ${out.size} items`);
  return out;
}

const [kr, jp] = await Promise.all([collect("KR", "ko"), collect("JP", "ja")]);
const rows = [];
for (const k of kr.values()) {
  const j = jp.get(k.code);
  rows.push([k.code, k.name, j?.name || "", k.now, k.base, j?.now ?? null, j?.base ?? null, k.img || j?.img || "", k.slug, j?.slug || "", k.sub, j?.sub || "", (k.img && j?.img && j.img !== k.img) ? j.img : "", Math.max(k.colors, j?.colors || 0)]);
}
for (const j of jp.values()) if (!kr.has(j.code)) rows.push([j.code, "", j.name, null, null, j.now, j.base, j.img, "", j.slug, "", j.sub, "", j.colors]);
const matched = rows.filter((r) => r[3] && r[5]).length;
console.log(`nike done: kr ${kr.size}, jp ${jp.size}, matched ${matched}`);

if (rows.length) {
  const updated = new Date().toISOString();
  await writeFile("data/nike.json", JSON.stringify({ updated, brand: "nike", fields: ["code", "nameKr", "nameJp", "krw", "krwBase", "jpy", "jpyBase", "img", "krSlug", "jpSlug", "krSub", "jpSub", "img2", "colors"], items: rows }));
  let hist = {};
  try { hist = JSON.parse(await readFile("data/history-nike.json", "utf8")); } catch {}
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  for (const r of rows) {
    const [code, , , krw, , jpy] = r;
    const h = (hist[code] ||= []);
    const last = h[h.length - 1];
    if (last && last[1] === krw && last[2] === jpy) continue;
    if (last && last[0] === day) h[h.length - 1] = [day, krw, jpy]; else h.push([day, krw, jpy]);
  }
  await writeFile("data/history-nike.json", JSON.stringify(hist));
}
