// Acha a sombra grande e os cachos de flores antes de pintar.
import {lim,G,dist,nao,cresce,encolhe,quantil,ruido} from './nucleo.js';
const rot=(m,w,h)=>{ const l=new Int32Array(w*h), f=new Int32Array(w*h), tam=[0]; for(let i=0;i<m.length;i++) if(m[i]&&!l[i]){ const n=tam.length; let a=0,b=1; f[0]=i; l[i]=n; while(a<b){ const p=f[a++], x=p%w; for(const q of [x?p-1:-1,x<w-1?p+1:-1,p-w,p+w]) if(q>=0&&q<l.length&&m[q]&&!l[q]){ l[q]=n; f[b++]=q; } } tam.push(b); } return {l,tam}; };
const grandes=(m,w,h,min)=>{ const {l,tam}=rot(m,w,h); return Uint8Array.from(l,v=>v&&tam[v]>=min?1:0); };
export function acha(foto,k){
  const {w,h,rgb}=foto, n=w*h, f=[0,1,2].map(c=>{ const a=new Float32Array(n); for(let i=0;i<n;i++) a[i]=rgb[i*3+c]/255; return a; }), px=v=>v*k;
  const lum=new Float32Array(n), viva=new Float32Array(n), verde=new Float32Array(n);
  for(let i=0;i<n;i++){ const r=f[0][i],g=f[1][i],b=f[2][i]; lum[i]=.3*r+.59*g+.11*b; const mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn; if(mx<.12) continue; let H=d<1e-4?0:mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4; H*=60; const s=d/mx; // rosa, roxo, vermelho vivo; não céu, tijolo ou folha
    if((H>265&&H<352&&d>.13&&s>.24)) viva[i]=1; if(H>60&&H<170&&s>.15) verde[i]=1; }
  // cacho: cor viva + muito vaivém de claro e escuro bem miúdo
  const a=G(lum,w,h,px(2)), b=G(lum,w,h,px(9)), v=new Float32Array(n); for(let i=0;i<n;i++) v[i]=(a[i]-b[i])**2; const viv=G(viva,w,h,px(11)), agito=G(v,w,h,px(18)), base=G(lum,w,h,px(18));
  let F=new Uint8Array(n); for(let i=0;i<n;i++) F[i]=viv[i]>.36&&Math.sqrt(agito[i])>.13*base[i]?1:0; F=encolhe(cresce(F,w,h,px(14)),w,h,px(14)); F=cresce(encolhe(F,w,h,px(9)),w,h,px(9)); F=grandes(F,w,h,.012*n);
  if(F.some(v=>v)){ const C=new Uint8Array(n); for(let i=0;i<n;i++) C[i]=viv[i]>.34||F[i]?1:0; const {l,tam}=rot(C,w,h), d=new Float64Array(tam.length); for(let i=0;i<n;i++) if(F[i]) d[l[i]]++; for(let i=0;i<n;i++) F[i]=l[i]&&d[l[i]]>.3*tam[l[i]]?1:0; F=encolhe(cresce(F,w,h,px(16)),w,h,px(16)); }   // o cacho inteiro, não só o miolo agitado
  // moita é agitada por inteiro; pelúcia, feltro ou tecido vermelho só é agitado na beirada e em parte
  if(F.some(v=>v)){ const v8=G(v,w,h,px(8)), b8=G(lum,w,h,px(8)), d=dist(F,w,h), {l,tam}=rot(F,w,h), q=tam.map(()=>[]); for(let i=0;i<n;i++) if(l[i]&&d[i]>px(14)) q[l[i]].push(Math.sqrt(v8[i])/(b8[i]+.02)); const ok=q.map(a=>a.length>0&&a.sort((x,y)=>x-y)[a.length*.3|0]>.085); for(let i=0;i<n;i++) if(F[i]&&!ok[l[i]]) F[i]=0; }
  // sombra: região grande e escura numa foto que tem sol
  const L=G(lum,w,h,px(16)), p85=quantil(lum,.85), p10=quantil(lum,.1), corte=p10+.42*(p85-p10), vd=G(verde,w,h,px(20)); let S=new Uint8Array(n); const contraste=p85-p10; let sol=0; for(let i=n>>1;i<n;i++) if(lum[i]>.72) sol++; sol/=n/2;
  // sol de verdade: chão claro amarelado ou céu azul. Em dia nublado o escuro é a cor da coisa, não sombra
  let quente=0,qn=0,azul=0; for(let i=0;i<n;i++){ const rb=f[0][i]-f[2][i]; if(i>=n>>1){ if(lum[i]>.72){ quente+=rb; qn++; } } else if(-rb>.12&&lum[i]>.45) azul++; } const ensol=(qn&&quente/qn>.045)||azul>.12*n/2;
  if(ensol&&p85>.68&&contraste>.45&&sol>.22) for(let i=0;i<n;i++) S[i]=L[i]<corte&&vd[i]<.5&&!F[i]?1:0;
  S=cresce(encolhe(S,w,h,px(20)),w,h,px(20)); S=encolhe(cresce(S,w,h,px(24)),w,h,px(24)); for(let i=0;i<n;i++) if(F[i]) S[i]=0; S=grandes(S,w,h,.02*n);
  // a beirada acompanha a foto, não o borrão
  { const l2=G(lum,w,h,px(3)), d=dist(nao(S),w,h), e=dist(S,w,h), T=new Uint8Array(n); for(let i=0;i<n;i++) T[i]=F[i]?0:S[i]?(e[i]>px(22)||l2[i]<corte+.10?1:0):(d[i]<px(20)&&l2[i]<corte-.02&&vd[i]<.5?1:0); const g=G(T,w,h,px(4)); S=Uint8Array.from(g,v=>v>.5?1:0); S=grandes(S,w,h,.015*n); const fu=grandes(nao(S),w,h,900*k*k); S=Uint8Array.from(fu,v=>v?0:1); for(let i=0;i<n;i++) if(F[i]) S[i]=0; }
  let c=0,s=0; for(let i=0;i<n;i++){ c+=F[i]; s+=S[i]; } if(s>.65*n) S.fill(0);
  // sombra de verdade é escura por inteiro. Se a mancha tem muita parede clara no meio, são portas, janelas e carros escuros, e não sombra
  if(s){ const q=[]; for(let i=0;i<n;i+=3) if(S[i]) q.push(lum[i]); q.sort((x,y)=>x-y); if(q.length&&(q[q.length>>1]>.42*p85||q[q.length*.9|0]>.62*p85)){ S.fill(0); s=0; } }
  return {F,S,f,lum,fr:c/n,sr:s/n,sol,ensol,p85,p10};
}
// foto como seria sem a sombra (a sombra volta depois, numa lavada só) e com papel limpo no lugar dos cachos
export const LAVADA=[.67,.61,.40];
// sombra apaga a cor: mancha escura e muito colorida é coisa escura (mesa de madeira, fruta, pano). Flor roxa ou rosa tem azul; molho, carne e pano vermelho não
function confere(m,n){ const sat=[], az=[]; for(let i=0;i<n;i+=5){ if(!m.S[i]&&!m.F[i]) continue; const r=m.f[0][i],g=m.f[1][i],b=m.f[2][i],x=Math.max(r,g,b),y=Math.min(r,g,b); if(m.S[i]) sat.push((x-y)/(x+.004)); if(m.F[i]&&x-y>.1) az.push(x===b?1:(b-g)/(r-g+.004)); } const me=v=>v.sort((a,b)=>a-b)[v.length>>1]; if(sat.length&&me(sat)>.45) m.S.fill(0); if(az.length&&me(az)<.32) m.F.fill(0); }
// bicho preto, canto escuro: a pintura abre o escuro um pouco e reforça o que mal se distingue, como o olho faz
export function abre(foto,k){ const {w,h}=foto, n=w*h, L=new Float32Array(n), rgb=Uint8Array.from(foto.rgb); for(let i=0;i<n;i++) L[i]=(.3*rgb[i*3]+.59*rgb[i*3+1]+.11*rgb[i*3+2])/255; const l=G(L,w,h,1.4*k), b=G(L,w,h,42*k), z=G(L,w,h,90*k);
  for(let i=0;i<n;i++){ const p=lim((.36-Math.max(b[i],.6*z[i]))/.18,0,1); if(p<=0) continue; const d=l[i]-b[i], v=Math.max(.02,b[i]+.02*p+d*(1+1.2*p*lim(1-Math.abs(d)/.5,0,1))), q=lim((v+.02)/(l[i]+.02),.55,2.1); for(let c=0;c<3;c++) rgb[i*3+c]=Math.min(255,Math.round(rgb[i*3+c]*q)); }
  return {...foto,rgb}; }
