/* NORA² 3D skin: dermatome borders worked out per pixel (no vertex colouring), one clean line between territories.
   Cutaneous-nerve territories use the same idea (territoryField below), so their borders are smooth curves too. */
import * as THREE from './vendor/three.module.min.js';
const BASE='media/model3d/', VER='?v=91';
async function buf(n,T){const r=await fetch(BASE+n+VER);return new T(await r.arrayBuffer());}

/* ---------- territory fields (also used by lab/surface-pilot/coverage.js) ----------
   Nerve labels sit on mesh vertices, so a border drawn straight from them follows the triangle edges (a saw-tooth) and a single
   mislabelled vertex shows as a speck. Instead each label is a one-hot field, diffused over the mesh for `it` passes, only within
   `it` rings of a border (everywhere else the label is kept exactly). The fragment shader then shows, per pixel, the label whose
   interpolated field is largest: the border becomes the curve where two fields are equal, smooth, inside the triangles and
   continuous from one triangle to the next. Islands of one or two vertices fade below their neighbours and disappear. */
export function meshAdj(n,idx){const deg=new Uint32Array(n+1);for(let t=0;t<idx.length;t+=3)for(let k=0;k<3;k++)deg[idx[t+k]+1]+=2;for(let i=0;i<n;i++)deg[i+1]+=deg[i];
  const adj=new Uint32Array(deg[n]),f=deg.slice(0,n);for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2];adj[f[a]++]=b;adj[f[a]++]=c;adj[f[b]++]=a;adj[f[b]++]=c;adj[f[c]++]=a;adj[f[c]++]=b;}
  return {deg,adj};}
/* Data repair for display (skin2_att is not changed): the source marks some limb skin as trunk (region 0) carrying trunk nerves:
   both soles (about 650 vertices each, intercostal, subcostal and iliohypogastric labels) and specks of 1 to 7 vertices on both
   shins. Any region-0 patch that is not part of the trunk itself (the largest region-0 component) is set to 0 = unlabelled, and
   territoryField fills it from the nearest labelled skin. Returns the number of vertices cleared. */
export function strayTrunk(n,deg,adj,att,lab){const r0=v=>(att[v*4+1]&15)===0,cid=new Int32Array(n).fill(-1),sz=[];
  for(let v=0;v<n;v++){if(cid[v]>=0||!r0(v))continue;const id=sz.length,st=[v];cid[v]=id;let c=0;
    while(st.length){const u=st.pop();c++;for(let j=deg[u];j<deg[u+1];j++){const w=adj[j];if(cid[w]<0&&r0(w)){cid[w]=id;st.push(w);}}}sz.push(c);}
  let big=0,k=0;for(let i=1;i<sz.length;i++)if(sz[i]>sz[big])big=i;
  for(let v=0;v<n;v++)if(cid[v]>=0&&cid[v]!==big){lab[v]=0;k++;}return k;}
export function territoryField(n,deg,adj,lab0,it=10){
  const lab=Uint8Array.from(lab0);
  {let q=[];for(let v=0;v<n;v++)if(lab[v])for(let j=deg[v];j<deg[v+1];j++)if(!lab[adj[j]]){q.push(v);break;}   /* unlabelled: nearest label */
   while(q.length){const nq=[];for(const v of q)for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(!lab[u]){lab[u]=lab[v];nq.push(u);}}q=nq;}}
  const D=new Uint8Array(n).fill(255);let q=[];
  for(let v=0;v<n;v++)for(let j=deg[v];j<deg[v+1];j++)if(lab[adj[j]]!==lab[v]){D[v]=0;q.push(v);break;}
  for(let d=1;d<=it&&q.length;d++){const nq=[];for(const v of q)for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(D[u]===255){D[u]=d;nq.push(u);}}q=nq;}
  const bi=new Int32Array(n).fill(-1);let nb=0;for(let v=0;v<n;v++)if(D[v]<=it)bi[v]=nb++;
  const bv=new Uint32Array(nb);for(let v=0;v<n;v++)if(bi[v]>=0)bv[bi[v]]=v;
  const K=4;let L=new Uint8Array(nb*K),W=new Float32Array(nb*K),L2=new Uint8Array(nb*K),W2=new Float32Array(nb*K);
  for(let i=0;i<nb;i++){L[i*K]=lab[bv[i]];W[i*K]=1;}
  const tl=new Uint8Array(64),tw=new Float32Array(64);let m=0;
  const add=(l,w)=>{for(let k=0;k<m;k++)if(tl[k]===l){tw[k]+=w;return;}if(m<64){tl[m]=l;tw[m++]=w;}};
  for(let s=0;s<it;s++){
    for(let i=0;i<nb;i++){const v=bv[i],d0=deg[v],d1=deg[v+1],h=0.5/Math.max(1,d1-d0);m=0;
      for(let k=0;k<K;k++)if(W[i*K+k]>0)add(L[i*K+k],0.5*W[i*K+k]);
      for(let j=d0;j<d1;j++){const u=adj[j],b=bi[u];if(b<0)add(lab[u],h);else for(let k=0;k<K;k++)if(W[b*K+k]>0)add(L[b*K+k],h*W[b*K+k]);}
      let tot=0;for(let k=0;k<K;k++){let bk=-1;for(let r=0;r<m;r++)if(tw[r]>0&&(bk<0||tw[r]>tw[bk]))bk=r;
        if(bk<0){L2[i*K+k]=0;W2[i*K+k]=0;continue;}L2[i*K+k]=tl[bk];W2[i*K+k]=tw[bk];tot+=tw[bk];tw[bk]=0;}
      for(let k=0;k<K;k++)W2[i*K+k]/=tot||1;}
    let t=L;L=L2;L2=t;t=W;W=W2;W2=t;}
  const win=Uint8Array.from(lab),mg=new Float32Array(n).fill(1);
  for(let i=0;i<nb;i++){let a=0;for(let k=1;k<K;k++)if(W[i*K+k]>W[i*K+a])a=k;let b2=0;for(let k=0;k<K;k++)if(k!==a&&W[i*K+k]>b2)b2=W[i*K+k];win[bv[i]]=L[i*K+a];mg[bv[i]]=W[i*K+a]-b2;}
  const w=(v,l)=>{const i=bi[v];if(i<0)return lab[v]===l?1:0;for(let k=0;k<K;k++)if(L[i*K+k]===l&&W[i*K+k]>0)return W[i*K+k];return 0;};
  return {n,lab,win,mg,bi,L,W,K,w,band:nb};}
/* The same field, measured on the skin instead of counted in mesh steps (18 Dec 2026). territoryField spreads each label by a
   fixed number of vertex-to-vertex steps, so the border it draws follows the mesh: where the triangles are large (chest, abdomen,
   back: edges up to 11 mm) the line steps from vertex to vertex and wanders by several millimetres. Here each vertex near a border
   carries, for each label round it, the share of the skin area within reach: weight exp(-d²/2σ²) × the area the vertex stands
   for, d = straight-line distance, gathered breadth-first over the mesh out to 2.5σ (so nothing crosses a gap between two limbs or
   fingers). σ = 7 mm; 3.5 mm on the hands, fingers, feet and toes, where the territories are narrow and the mesh is fine; more
   (0.55 × the longest edge at the vertex, to 15 mm) at the few long triangles. The
   shares vary smoothly across the skin whatever the triangles look like, so the line the shader draws where two shares are equal
   is a smooth curve. A band or strip keeps its full width when it is wider than about 2.3σ. Returns the same object as
   territoryField. */
