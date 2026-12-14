const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const T=[
 ["HOKA kr","https://www.hoka.com/kr/ko/"],["HOKA kr2","https://www.hokakorea.co.kr/"],["HOKA jp","https://www.hoka.com/jp/"],
 ["ON kr","https://www.on.com/ko-kr/shop/mens/shoes"],["ON jp","https://www.on.com/ja-jp/shop/mens/shoes"],
 ["SALOMON kr","https://salomon.co.kr/"],["ARCTERYX kr","https://arcteryx.co.kr/"],
 ["ASICS kr","https://www.asics.co.kr/"],["ONITSUKA kr","https://www.onitsukatiger.co.kr/"],
 ["NB kr","https://www.nbkorea.com/"],["MONTBELL kr","https://www.montbell.co.kr/"],
 ["MUSINSA hoka","https://www.musinsa.com/search/goods?keyword=hoka"],
];
for(const [n,u] of T){
  try{const c=new AbortController();setTimeout(()=>c.abort(),20000);
    const r=await fetch(u,{signal:c.signal,headers:{"User-Agent":UA,Accept:"text/html,application/json;q=0.9,*/*;q=0.8","Accept-Language":"ko-KR,ko;q=0.9"}});
    const t=await r.text();
    const title=(t.match(/<title[^>]*>([^<]{0,70})/i)||[])[1]||"";
    const won=(t.match(/[\d,]{5,9}\s*원/g)||[]).slice(0,3).join(" ");
    const nxt=/__NEXT_DATA__/.test(t)?"NEXT":"";const sh=/Shopify|cdn\.shopify/.test(t)?"SHOPIFY":"";const sfcc=/demandware|dw\/shop|Sites-/.test(t)?"SFCC":"";const c24=/cafe24/.test(t)?"CAFE24":"";const gs=/godomall/.test(t)?"GODO":"";
    console.log(`PROBE ${n} | ${r.status} | ${r.url.slice(0,60)} | len ${t.length} | ${title.trim()} | ${won} | ${nxt}${sh}${sfcc}${c24}${gs} | ${/captcha|Access Denied|cf-chl|Just a moment/i.test(t)?"BLOCK":""}`);
  }catch(e){console.log(`PROBE ${n} | ERR ${e.name} ${e.cause?.code||e.message}`)}
}
