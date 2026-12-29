// Mesma limpeza de linhas do linhas.py, em JavaScript puro (roda no navegador e no node).
const VY=[-1,-1,0,1,1,1,0,-1], VX=[0,1,1,1,0,-1,-1,-1];
const espelha=(i,n)=>{ const p=2*n; i=((i%p)+p)%p; return i<n?i:p-1-i; };
export function gauss(a,W,H,s){
  const r=Math.floor(4*s+.5), k=new Float64Array(2*r+1); let t=0; for(let i=-r;i<=r;i++) t+=k[i+r]=Math.exp(-i*i/(2*s*s)); for(let i=0;i<k.length;i++) k[i]/=t;
  const b=new Float32Array(W*H), c=new Float32Array(W*H);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ let v=0; const d=x>=r&&x<W-r; for(let i=-r;i<=r;i++) v+=k[i+r]*a[y*W+(d?x+i:espelha(x+i,W))]; b[y*W+x]=v; }
  for(let y=0;y<H;y++){ const l=[]; for(let i=-r;i<=r;i++) l.push(espelha(y+i,H)*W); for(let x=0;x<W;x++){ let v=0; for(let i=0;i<l.length;i++) v+=k[i]*b[l[i]+x]; c[y*W+x]=v; } }
  return c;
}
export function rotula(m,W,H,oito){   // componentes ligados
  const l=new Int32Array(W*H), f=new Int32Array(W*H), tam=[0], passo=oito?1:2; let n=0;
  for(let i=0;i<m.length;i++) if(m[i]&&!l[i]){
    n++; let a=0,b=0; f[b++]=i; l[i]=n;
    while(a<b){ const p=f[a++], y=p/W|0, x=p-y*W; for(let k=0;k<8;k+=passo){ const Y=y+VY[k],X=x+VX[k]; if(Y<0||X<0||Y>=H||X>=W) continue; const q=Y*W+X; if(m[q]&&!l[q]){ l[q]=n; f[b++]=q; } } }
    tam.push(b);
  }
  return {l,n,tam};
}
export function dilata(m,W,H,vezes,oito){ let a=m; const p=oito?1:2; while(vezes--){ const b=Uint8Array.from(a); for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) if(!a[i]) for(let k=0;k<8;k+=p){ const Y=y+VY[k],X=x+VX[k]; if(Y>=0&&X>=0&&Y<H&&X<W&&a[Y*W+X]){ b[i]=1; break; } } a=b; } return a; }
export function erode(m,W,H,vezes,oito,borda=0){ let a=m; const p=oito?1:2; while(vezes--){ const b=Uint8Array.from(a); for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) if(a[i]) for(let k=0;k<8;k+=p){ const Y=y+VY[k],X=x+VX[k]; if(!(Y>=0&&X>=0&&Y<H&&X<W?a[Y*W+X]:borda)){ b[i]=0; break; } } a=b; } return a; }
export function afina(m,W,H){   // Zhang-Suen
  const w=W+2, a=new Uint8Array(w*(H+2)); let at=[]; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(m[y*W+x]){ const i=(y+1)*w+x+1; a[i]=1; at.push(i); }
  const D=VY.map((v,k)=>v*w+VX[k]), p=new Uint8Array(8);
  for(;;){ let mudou=false;
    for(let f=0;f<2;f++){ const tira=[];
      for(const i of at){ let s=0,t=0; for(let k=0;k<8;k++) s+=p[k]=a[i+D[k]]; if(s<2||s>6) continue; for(let k=0;k<8;k++) t+=!p[k]&&p[(k+1)&7]; if(t!==1) continue;
        if(f===0? !(p[0]&p[2]&p[4])&&!(p[2]&p[4]&p[6]) : !(p[0]&p[2]&p[6])&&!(p[0]&p[4]&p[6])) tira.push(i); }
      if(tira.length){ mudou=true; for(const i of tira) a[i]=0; at=at.filter(i=>a[i]); } }
    if(!mudou) break; }
  const r=new Uint8Array(W*H); for(const i of at) r[((i/w|0)-1)*W+i%w-1]=1; return r;
}
function trechos(s,W,H){
  const no=new Uint8Array(W*H), r=new Uint8Array(W*H);
  for(let y=0,i=0;y<H;y++) for(let x=0;x<W;x++,i++) if(s[i]){ const v=k=>{ const Y=y+VY[k&7],X=x+VX[k&7]; return Y>=0&&X>=0&&Y<H&&X<W?s[Y*W+X]:0; }; let t=0; for(let k=0;k<8;k++) t+=!v(k)&&v(k+1)?1:0; if(t>=3) no[i]=1; else r[i]=1; }
  return {no,...rotula(r,W,H,true)};
}
function limpa(s,P,W,H,curto,forca,solto){
  for(let v=0;v<3;v++){ const {no,l,n,tam}=trechos(s,W,H); if(!n) return s; const jd=dilata(no,W,H,1,true), J=rotula(jd,W,H,false).l, soma=new Float64Array(n+1), toca=Array.from({length:n+1},()=>new Set());
    for(let i=0;i<l.length;i++) if(l[i]){ soma[l[i]]+=P[i]; if(jd[i]) toca[l[i]].add(J[i]); }
    const fora=tam.map((t,k)=>k>0&&((toca[k].size<2&&t<curto)||soma[k]/t<forca)); if(!fora.some(x=>x)) break;
    s=afina(s.map((x,i)=>x&&!fora[l[i]]?1:0),W,H); }
  const c=rotula(s,W,H,true); return s.map((x,i)=>x&&c.tam[c.l[i]]>=solto?1:0);
}
export function caminhos(s,W,H){
  const {no,l,n}=trechos(s,W,H), px=Array.from({length:n+1},()=>[]), livre=Uint8Array.from(l,v=>v?1:0), O=[0,2,4,6,1,3,5,7], sai=[];
  for(let i=0;i<l.length;i++) if(l[i]) px[l[i]].push(i);
  const viz=(i,f)=>{ const y=i/W|0,x=i-y*W; for(const k of O){ const Y=y+VY[k],X=x+VX[k]; if(Y>=0&&X>=0&&Y<H&&X<W&&f(Y*W+X)) return Y*W+X; } return -1; };
  const grau=(i,k)=>{ let g=0; viz(i,q=>{ g+=livre[q]&&l[q]===k?1:0; return false; }); return g; };
  for(let k=1;k<=n;k++) for(let resto=px[k];resto.length;resto=resto.filter(i=>livre[i])){
    let i=resto.find(i=>grau(i,k)<=1); if(i===undefined) i=resto[0]; const c=[i]; livre[i]=0; for(;;){ const q=viz(c[c.length-1],q=>livre[q]&&l[q]===k); if(q<0) break; c.push(q); livre[q]=0; }
    const a=c[0],b=c[c.length-1], fechado=c.length>8&&Math.max(Math.abs((a/W|0)-(b/W|0)),Math.abs(a%W-b%W))<=1;
    if(!fechado){ const A=viz(a,q=>no[q]), B=viz(b,q=>no[q]); if(A>=0) c.unshift(A); if(B>=0) c.push(B); }
    sai.push({p:c.map(i=>[i%W,i/W|0]),fechado}); }
  return sai;
}
export function suaviza({p,fechado},s=3){   // pontas ficam no lugar, para as junções não abrirem
  const n=p.length; if(n<3) return p.map(([x,y])=>[x+.5,y+.5]); const r=Math.ceil(4*s), k=[]; let t=0; for(let i=-r;i<=r;i++){ k.push(Math.exp(-i*i/(2*s*s))); t+=k[i+r]; }
  const e=Math.min(r,n-1), em=(i,c)=>{ if(fechado) return p[((i%n)+n)%n][c]; if(i<0) return -i<=e?2*p[0][c]-p[-i][c]:2*p[0][c]-p[e][c]; if(i>=n){ const j=i-n+1; return 2*p[n-1][c]-p[n-1-Math.min(j,e)][c]; } return p[i][c]; };
  const q=p.map((_,i)=>[0,1].map(c=>{ let v=0; for(let j=-r;j<=r;j++) v+=k[j+r]*em(i+j,c); return v/t+.5; }));
  if(fechado) q.push(q[0]); else { q[0]=p[0].map(v=>v+.5); q[n-1]=p[n-1].map(v=>v+.5); } return q;
}
export function amplia(a,w,h,W,H,[x0,y0,x1,y1]=[0,0,W,H]){   // bicúbica, como no PIL
  const c=x=>{ x=Math.abs(x); return x<1?1.5*x*x*x-2.5*x*x+1:x<2?-.5*x*x*x+2.5*x*x-4*x+2:0; };
  const pes=(n,N)=>Array.from({length:N},(_,i)=>{ const e=n/N, s=Math.max(e,1), z=(i+.5)*e, a=Math.max(0,Math.floor(z-2*s+.5)), b=Math.min(n,Math.floor(z+2*s+.5)), k=[]; let t=0; for(let j=a;j<b;j++){ const v=c((j+.5-z)/s); k.push(v); t+=v; } return [a,k.map(v=>v/t)]; });
  const X=pes(w,W).slice(x0,x1), Y=pes(h,H).slice(y0,y1), nx=x1-x0, ny=y1-y0, a0=Y[0][0], b=Y[ny-1], b0=b[0]+b[1].length, m=new Float32Array(nx*(b0-a0)), r=new Float32Array(nx*ny);
  for(let y=a0;y<b0;y++) for(let x=0;x<nx;x++){ const [s,k]=X[x]; let v=0; for(let j=0;j<k.length;j++) v+=k[j]*a[y*w+s+j]; m[(y-a0)*nx+x]=v; }
  for(let y=0;y<ny;y++){ const [s,k]=Y[y]; for(let x=0;x<nx;x++){ let v=0; for(let j=0;j<k.length;j++) v+=k[j]*m[(s-a0+j)*nx+x]; r[y*nx+x]=v; } }
  return r;
}
export function mediana(d,W,H,t=9){   // filtro de mediana em RGBA, com histograma deslizante
  const r=t>>1, o=new Uint8ClampedArray(d.length).fill(255), meio=(t*t+1)/2, h=new Uint16Array(256), L=(v,n)=>v<0?0:v>=n?n-1:v;
  for(let c=0;c<3;c++) for(let y=0;y<H;y++){ h.fill(0); const ls=[]; for(let j=-r;j<=r;j++) ls.push(L(y+j,H)*W); for(const l of ls) for(let i=-r;i<=r;i++) h[d[(l+L(i,W))*4+c]]++;
    let m=0,ab=0; for(let x=0;x<W;x++){ if(x) for(const l of ls){ const s=d[(l+L(x-r-1,W))*4+c], e=d[(l+L(x+r,W))*4+c]; h[s]--; if(s<m) ab--; h[e]++; if(e<m) ab++; }
      while(ab>=meio) ab-=h[--m]; while(ab+h[m]<meio) ab+=h[m++]; o[(y*W+x)*4+c]=m; } }
  return o;
}
export function assunto(m,W,H){
  const w=W+8,h=H+8,p=new Uint8Array(w*h); for(let y=0;y<H;y++) for(let x=0;x<W;x++) p[(y+4)*w+x+4]=m[y*W+x]; const f=erode(dilata(p,w,h,3),w,h,3), a=new Uint8Array(W*H); for(let y=0;y<H;y++) for(let x=0;x<W;x++) a[y*W+x]=f[(y+4)*w+x+4];
  const R=rotula(a,W,H,false), grosso=erode(a,W,H,7,true), tem=new Uint8Array(R.n+1); for(let i=0;i<a.length;i++) if(grosso[i]) tem[R.l[i]]=1; const max=Math.max(...R.tam), b=a.map((x,i)=>x&&tem[R.l[i]]&&R.tam[R.l[i]]>.004*max?1:0);
  const F=rotula(b.map(x=>1-x),W,H,false); return Uint8Array.from(gauss(b.map((x,i)=>x||F.tam[F.l[i]]<.0004*W*H?1:0),W,H,2.5),v=>v>.5?1:0);
}
export function partes(ms,lado,S,W,H,amax=.05){   // cada parte e tratada so no seu pedaco da foto
  const c=new Uint8Array(W*H), miolo=new Uint8Array(W*H), A=W*H;
  for(const m of ms){
    let ax=lado,ay=lado,bx=-1,by=-1; for(let y=0,i=0;y<lado;y++) for(let x=0;x<lado;x++,i++) if(m[i]>0){ if(x<ax) ax=x; if(x>bx) bx=x; if(y<ay) ay=y; if(y>by) by=y; } if(bx<0) continue;
    const L=(v,n,k)=>Math.max(0,Math.min(n,Math.round(v*n/lado)+k)), x0=L(ax-3,W,-10), x1=L(bx+4,W,10), y0=L(ay-3,H,-10), y1=L(by+4,H,10), w=x1-x0, h=y1-y0, N=w*h;
    const g=gauss(amplia(m,lado,lado,W,H,[x0,y0,x1,y1]),w,h,2), f=new Uint8Array(N); for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i++) f[i]=g[i]>0&&S[(y+y0)*W+x+x0]?1:0;
    const R=rotula(f,w,h,false); if(!R.n) continue; let k=1,tot=0; for(let i=1;i<=R.n;i++){ tot+=R.tam[i]; if(R.tam[i]>R.tam[k]) k=i; }
    const q=f.map((_,i)=>R.l[i]===k?0:1), B=rotula(q,w,h,false), toca=new Uint8Array(B.n+1); for(let x=0;x<w;x++){ toca[B.l[x]]=1; toca[B.l[(h-1)*w+x]]=1; } for(let y=0;y<h;y++){ toca[B.l[y*w]]=1; toca[B.l[y*w+w-1]]=1; }
    const z=q.map((v,i)=>v&&toca[B.l[i]]?0:1); let a=0; for(const v of z) a+=v; if(a/A<=.0008||a/A>=amax||a<.75*tot) continue;
    const e=erode(z,w,h,1), e3=a/A<.004?erode(z,w,h,3):null; for(let i=0;i<N;i++){ const j=((i/w|0)+y0)*W+i%w+x0; if(z[i]&&!e[i]) c[j]=1; if(e3&&e3[i]) miolo[j]=1; } }
  return {c,miolo};
}
export function tracos(P,S,C,W,H,{alto=.5,baixo=.25,curto=35,forca=.3,solto=80}={}){
  const D=dilata(S,W,H,5); P=gauss(P,W,H,1).map((v,i)=>v*D[i]); const R=rotula(P.map(v=>v>baixo?1:0),W,H,true), ok=new Uint8Array(R.n+1); for(let i=0;i<P.length;i++) if(P[i]>alto) ok[R.l[i]]=1;
  const e=erode(S,W,H,1,false,1), faixa=dilata(S.map((s,i)=>s&&!e[i]?1:0),W,H,3,true), fx=dilata(C.c,W,H,2,true), m=new Uint8Array(W*H);
  for(let i=0;i<m.length;i++){ m[i]=((R.l[i]&&ok[R.l[i]])||faixa[i])&&!C.miolo[i]||fx[i]?1:0; if(faixa[i]||fx[i]) P[i]=1; }
  const B=rotula(m.map(v=>1-v),W,H,false); return limpa(afina(m.map((v,i)=>v||B.tam[B.l[i]]<45?1:0),W,H),P,W,H,curto,forca,solto);
}