export function territoryFieldGeo(n,deg,adj,pos,idx,att,lab0,o={}){
  const SG=o.sigma??7,SF=o.fine??3.5,SX=o.max??15,K=4,lab=Uint8Array.from(lab0);
  {let q=[];for(let v=0;v<n;v++)if(lab[v])for(let j=deg[v];j<deg[v+1];j++)if(!lab[adj[j]]){q.push(v);break;}   /* unlabelled: nearest label */
   while(q.length){const nq=[];for(const v of q)for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(!lab[u]){lab[u]=lab[v];nq.push(u);}}q=nq;}}
  const ar=new Float32Array(n);for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],
    A=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/6;ar[idx[t]]+=A;ar[idx[t+1]]+=A;ar[idx[t+2]]+=A;}
  const sgv=new Float32Array(n);for(let v=0;v<n;v++){const r=att[v*4+1]&15;let e=0;for(let j=deg[v];j<deg[v+1];j++){const u=adj[j],d=Math.hypot(pos[u*3]-pos[v*3],pos[u*3+1]-pos[v*3+1],pos[u*3+2]-pos[v*3+2]);if(d>e)e=d;}
    sgv[v]=Math.min(SX,Math.max((r===5||r===6||r>=9)?SF:SG,0.55*e));}   /* a few triangles are far longer than the rest (edges to 26 mm beside the spine): there σ follows the edge, or the line would cut the corner inside the triangle */
  /* the band: vertices within 2σ (along the mesh) of a border */
  const D=new Float32Array(n).fill(1e9),bi=new Int32Array(n).fill(-1);let nb=0;{let q=[];
   for(let v=0;v<n;v++)for(let j=deg[v];j<deg[v+1];j++)if(lab[adj[j]]!==lab[v]){D[v]=0;q.push(v);break;}
   while(q.length){const nq=[];for(const v of q){if(bi[v]<0)bi[v]=nb++;for(let j=deg[v];j<deg[v+1];j++){const u=adj[j],d=D[v]+Math.hypot(pos[u*3]-pos[v*3],pos[u*3+1]-pos[v*3+1],pos[u*3+2]-pos[v*3+2]);if(d<D[u]&&d<=2*sgv[u]){const first=D[u]>=1e9;D[u]=d;if(first)nq.push(u);}}}q=nq;}}
  /* Trunk bands (o.frac, from skin2_lab.wasm: where each vertex of the stack C4, T2 to T12 sits inside its band, 1 = upper
     border to 255 = lower border). The borders of the stack are fitted curves, so the share between a band and its neighbour is
     not estimated from the mesh: each vertex carries, for its own band and the band above and below, 1 - (distance from that
     band's middle, in band heights) / 2. These are straight ramps of the place in the band, equal on the border, which the
     shader's interpolation turns into the fitted curve, also across the few triangles that are far longer than the rest
     (their corners join the band here). The stack's outer edge keeps the measured shares. */
  const fr=o.frac||null,SQ=[3,9,10,11,12,13,14,15,16,17,18,19],OR=new Int8Array(256).fill(-1);SQ.forEach((l,i)=>OR[l]=i);
  if(fr)for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2];if(!fr[a]&&!fr[b]&&!fr[c])continue;if(bi[a]>=0&&bi[b]>=0&&bi[c]>=0)continue;
    const e2=(u,v)=>{const x=pos[u*3]-pos[v*3],y=pos[u*3+1]-pos[v*3+1],z=pos[u*3+2]-pos[v*3+2];return x*x+y*y+z*z;};
    if(lab[a]===lab[b]&&lab[b]===lab[c]&&Math.max(e2(a,b),e2(b,c),e2(c,a))<144)continue;
    if(bi[a]<0)bi[a]=nb++;if(bi[b]<0)bi[b]=nb++;if(bi[c]<0)bi[c]=nb++;}
  const bv=new Uint32Array(nb);for(let v=0;v<n;v++)if(bi[v]>=0)bv[bi[v]]=v;
  const M2=new Float32Array(nb).fill(-1);   /* a stack vertex well inside its band: its triangle needs no border treatment (fieldTri) */
  const L=new Uint8Array(nb*K),W=new Float32Array(nb*K),st=new Int32Array(n).fill(-1),buf=new Int32Array(n),acc=new Float64Array(256),sl=new Uint8Array(256),EX=new Float32Array(257);
  for(let i=0;i<=256;i++)EX[i]=Math.exp(-(i/256)*3.125);   /* R = 2.5σ: d²/2σ² runs from 0 to 3.125 */
  for(let i=0;i<nb;i++){const v=bv[i],sg=sgv[v],R2=6.25*sg*sg,px=pos[v*3],py=pos[v*3+1],pz=pos[v*3+2];let h=0,t=1,ns=0;buf[0]=v;st[v]=v;
    while(h<t){const u=buf[h++],dx=pos[u*3]-px,dy=pos[u*3+1]-py,dz=pos[u*3+2]-pz,l=lab[u];if(acc[l]===0)sl[ns++]=l;acc[l]+=ar[u]*EX[((dx*dx+dy*dy+dz*dz)/R2*256)|0]+1e-12;
      for(let j=deg[u];j<deg[u+1];j++){const q=adj[j];if(st[q]===v)continue;const ex=pos[q*3]-px,ey=pos[q*3+1]-py,ez=pos[q*3+2]-pz;if(ex*ex+ey*ey+ez*ez>R2)continue;st[q]=v;buf[t++]=q;}}
    let tot=0;for(let k=0;k<K;k++){let bk=-1;for(let r=0;r<ns;r++)if(acc[sl[r]]>0&&(bk<0||acc[sl[r]]>acc[sl[bk]]))bk=r;
      if(bk<0){L[i*K+k]=0;W[i*K+k]=0;continue;}L[i*K+k]=sl[bk];W[i*K+k]=acc[sl[bk]];tot+=acc[sl[bk]];acc[sl[bk]]=0;}
    for(let r=0;r<ns;r++)acc[sl[r]]=0;for(let k=0;k<K;k++)W[i*K+k]/=tot||1;
    if(fr&&fr[v]&&OR[lab[v]]>=0){let S=0;for(let k=0;k<K;k++)if(W[i*K+k]>0&&OR[L[i*K+k]]>=0){S+=W[i*K+k];W[i*K+k]=0;L[i*K+k]=0;}
      if(S>0){const kk=OR[lab[v]],f=(fr[v]-1)/254,po=1-Math.abs(f-0.5)/2,g=S<0.98?S/po:S;   /* beside the stack's outer edge the band keeps exactly its measured share */
        const put=(l,w)=>{let m=0;for(let k=0;k<K;k++){if(W[i*K+k]<=0){m=k;break;}if(W[i*K+k]<W[i*K+m])m=k;}if(W[i*K+m]<w){L[i*K+m]=l;W[i*K+m]=w;}};
        put(lab[v],g*po);if(kk>0)put(SQ[kk-1],g*(0.75-f/2));if(kk<SQ.length-1)put(SQ[kk+1],g*(0.25+f/2));if(S>=0.98)M2[i]=2*Math.min(f,1-f);}}}
  const win=Uint8Array.from(lab),mg=new Float32Array(n).fill(1);
  for(let i=0;i<nb;i++){let a=0;for(let k=1;k<K;k++)if(W[i*K+k]>W[i*K+a])a=k;let b2=0;for(let k=0;k<K;k++)if(k!==a&&W[i*K+k]>b2)b2=W[i*K+k];win[bv[i]]=L[i*K+a];mg[bv[i]]=Math.max(W[i*K+a]-b2,L[i*K+a]===lab[bv[i]]?M2[i]:-1);}
  const w=(v,l)=>{const i=bi[v];if(i<0)return lab[v]===l?1:0;for(let k=0;k<K;k++)if(L[i*K+k]===l&&W[i*K+k]>0)return W[i*K+k];return 0;};
  return {n,lab,win,mg,bi,L,W,K,w,band:nb};}
/* one triangle: null when the same label wins clearly at all three corners (the triangle is one colour); otherwise the three
   labels with the largest summed field, l[3], and each corner's weight for them, w[9] (corner-major) */
export function fieldTri(F,a,b,c){const wa=F.win[a];if(F.win[b]===wa&&F.win[c]===wa&&F.mg[a]>0.3&&F.mg[b]>0.3&&F.mg[c]>0.3)return null;
  const cl=[],cs=[];const put=(l,x)=>{const k=cl.indexOf(l);if(k<0){cl.push(l);cs.push(x);}else cs[k]+=x;};
  for(const v of [a,b,c]){const i=F.bi[v];if(i<0)put(F.lab[v],1);else for(let k=0;k<F.K;k++)if(F.W[i*F.K+k]>0)put(F.L[i*F.K+k],F.W[i*F.K+k]);}
  const o=cl.map((l,k)=>k).sort((x,y)=>cs[y]-cs[x]),l=[cl[o[0]],cl[o[1]??o[0]],cl[o[2]??o[0]]];
  const w=[];for(const v of [a,b,c])for(let k=0;k<3;k++)w.push(k>0&&l[k]===l[0]?0:F.w(v,l[k]));
  return {l,w};}

/* Islands: a connected patch of one label smaller than `min` vertices is set to 0 (unlabelled) and territoryField refills it from
   the skin around it. The smallest genuine dermatome patches on this mesh are 254 vertices (std) and 347 (eb); the only smaller
   one is a 38-vertex S2 speck on the midline of the groin (eb). Returns the number of vertices cleared. */
