const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const S={kr:"https://www.uniqlo.com/kr/api/commerce/v5/ko",jp:"https://www.uniqlo.com/jp/api/commerce/v5/ja"};
const g=async u=>{const r=await fetch(u,{headers:{"User-Agent":UA,Accept:"application/json"}});const t=await r.text();try{return JSON.parse(t)}catch{return {}}};
for(const [k,b] of Object.entries(S)){
  for(const q of ["*"," ","4","46","469","E4","UNIQLO","유니클로","ユニクロ","MEN","WOMEN","남성","여성","メンズ","ウィメンズ"]){
    const j=await g(`${b}/products?q=${encodeURIComponent(q)}&limit=1&offset=0&httpFailure=true`);
    console.log(k,JSON.stringify(q),j?.result?.pagination?.total, j?.result?.items?.[0]?.productId||"");
  }
  for(const p of ["genderId=1","path=%2C%2C%2C","flagCodes=","limit=1&offset=0&sort=2"]){
    const j=await g(`${b}/products?${p}&limit=1&httpFailure=true`);console.log(k,p,j?.result?.pagination?.total);
  }
}
