// 유니클로 한국·일본 공식몰 상품/가격 수집 → data/uniqlo.json
// GitHub Actions에서 몇 시간마다 실행
import { writeFile, mkdir, readFile } from "node:fs/promises";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const SITES = {
  kr: { base: "https://www.uniqlo.com/kr/api/commerce", loc: "ko", lang: "ko-KR,ko;q=0.9", ref: "https://www.uniqlo.com/kr/ko/" },
  jp: { base: "https://www.uniqlo.com/jp/api/commerce", loc: "ja", lang: "ja-JP,ja;q=0.9", ref: "https://www.uniqlo.com/jp/ja/" },
};
const LIMIT = 100;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const debug = {};

async function getJson(url, s) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json", "Accept-Language": s.lang, Referer: s.ref } });
      const text = await r.text();
      if (!r.ok) { console.log(`  ${r.status} ${url}\n  ${text.slice(0, 300)}`); if (r.status === 404 || r.status === 403) return { _status: r.status, _text: text.slice(0, 500) }; await sleep(1500); continue; }
      return JSON.parse(text);
    } catch (e) { console.log(`  error ${url}: ${e}`); await sleep(1500); }
  }
  return null;
}

const priceOf = (p) => {
  const v = (x) => (x && typeof x === "object" ? x.value ?? x.price : x);
  const base = v(p?.base) ?? v(p?.basePrice) ?? null;
  const promo = v(p?.promo) ?? v(p?.promoPrice) ?? null;
  return { now: promo ?? base, base };
};
const imgOf = (it) => {
  const m = it?.images?.main;
  if (Array.isArray(m)) return m[0]?.url || m[0]?.image || "";
  if (m && typeof m === "object") { const f = Object.values(m)[0]; return f?.image || f?.url || ""; }
  return "";
};
const code6 = (id) => (String(id).match(/(\d{6})/) || [])[1] || String(id);

async function collect(key) {
  const s = SITES[key];
  const out = new Map();
  for (const ver of ["v5", "v3"]) {
    let offset = 0, total = Infinity, pages = 0;
    while (offset < total && pages < 200) {
      const url = `${s.base}/${ver}/${s.loc}/products?path=%2C%2C%2C&offset=${offset}&limit=${LIMIT}&httpFailure=true`;
      const j = await getJson(url, s);
      if (pages === 0) debug[`${key}_${ver}`] = j ? JSON.stringify(j).slice(0, 4000) : null;
      const items = j?.result?.items;
      if (!Array.isArray(items)) break;
      total = j?.result?.pagination?.total ?? (items.length < LIMIT ? offset + items.length : Infinity);
      for (const it of items) {
        const pr = priceOf(it.prices);
        if (!it.productId || pr.now == null) continue;
        const colors = (it.colors || []).map((c) => c.displayCode).filter(Boolean);
        const imgs = it?.images?.main && typeof it.images.main === "object" && !Array.isArray(it.images.main)
          ? Object.values(it.images.main).map((m) => m?.image).filter(Boolean).slice(0, 8) : [];
        out.set(it.productId, { id: it.productId, pg: it.priceGroup || "00", code: code6(it.productId), name: it.name || "", now: Math.round(pr.now), base: Math.round(pr.base ?? pr.now), img: imgOf(it), imgs, colors: colors.length, rate: it?.rating?.average ?? null, rc: it?.rating?.count ?? 0, g: String(it.genderName || it.genderCategory || it.gender || "").toUpperCase() });
      }
      if (!items.length) break;
      offset += items.length; pages++;
      await sleep(400);
    }
    console.log(`${key} ${ver}: ${out.size} items`);
    if (out.size) break;
  }
  return out;
}

const [kr, jp] = await Promise.all([collect("kr"), collect("jp")]);

// 사진 주소는 공통 앞부분을 줄여서 저장
const IMG = "https://image.uniqlo.com/UQ/ST3/";
const pack = (a) => a.map((u) => (u.startsWith(IMG) ? u.slice(IMG.length) : u)).join("|");

// 한국·일본을 품번(productId 또는 6자리 번호)으로 매칭
const jpByCode = new Map();
for (const v of jp.values()) if (!jpByCode.has(v.code)) jpByCode.set(v.code, v);
const rows = [];
const used = new Set();
for (const k of kr.values()) {
  const j = jp.get(k.id) || jpByCode.get(k.code);
  if (j) used.add(j.id);
  rows.push([k.code, k.name, j?.name || "", k.now, k.base, j?.now ?? null, j?.base ?? null, k.img || j?.img || "", k.id, j?.id || "", k.pg, j?.pg || "", pack(k.imgs.length ? k.imgs : j?.imgs || []), Math.max(k.colors, j?.colors || 0), k.rate, k.rc, j?.rate ?? null, j?.rc ?? 0, k.g || j?.g || ""]);
}
for (const j of jp.values()) if (!used.has(j.id)) rows.push([j.code, "", j.name, null, null, j.now, j.base, j.img, "", j.id, "", j.pg, pack(j.imgs), j.colors, null, 0, j.rate, j.rc, j.g || ""]);

let rate = null;
try {
  const r = await fetch("https://open.er-api.com/v6/latest/JPY");
  const j = await r.json();
  if (j?.rates?.KRW) rate = Math.round(j.rates.KRW * 100 * 100) / 100;
} catch {}

await mkdir("data", { recursive: true });
const updated = new Date().toISOString();
if (rows.length) {
  await writeFile("data/uniqlo.json", JSON.stringify({ updated, rate, fields: ["code", "nameKr", "nameJp", "krw", "krwBase", "jpy", "jpyBase", "img", "krId", "jpId", "krPg", "jpPg", "imgs", "colors", "krRate", "krRc", "jpRate", "jpRc", "gender"], imgBase: IMG, items: rows }));
}
// 가격 기록: 가격이 바뀐 날만 [날짜, 한국가, 일본가]로 추가 (한국 시간 기준)
if (rows.length) {
  let hist = {};
  try { hist = JSON.parse(await readFile("data/history.json", "utf8")); } catch {}
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  let changed = 0;
  for (const r of rows) {
    const [code, , , krw, , jpy] = r;
    const h = (hist[code] ||= []);
    const last = h[h.length - 1];
    if (last && last[1] === krw && last[2] === jpy) continue;
    if (last && last[0] === day) h[h.length - 1] = [day, krw, jpy];
    else h.push([day, krw, jpy]);
    changed++;
  }
  await writeFile("data/history.json", JSON.stringify(hist));
  console.log(`history: ${changed} changes, ${Object.keys(hist).length} products`);
}
await writeFile("data/status.json", JSON.stringify({ updated, rate, kr: kr.size, jp: jp.size, matched: used.size }, null, 1));
console.log(`done: kr ${kr.size}, jp ${jp.size}, matched ${used.size}, rate ${rate}`);