export function clearIslands(n,deg,adj,lab,min=100){const seen=new Uint8Array(n),st=[],mem=[];let k=0;
  for(let v=0;v<n;v++){if(seen[v]||!lab[v])continue;const l=lab[v];st.length=0;mem.length=0;st.push(v);seen[v]=1;
    while(st.length){const u=st.pop();mem.push(u);for(let j=deg[u];j<deg[u+1];j++){const w=adj[j];if(!seen[w]&&lab[w]===l){seen[w]=1;st.push(w);}}}
    if(mem.length<min){for(const u of mem)lab[u]=0;k+=mem.length;}}
  return k;}

/* Dignity (standing rule, 6 Dec 2026: every figure gender-neutral, genital area flat). The adult skin carries external genitalia, and
   the source fuses the scrotum with the inner thighs. For display only, one disc-shaped patch of skin is rebuilt as a smooth,
   mannequin-like surface: the trunk skin inside an ellipse round the genitals (|x| < 66 mm, z 656 to 808 mm) in front of y = -40 mm
   (and back to the perineum, y < 15 mm, below z 740), plus the inner-thigh skin next to it (|x| < 50 mm, z 672 to 748 mm, y -180 to
   -60 mm) and the strip where the two thighs touch below the crotch (|x| < 25 mm, z 615 to 690 mm, y -140 to -40 mm; it reaches
   below the level where the source thighs part, so the crotch roof becomes a round arch). The patch edge thus lies on smooth thigh
   and lower-abdominal skin, clear of the bulge and of its shadow crease, and the crotch closes in a plain arch instead of a rounded
   lobe. Pinholes are closed so the patch stays one disc (Euler characteristic 1); 7,951 vertices.
   1. Membrane: each patch vertex moves to the average of its neighbours until nothing moves (harmonic fill; keeps a disc free of folds).
   2. Relaxed surface with the edge and its tangent plane fixed: Gauss-Seidel on the bi-Laplacian (the Laplacian of the Laplacian is
      zero inside the patch); the two rings of skin outside the edge do not move, so the patch meets the thigh and pubic skin with the
      same slope, without a ridge or crease.
   Labels: patch vertices from the genital skin (trunk region, and the underside of the scrotum that the source labels as thigh:
   |x| < 34 mm, z 676 to 712 mm, not facing sideways) take the nerve and dermatome labels of the nearest edge vertex on the pubic skin
   (above z 760 mm) or the perineum (behind y -60 mm), gnr, so the front of the area reads as the pubic territory and the back as the
   perineal one; patch vertices from the inner thigh keep their own labels (gnr = itself). No muscle or bone vertex lies outside the
   rebuilt surface (checked against the rest pose); anatomy3d.js also draws muscles and bones 4 mm deeper in skin views.
   Returns {G, gnr, moved}. */
export function neutralGroin(pos,n,deg,adj,att,idx){const G=new Uint8Array(n),list=[],N=new Float32Array(n*3),gen=new Uint8Array(n);
  for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const o of [a,b,c]){N[o]+=nx;N[o+1]+=ny;N[o+2]+=nz;}}
  for(let v=0;v<n;v++){const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],r=att[v*4+1]&15;
    if((r===0&&(x/66)**2+((z-732)/76)**2<1&&(y<-40||(z<740&&y<15)))||(r===7&&Math.abs(x)<50&&z>672&&z<748&&y<-60&&y>-180)||(r===7&&Math.abs(x)<25&&z>615&&z<=690&&y<-40&&y>-140)){G[v]=1;list.push(v);
      gen[v]=r===0||(Math.abs(x)<34&&z>676&&z<712&&y<-95&&y>-172&&Math.abs(N[v*3])<0.6*Math.hypot(N[v*3],N[v*3+1],N[v*3+2]))?1:0;}}
  /* close pinholes: a vertex whose neighbours are all (or all but one) in the patch joins it, so the patch stays one disc */
  for(let pass=0;pass<6;pass++){let ch=0;for(const v0 of list.slice())for(let j=deg[v0];j<deg[v0+1];j++){const v=adj[j];if(G[v])continue;const r=att[v*4+1]&15;if(r!==0&&r!==7)continue;let c=0;for(let i=deg[v];i<deg[v+1];i++)c+=G[adj[i]];if(c>=deg[v+1]-deg[v]-1){G[v]=1;list.push(v);ch++;}}if(!ch)break;}
  const lap=(v,k)=>{const d0=deg[v],d1=deg[v+1],m=d1-d0;let sx=0,sy=0,sz=0;for(let j=d0;j<d1;j++){const u=adj[j]*3;sx+=pos[u];sy+=pos[u+1];sz+=pos[u+2];}
    const o=v*3,dx=sx/m-pos[o],dy=sy/m-pos[o+1],dz=sz/m-pos[o+2];pos[o]+=k*dx;pos[o+1]+=k*dy;pos[o+2]+=k*dz;return Math.abs(dx)+Math.abs(dy)+Math.abs(dz);};
  for(let it=0;it<3000;it++){let mx=0;for(const v of list)mx=Math.max(mx,lap(v,1.8));if(mx<0.001)break;}
  /* bi-Laplacian: Lv = umbrella vector (mean of neighbours minus the vertex) of the patch and its first outer ring, kept up to date as
     vertices move; each sweep moves every patch vertex so that the mean of its neighbours' Lv equals its own */
  const Lv=new Float32Array(n*3),inL=new Uint8Array(n),Ll=[];
  for(const v of list)for(const u of [v,...adj.subarray(deg[v],deg[v+1])])if(!inL[u]){inL[u]=1;Ll.push(u);}
  for(const v of Ll){const m=deg[v+1]-deg[v];let sx=0,sy=0,sz=0;for(let j=deg[v];j<deg[v+1];j++){const u=adj[j]*3;sx+=pos[u];sy+=pos[u+1];sz+=pos[u+2];}Lv[v*3]=sx/m-pos[v*3];Lv[v*3+1]=sy/m-pos[v*3+1];Lv[v*3+2]=sz/m-pos[v*3+2];}
  const cf=new Float32Array(n);for(const v of list){const m=deg[v+1]-deg[v];let s=0;for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];s+=1/(deg[u+1]-deg[u]);}cf[v]=1+s/m;}
  for(let it=0;it<600;it++){let mx=0;for(const v of list){const d0=deg[v],d1=deg[v+1],m=d1-d0;let sx=0,sy=0,sz=0;for(let j=d0;j<d1;j++){const u=adj[j]*3;sx+=Lv[u];sy+=Lv[u+1];sz+=Lv[u+2];}
      const o=v*3,w=1/cf[v],dx=-w*(sx/m-Lv[o]),dy=-w*(sy/m-Lv[o+1]),dz=-w*(sz/m-Lv[o+2]);pos[o]+=dx;pos[o+1]+=dy;pos[o+2]+=dz;Lv[o]-=dx;Lv[o+1]-=dy;Lv[o+2]-=dz;
      for(let j=d0;j<d1;j++){const u=adj[j],k=1/(deg[u+1]-deg[u]);Lv[u*3]+=k*dx;Lv[u*3+1]+=k*dy;Lv[u*3+2]+=k*dz;}mx=Math.max(mx,Math.abs(dx)+Math.abs(dy)+Math.abs(dz));}
    if(mx<0.0005)break;}
  const rim=[],isR=new Uint8Array(n);for(const v of list)for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(!G[u]&&!isR[u]){isR[u]=1;rim.push(u);}}
  const r0=rim.filter(u=>(att[u*4+1]&15)===0&&(pos[u*3+2]>760||pos[u*3+1]>-60)),dn=r0.length?r0:rim;
  const gnr=new Int32Array(n).fill(-1);for(const v of list){if(!gen[v]){gnr[v]=v;continue;}let b=-1,bd=1e18;for(const u of dn){const d=(pos[u*3]-pos[v*3])**2+(pos[u*3+1]-pos[v*3+1])**2+(pos[u*3+2]-pos[v*3+2])**2;if(d<bd){bd=d;b=u;}}gnr[v]=b;}
  return {G,gnr,moved:list.length};}

/* ---------- display-level corrections of the cutaneous-nerve labels on the leg (skin2_att is not changed) ----------
   Below the knee the source labels run some borders as straight horizontal lines with right-angle steps. Each row replaces one
   such border with a smooth curve set from bony landmarks and the cited study. Both legs (mirrored). Leg frame: z = height
   (model mm); θ = angle round the leg axis (centroid of the limb skin in each 10 mm slab), 0 front, +90 medial, ±180 back.
   Landmarks (right leg, bone meshes): upper pole of patella z ≈ 455, patella front z 423, tibial tuberosity z 373, head of fibula
   z 375, popliteal crease z ≈ 400, medial malleolus z 68, lateral malleolus z 49 (tip ≈ 40). */
