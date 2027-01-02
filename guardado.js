// Guarda as últimas pinturas no aparelho (IndexedDB), para reabrir sem pintar de novo. Nada sai do navegador.
export const QUANTAS=3;
const abre=()=>new Promise((ok,no)=>{ const r=indexedDB.open('camadas',1); r.onupgradeneeded=()=>r.result.createObjectStore('pinturas',{keyPath:'id'}); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); });
async function faz(modo,f){ const b=await abre(); try{ return await new Promise((ok,no)=>{ const t=b.transaction('pinturas',modo); let v; f(t.objectStore('pinturas'),x=>v=x); t.oncomplete=()=>ok(v); t.onerror=t.onabort=()=>no(t.error||new Error('não consegui guardar')); }); }finally{ b.close(); } }
const blob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('imagem grande demais')),'image/webp',.92));
export const lista=()=>faz('readonly',(s,da)=>{ s.getAll().onsuccess=e=>da(e.target.result.sort((a,b)=>b.id-a.id)); });   // da mais nova para a mais antiga
export const apaga=id=>faz('readwrite',s=>s.delete(id));
export async function guarda({foto,tipo,jeito,modo,folhas}){ const [passos,perto]=await Promise.all([Promise.all(folhas.passos.map(async([,tons,c])=>({tons,c:await blob(c)}))),Promise.all(folhas.perto.map(async([passo,tons,a,b])=>({passo,tons,a:await blob(a),b:await blob(b)})))]);
  await faz('readwrite',s=>{ s.put({id:Date.now(),foto,tipo,jeito,modo,passos,perto}); s.getAllKeys().onsuccess=e=>{ for(const k of e.target.result.sort((a,b)=>b-a).slice(QUANTAS)) s.delete(k); }; }); }
export async function monta(p){ const im=createImageBitmap, etapas=await Promise.all(p.passos.map(async e=>({tons:e.tons,px:await im(e.c)}))), perto=await Promise.all(p.perto.map(async e=>({passo:e.passo,tons:e.tons,so:await im(e.a),junto:await im(e.b)}))); return {modo:p.modo,etapas,perto,W:etapas[0].px.width,H:etapas[0].px.height,pw:perto[0]?.so.width,ph:perto[0]?.so.height}; }
