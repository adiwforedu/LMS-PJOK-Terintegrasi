const cors={ 'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin' };
export default { async fetch(request,env) {
 const origin=request.headers.get('Origin')||'';
 const allowed=(env.ALLOWED_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
 if(!allowed.includes(origin)) return new Response('Origin not allowed',{status:403});
 if(request.method==='OPTIONS') return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Origin':origin}});
 if(request.method!=='POST') return new Response('Method not allowed',{status:405});
 if(!env.GAS_WEB_APP_URL) return new Response('GAS_WEB_APP_URL is not configured',{status:500});
 try {
  const raw=await request.text(); if(raw.length>1000000) return new Response('Payload too large',{status:413});
  const upstream=await fetch(env.GAS_WEB_APP_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:raw,redirect:'follow'});
  return new Response(await upstream.text(),{status:upstream.ok?200:upstream.status,headers:{...cors,'Access-Control-Allow-Origin':origin,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
 } catch(e) { return new Response(JSON.stringify({ok:false,error:'Backend proxy error'}),{status:502,headers:{...cors,'Access-Control-Allow-Origin':origin,'Content-Type':'application/json'}}); }
}};
