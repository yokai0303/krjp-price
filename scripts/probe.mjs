const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const T=[
 ["GU jp api","https://www.gu-global.com/jp/api/commerce/v5/ja/products?path=%2C%2C%2C&limit=2&offset=0&httpFailure=true"],
 ["GU in uniqlo kr","https://www.uniqlo.com/kr/api/commerce/v5/ko/products?q=GU&limit=3&offset=0&httpFailure=true"],
 ["MUJI jp search","https://www.muji.com/jp/ja/store/search?keyword=%E3%83%8E%E3%83%BC%E3%83%88"],
 ["MUJI kr home","https://www.mujikorea.net/"],
 ["NIKE kr","https://www.nike.com/kr/w/mens-shoes-nik1zy7ok"],
 ["NIKE jp","https://www.nike.com/jp/w/mens-shoes-nik1zy7ok"],
 ["ADIDAS kr","https://www.adidas.co.kr/men-shoes"],
 ["ADIDAS jp","https://shop.adidas.jp/men/shoes/"],
 ["ASICS kr","https://www.asics.co.kr/"],
 ["ASICS jp","https://www.asics.com/jp/ja-jp/mens-shoes/"],
 ["ONITSUKA kr","https://www.onitsukatiger.com/kr/ko-kr/"],
 ["ONITSUKA jp","https://www.onitsukatiger.com/jp/ja-jp/"],
 ["NB kr","https://www.nbkorea.com/"],
 ["NB jp","https://shop.newbalance.jp/"],
 ["CASIO kr","https://www.casio.com/kr/watches/gshock/"],
 ["CASIO jp","https://gshock.casio.com/jp/products/"],
];
for(const [n,u] of T){
  try{const r=await fetch(u,{headers:{"User-Agent":UA,Accept:"text/html,application/json;q=0.9,*/*;q=0.8","Accept-Language":"ko-KR,ko;q=0.9,ja;q=0.8"},redirect:"follow"});
    const t=await r.text();
    const title=(t.match(/<title[^>]*>([^<]{0,80})/i)||[])[1]||"";
    const ids=(t.match(/"productId":"[^"]+"/g)||[]).slice(0,3).join(" ");
    console.log(`PROBE ${n} | ${r.status} | ${r.url.slice(0,70)} | len ${t.length} | ${title.trim()} | ${ids} | ${/captcha|Access Denied|blocked/i.test(t)?"BLOCKISH":""}`);
    if(n.startsWith("GU"))console.log("PROBE GUBODY",t.slice(0,1500).replace(/\s+/g," "));
  }catch(e){console.log(`PROBE ${n} | ERR ${e.message}`)}
}
