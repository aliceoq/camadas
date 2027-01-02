// Simplifica a foto antes de pintar: miudeza vira plano de cor, e a beirada entre planos continua firme (filtro de Kuwahara).
import {G,lim} from './nucleo.js';
export function planos(foto,r){
  r=Math.max(2,Math.round(r)); const {w,h,rgb}=foto, W=w+1, S=[0,1,2].map(()=>new Float64Array(W*(h+1))), Q=new Float64Array(W*(h+1));
  for(let y=0;y<h;y++){ const s=[0,0,0]; let q=0; for(let x=0;x<w;x++){ const i=(y*w+x)*3, a=rgb[i], b=rgb[i+1], c=rgb[i+2], j=(y+1)*W+x+1, l=.3*a+.59*b+.11*c; s[0]+=a; s[1]+=b; s[2]+=c; q+=l*l; S[0][j]=S[0][j-W]+s[0]; S[1][j]=S[1][j-W]+s[1]; S[2][j]=S[2][j-W]+s[2]; Q[j]=Q[j-W]+q; } }
  const o=new Uint8Array(rgb.length); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let t=0; const v=[0,0,0]; for(let q=0;q<4;q++){ const x0=Math.max(0,q&1?x:x-r), x1=Math.min(w,q&1?x+r+1:x+1), y0=Math.max(0,q&2?y:y-r), y1=Math.min(h,q&2?y+r+1:y+1), n=(x1-x0)*(y1-y0), a=y0*W+x0, b=y0*W+x1, c=y1*W+x0, d=y1*W+x1, m=S.map(s=>(s[d]-s[b]-s[c]+s[a])/n), l=.3*m[0]+.59*m[1]+.11*m[2], va=Math.max(0,(Q[d]-Q[b]-Q[c]+Q[a])/n-l*l), p=1/(1+va*va*va*1e-3); t+=p; for(let k=0;k<3;k++) v[k]+=m[k]*p; } const i=(y*w+x)*3; for(let k=0;k<3;k++) o[i+k]=Math.round(v[k]/t); }
  // folhagem e outras texturas miúdas: borrão macio, porque ali os planos sairiam quadriculados
  const n=w*h, L=new Float32Array(n), f=[0,1,2].map(()=>new Float32Array(n)); for(let i=0;i<n;i++){ for(let k=0;k<3;k++) f[k][i]=rgb[i*3+k]; L[i]=(.3*f[0][i]+.59*f[1][i]+.11*f[2][i])/255; } const a=G(L,w,h,r*.2), b=G(L,w,h,r*.9), e=new Float32Array(n); for(let i=0;i<n;i++) e[i]=Math.abs(a[i]-b[i])/(b[i]+.12); const z=G(e,w,h,r*2.5), g=f.map(q=>G(q,w,h,r*.42)); for(let i=0;i<n;i++){ const v=lim((z[i]-.085)/.06,0,1); if(v) for(let k=0;k<3;k++) o[i*3+k]=Math.round(o[i*3+k]*(1-v)+g[k][i]*v); }
  return {...foto,rgb:o};
}