export const NERVE_OVERRIDES=[
  {id:'saphenous-top',territory:'Saphenous (infrapatellar branch) vs anterior cutaneous femoral',
   boundary:'top of the saphenous field: one smooth curve from the upper pole of the patella in front (z 455) down to the popliteal crease posteromedially (z 400); replaces a horizontal line plus a 50 mm right-angle step at the medial knee',
   source:'Kerver 2013, J Bone Joint Surg Am 95:2119, doi:10.2106/JBJS.L.01297 (branch vertical on the medial knee, -45° medial to the patellar tendon, nearly horizontal across patella and tendon)'},
  {id:'infrapatellar',territory:'Saphenous (infrapatellar branch) vs lateral sural cutaneous',
   boundary:'front of the knee below the patella to the tibial tuberosity: saphenous field reaches the lateral edge of the patellar tendon (θ -25°), easing back to the anterior tibial border (θ -5°) by z 330; replaces a horizontal cut at the upper pole of the patella',
   source:'Kerver 2013, doi:10.2106/JBJS.L.01297 (branch crosses the patella and patellar tendon laterally)'},
  {id:'saphenous-back',territory:'Saphenous vs posterior femoral cutaneous and sural',
   boundary:'back edge of the saphenous field: smooth line from θ +135° at the popliteal crease to +115° at the medial malleolus (posteromedial leg); replaces steps at z 400, 350 and 220',
   source:'Marsland 2013, Foot Ankle Surg, doi:10.1016/j.fas.2012.10.007 (saphenous: medial leg to the medial malleolus and medial foot); Riedl & Frey 2013, Plast Reconstr Surg, doi:10.1097/PRS.0b013e3182818cd4 (sural: posterolateral leg and lateral foot)'},
  {id:'pfcn-calf',territory:'Posterior femoral cutaneous vs sural',
   boundary:'lower end of the posterior femoral cutaneous field: a strip down the posterior midline of the calf, ±40° wide at z 355, tapering to a point at mid-leg (z 235, halfway from popliteal crease to malleoli); replaces a horizontal cut at z 350',
   source:'Feigl 2020, Br J Anaesth 124:308, doi:10.1016/j.bja.2019.10.026 (PFCN ended in the popliteal fossa in 9.7%, proximal leg 45.7%, distal leg 44.6% of 83 limbs)'},
  {id:'sfn-top',territory:'Superficial fibular vs lateral sural cutaneous',
   boundary:'top of the superficial fibular field on the leg: 111 mm above the lateral malleolus where the nerve pierces the crural fascia (θ -60°), curving down to 86 mm at the front and back of the field; replaces a horizontal line 183 mm above the malleolus (above the highest piercing point recorded, 161 mm)',
   source:'Belgaid 2022, Surg Radiol Anat 44:609, doi:10.1007/s00276-022-02909-8 (111 ± 26 mm, range 46-161); Valisena 2021, Foot Ankle Int 42:1171, doi:10.1177/10711007211002508 (mean 10.7 cm)'},
  {id:'gfn-femoral-oval',territory:'Genitofemoral (femoral branch, labelled with the ilioinguinal) patch on the upper anterior thigh',
   boundary:'the source draws it as a rectangle below the inguinal ligament; drawn as the ellipse inscribed in that rectangle (same centre, same height and width measured round the thigh): nothing is added outside the source patch, its four corners go to the neighbouring territories',
   source:'Rab 2001, Plast Reconstr Surg 108:1618, doi:10.1097/00006534-200111000-00029 (64 dissections: the genitofemoral nerve supplies the ventromedial thigh in its dominant patterns; four branching types, symmetric in 41%)'},
  {id:'obturator-oval',territory:'Obturator nerve, cutaneous branch, on the medial thigh',
   boundary:'the source draws it as a rectangle on the medial thigh; drawn as the ellipse inscribed in that rectangle (nothing added outside it; its corners go to the neighbouring territories). The area is variable and often absent, so block coverage marks it as partial',
   source:'Bouaziz 2002, Anesth Analg 94:445, doi:10.1097/00000539-200202000-00041 (30 selective obturator blocks: no cutaneous area in 57%, medial thigh in 20%, upper popliteal fossa in 23%)'}];
export function nerveOverrides(pos,n,att,lab){const SAPH=34,AFC=31,PFC=33,LSC=35,SFN=36,SUR=38,cen=[{},{}];
  for(let v=0;v<n;v++){const b=att[v*4+1],r=b&15;if(r!==7&&r!==8)continue;const k=Math.round(pos[v*3+2]/10),o=cen[(b>>4)&1],c=o[k]||(o[k]=[0,0,0]);c[0]+=pos[v*3];c[1]+=pos[v*3+1];c[2]++;}
  const ss=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
  const crv=(P,x)=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0])return P[i-1][1]+(P[i][1]-P[i-1][1])*ss((x-P[i-1][0])/(P[i][0]-P[i-1][0]));return P[P.length-1][1];};
  const zTop=t=>crv([[-25,452],[0,455],[45,450],[90,432],[120,412],[140,400]],t);
  const tL=z=>z>=365?-25:z<=330?-5:-5-20*ss((z-330)/35);
  const tP=z=>crv([[60,115],[200,122],[300,128],[400,135],[470,140]],z);
  const pfw=z=>z>=355?40:z<=235?0:40*(z-235)/120;
  const zF=t=>49+111-25*Math.min(1,((t+60)/90)**2);
  let k=0;
  /* rectangles drawn as their inscribed ellipses: largest thigh patch of the label on each side, in (arc length round the thigh, height) */
  for(const L of [14,32])for(let s=0;s<2;s++){const vs=[];for(let v=0;v<n;v++){const b=att[v*4+1];if((b&15)===7&&((b>>4)&1)===s&&lab[v]===L)vs.push(v);}if(vs.length<50)continue;
    const th=[],zz=[],rr=[];for(const v of vs){const z=pos[v*3+2],c=cen[s][Math.round(z/10)];if(!c){th.push(NaN);zz.push(z);rr.push(0);continue;}const dx=pos[v*3]-c[0]/c[2],dy=pos[v*3+1]-c[1]/c[2];
      th.push(Math.atan2((s?-1:1)*dx,-dy));zz.push(z);rr.push(Math.hypot(dx,dy));}
    const q=(a,f)=>{const b=a.filter(x=>x===x).sort((x,y)=>x-y);return b[Math.floor(f*(b.length-1))];},t0=q(th,0.02),t1=q(th,0.98),z0=q(zz,0.02),z1=q(zz,0.98),rm=q(rr,0.5);
    const tc=(t0+t1)/2,zc=(z0+z1)/2,a=(t1-t0)/2*rm,bz=(z1-z0)/2;
    const cut=[];vs.forEach((v,i)=>{if(th[i]!==th[i])return;const e=(((th[i]-tc)*rm)/a)**2+((zz[i]-zc)/bz)**2;if(e>1)cut.push(v);});
     /* the corners cut off go to the nearest neighbouring territory (not back to L, which a plain nearest-label fill would partly do) */
     const dn=[];for(let v=0;v<n;v++){const b=att[v*4+1],z=pos[v*3+2];if((b&15)===7&&((b>>4)&1)===s&&lab[v]&&lab[v]!==L&&z>z0-40&&z<z1+40)dn.push(v);}
     for(const v of cut){let bd=1e18,bl=0;const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];for(const u of dn){const d=(pos[u*3]-x)**2+(pos[u*3+1]-y)**2+(pos[u*3+2]-z)**2;if(d<bd){bd=d;bl=lab[u];}}lab[v]=bl;k++;}}
  for(let v=0;v<n;v++){const b=att[v*4+1],r=b&15;if(r!==7&&r!==8)continue;const z=pos[v*3+2];if(z<50||z>475)continue;
    const s=(b>>4)&1,c=cen[s][Math.round(z/10)];if(!c)continue;const t=Math.atan2((s?-1:1)*(pos[v*3]-c[0]/c[2]),-(pos[v*3+1]-c[1]/c[2]))*180/Math.PI;
    const l=lab[v];let m=l;
    if((m===SUR||m===PFC)&&z>=200&&z<360)m=180-Math.abs(t)<=pfw(z)?PFC:SUR;
    const inS=t>=tL(z)&&t<=tP(z)&&z<=zTop(t)&&t>-30;
    if(inS&&(m===AFC||m===PFC||m===SUR||m===LSC))m=SAPH;else if(!inS&&m===SAPH&&t>0&&(t>tP(z)||z>zTop(t)))m=0;
    if((m===LSC||m===SFN)&&t>=-165&&t<=20&&z<300)m=z<zF(t)?SFN:LSC;
    if(m!==l){lab[v]=m;k++;}}
  return k;}

