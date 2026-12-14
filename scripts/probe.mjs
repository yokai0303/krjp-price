import { writeFile, mkdir } from "node:fs/promises";
const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
await mkdir("probe",{recursive:true});
const T=[
 ["salomon_home","https://salomon.co.kr/"],
 ["salomon_search","https://salomon.co.kr/product/search.html?keyword=XT-6"],
 ["montbell_home","https://www.montbell.co.kr/"],
 ["montbell_search","https://www.montbell.co.kr/product/search.html?keyword=%EC%9E%90%EC%BC%93"],
 ["salomon_jp","https://www.salomon.com/ja-jp/shop-emea/product/xt-6.html"],
 ["montbell_jp","https://webshop.montbell.jp/goods/list.php?category=16000"],
];
for(const [n,u] of T){
  try{const c=new AbortController();setTimeout(()=>c.abort(),25000);
    const r=await fetch(u,{signal:c.signal,headers:{"User-Agent":UA,Accept:"text/html","Accept-Language":"ko-KR,ko;q=0.9"}});
    const t=await r.text();await writeFile(`probe/${n}.html`,t);
    console.log(`PROBE ${n} ${r.status} ${r.url} len ${t.length}`);
  }catch(e){console.log(`PROBE ${n} ERR ${e.cause?.code||e.message}`)}
}
