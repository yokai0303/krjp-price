const UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const S={kr:["https://www.uniqlo.com/kr/api/commerce/v5/ko","티셔츠"],jp:["https://www.uniqlo.com/jp/api/commerce/v5/ja","Tシャツ"]};
const g=async u=>{const r=await fetch(u,{headers:{"User-Agent":UA,Accept:"application/json"}});const t=await r.text();try{return JSON.parse(t)}catch{return {raw:t.slice(0,300),st:r.status}}};
for(const [k,[b,q]] of Object.entries(S)){
  const j=await g(`${b}/products?q=${encodeURIComponent(q)}&limit=2&offset=0&httpFailure=true`);
  console.log("==",k,"q total",j?.result?.pagination?.total);
  console.log("cats l1",JSON.stringify(j?.result?.aggregation?.categories?.l1).slice(0,600));
  console.log("cats l2",JSON.stringify(j?.result?.aggregation?.categories?.l2).slice(0,600));
  console.log("item0",JSON.stringify(j?.result?.items?.[0]).slice(0,2500));
  const l1=j?.result?.aggregation?.categories?.l1?.[0];
  const id=l1?.id??l1?.categoryId??l1?.code;
  if(id!=null){for(const p of [`path=${id}`,`path=${id}%2C%2C%2C`,`categoryId=${id}`]){const r=await g(`${b}/products?${p}&limit=2&offset=0&httpFailure=true`);console.log(k,p,"total",r?.result?.pagination?.total, r?.raw||"")}}
  const r2=await g(`${b}/products?q=&limit=2&offset=0&sort=1&httpFailure=true`);console.log(k,"q-empty sort",r2?.result?.pagination?.total);
}