// azul vivo que desce da borda de cima é céu fundo, não sombra
function semCeu(S,f,w,h,k){ const n=w*h, b=[0,1,2].map(c=>G(f[c],w,h,5*k)), a=new Uint8Array(n); for(let i=0;i<n;i++) a[i]=b[2][i]-b[0][i]>.38*b[2][i]&&b[2][i]>b[1][i]+.04&&b[2][i]>.16?1:0;
  const {l,tam}=rot(a,w,h), t=new Float64Array(tam.length); for(let x=0;x<w;x++) for(let y=0;y<3;y++) if(l[y*w+x]) t[l[y*w+x]]++; const q=new Uint8Array(n); for(let i=0;i<n;i++) q[i]=l[i]&&t[l[i]]>.2*w?1:0; if(!q.some(v=>v)) return S;
  const z=cresce(q,w,h,9*k); return grandes(S.map((v,i)=>v&&!z[i]?1:0),w,h,.015*n); }
export function limpa(foto,k,op){
  const m=acha(foto,k), {w,h}=foto, n=w*h; if(op.ceu){ m.S=semCeu(m.S,m.f,w,h,k); confere(m,n); }
  const S=op.sombra?m.S:new Uint8Array(n), F=op.flores?m.F:new Uint8Array(n), rgb=Uint8Array.from(foto.rgb), s=G(S,w,h,1.6*k), linha=Float32Array.from(foto.linha);
  const bl=[0,1,2].map(c=>G(m.f[c],w,h,2.2*k));   // dentro da sombra, menos miudeza
  for(let i=0;i<n;i++){ if(s[i]>.01){ const v=bl.map(a=>-Math.log(lim(a[i],.03,1))), t=(v[0]+v[1]+v[2])/3, novo=Math.max(.10,.10+(t-.62)*.62); for(let c=0;c<3;c++){ const cor=novo+(v[c]-t)*.95-(LAVADA[c]-.56)*.55;   // a base já espera o azul da lavada
      rgb[i*3+c]=Math.round(rgb[i*3+c]*(1-s[i])+255*lim(Math.exp(-Math.max(0,cor)),0,1)*s[i]); } } if(F[i]) rgb[i*3]=rgb[i*3+1]=rgb[i*3+2]=250; }
  const Fd=encolhe(F,w,h,4*k); for(let y=0;y<foto.lh;y++) for(let x=0;x<foto.lw;x++){ const q=Math.min(h-1,(y+.5)*h/foto.lh|0)*w+Math.min(w-1,(x+.5)*w/foto.lw|0); if(Fd[q]) linha[y*foto.lw+x]=0; }
  return {foto:{...foto,rgb,linha},S,F,f:m.f,lum:m.lum,temS:S.some(v=>v),temF:F.some(v=>v)};
}
// Moita de flor clara (branca, lilás pálida): muitos pontinhos claros e sem cor, espalhados sobre verde ou escuro
export function achaBrancas(foto,k){ const {w,h}=foto, n=w*h, L=new Float32Array(n), S=new Float32Array(n); for(let i=0;i<n;i++){ const a=foto.rgb[i*3]/255,b=foto.rgb[i*3+1]/255,c=foto.rgb[i*3+2]/255,m=Math.max(a,b,c); L[i]=.3*a+.59*b+.11*c; S[i]=(m-Math.min(a,b,c))/(m+.02); if(b>a&&b>c) S[i]+=.1; }
  const l=G(L,w,h,2*k), m=G(L,w,h,26*k), s=G(S,w,h,2.5*k), p=new Float32Array(n), e=new Float32Array(n), claro=new Uint8Array(n); for(let i=0;i<n;i++){ if(l[i]>m[i]+.05&&s[i]<.27&&l[i]>.34) claro[i]=1; p[i]=claro[i]; if(l[i]<m[i]-.05&&m[i]<.72) e[i]=1; }
  // só conta pinta pequena e arredondada; céu, parede, cascalho e ripa não são flor
  const {l:lb,tam}=rot(claro,w,h), pe=new Float64Array(tam.length), qu=new Float64Array(tam.length), ct=new Float64Array(tam.length); for(let i=0;i<n;i++) if(lb[i]){ const x=i%w; let b=0; for(const z of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w]) if(!(z>=0&&z<n&&lb[z])) b++; pe[lb[i]]+=b; ct[lb[i]]+=l[i]-m[i]; qu[lb[i]]+=(foto.rgb[i*3]-foto.rgb[i*3+2])/255; }
  const flor=tam.map((a,t)=>t&&a>=30*k*k&&a<2600*k*k&&pe[t]*pe[t]/a<34&&qu[t]/a<.10&&ct[t]/a>.13?1:0), c1=new Float32Array(n); for(let i=0;i<n;i++) if(lb[i]&&flor[lb[i]]) c1[i]=1/tam[lb[i]];
  const c2=new Float32Array(n), c3=new Float32Array(n); for(let i=0;i<n;i++) if(lb[i]){ c3[i]=1; c2[i]=(foto.rgb[i*3+2]-foto.rgb[i*3+1])/255; } const A2=G(c2,w,h,30*k), A3=G(c3,w,h,30*k); const Q=G(c1,w,h,40*k), E=G(e,w,h,42*k); let q=new Uint8Array(n); for(let i=0;i<n;i++) q[i]=Q[i]*k*k>.00012&&E[i]>.12&&A2[i]>-.03*A3[i]?1:0;
  q=cresce(encolhe(q,w,h,20*k),w,h,20*k); q=encolhe(cresce(q,w,h,60*k),w,h,62*k); const lab=new Int32Array(n), f=new Int32Array(n); let N=0, t=0; const B=new Uint8Array(n); for(let i=0;i<n;i++) if(q[i]&&!lab[i]){ N++; let a=0,b=1; f[0]=i; lab[i]=N; while(a<b){ const j=f[a++],x=j%w; for(const z of [x?j-1:-1,x<w-1?j+1:-1,j-w,j+w]) if(z>=0&&z<n&&q[z]&&!lab[z]){ lab[z]=N; f[b++]=z; } } if(b>.035*n){ for(let a=0;a<b;a++) B[f[a]]=1; t+=b; } }
  return {B,claro,fr:t/n}; }
