const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const T=[
 ["NIKE api kr","https://api.nike.com/product_feed/rollup_threads/v2?filter=marketplace(KR)&filter=language(ko)&filter=employeePrice(true)&filter=searchTerms(DD1391-100)&anchor=0&consumerChannelId=d9a5bc42-4b9c-4976-858a-f159cf99c647&count=2"],
 ["NIKE api jp","https://api.nike.com/product_feed/rollup_threads/v2?filter=marketplace(JP)&filter=language(ja)&filter=employeePrice(true)&filter=searchTerms(DD1391-100)&anchor=0&consumerChannelId=d9a5bc42-4b9c-4976-858a-f159cf99c647&count=2"],
 ["NIKE kr pdp","https://www.nike.com/kr/t/dunk-low-retro/DD1391-100"],
 ["MUJI jp www","https://www.muji.com/jp/ja/store"],
 ["MUJI jp api","https://www.muji.com/jp/ja/store/cmdty/section/T00002"],
 ["MUJI kr search","https://mujikorea.co.kr/display/search?searchTerm=%EB%85%B8%ED%8A%B8"],
 ["GU uniqlo kr path","https://www.uniqlo.com/kr/api/commerce/v5/ko/products?path=%2C%2C%2C&q=GU&limit=2&httpFailure=true"],
];
for(const [n,u] of T){
  try{const r=await fetch(u,{headers:{"User-Agent":UA,Accept:"application/json,text/html;q=0.9,*/*;q=0.8","Accept-Language":"ko-KR,ko;q=0.9,ja;q=0.8"}});
    const t=await r.text();
    console.log(`PROBE ${n} | ${r.status} | ${r.url.slice(0,80)} | len ${t.length}`);
    const pr=(t.match(/"(currentPrice|fullPrice|price|salePrice|sellPrice)"\s*:\s*"?[\d,.]+/g)||[]).slice(0,4).join(" ");
    console.log(`PROBE   prices: ${pr}`);
    console.log("PROBE   head: "+t.slice(0,400).replace(/\s+/g," "));
    if(n==="GU uniqlo kr path"){const j=JSON.parse(t);console.log("PROBE   total",j.result?.pagination?.total, j.result?.items?.map(i=>i.productId+" "+i.name).join(" / "))}
  }catch(e){console.log(`PROBE ${n} | ERR ${e.message} ${e.cause?.code||""}`)}
}
