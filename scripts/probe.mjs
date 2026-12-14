const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const get=async u=>{const c=new AbortController();setTimeout(()=>c.abort(),25000);const r=await fetch(u,{signal:c.signal,headers:{"User-Agent":UA,Accept:"text/html,application/json","Accept-Language":"ko-KR,ko;q=0.9"}});return [r.status,await r.text(),r.url]};
const show=(n,t)=>{
  const marks=["cafe24","shopify","godomall","imweb","sixshop","makeshop","__NEXT_DATA__","nuxt","product_no","goodsNo","goods_no","application/ld+json","data-price","sitemap","/api/"].filter(m=>t.includes(m));
  console.log(`PROBE ${n} marks: ${marks.join(",")}`);
  const links=[...new Set((t.match(/href="[^"]*(product|goods)[^"]{0,80}"/g)||[]))].slice(0,8);
  console.log(`PROBE ${n} links: ${links.join(" ")}`);
  const i=t.search(/[\d]{2,3},\d{3}\s*원/);if(i>0)console.log(`PROBE ${n} near-price: ${t.slice(Math.max(0,i-600),i+100).replace(/\s+/g," ")}`);
  const scripts=[...new Set(t.match(/src="[^"]+\.js[^"]*"/g)||[])].slice(0,6);console.log(`PROBE ${n} js: ${scripts.join(" ")}`);
};
for(const [n,u] of [["salomon","https://salomon.co.kr/"],["montbell","https://www.montbell.co.kr/"],["salomon_jp","https://salomon.jp/"]]){
  try{const [s,t,url]=await get(u);console.log(`PROBE ${n} ${s} ${url}`);show(n,t)}catch(e){console.log(`PROBE ${n} ERR ${e.cause?.code||e.message}`)}
}
for(const u of ["https://salomon.co.kr/sitemap.xml","https://www.montbell.co.kr/sitemap.xml","https://salomon.co.kr/robots.txt","https://www.montbell.co.kr/robots.txt"]){
  try{const [s,t]=await get(u);console.log(`PROBE ${u} ${s} len ${t.length} :: ${t.slice(0,500).replace(/\s+/g," ")}`)}catch(e){console.log(`PROBE ${u} ERR`)}
}
