// Contas de imagem usadas pela aquarela. Tudo em Float32Array/Uint8Array, sem dependências: roda no navegador e no node.
let semente=1; export const sorteia=s=>{ semente=(s*2654435761)>>>0||1; };
export const R=()=>{ semente=(semente+0x6D2B79F5)>>>0; let t=semente; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; };
export const U=(a,b)=>a+(b-a)*R(), N=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2831853*R());
export const lim=(v,a,b)=>v<a?a:v>b?b:v;
function caixa(a,b,w,h,r){   // média móvel nas duas direções; beirada repetida
  const k=1/(2*r+1), t=new Float32Array(w*h), s=new Float64Array(w);
  for(let y=0;y<h;y++){ const o=y*w, e=a[o], d=a[o+w-1]; let v=e*r; for(let x=0;x<r;x++) v+=a[o+(x<w?x:w-1)]; for(let x=0;x<w;x++){ v+=x+r<w?a[o+x+r]:d; t[o+x]=v*k; v-=x-r>=0?a[o+x-r]:e; } }
  for(let x=0;x<w;x++) s[x]=t[x]*r; for(let y=0;y<r;y++){ const o=(y<h?y:h-1)*w; for(let x=0;x<w;x++) s[x]+=t[o+x]; }
  for(let y=0;y<h;y++){ const o=y*w, p=(y+r<h?y+r:h-1)*w, q=(y-r>=0?y-r:0)*w; for(let x=0;x<w;x++){ s[x]+=t[p+x]; b[o+x]=s[x]*k; s[x]-=t[q+x]; } }
}
let veloz=false; export const rapido=v=>{ veloz=v; };   // cenas usam o borrão rápido; a flor continua com o de sempre
function Gr(a,w,h,s){   // borrão grande: feito em tamanho reduzido; pequeno: núcleo simétrico, duas linhas por vez
  const f=s>=4.5?Math.min(12,Math.floor(s/2.2)):1; if(f>1&&w>4*f&&h>4*f){ const W=Math.ceil(w/f), H=Math.ceil(h/f), b=new Float32Array(W*H), l=new Float32Array(W);
      for(let y=0;y<H;y++){ l.fill(0); for(let v=0;v<f;v++){ const p=Math.min(h-1,y*f+v)*w; for(let x=0,q=p;x<W;x++){ let t=0; const e=Math.min(f,w-x*f); for(let u=0;u<e;u++) t+=a[q++]; if(e<f) t+=(f-e)*a[p+w-1]; l[x]+=t; } } for(let x=0;x<W;x++) b[y*W+x]=l[x]/(f*f); }
      const g=Gr(b,W,H,Math.sqrt(s*s-(f*f-1)/12-f*f/6)/f), o=new Float32Array(w*h), I=new Int32Array(w), C=new Float32Array(w); for(let x=0;x<w;x++){ const u=lim((x+.5)/f-.5,0,W-1.001); I[x]=u|0; C[x]=u-I[x]; }
      for(let y=0,i=0;y<h;y++){ const v=lim((y+.5)/f-.5,0,H-1.001), j=v|0, d=v-j, p=j*W; for(let x=0;x<W;x++) l[x]=g[p+x]*(1-d)+g[p+W+x]*d; for(let x=0;x<w;x++,i++){ const k=I[x], c=C[x]; o[i]=l[k]*(1-c)+l[k+1]*c; } } return o; }
  const r=Math.ceil(2.7*s), k=new Float32Array(r+1); let t=0; for(let i=0;i<=r;i++){ k[i]=Math.exp(-i*i/(2*s*s)); t+=i?2*k[i]:k[i]; } for(let i=0;i<=r;i++) k[i]/=t; const b=new Float32Array(w*h), o=new Float32Array(w*h), m=new Float32Array(w+2*r), k0=k[0];
  for(let y=0;y<h;y++){ const q=y*w; m.fill(a[q],0,r); m.set(a.subarray(q,q+w),r); m.fill(a[q+w-1],w+r); for(let x=0;x<w;x++){ const c=x+r; let v=k0*m[c]; for(let i=1;i<=r;i++) v+=k[i]*(m[c-i]+m[c+i]); b[q+x]=v; } }
  for(let y=0;y<h;y++){ const p=y*w, L=i=>lim(y+i,0,h-1)*w; for(let x=0;x<w;x++) o[p+x]=k0*b[p+x]; let i=1; for(;i<r;i+=2){ const A=L(-i),B=L(i),C=L(-i-1),D=L(i+1),c=k[i],d=k[i+1]; for(let x=0;x<w;x++) o[p+x]+=c*(b[A+x]+b[B+x])+d*(b[C+x]+b[D+x]); } if(i===r){ const A=L(-i),B=L(i),c=k[i]; for(let x=0;x<w;x++) o[p+x]+=c*(b[A+x]+b[B+x]); } } return o;
}
export function G(a,w,h,s){ if(veloz&&s>=.3) return Gr(a,w,h,s);   // borrão gaussiano: núcleo exato se pequeno, três médias móveis se grande
  const o=new Float32Array(w*h); if(s<.3){ o.set(a); return o; }
  if(s<3){ const r=Math.ceil(3*s), k=[]; let t=0; for(let i=-r;i<=r;i++){ k.push(Math.exp(-i*i/(2*s*s))); t+=k[i+r]; } for(let i=0;i<k.length;i++) k[i]/=t; const b=new Float32Array(w*h);
    for(let y=0;y<h;y++){ const q=y*w; for(let x=0;x<w;x++){ let v=0; if(x>=r&&x<w-r) for(let i=-r;i<=r;i++) v+=k[i+r]*a[q+x+i]; else for(let i=-r;i<=r;i++) v+=k[i+r]*a[q+lim(x+i,0,w-1)]; b[q+x]=v; } }
    for(let y=0;y<h;y++) for(let i=-r;i<=r;i++){ const q=lim(y+i,0,h-1)*w, p=y*w, c=k[i+r]; for(let x=0;x<w;x++) o[p+x]+=c*b[q+x]; } return o; }
  const l=Math.sqrt(12*s*s/3+1); let m=Math.floor(l); if(m%2===0) m--; const n=Math.round((12*s*s-3*m*m-12*m-9)/(-4*m-4)); o.set(a); for(let i=0;i<3;i++) caixa(o,o,w,h,((i<n?m:m+2)-1)/2); return o;
}
export function zoom(a,w,h,W,H){   // bilinear
  const o=new Float32Array(W*H), fx=(w-1)/Math.max(1,W-1), fy=(h-1)/Math.max(1,H-1); for(let y=0,i=0;y<H;y++){ const v=y*fy, j=Math.min(v|0,h-2), b=v-j, p=j*w; for(let x=0;x<W;x++,i++){ const u=x*fx, k=Math.min(u|0,w-2), c=u-k, q=p+k; o[i]=(a[q]*(1-c)+a[q+1]*c)*(1-b)+(a[q+w]*(1-c)+a[q+w+1]*c)*b; } } return o;
}
export function ruido(w,h,s){   // ondulação sorteada, com manchas do tamanho s; média 0, desvio 1
  const k=Math.max(1,s/4), a=Math.ceil(w/k)+18, b=Math.ceil(h/k)+18; let n=new Float32Array(a*b); for(let i=0;i<n.length;i++) n[i]=N(); n=G(n,a,b,s/k);
  let m=0,v=0; for(const q of n){ m+=q; v+=q*q; } m/=n.length; v=1/Math.sqrt(v/n.length-m*m); const o=new Float32Array(w*h);
  for(let y=0,i=0;y<h;y++){ const f=y/k+8, j=f|0, d=f-j, p=j*a; for(let x=0;x<w;x++,i++){ const u=x/k+8, l=u|0, c=u-l, q=p+l; o[i]=(((n[q]*(1-c)+n[q+1]*c)*(1-d)+(n[q+a]*(1-c)+n[q+a+1]*c)*d)-m)*v; } } return o;
}
export function dist(m,w,h){   // distância de cada ponto de m até fora de m
  const INF=1e12, g=new Float64Array(w*h), o=new Float32Array(w*h), n=Math.max(w,h), f=new Float64Array(n), v=new Int32Array(n), z=new Float64Array(n+1);
  for(let x=0;x<w;x++) g[x]=m[x]?INF+1:0; for(let i=w;i<w*h;i++) g[i]=m[i]?g[i-w]+1:0; for(let i=w*(h-1)-1;i>=0;i--){ const d=g[i+w]+1; if(d<g[i]) g[i]=d; }
  for(let y=0;y<h;y++){ const p=y*w; let k=0, S=0; for(let x=0;x<w;x++){ const q=g[p+x]; f[x]=q>1e6?INF:q*q; S+=q; } if(S===0) continue; v[0]=0; z[0]=-INF; z[1]=INF;
    for(let q=1;q<w;q++){ let s; for(;;){ s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]); if(s<=z[k]&&k>0) k--; else break; } if(s<=z[k]){ v[k]=q; z[k+1]=INF; } else { k++; v[k]=q; z[k]=s; z[k+1]=INF; } }
    k=0; for(let q=0;q<w;q++){ while(z[k+1]<q) k++; const d=q-v[k]; o[p+q]=Math.sqrt(Math.min(1e10,d*d+f[v[k]])); } }
  return o;
}
export const nao=m=>{ const o=new Uint8Array(m.length); for(let i=0;i<o.length;i++) o[i]=m[i]?0:1; return o; };
export const cresce=(m,w,h,r)=>Uint8Array.from(dist(nao(m),w,h),v=>v<=r?1:0), encolhe=(m,w,h,r)=>Uint8Array.from(dist(m,w,h),v=>v>r?1:0);
export const alisa=(m,w,h,s,c=.5)=>{ const g=G(m,w,h,s), o=new Uint8Array(g.length); for(let i=0;i<o.length;i++) o[i]=g[i]>c?1:0; return o; };
export function rotula(m,w,h){ const l=new Int32Array(w*h), f=new Int32Array(w*h), tam=[0]; for(let i=0;i<m.length;i++) if(m[i]&&!l[i]){ const n=tam.length; let a=0,b=1; f[0]=i; l[i]=n; while(a<b){ const p=f[a++], x=p%w; for(const q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(q>=0&&q<l.length&&m[q]&&!l[q]){ l[q]=n; f[b++]=q; } } tam.push(b); } return {l,tam}; }
export function espalhaRotulo(ids,w,h){   // cada ponto sem dono recebe o dono mais perto
  const o=Int32Array.from(ids); let f=[]; for(let i=0;i<o.length;i++) if(o[i]) f.push(i); while(f.length){ const g=[]; for(const p of f){ const x=p%w; for(const q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(q>=0&&q<o.length&&!o[q]){ o[q]=o[p]; g.push(q); } } f=g; } return o; }
export function pega(a,w,h,x,y){ if(x<0||y<0||x>w-1||y>h-1){ x=lim(x,0,w-1); y=lim(y,0,h-1); } const i=Math.min(x|0,w-2), j=Math.min(y|0,h-2), u=x-i, v=y-j, p=j*w+i; return (a[p]*(1-u)+a[p+1]*u)*(1-v)+(a[p+w]*(1-u)+a[p+w+1]*u)*v; }
export function torce(m,w,h,s,k){ const a=ruido(w,h,s), b=ruido(w,h,s), o=new Uint8Array(w*h); for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++) o[i]=pega(m,w,h,x+b[i]*k,y+a[i]*k)>.5?1:0; return o; }
export function quantil(a,q,m){ const v=[]; const p=Math.max(1,a.length/200000|0); for(let i=0;i<a.length;i+=p) if(!m||m[i]) v.push(a[i]); v.sort((x,y)=>x-y); return v.length?v[lim(Math.floor(q*v.length),0,v.length-1)]:0; }
// ---------- água e pigmento. Cor = quanto o pigmento tira de luz: camadas somam e só escurecem
export const tinta=c=>c.map(v=>-Math.log(lim(v,.02,1)));
export function papel(w,h){ const a=ruido(w,h,2), b=ruido(w,h,3.6), c=ruido(w,h,1), o=new Float32Array(w*h); for(let i=0;i<o.length;i++) o[i]=(a[i]*.6+b[i]*.7+c[i]*.25)/.955; return o; }
export function forma(m,w,h,P,trem=1.2,seco=.5){ const a=dist(m,w,h), b=dist(nao(m),w,h), n=ruido(w,h,7), o=new Float32Array(w*h); for(let i=0;i<o.length;i++) o[i]=lim((a[i]-b[i]+n[i]*trem+P[i]*seco)/1.6+.5,0,1); return o; }
export function mistura(A,M,w,h,s){ const n=G(M,w,h,s); return A.map(a=>{ const t=new Float32Array(a.length); for(let i=0;i<t.length;i++) t[i]=a[i]*M[i]; const g=G(t,w,h,s); for(let i=0;i<t.length;i++) t[i]=M[i]>0?g[i]/(n[i]+1e-4):0; return t; }); }
export function corre(A,w,h,s,forca){ const f=ruido(w,h,s), k=forca*s, o=A.map(()=>new Float32Array(w*h)); for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++){ const gx=(f[y*w+Math.min(x+1,w-1)]-f[y*w+Math.max(x-1,0)])/2, gy=(f[Math.min(y+1,h-1)*w+x]-f[Math.max(y-1,0)*w+x])/2, X=x-gy*k, Y=y+gx*k; for(let c=0;c<3;c++) o[c][i]=pega(A[c],w,h,X,Y); } return o; }
export function seca(A,M,w,h,passos=26,larg=16,irr=.45,fio=1.5){   // a beirada seca primeiro e puxa pigmento do meio; a quantidade de tinta se conserva
  const n=w*h, ok=new Uint8Array(n), m=new Float32Array(n); for(let i=0;i<n;i++) m[i]=ok[i]=M[i]>.3?1:0; const d=dist(ok,w,h), ds=G(d,w,h,6), r=ruido(w,h,30), f=new Float32Array(n), py=new Float32Array(n), ny=new Float32Array(n), px=new Float32Array(n), nx=new Float32Array(n), g=G(m,w,h,fio);
  for(let i=0;i<n;i++) if(ok[i]) f[i]=.4*Math.exp(-d[i]/larg)*lim(d[i]/3.2,0,1)*lim(.55+irr*r[i],.03,1.1);
  for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++) if(ok[i]){
    if(y<h-1&&ok[i+w]){ const v=(ds[i]-ds[i+w])*(f[i]+f[i+w])/2; py[i]=(v>0?v:0)+.05; ny[i]=(v<0?v:0)-.05; }
    if(x<w-1&&ok[i+1]){ const v=(ds[i]-ds[i+1])*(f[i]+f[i+1])/2; px[i]=(v>0?v:0)+.05; nx[i]=(v<0?v:0)-.05; } }
  const de=new Int32Array(h).fill(w), ate=new Int32Array(h), cima=new Float32Array(w); for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++) if(ok[i]){ if(x<de[y]) de[y]=x; ate[y]=x+1; }   // só o trecho molhado de cada linha
  return A.map(q=>{ const a=new Float32Array(n); for(let i=0;i<n;i++) a[i]=q[i]*M[i];
    for(let t=0;t<passos;t++){ cima.fill(0); for(let y=0;y<h;y++){ const e=y*w, fim=e+ate[y]; let lado=0; for(let i=e+de[y];i<fim;i++){ if(!ok[i]) continue; const v=a[i], c=py[i]?v*py[i]+a[i+w]*ny[i]:0, d=px[i]?v*px[i]+a[i+1]*nx[i]:0, x=i-e; a[i]=v+cima[x]+lado-c-d; cima[x]=c; lado=d; } } }
    const o=G(a,w,h,fio); for(let i=0;i<n;i++) o[i]=Math.max(o[i]/(g[i]+1e-4),0)*M[i]; return o; });
}
export function luz(P,C,w,h){ const o=new Uint8ClampedArray(w*h*4), b=[.985,.98,.965]; for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++){ const s=lim((P[y*w+(x?x-1:0)]-P[y*w+Math.min(x+1,w-1)]+P[(y?y-1:0)*w+x]-P[Math.min(y+1,h-1)*w+x])/2,-3,3); for(let c=0;c<3;c++) o[i*4+c]=255*b[c]*(C[c][i]?Math.exp(-C[c][i]):1)*(1+.02*s); o[i*4+3]=255; } return o; }
export function lab(r,g,b){ const f=c=>c>.04045?((c+.055)/1.055)**2.4:c/12.92, t=v=>v>.008856?Math.cbrt(v):7.787*v+.1379; r=f(r);g=f(g);b=f(b); const x=t((.4124*r+.3576*g+.1805*b)/.9505), y=t(.2126*r+.7152*g+.0722*b), z=t((.0193*r+.1192*g+.9505*b)/1.089); return [116*y-16,500*(x-y),200*(y-z)]; }
// ---------- textura do papel: relevo com luz de lado e pigmento assentado nos vales. Vai por cima da pintura pronta, sem mudar as manchas
export function relevo(w,h,sem=5){   // sorteio próprio, para não mexer no da pintura
  let z=(sem*2654435761)>>>0||1; const r=()=>{ z=(z+0x6D2B79F5)>>>0; let t=z; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }, k=w*h, P=new Float32Array(k), dv=a=>{ let v=0; for(const q of a) v+=q*q; return Math.sqrt(v/a.length)||1; };
  for(const [s,p] of [[1.7,.6],[3.4,.85],[7,.3]]){ const n=new Float32Array(k); for(let i=0;i<k;i++) n[i]=r()+r()+r()-1.5; const g=G(n,w,h,s), d=p/dv(g); for(let i=0;i<k;i++) P[i]+=g[i]*d; }
  const d=1/dv(P), S=new Float32Array(k), f=new Uint8Array(k); for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++){ S[i]=P[x?i-1:i]-P[x<w-1?i+1:i]+P[y?i-w:i]-P[y<h-1?i+w:i]; f[i]=Math.round((lim(1-.085*P[i]*d,.6,1.4)-.6)*78.75); }   // f: 64 níveis de tinta, de .6 a 1.4
  const e=1/dv(S); for(let i=0;i<k;i++) S[i]=1+.036*lim(S[i]*e,-2.6,2.6); return {S,f,w}; }
const PAPEL=(()=>{ const a=[.985,.98,.965], b=[.985,.978,.958]; return a.map((v,c)=>{ const t=new Float32Array(64*256); for(let n=0;n<64;n++) for(let q=0;q<256;q++) t[n*256+q]=255*b[c]*Math.pow(lim(q/255/v,.02,1),.6+n/78.75); return t; }); })();
export function textura(px,w,h,T,x0=0,y0=0){ for(let y=0,i=0;y<h;y++) for(let x=0,q=(y+y0)*T.w+x0;x<w;x++,q++,i+=4){ const n=T.f[q]<<8, s=T.S[q]; px[i]=PAPEL[0][n|px[i]]*s; px[i+1]=PAPEL[1][n|px[i+1]]*s; px[i+2]=PAPEL[2][n|px[i+2]]*s; } return px; }
