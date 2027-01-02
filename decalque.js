// Decalque: papel transparente sobre a foto. A linha fica exatamente onde o modelo a viu; nada de recortes, nada de esticar.
import {zoom,lim} from './nucleo.js';
import {gauss,rotula,afina,caminhos} from './linhas.js';
const ss=(x,a,b)=>{ const t=lim((x-a)/(b-a),0,1); return t*t*(3-2*t); };
function maxi(a,w,h,r){ const t=new Float32Array(a.length), o=new Float32Array(a.length); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let m=0; for(let u=Math.max(0,x-r);u<=Math.min(w-1,x+r);u++) if(a[y*w+u]>m) m=a[y*w+u]; t[y*w+x]=m; } for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let m=0; for(let v=Math.max(0,y-r);v<=Math.min(h-1,y+r);v++) if(t[v*w+x]>m) m=t[v*w+x]; o[y*w+x]=m; } return o; }
function leve(p,s,fechado){ const n=p.length,r=Math.ceil(2.5*s); return p.map((q,i)=>{ if(!fechado&&(i===0||i===n-1)) return q; const R=fechado?r:Math.min(r,i,n-1-i); let x=0,y=0,t=0; for(let j=-R;j<=R;j++){ const v=p[((i+j)%n+n)%n],k=Math.exp(-j*j/(2*s*s)); x+=v[0]*k; y+=v[1]*k; t+=k; } return [x/t,y/t]; }); }
// furinho entre duas beiradas da mesma linha não é forma
function tapa(B,w,h,max){ const R=rotula(Uint8Array.from(B,v=>v?0:1),w,h,false), o=Uint8Array.from(B); for(let i=0;i<o.length;i++) if(!B[i]&&R.tam[R.l[i]]<=max) o[i]=1; return o; }
// fiapo: ponta solta curta que nasce de uma linha maior
function poda(s,w,h,max){ const V=[-1,1,-w,w,-w-1,-w+1,w-1,w+1], viz=i=>{ const o=[]; const x=i%w; for(const d of V){ const j=i+d; if(j>=0&&j<s.length&&Math.abs(j%w-x)<2&&s[j]) o.push(j); } return o; }; for(let vez=0;vez<2;vez++){ const pontas=[]; for(let i=0;i<s.length;i++) if(s[i]&&viz(i).length===1) pontas.push(i); for(const p of pontas){ const c=[p]; let a=-1,i=p,junta=false; while(c.length<=max){ const n=viz(i).filter(j=>j!==a&&!c.includes(j)); if(!n.length) break; if(n.length>1){ junta=true; break; } a=i; i=n[0]; c.push(i); } if(junta&&c.length<=max) for(let k=0;k<c.length-1;k++) s[c[k]]=0; } } return s; }
// textura: muita linha em todas as direções (folhagem). Prédio também tem muita linha, mas em duas direções só.
function emaranhado(s,f,w,h,sg){ const g=gauss(f,w,h,1.5), n=w*h, d=new Float32Array(n), A=[0,1,2,3].map(()=>new Float32Array(n)); for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; if(!s[i]) continue; const xx=g[i+1]+g[i-1]-2*g[i], yy=g[i+w]+g[i-w]-2*g[i], xy=(g[i+w+1]+g[i-w-1]-g[i+w-1]-g[i-w+1])/4, t=Math.atan2(2*xy,xx-yy); d[i]=1; A[0][i]=Math.cos(t); A[1][i]=Math.sin(t); A[2][i]=Math.cos(2*t); A[3][i]=Math.sin(2*t); }
  const D=gauss(d,w,h,sg), S=A.map(a=>gauss(a,w,h,sg)); return D.map((v,i)=>{ const q=v+1e-6, c=Math.max(Math.hypot(S[0][i],S[1][i]),Math.hypot(S[2][i],S[3][i]))/q; return ss(v,.045,.085)*(1-ss(c,.22,.42)); }); }
// ls: leituras do mesmo modelo, da maior para a menor. A maior diz onde a linha passa; as menores dizem quais linhas importam.
export function decalque(ls,op={}){
  const {a0=.30,a1=.58,min=26,tex=1,cacho=null}=op, {w,h}=ls[0], pes=[.4,.35,.25], raio=[2,3,4], sup=new Float32Array(w*h), so=new Float32Array(w*h);
  ls.slice(1).forEach((l,k)=>{ const m=maxi(zoom(l.a,l.w,l.h,w,h),w,h,raio[k]); for(let i=0;i<m.length;i++){ sup[i]+=pes[k]*m[i]; if(k) so[i]+=.5*m[i]; } });
  const f=gauss(ls[0].a,w,h,.8), bx=i=>{ const x=i%w,y=i/w|0; return x<4||y<4||x>=w-4||y>=h-4; }, cru=f.map((x,i)=>bx(i)||(cacho&&cacho[i])?0:x*ss(sup[i],a0,a1));
  const esq=v=>{ const B=tapa(v.map(x=>x>.13?1:0),w,h,45), R=rotula(B,w,h,true), forte=new Uint8Array(R.n+1); for(let i=0;i<v.length;i++) if(v[i]>.36) forte[R.l[i]]=1; return poda(Uint8Array.from(afina(Uint8Array.from(B,(b,i)=>b&&forte[R.l[i]]?1:0),w,h)),w,h,9); };
  const T=emaranhado(esq(cru),f,w,h,26), v=cru.map((x,i)=>x*(1-tex*T[i]*(1-ss(so[i],.55,.85)))), s=esq(v), C=caminhos(s,w,h), Q=rotula(s,w,h,true), out=[];
  for(const c of C){ const [x,y]=c.p[c.p.length>>1], i=(y|0)*w+(x|0), t=Q.tam[Q.l[i]]||c.p.length; if(t<min+tex*50*T[i]||c.p.length<3) continue; let q=0; for(const [x,y] of c.p) q+=cru[(y|0)*w+(x|0)]; q/=c.p.length; if(q<.17) continue; out.push({p:leve(c.p.map(([x,y])=>[(x+.5)/w,(y+.5)/h]),1.6,c.fechado),f:lim(.35+q*.9,.4,1)}); }
  out.T=T; return out; }