/* Rounding of the territory borders (display only). The source maps are drawn with straight cuts and right-angle steps in places.
   Before the per-pixel field (territoryField), each vertex near a border takes the label with the largest Gaussian-weighted skin
   area round it: weight exp(-d²/2σ²), d = straight-line distance, gathered over the mesh (breadth-first, so nothing crosses a gap
   between two limbs or fingers) out to 2σ. σ = 10 mm by default. A right-angle corner becomes a curve of radius about σ; a straight
   border stays where it is; a territory narrower than about σ loses its tip. A connected patch of one label that would keep less
   than half of its area is left exactly as the source draws it (`kept`). Returns {changed, maxShift, p99Shift, kept}: the
   displacement is the distance from a vertex whose label changed to the nearest vertex that carried that label before. */
export function roundLabels(n,deg,adj,pos,lab,o={}){const sg=o.sigma??10,R=o.r??2*sg,R2=R*R,C=o.reach??1.1*sg,EX=new Float32Array(257);
  for(let i=0;i<=256;i++)EX[i]=Math.exp(-(i/256)*R2/(2*sg*sg));
  {let q=[];for(let v=0;v<n;v++)if(lab[v])for(let j=deg[v];j<deg[v+1];j++)if(!lab[adj[j]]){q.push(v);break;}   /* unlabelled: nearest label */
   while(q.length){const nq=[];for(const v of q)for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(!lab[u]){lab[u]=lab[v];nq.push(u);}}q=nq;}}
  const org=Uint8Array.from(lab),out=Uint8Array.from(lab);
  /* candidates: vertices within C (about σ, over the mesh) of a border; farther out the vote cannot change the label */
  const D=new Float32Array(n).fill(1e9),cand=[];{let q=[];for(let v=0;v<n;v++)for(let j=deg[v];j<deg[v+1];j++)if(org[adj[j]]!==org[v]){D[v]=0;q.push(v);break;}
   while(q.length){const nq=[];for(const v of q){cand.push(v);for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(D[u]<1e9)continue;const d=D[v]+Math.hypot(pos[u*3]-pos[v*3],pos[u*3+1]-pos[v*3+1],pos[u*3+2]-pos[v*3+2]);if(d<=C){D[u]=d;nq.push(u);}else D[u]=-1;}}q=nq;}}
  const st=new Int32Array(n).fill(-1),acc=new Float64Array(256),seen=new Uint8Array(256),buf=new Int32Array(n);let ns=0;const sl=new Uint8Array(256);
  for(const v of cand){const px=pos[v*3],py=pos[v*3+1],pz=pos[v*3+2];let h=0,t=1;buf[0]=v;st[v]=v;ns=0;
    while(h<t){const u=buf[h++],u3=u*3,dx=pos[u3]-px,dy=pos[u3+1]-py,dz=pos[u3+2]-pz,l=org[u];if(!seen[l]){seen[l]=1;sl[ns++]=l;}acc[l]+=EX[((dx*dx+dy*dy+dz*dz)/R2*256)|0];
      for(let j=deg[u],e=deg[u+1];j<e;j++){const w=adj[j];if(st[w]===v)continue;st[w]=v;const w3=w*3,ex=pos[w3]-px,ey=pos[w3+1]-py,ez=pos[w3+2]-pz;if(ex*ex+ey*ey+ez*ez<=R2)buf[t++]=w;}}
    let b=org[v],bw=-1;for(let i=0;i<ns;i++){const l=sl[i];if(acc[l]>bw){bw=acc[l];b=l;}acc[l]=0;seen[l]=0;}out[v]=b;}
  /* protect patches of 20 vertices or more that the rounding would wipe out (smaller specks are meant to go) */
  const cid=new Int32Array(n).fill(-1),kept=[];let nc=0;
  for(let v=0;v<n;v++){if(cid[v]>=0)continue;const l=org[v],m=[v];cid[v]=nc;for(let i=0;i<m.length;i++){const u=m[i];for(let j=deg[u];j<deg[u+1];j++){const w=adj[j];if(cid[w]<0&&org[w]===l){cid[w]=nc;m.push(w);}}}
    if(m.length>=20){let s=0;for(const u of m)if(out[u]===l)s++;if(s<0.5*m.length){for(const u of m)out[u]=l;kept.push([l,m.length]);}}nc++;}
  /* displacement: changed vertex -> nearest vertex (over the mesh, straight-line distance) that carried the new label before */
  let changed=0;const sh=[];st.fill(-1);
  for(let v=0;v<n;v++){if(out[v]===org[v])continue;changed++;if(o.stats===false)continue;const l=out[v];let best=1e9,h=0,t=1;buf[0]=v;st[v]=v;
    while(h<t&&t<4000){const u=buf[h++];if(org[u]===l)best=Math.min(best,Math.hypot(pos[u*3]-pos[v*3],pos[u*3+1]-pos[v*3+1],pos[u*3+2]-pos[v*3+2]));
      if(best<1e9&&h>200)break;for(let j=deg[u];j<deg[u+1];j++){const w=adj[j];if(st[w]!==v){st[w]=v;buf[t++]=w;}}}
    if(best<1e9)sh.push(best);}
  for(let v=0;v<n;v++)lab[v]=out[v];sh.sort((a,b)=>a-b);
  return {changed,maxShift:sh.length?+sh[sh.length-1].toFixed(1):0,p99Shift:sh.length?+sh[Math.floor(sh.length*0.99)].toFixed(1):0,kept};}

/* Hatching of the evidence-based map's 'variable / overlapping' class (Lee, McPhee & Stringer 2008: areas left blank because
   overlap and variation between people are the rule): for each vertex of that class, the two nearest other roots (breadth-first
   over the mesh), in a fixed order; vertices just outside take the pair of the nearest such vertex. Returns Uint8Array(2n). */
function xPairs(n,deg,adj,lab,X){const P=new Uint8Array(n*2);let any=false;for(let v=0;v<n;v++)if(lab[v]===X){any=true;break;}if(!any)return P;
  const A=new Uint8Array(n),Bv=new Uint8Array(n);let q=[];
  for(let v=0;v<n;v++){if(lab[v]===X||!lab[v])continue;for(let j=deg[v];j<deg[v+1];j++)if(lab[adj[j]]===X){q.push(v,lab[v]);break;}}
  while(q.length){const nq=[];for(let i=0;i<q.length;i+=2){const v=q[i],l=q[i+1];for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(lab[u]!==X)continue;
      if(!A[u]){A[u]=l;nq.push(u,l);}else if(A[u]!==l&&!Bv[u]){Bv[u]=l;nq.push(u,l);}}}q=nq;}
  const has=new Uint8Array(n);q=[];
  for(let v=0;v<n;v++)if(lab[v]===X){const a=A[v]||X,c=Bv[v]||a;P[v*2]=Math.min(a,c);P[v*2+1]=Math.max(a,c);has[v]=1;q.push(v);}
  for(let d=0;d<14&&q.length;d++){const nq=[];for(const v of q)for(let j=deg[v];j<deg[v+1];j++){const u=adj[j];if(!has[u]){has[u]=1;P[u*2]=P[v*2];P[u*2+1]=P[v*2+1];nq.push(u);}}q=nq;}
  return P;}

