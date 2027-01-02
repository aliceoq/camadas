// Parede de tijolo ou pedra em fiadas: acha a repetição das fiadas, alisa a parede e devolve onde pintar só alguns tijolos.
import {lim,G,cresce,encolhe} from './nucleo.js';
const comp=(m,w,h,min)=>{ const l=new Uint8Array(w*h), f=new Int32Array(w*h), o=new Uint8Array(w*h); for(let i=0;i<m.length;i++) if(m[i]&&!l[i]){ let a=0,b=1; f[0]=i; l[i]=1; while(a<b){ const p=f[a++],x=p%w; for(const q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(q>=0&&q<l.length&&m[q]&&!l[q]){ l[q]=1; f[b++]=q; } } if(b>=min) for(let a=0;a<b;a++) o[f[a]]=1; } return o; };
export function achaTijolo(foto,k){
  const {w,h,rgb}=foto, n=w*h, L=new Float32Array(n), Q=new Float32Array(n); for(let i=0;i<n;i++){ const a=rgb[i*3]/255,b=rgb[i*3+1]/255,c=rgb[i*3+2]/255; L[i]=.3*a+.59*b+.11*c; Q[i]=a>b*1.12&&b>c*1.05&&a-c>.13?1:0; }
  // média ao longo da fiada (na horizontal) e o que sobra depois de tirar a luz geral
  const r=Math.max(3,Math.round(9*k)), H=new Float32Array(n); for(let y=0;y<h;y++){ let s=0; for(let x=-r;x<w;x++){ if(x+r<w) s+=L[y*w+x+r]; if(x-r-1>=0) s-=L[y*w+x-r-1]; if(x>=0) H[y*w+x]=s/(2*r+1); } } const g=G(H,w,h,9*k), d=new Float32Array(n); for(let i=0;i<n;i++) d[i]=H[i]-g[i];
  const e=G(d.map(v=>v*v),w,h,26*k); let me=0,p=0,M=null; const total=Q.reduce((a,b)=>a+b,0); if(total<.03*n) return {fr:0};
  const nota=lag=>{ const c=new Float32Array(n); for(let i=0;i<n-lag*w;i++) c[i]=d[i]*d[i+lag*w]; const g=G(c,w,h,26*k); for(let i=0;i<n;i++) g[i]/=e[i]+2e-6; return g; };
  const cor=[]; for(let lag=Math.max(4,Math.round(5*k));lag<=Math.round(34*k);lag++){ const c=nota(lag); let s=0; for(let i=0;i<n;i+=3) if(Q[i]) s+=c[i]; cor.push({lag,s:s/(total/3),c}); if(cor.length>1) cor.at(-2).c0=null; }
  for(let i=1;i<cor.length-1;i++) if(cor[i].s>cor[i-1].s&&cor[i].s>=cor[i+1].s&&cor[i].s>me){ me=cor[i].s; p=cor[i].lag; M=cor[i].c; }
  if(!M) return {fr:0,me}; const q=G(Q,w,h,4*k), ex=new Float32Array(n), ey=new Float32Array(n); for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; ex[i]=Math.abs(L[i+1]-L[i-1]); ey[i]=Math.abs(L[i+w]-L[i-w]); } const gx=G(ex,w,h,14*k), gy=G(ey,w,h,14*k);
  // semente: fiada repetida. Depois a área cresce por toda a parede da mesma cor que encosta nela
  let sem=new Uint8Array(n), ns=0; for(let i=0;i<n;i++) if(M[i]>.18&&q[i]>.5&&gy[i]>1.15*gx[i]){ sem[i]=1; ns++; } if(ns<.02*n) return {fr:0,me,p};
  let pa=new Uint8Array(n); for(let i=0;i<n;i++) pa[i]=q[i]>.42&&gy[i]>1.35*gx[i]?1:0; pa=cresce(encolhe(pa,w,h,6*k),w,h,6*k); { const d=cresce(pa,w,h,22*k); for(let i=0;i<n;i++) pa[i]=pa[i]||(d[i]&&q[i]>.5&&gx[i]<1.7*gy[i])?1:0; } pa=encolhe(cresce(pa,w,h,6*k),w,h,6*k);
  const grade=new Uint8Array(n); // grade e corrimão são da mesma cor, mas as linhas ficam em pé
  { const hx=G(ex,w,h,16*k), hy=G(ey,w,h,16*k); let v=new Uint8Array(n); for(let i=0;i<n;i++) v[i]=hx[i]>1.25*hy[i]&&hx[i]>.05?1:0; v=cresce(encolhe(v,w,h,12*k),w,h,20*k); for(let i=0;i<n;i++) if(v[i]){ if(q[i]>.3) grade[i]=1; pa[i]=0; } const o=encolhe(cresce(grade,w,h,8*k),w,h,8*k); grade.set(comp(o,w,h,Math.round(6000*k*k))); pa=cresce(encolhe(pa,w,h,5*k),w,h,5*k); }
  const l=new Int32Array(n), f=new Int32Array(n), m=new Uint8Array(n); let N=0, s=0; for(let i=0;i<n;i++) if(pa[i]&&!l[i]){ N++; let a=0,b=1,c=0; f[0]=i; l[i]=N; while(a<b){ const p=f[a++],x=p%w; c+=sem[p]; for(const z of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(z>=0&&z<n&&pa[z]&&!l[z]){ l[z]=N; f[b++]=z; } } if(b>.002*n&&c>.08*b){ for(let a=0;a<b;a++) m[f[a]]=1; s+=b; } }
  for(let i=0;i<n;i++) if(grade[i]) m[i]=0;
  // na dúvida, não é tijolo: a parede precisa ser avermelhada (parede creme com frisos também tem linhas repetidas)
  { let a=0,b=0,c=0; for(let i=0;i<n;i++) if(m[i]){ a+=rgb[i*3]; b+=rgb[i*3+1]; c+=rgb[i*3+2]; } const verm=(a-b)/(a-c+1); if(me<.15||verm<.45||a<1.3*b) return {fr:0,me,p,verm}; }
  return {M:m,grade,p,me,fr:s/n};
}
// a parede fica lisa, só com as manchas grandes; nenhuma linha de rejunte sobra para virar traço
export function alisa(foto,T,k){ const {w,h}=foto, n=w*h, m=Float32Array.from(T.M), s=9*k, a=G(m,w,h,s), rgb=Uint8Array.from(foto.rgb), v=G(m,w,h,1.2*k); for(let c=0;c<3;c++){ const t=new Float32Array(n); for(let i=0;i<n;i++) t[i]=m[i]*foto.rgb[i*3+c]; const g=G(t,w,h,s); for(let i=0;i<n;i++) if(m[i]) rgb[i*3+c]=Math.round(foto.rgb[i*3+c]*(1-v[i])+v[i]*g[i]/(a[i]+1e-4)); }
  const e=encolhe(T.M,w,h,4*k), apaga=(l,lw,lh)=>{ const o=Float32Array.from(l); for(let y=0;y<lh;y++) for(let x=0;x<lw;x++) if(e[Math.min(h-1,(y+.5)*h/lh|0)*w+Math.min(w-1,(x+.5)*w/lw|0)]) o[y*lw+x]=0; return o; };
  return {...foto,rgb,linha:apaga(foto.linha,foto.lw,foto.lh),leituras:foto.leituras&&foto.leituras.map(q=>({...q,a:apaga(q.a,q.w,q.h)}))}; }