// A própria linha do modelo vira lápis: só se apagam ciscos soltos e o miolo das massas. Nada é afinado, ligado ou alisado.
export function lapis(ls,op={}){
  const {min=34,cacho=null}=op, {a,w,h}=ls[0], n=w*h, sup=new Float32Array(n); ls.slice(1).forEach((l,k)=>{ const m=maxi(zoom(l.a,l.w,l.h,w,h),w,h,[2,3,4][k]); for(let i=0;i<n;i++) sup[i]+=[.4,.35,.25][k]*m[i]; });
  const v=new Float32Array(n); for(let i=0;i<n;i++){ const x=i%w,y=i/w|0; if(x<4||y<4||x>=w-4||y>=h-4||(cacho&&cacho[i])) continue; v[i]=ss(a[i],.12,.75)*(.0+1*ss(sup[i],.14,.40)); }
  const R=rotula(v.map(x=>x>.25?1:0),w,h,true), forca=new Float32Array(R.n+1); for(let i=0;i<n;i++) if(v[i]>forca[R.l[i]]) forca[R.l[i]]=v[i];
  const fica=maxi(Float32Array.from(R.l,k=>k&&R.tam[k]>=min*2&&forca[k]>.6?1:0),w,h,2); return {v:v.map((x,i)=>x*fica[i]),w,h}; }
// Lápis por região: coisa de forma clara é decalcada; massa (folhagem, flores miúdas) e fundo desfocado ficam quase sem linha.
// Devolve o traço e o mapa de massa (0 = forma, 1 = massa), nos dois casos no tamanho da leitura maior.
export function lapisPorRegiao(ls,foto,{cacho=null}={}){
  const {v,w,h}=lapis(ls,{cacho}), n=w*h, lu0=new Float32Array(foto.w*foto.h); for(let i=0;i<lu0.length;i++) lu0[i]=(.3*foto.rgb[i*3]+.59*foto.rgb[i*3+1]+.11*foto.rgb[i*3+2])/255;
  const lu=zoom(lu0,foto.w,foto.h,w,h), e=w/1280, g1=gauss(lu,w,h,1.3*e), g2=gauss(lu,w,h,6*e), gd=(a,i)=>Math.hypot(a[i+2]-a[i-2],a[i+2*w]-a[i-2*w]);
  const B=v.map(x=>x>.25?1:0), s=Uint8Array.from(afina(Uint8Array.from(B),w,h)), T0=emaranhado(s,gauss(ls[0].a,w,h,.8),w,h,30*e); let T=T0; if(cacho) T=T0.map((t,i)=>Math.max(t,cacho[i])); { const m=T.map(t=>t>.45?1:0), Q=rotula(m,w,h,true); T=Float32Array.from(m,(t,i)=>t&&Q.tam[Q.l[i]]>.022*n?1:0); } T=gauss(T,w,h,14*e).map(t=>ss(t,.35,.65));
  const R=rotula(B,w,h,true), a=new Float64Array(R.n+1), b=new Float64Array(R.n+1), t=new Float64Array(R.n+1); for(let y=3;y<h-3;y++) for(let x=3;x<w-3;x++){ const i=y*w+x; if(!s[i]||!R.l[i]) continue; let m=0; for(const d of [0,1,-1,2,-2,w,-w,2*w,-2*w]) if(x>5&&x<w-6&&y>5&&y<h-6) m=Math.max(m,gd(g1,i+d)); a[R.l[i]]+=m; b[R.l[i]]+=gd(g2,i)+.004; t[R.l[i]]++; }
  const q=[]; for(let k=1;k<=R.n;k++) if(t[k]>20) q.push([a[k]/b[k],t[k]]); q.sort((x,y)=>x[0]-y[0]); let to=0; for(const x of q) to+=x[1]; let ac=0, alvo=1; for(const x of q){ ac+=x[1]; if(ac>.6*to){ alvo=x[0]; break; } }
  const peso=new Float32Array(R.n+1); for(let k=1;k<=R.n;k++){ const nit=a[k]/(b[k]+1e-6)/alvo, len=t[k]/e; peso[k]=Math.max(ss(nit,.45,.8)*ss(len,14,34),.75*ss(len,90,220)); }
  // o peso do traço vale também para a beirada macia dele
  const P0=new Float32Array(n); for(let i=0;i<n;i++) P0[i]=peso[R.l[i]]; const P=maxi(P0,w,h,2); let massa=0; for(let i=0;i<n;i++) massa+=T[i]/n; return {v:v.map((x,i)=>x*P[i]*(1-T[i])),T,T0,massa,w,h}; }