export async function createSkin(root,opt={}){
  /* class index of the evidence-based map's 'variable / overlapping' zone ('X', appended to model.json DN by anatomy3d.js) */
  const XC=opt.xCls??30;
  const [pos,idx,att0,PRE0]=await Promise.all([buf('skin2_pos.wasm',Float32Array),buf('skin2_idx.wasm',Uint32Array),buf('skin2_att.wasm',Uint8Array),buf('skin2_lab.wasm',Uint8Array).catch(()=>null)]);
  const nB=pos.length/3;
  /* territory labels with clean borders, worked out once offline (docs/nora2-ai/skin/skin_borders.mjs: the repairs below, then the
     and each border of the stack of trunk bands fitted as one smooth curve): nerve, derm std, derm eb labels, then for std and eb the place of each vertex inside its trunk band, one byte per
     vertex each. Used only when the file is there and has the right length; otherwise the repairs run here as before. */
  const PRE=PRE0&&PRE0.length===5*nB?PRE0:null;
  const {deg,adj}=meshAdj(nB,idx);
  /* cutaneous-nerve label per vertex, cleaned for display (territoryField above): stray trunk patches on the limbs cleared and
     refilled, specks removed, borders smoothed. att is a display copy whose nerve byte is the cleaned label, so a click names
     the territory that is painted there. */
  const GR=neutralGroin(pos,nB,deg,adj,att0,idx);
  const lab0=new Uint8Array(nB);let NR;
  if(PRE){lab0.set(PRE.subarray(0,nB));NR={precomputed:true};}
  else{for(let i=0;i<nB;i++)lab0[i]=att0[i*4];strayTrunk(nB,deg,adj,att0,lab0);
    for(let v=0;v<nB;v++)if(GR.G[v])lab0[v]=lab0[GR.gnr[v]];nerveOverrides(pos,nB,att0,lab0);
    NR=roundLabels(nB,deg,adj,pos,lab0,{sigma:10});}   /* corners rounded (σ 10 mm), see roundLabels */
  const NF=territoryFieldGeo(nB,deg,adj,pos,idx,att0,lab0),NVS=NF.win;
  const att=Uint8Array.from(att0);for(let i=0;i<nB;i++)att[i*4]=NVS[i];
  /* triangles that a nerve border crosses: their three labels and corner weights (0-1, kept as floats: 8-bit weights left gaps in the line), worked out once for both dermatome maps */
  const nT=idx.length/3,ntr=new Int32Array(nT).fill(-1),NBL=[],NBW=[];
  for(let t=0;t<nT;t++){const r=fieldTri(NF,idx[t*3],idx[t*3+1],idx[t*3+2]);if(!r)continue;ntr[t]=NBL.length/3;NBL.push(...r.l);for(const x of r.w)NBW.push(Math.min(1,Math.max(0,x)));}
  /* NORA-015 peel masks per vertex (patient right only), smoothed over the mesh so the flap edge is a soft curve, not a stair of triangles:
     x = upper limb (arm, forearm, hand, digits), y = shoulder cap of the trunk (a rounded patch within ~18 cm of the acromion: deltoid, supraclavicular and scapular skin), z = lateral and anterior neck */
  const PM=(()=>{const m=new Float32Array(nB*3);
    for(let v=0;v<nB;v++){const b=att[v*4+1],r=b&15,L=(b>>4)&1;if(L)continue;const x=pos[v*3],z=pos[v*3+2];
      if(r>=3&&r<=6)m[v*3]=1;
      else if(r===0){const y=pos[v*3+1],d=Math.hypot(x+160,y+45,(z-1330)*(z>1330?2.4:1));if(d<205)m[v*3+1]=Math.min(1,(205-d)/45);}
      if(r===2||(r===0&&z>1380&&x<-10)||(r===1&&z<1440&&x<-30))m[v*3+2]=1;}
    let a=m,b=new Float32Array(nB*3);
    for(let it=0;it<14;it++){for(let v=0;v<nB;v++){const d0=deg[v],d1=deg[v+1],k=d1-d0;if(!k){b[v*3]=a[v*3];b[v*3+1]=a[v*3+1];b[v*3+2]=a[v*3+2];continue;}
        let sx=0,sy=0,sz=0;for(let j=d0;j<d1;j++){const u=adj[j]*3;sx+=a[u];sy+=a[u+1];sz+=a[u+2];}
        b[v*3]=0.5*a[v*3]+0.5*sx/k;b[v*3+1]=0.5*a[v*3+1]+0.5*sy/k;b[v*3+2]=0.5*a[v*3+2]+0.5*sz/k;}const t=a;a=b;b=t;}
    return a;})();
  /* NORA-017 paediatric/trunk peel masks: x = right lower limb (thigh, leg, foot, toes), y = right trunk below the shoulder cap
     (abdominal wall, flank, right half of the back and buttock), z = trunk below T4 on both sides (midline neuraxial peels) */
  const PM2=(()=>{const m=new Float32Array(nB*3);
    for(let v=0;v<nB;v++){const b=att[v*4+1],r=b&15,L=(b>>4)&1,z=pos[v*3+2];
      if(r>=7&&r<=10&&!L)m[v*3]=1;
      if(r===0&&z<1250){if(!L)m[v*3+1]=1;m[v*3+2]=1;}}
    let a=m,b=new Float32Array(nB*3);
    for(let it=0;it<14;it++){for(let v=0;v<nB;v++){const d0=deg[v],d1=deg[v+1],k=d1-d0;if(!k){b[v*3]=a[v*3];b[v*3+1]=a[v*3+1];b[v*3+2]=a[v*3+2];continue;}
        let sx=0,sy=0,sz=0;for(let j=d0;j<d1;j++){const u=adj[j]*3;sx+=a[u];sy+=a[u+1];sz+=a[u+2];}
        b[v*3]=0.5*a[v*3]+0.5*sx/k;b[v*3+1]=0.5*a[v*3+1]+0.5*sy/k;b[v*3+2]=0.5*a[v*3+2]+0.5*sz/k;}const t=a;a=b;b=t;}
    return a;})();
  /* masks for fading a limb that stands between the camera and the painted skin (anatomy3d.js sets uHide from the view direction):
     x = left lower limb below the crotch (z < 690 mm) and left forearm and hand with the arm below z 1100 (just above the elbow);
     y = the same part of the right upper limb; z, w = the whole left limbs and the whole right upper limb (their inner, back faces
     are not drawn while a fade is on, so the faded part does not show the inside of the limb above it). x and y are smoothed, so
     the edge of the faded part is a soft ring round the limb, not a stair of triangles. */
  const OL=(()=>{let a=new Float32Array(nB*4),b=new Float32Array(nB*4);
    for(let v=0;v<nB;v++){const q=att[v*4+1],r=q&15,L=(q>>4)&1,z=pos[v*3+2],arm=r>=4&&r<=6||(r===3&&z<1100);
      if(L&&((r>=7&&r<=10&&z<690)||arm))a[v*4]=1;if(!L&&arm)a[v*4+1]=1;if(L&&r>=3&&r<=10)a[v*4+2]=1;if(!L&&r>=3&&r<=6)a[v*4+3]=1;}
    for(let it=0;it<24;it++){for(let v=0;v<nB;v++){const d0=deg[v],d1=deg[v+1],k=d1-d0;b[v*4+2]=a[v*4+2];b[v*4+3]=a[v*4+3];if(!k){b[v*4]=a[v*4];b[v*4+1]=a[v*4+1];continue;}let sx=0,sy=0;for(let j=d0;j<d1;j++){const u=adj[j]*4;sx+=a[u];sy+=a[u+1];}
        b[v*4]=0.5*a[v*4]+0.5*sx/k;b[v*4+1]=0.5*a[v*4+1]+0.5*sy/k;}const t=a;a=b;b=t;}
    return a;})();
  const g0=new THREE.BufferGeometry();g0.setAttribute('position',new THREE.BufferAttribute(pos,3));g0.setAttribute('aOl',new THREE.BufferAttribute(OL,4));g0.setIndex(new THREE.BufferAttribute(idx,1));g0.setAttribute('aPm',new THREE.BufferAttribute(PM,3));g0.setAttribute('aPm2',new THREE.BufferAttribute(PM2,3));g0.computeVertexNormals();
  const nrm=g0.attributes.normal.array;
  const pal=new Uint8Array(64*4), tex=new THREE.DataTexture(pal,64,1,THREE.RGBAFormat);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.colorSpace=THREE.SRGBColorSpace;tex.needsUpdate=true;
  const U={uPal:{value:tex},uLine:{value:0.9},uLineCol:{value:new THREE.Color('#0B1020')},uLineA:{value:0.5},uSoft:{value:0},uNm:{value:0},uNC:{value:Array.from({length:48},()=>new THREE.Color('#D9AE92'))},uOne:{value:0},uSkinN:{value:new THREE.Color('#D9AE92')},uXc:{value:XC},uHide:{value:new THREE.Vector2(0,0)}};
  const mat=new THREE.MeshStandardMaterial({roughness:0.72,metalness:0,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aCls;attribute vec3 aW;attribute vec3 aNl;attribute vec3 aNw;attribute vec2 aXp;attribute vec4 aOl;varying vec4 vOl;uniform vec3 uNC[48];uniform float uNm;uniform sampler2D uPal;varying vec3 vCls;varying vec3 vW;varying vec3 vNw;varying vec3 vNl;varying vec3 vN1;varying vec3 vN2;varying vec3 vN3;varying vec3 vXa;varying vec3 vXb;varying vec3 vQp;varying float vSx;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOl=aOl;vCls=aCls;vW=aW;vSx=position.x;vQp=position;vNw=aNw;vNl=aNl;vN1=vN2=vN3=vec3(0.0);if(uNm>0.5){vN1=uNC[int(clamp(aNl.x+0.5,0.0,47.0))];vN2=uNC[int(clamp(aNl.y+0.5,0.0,47.0))];vN3=uNC[int(clamp(aNl.z+0.5,0.0,47.0))];}vXa=texture2D(uPal,vec2((aXp.x+0.5)/64.0,0.5)).rgb;vXb=texture2D(uPal,vec2((aXp.y+0.5)/64.0,0.5)).rgb;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uPal;uniform float uLine;uniform vec3 uLineCol;uniform float uLineA;uniform float uSoft;uniform float uNm;uniform float uOne;uniform vec3 uSkinN;uniform float uXc;uniform vec2 uHide;varying vec4 vOl;varying vec3 vCls;varying vec3 vW;varying vec3 vNw;varying vec3 vNl;varying vec3 vN1;varying vec3 vN2;varying vec3 vN3;varying vec3 vXa;varying vec3 vXb;varying vec3 vQp;varying float vSx;\nvec3 palC(float c){return texture2D(uPal,vec2((c+0.5)/64.0,0.5)).rgb;}')
     .replace('#include <color_fragment>',`
      /* a limb faded out of the way is drawn by the translucent copy (api.ghost), not here */
      if((uHide.x>0.004&&(vOl.x>0.5||(!gl_FrontFacing&&vOl.z>0.5)))||(uHide.y>0.004&&(vOl.y>0.5||(!gl_FrontFacing&&vOl.w>0.5))))discard;
      /* dermatomes: per pixel the root whose smoothed field is largest (vW: weights of the triangle's three candidate roots vCls) */
      vec3 q_w=vW; vec3 q_c=floor(vCls+0.5);
      /* screen gradient of each of the three weights: each is linear over its triangle, so these are exact everywhere, also where the
         winner or the runner-up changes. (Taking the derivative of top-minus-second itself failed twice: unsigned it folds at the
         border and the line broke into dashes; signed by class order it jumps where the RUNNER-UP changes inside a territory, which
         drew stray dashed lines there, e.g. at mid-height of a trunk band wherever a triangle was taller than the band.) */
      vec2 q_Gx=vec2(dFdx(q_w.x),dFdy(q_w.x)),q_Gy=vec2(dFdx(q_w.y),dFdy(q_w.y)),q_Gz=vec2(dFdx(q_w.z),dFdy(q_w.z));
      vec3 q_nv=vNw;vec2 q_Nx=vec2(dFdx(q_nv.x),dFdy(q_nv.x)),q_Ny=vec2(dFdx(q_nv.y),dFdy(q_nv.y)),q_Nz=vec2(dFdx(q_nv.z),dFdy(q_nv.z));
      float q_c1=q_c.x,q_c2=q_c.y,q_wa=q_w.x,q_wb=max(q_w.y,q_w.z);vec2 q_Ga=q_Gx,q_Gb=q_Gy;if(q_w.z>q_w.y){q_c2=q_c.z;q_Gb=q_Gz;}
      if(q_w.y>q_wa&&q_w.y>=q_w.z){q_c1=q_c.y;q_wa=q_w.y;q_wb=max(q_w.x,q_w.z);q_Ga=q_Gy;if(q_w.x>=q_w.z){q_c2=q_c.x;q_Gb=q_Gx;}else{q_c2=q_c.z;q_Gb=q_Gz;}}
      else if(q_w.z>q_wa&&q_w.z>q_w.y){q_c1=q_c.z;q_wa=q_w.z;q_wb=max(q_w.x,q_w.y);q_Ga=q_Gz;if(q_w.x>=q_w.y){q_c2=q_c.x;q_Gb=q_Gx;}else{q_c2=q_c.y;q_Gb=q_Gy;}}
      /* distance to the border between the winner and the runner-up, in pixels: their difference over the length of its gradient */
      float q_d=q_wa-q_wb,q_e=q_d/max(length(q_Ga-q_Gb),1e-6);
      /* 'variable / overlapping' zone: fine diagonal hatching in the colours of its two neighbouring roots (11 mm period, antialiased,
         averaging out when the stripes would be finer than about 3 px) */
      float q_hx=(vQp.x-vQp.z)*0.09,q_hw=fwidth(q_hx)*1.2,q_hs=mix(smoothstep(0.5-q_hw,0.5+q_hw,abs(fract(q_hx)-0.5)*2.0),0.5,smoothstep(0.3,0.6,q_hw));
      bool q_x1=abs(q_c1-uXc)<0.5,q_x2=abs(q_c2-uXc)<0.5;vec3 q_xh=mix(vXa,vXb,q_hs),q_xm=mix(vXa,vXb,0.5);
      vec3 q_k1=q_x1?q_xh:palC(q_c1),q_k2=q_x2?q_xh:palC(q_c2),q_m1=q_x1?q_xm:q_k1,q_m2=q_x2?q_xm:q_k2;
      float q_same=step(abs(q_c1-q_c2),0.5);
      vec3 q_col=mix(mix(q_k1,q_k2,0.5),q_k1,clamp(q_e,0.0,1.0));
      if(uSoft>0.0){q_col=mix(mix(q_k1,q_k2,0.5),q_k1,smoothstep(0.0,uSoft,q_d));}
      /* one thin antialiased line (about 2 px, half opacity) where the root changes; in the one-sided coverage views only where the colour changes */
      float q_ln=(1.0-smoothstep(uLine-0.5,uLine+0.5,q_e))*(1.0-q_same);if(uOne>0.5)q_ln*=(uOne<1.5?(1.0-smoothstep(-18.0,-6.0,vSx)):1.0)*step(0.03,distance(q_m1,q_m2));
      q_col=mix(q_col,uLineCol,q_ln*uLineA);
      if(uNm>0.5){/* cutaneous nerves: the label with the largest smoothed field wins per pixel; the same thin line where the colour changes */
        vec3 q_v=q_nv,q_a=vN1,q_b=vN2;float q_va=q_v.x;vec2 q_Na=q_Nx,q_Nb=q_Ny;if(q_v.z>q_v.y){q_b=vN3;q_Nb=q_Nz;}float q_vb=max(q_v.y,q_v.z);
        if(q_v.y>q_va&&q_v.y>=q_v.z){q_a=vN2;q_Na=q_Ny;q_va=q_v.y;q_vb=max(q_v.x,q_v.z);if(q_v.x>=q_v.z){q_b=vN1;q_Nb=q_Nx;}else{q_b=vN3;q_Nb=q_Nz;}}
        else if(q_v.z>q_va&&q_v.z>q_v.y){q_a=vN3;q_Na=q_Nz;q_va=q_v.z;q_vb=max(q_v.x,q_v.y);if(q_v.x>=q_v.y){q_b=vN1;q_Nb=q_Nx;}else{q_b=vN2;q_Nb=q_Ny;}}
        float q_nd=q_va-q_vb,q_ne=q_nd/max(length(q_Na-q_Nb),1e-6);
        q_col=mix(mix(q_a,q_b,0.5),q_a,clamp(q_ne,0.0,1.0));
        q_col=mix(q_col,uLineCol,(1.0-smoothstep(uLine-0.5,uLine+0.5,q_ne))*step(0.03,distance(q_a,q_b))*uLineA);}
      if(uOne>0.5&&uOne<1.5&&vSx>-1.0)q_col=uSkinN;
      diffuseColor.rgb=q_col;`);};
  const mesh=new THREE.Mesh(g0,mat);root.add(mesh);
  /* translucent copy of the faded limb: plain skin tone, edges a little stronger than the middle, no depth write; it turns opaque
     towards the edge of the faded part (smoothed mask), so the fade has no hard line */
  const gmat=new THREE.MeshStandardMaterial({color:0xD9AE92,roughness:0.72,metalness:0,transparent:true,depthWrite:false});
  gmat.onBeforeCompile=s=>{s.uniforms.uHide=U.uHide;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aOl;varying vec4 vOl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOl=aOl;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uHide;varying vec4 vOl;')
     .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat q_u=max(vOl.x>0.5?uHide.x*smoothstep(0.5,0.97,vOl.x):0.0,vOl.y>0.5?uHide.y*smoothstep(0.5,0.97,vOl.y):0.0);if(max(vOl.x>0.5?uHide.x:0.0,vOl.y>0.5?uHide.y:0.0)<0.004)discard;')
     .replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat q_fr=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor.a=mix(1.0,0.08+0.42*pow(q_fr,1.6),q_u);');};
  const ghost=new THREE.Mesh(g0,gmat);ghost.renderOrder=4;ghost.visible=false;ghost.raycast=()=>{};root.add(ghost);
  const maps={};let cur=null;
  async function loadMap(name){if(maps[name])return maps[name];
    const [top0,lab]=await Promise.all([buf(`derm_${name}_top.wasm`,Uint8Array),fetch(BASE+`derm_${name}_lab.json`+VER).then(r=>r.json())]);
    /* display copy of the root labels: the neutral groin takes them from its edge (gnr), islands under 100 vertices are refilled from the
       skin around them, then the same smoothed field as the nerves (precomputed border triangles of the source are no longer used:
       their outlines were jagged near the groin and drew a heavy line) */
    const pk=PRE?(name==='std'?1:name==='eb'?2:0):0;let top,isl=0,rnd={precomputed:true};
    if(pk)top=PRE.slice(pk*nB,(pk+1)*nB);
    else{top=Uint8Array.from(top0);for(let v=0;v<nB;v++)if(GR.G[v])top[v]=top0[GR.gnr[v]];isl=clearIslands(nB,deg,adj,top,100);rnd=roundLabels(nB,deg,adj,pos,top,{sigma:10});}
    const DF=territoryFieldGeo(nB,deg,adj,pos,idx,att0,top,pk?{frac:PRE.subarray((pk+2)*nB,(pk+3)*nB)}:{}),DV=DF.win,XP=xPairs(nB,deg,adj,DV,XC);
    const dtr=new Int32Array(nT).fill(-1),DBL=[],DBW=[];
    for(let t=0;t<nT;t++){const r=fieldTri(DF,idx[t*3],idx[t*3+1],idx[t*3+2]);if(!r)continue;dtr[t]=DBL.length/3;DBL.push(...r.l);for(const x of r.w)DBW.push(Math.min(1,Math.max(0,x)));}
    /* triangles with their own three corners: dermatome-border triangles (DBL, DBW) and nerve-border triangles (NBL, NBW) */
    const T=[];for(let t=0;t<nT;t++)if(dtr[t]>=0||ntr[t]>=0)T.push(t);
    const m2=T.length,n=nB+3*m2,PMk=new Float32Array(n*3),PMk2=new Float32Array(n*3),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Uint8Array(n*3),W=new Float32Array(n*3),NL=new Uint8Array(n*3),NW=new Float32Array(n*3),XA=new Uint8Array(n*2),OLk=new Float32Array(n*4),I=new Uint32Array(idx);
    P.set(pos);N.set(nrm);PMk.set(PM);PMk2.set(PM2);XA.set(XP);OLk.set(OL);for(let i=0;i<nB;i++){C[i*3]=C[i*3+1]=C[i*3+2]=DV[i];W[i*3]=1;NL[i*3]=NL[i*3+1]=NL[i*3+2]=NVS[i];NW[i*3]=1;}
    for(let q=0;q<m2;q++){const t=T[q],j=dtr[t],r=ntr[t];for(let k=0;k<3;k++){const v=idx[t*3+k],u=nB+3*q+k,o=u*3;P[o]=pos[v*3];P[o+1]=pos[v*3+1];P[o+2]=pos[v*3+2];N[o]=nrm[v*3];N[o+1]=nrm[v*3+1];N[o+2]=nrm[v*3+2];
      PMk[o]=PM[v*3];PMk[o+1]=PM[v*3+1];PMk[o+2]=PM[v*3+2];PMk2[o]=PM2[v*3];PMk2[o+1]=PM2[v*3+1];PMk2[o+2]=PM2[v*3+2];XA[u*2]=XP[v*2];XA[u*2+1]=XP[v*2+1];for(let c=0;c<4;c++)OLk[u*4+c]=OL[v*4+c];
      if(j>=0){C[o]=DBL[j*3];C[o+1]=DBL[j*3+1];C[o+2]=DBL[j*3+2];W[o]=DBW[j*9+k*3];W[o+1]=DBW[j*9+k*3+1];W[o+2]=DBW[j*9+k*3+2];}else{C[o]=C[o+1]=C[o+2]=DV[v];W[o]=1;}
      if(r>=0){NL[o]=NBL[r*3];NL[o+1]=NBL[r*3+1];NL[o+2]=NBL[r*3+2];NW[o]=NBW[r*9+k*3];NW[o+1]=NBW[r*9+k*3+1];NW[o+2]=NBW[r*9+k*3+2];}else{NL[o]=NL[o+1]=NL[o+2]=NVS[idx[t*3]];NW[o]=1;}
      I[t*3+k]=u;}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));
    g.setAttribute('aCls',new THREE.BufferAttribute(C,3,false));g.setAttribute('aNl',new THREE.BufferAttribute(NL,3,false));g.setAttribute('aNw',new THREE.BufferAttribute(NW,3));g.setAttribute('aXp',new THREE.BufferAttribute(XA,2,false));g.setAttribute('aOl',new THREE.BufferAttribute(OLk,4));g.setAttribute('aPm',new THREE.BufferAttribute(PMk,3));g.setAttribute('aPm2',new THREE.BufferAttribute(PMk2,3));g.setAttribute('aW',new THREE.BufferAttribute(W,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();g.computeBoundingBox();
    const byN={};for(let i=0;i<nB;i++){const c=DV[i],nv=att[i*4];if(!nv)continue;const o=byN[c]||(byN[c]={t:0});o[nv]=(o[nv]||0)+1;o.t++;}
    const nerves={};for(const c in byN){const o=byN[c];nerves[c]=Object.keys(o).filter(k=>k!=='t'&&o[k]/o.t>=0.05).sort((a,b)=>o[b]-o[a]).map(Number);}
    const xn=new Set();for(let v=0;v<nB;v++)if(DV[v]===XC){xn.add(XP[v*2]);xn.add(XP[v*2+1]);}xn.delete(XC);
    return maps[name]={g,top:DV,lab,C,W,nerves,xn,islands:isl,round:rnd};}
  const api={mesh,ghost,att,nB,idx,pos,nrm,U,groin:GR,round:{nerve:NR},
    async setMap(name){const m=await loadMap(name);cur=m;mesh.geometry=m.g;ghost.geometry=m.g;api.round[name]=m.round;api.map=name;api.lab=m.lab;api.nerves=m.nerves;api.xn=m.xn;return m;},
    paint(colors,sel,part){for(let i=0;i<64;i++){const c=colors[i];pal[i*4+3]=part&&part[i]?128:255;if(!c)continue;let r=parseInt(c.slice(1,3),16)/255,g=parseInt(c.slice(3,5),16)/255,b=parseInt(c.slice(5,7),16)/255;
        if(sel!=null&&sel!==i){const y=(r+g+b)/3;r=y*0.45+0.16;g=y*0.45+0.17;b=y*0.45+0.21;}
        pal[i*4]=Math.round(r*255);pal[i*4+1]=Math.round(g*255);pal[i*4+2]=Math.round(b*255);}tex.needsUpdate=true;},
    hit(h){/* intersection -> {cls, second, margin, base vertex} */
      const f=h.face,A=mesh.geometry.attributes,p=mesh.worldToLocal(h.point.clone()),a=new THREE.Vector3().fromBufferAttribute(A.position,f.a),b=new THREE.Vector3().fromBufferAttribute(A.position,f.b),c=new THREE.Vector3().fromBufferAttribute(A.position,f.c),bc=new THREE.Vector3();
      THREE.Triangle.getBarycoord(p,a,b,c,bc);const C=cur.C,W=cur.W,w=[0,0,0];
      for(let s=0;s<3;s++)w[s]=bc.x*W[f.a*3+s]+bc.y*W[f.b*3+s]+bc.z*W[f.c*3+s];
      const cl=[C[f.a*3],C[f.a*3+1],C[f.a*3+2]];let i1=0;for(let s=1;s<3;s++)if(w[s]>w[i1])i1=s;let i2=-1;for(let s=0;s<3;s++)if(s!==i1&&cl[s]!==cl[i1]&&(i2<0||w[s]>w[i2]))i2=s;
      const t=h.faceIndex,vs=[idx[t*3],idx[t*3+1],idx[t*3+2]],bb=[bc.x,bc.y,bc.z];let vb=vs[0];if(bb[1]>bb[0]&&bb[1]>=bb[2])vb=vs[1];else if(bb[2]>bb[0]&&bb[2]>bb[1])vb=vs[2];
      return {cls:cl[i1],second:i2<0?0:cl[i2],margin:i2<0?1:w[i1]-w[i2],v:vb,p};}};
  return api;}
