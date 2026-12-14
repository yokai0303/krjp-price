const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const g=async u=>{const r=await fetch(u,{headers:{"User-Agent":UA,Accept:"application/json"}});const t=await r.text();try{return [r.status,JSON.parse(t)]}catch{return [r.status,t.slice(0,300)]}};
for(const [m,l] of [["KR","ko"],["JP","ja"]]){
  const [s,j]=await g(`https://api.nike.com/product_feed/rollup_threads/v2?filter=marketplace(${m})&filter=language(${l})&filter=employeePrice(true)&anchor=0&consumerChannelId=d9a5bc42-4b9c-4976-858a-f159cf99c647&count=2`);
  console.log("PROBE nike",m,s,typeof j==="string"?j:JSON.stringify(j).slice(0,2500));
}
// GU: KR GU codes vs JP GU codes
const kr=[];for(let o=0;o<200;o+=100){const [,j]=await g(`https://www.uniqlo.com/kr/api/commerce/v5/ko/products?path=%2C%2C%2C&q=GU&limit=100&offset=${o}&httpFailure=true`);kr.push(...(j.result?.items||[]))}
const krc=new Set(kr.filter(i=>/^GU/.test(i.name)).map(i=>i.productId.match(/\d{6}/)[0]));
const [,jj]=await g(`https://www.gu-global.com/jp/api/commerce/v5/ja/products?path=%2C%2C%2C&limit=1&offset=0&httpFailure=true`);
console.log("PROBE GU kr count",krc.size,"jp total",jj.result?.pagination?.total);
let hit=0;const jpc=new Set();for(let o=0;o<(jj.result?.pagination?.total||0)&&o<3000;o+=100){const [,j]=await g(`https://www.gu-global.com/jp/api/commerce/v5/ja/products?path=%2C%2C%2C&limit=100&offset=${o}&httpFailure=true`);for(const i of j.result?.items||[])jpc.add(i.productId.match(/\d{6}/)[0])}
for(const c of krc)if(jpc.has(c))hit++;
console.log("PROBE GU match",hit,"of",krc.size,"sample kr",[...krc].slice(0,5).join(","),"sample jp",[...jpc].slice(0,5).join(","));
