import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { createSkin } from './a3skin.js?v=105';
import { createRig, MOVES, GROUPS ,sonoo} from './a3move.js?v=73';
const BASE='media/model3d/';
const $=s=>document.querySelector(s);
const stage=$('#a3-stage'), panel=$('#a3-info'), legend=$('#a3-legend'), labelsEl=$('#a3-labels');
const Q=new URLSearchParams(location.search);const EMB=Q.get('embed')==='1';
if(Q.get('embed')==='1'){document.documentElement.classList.add('a3-embed');const st=document.createElement('style');st.textContent='.a3-embed body{background:#0A1B3D;margin:0;overflow:hidden}.a3-embed #site-header,.a3-embed header.top,.a3-embed nav.tabs,.a3-embed .cookie,.a3-embed .install,.a3-embed .pagehead,.a3-embed .a3-bar,.a3-embed .a3-side,.a3-embed .a3-help,.a3-embed .a3-source,.a3-embed .a3-credit,.a3-embed main>section:not(.a3-wrap),.a3-embed footer,.a3-embed .site-footer,.a3-embed #a3-labels{display:none!important}.a3-embed main,.a3-embed .a3-wrap,.a3-embed .a3-grid,.a3-embed .a3-stagebox{margin:0!important;padding:0!important;max-width:none!important;display:block!important}.a3-embed #a3-stage{height:100vh!important;min-height:0!important;border:0!important;border-radius:0!important}';document.head.appendChild(st);}
const SK={"V":"#E2B58F","C2":"#C99B6B","C3":"#0E6B3A","C4":"#58B56B","C5":"#1F8A4C","C6":"#9AD98A","C7":"#12806F","C8":"#C4EBB0","T1":"#6E4B14","T2":"#D9A235","T3":"#9C6B12","T4":"#F0C766","T5":"#B07D18","T6":"#F5D58A","T7":"#BE8B24","T8":"#F7DFA2","T9":"#C99A33","T10":"#FAE8B8","T11":"#D2A640","T12":"#FCF0CC","L1":"#14267F","L2":"#6C8FE8","L3":"#2B45A8","L4":"#A9C0F5","L5":"#4A6BD0","S1":"#C8402A","S2":"#F3A08A","S3":"#8E2A1C","S4-5":"#E8C1B6","X":"#CFC8BC"};
const MAPS={eb:{label:'Evidence-based',src:'Evidence-based map: drawn on the NORA² model after Lee MWL, McPhee RW, Stringer MD. An evidence-based approach to human dermatomes. Clin Anat 2008;21:363–373. Coloured areas are the most consistent tactile area of each root; the neutral tone marks the areas that paper leaves blank for major variability and overlap. Key sensory points: ISNCSCI, revised 2019.'},
 std:{label:'ASIA / ISNCSCI',src:'ASIA/ISNCSCI map: drawn on the NORA² model to the key sensory points and outlines of the International Standards for Neurological Classification of Spinal Cord Injury worksheet (ASIA and ISCoS, revised 2019). The worksheet does not chart the back of the trunk; those borders follow the vertebral levels.'}};
const DCOL={V:'#9AA7B8',C2:'#C9B6F2',C3:'#8E6CD9',C4:'#5567D8',C5:'#E5484D',C6:'#F58A1F',C7:'#F6CF2B',C8:'#7CB83F',T1:'#0E9F8E',T2:'#35C6E0',
 T3:'#2A7DE1',T4:'#9AD0F5',T5:'#3D4FB8',T6:'#35C6E0',T7:'#2A7DE1',T8:'#9AD0F5',T9:'#3D4FB8',T10:'#35C6E0',T11:'#2A7DE1',T12:'#9AD0F5',
 L1:'#F28BB3',L2:'#D43D78',L3:'#FF7A4D',L4:'#F6B92B',L5:'#9BCB5A',S1:'#1FA898',S2:'#5C6BD6',S3:'#A855C7',"S4-5":'#7A5A46',XI:'#8FA0B8',T:'#6FA8DC',DR:'#7D8AA3'};
const KEY={C2:'At least 1 cm lateral to the occipital protuberance',C3:'Supraclavicular fossa, in the midclavicular line',C4:'Over the acromioclavicular joint',C5:'Lateral side of the antecubital fossa',C6:'Dorsal surface of the proximal phalanx of the thumb',C7:'Dorsal surface of the proximal phalanx of the middle finger',C8:'Dorsal surface of the proximal phalanx of the little finger',T1:'Medial side of the antecubital fossa',T2:'Apex of the axilla',T3:'Third intercostal space, midclavicular line',T4:'Fourth intercostal space (nipple line)',T5:'Fifth intercostal space',T6:'Level of the xiphisternum',T7:'Seventh intercostal space',T8:'Eighth intercostal space',T9:'Ninth intercostal space',T10:'Level of the umbilicus',T11:'Eleventh intercostal space',T12:'Midpoint of the inguinal ligament',L1:'Midway between the T12 and L2 key points',L2:'Mid-anterior thigh',L3:'Medial femoral condyle',L4:'Medial malleolus',L5:'Dorsum of the foot at the third metatarsophalangeal joint',S1:'Lateral heel',S2:'Midline of the popliteal fossa',S3:'Ischial tuberosity',"S4-5":'Perianal area',V:'Trigeminal nerve (cranial nerve V), not a spinal dermatome'};
const JOINT={
 gh:['Shoulder (glenohumeral) joint',[['Suprascapular nerve','core','posterior capsule, 16/16 shoulders'],['Axillary nerve','core','posterior and inferior capsule, 16/16'],['Lateral pectoral nerve','frequent','anterior capsule; articular branch in 67% (29/43)'],['Subscapular nerves','variable','anterior capsule']],'Eckmann 2017; Nam 2016; Tran 2019; Laumonerie 2020'],
 ac:['Acromioclavicular joint',[['Suprascapular nerve','core','25/25'],['Lateral pectoral nerve','core','25/25'],['Supraclavicular nerves','frequent','']],'Aszmann 1996; Leurcharusmee 2021'],
 sc:['Sternoclavicular joint',[['Medial supraclavicular nerve','core','12/12'],['Lateral pectoral nerve','frequent','7/12']],'Emura 2025; Leurcharusmee 2021 found supraclavicular supply only'],
 clav:['Clavicle (bone)',[['Supraclavicular nerves','core','superior and anterior surfaces, whole length'],['Nerve to subclavius','core','inferior and posterior, medial two-thirds'],['Lateral pectoral nerve','core','inferior, lateral two-thirds']],'Leurcharusmee 2021'],
 elbow:['Elbow joint',[['Musculocutaneous nerve','core','anterior capsule, 10/13'],['Radial nerve','core','anterolateral and posterolateral capsule; nerve to anconeus 100%'],['Ulnar nerve','core','posteromedial capsule'],['Median nerve','variable','anterior capsule, minor'],['Medial and posterior antebrachial cutaneous nerves','frequent','epicondylar areas, 100% and 83%']],'Nourbakhsh 2016; De Kesel 2012; Laumonerie 2020; Arnold 2026'],
 wrist:['Wrist (radiocarpal) joint',[['Posterior interosseous nerve','core','14/14'],['Lateral antebrachial cutaneous nerve','core','14/14'],['Palmar cutaneous branch of median nerve','frequent','10/14'],['Superficial branch of radial nerve','variable','5/14'],['Deep branch of ulnar nerve','core','palmar intercarpal and carpometacarpal joints']],'Tran 2022; Fukumoto 1993; Van de Pol 2006'],
 druj:['Distal radioulnar joint',[['Anterior interosseous nerve','core','14/14'],['Posterior interosseous nerve','frequent','9/14']],'Tran 2022; Hohenberger 2017'],
 cmc1:['Thumb carpometacarpal joint',[['Superficial branch of radial nerve','core','58% to 100% by study'],['Thenar branch of median nerve','core','9/10; 47%'],['Deep (motor) branch of ulnar nerve','frequent','47%'],['Lateral antebrachial cutaneous nerve','frequent',''],['Palmar cutaneous branch of median nerve','frequent','']],'Tran 2024; Miki 2011; Lorea 2002'],
 mcp:['Metacarpophalangeal joints',[['Palmar digital nerves','core',''],['Dorsal digital nerves','core',''],['Deep branch of ulnar nerve','frequent','']],'Gandolfi 2021'],
 pip:['Proximal interphalangeal joints',[['Proper palmar digital nerves','core','one branch each side'],['Dorsal branches','variable','little finger only']],'Pastrana 2019; Gandolfi 2021'],
 dip:['Distal interphalangeal joints',[['Proper palmar digital nerves','core','no dorsal branches found']],'Gandolfi 2021'],
 hip:['Hip joint',[['Femoral nerve','core','anterior capsule'],['Obturator nerve','core','anterior capsule, inferomedial'],['Accessory obturator nerve','frequent','85% where the nerve exists'],['Nerve to quadratus femoris','core','posterior capsule, 15/18'],['Superior gluteal nerve','variable','6/18'],['Sciatic nerve','variable','1/16']],'Short 2018; Tomlinson 2021; Nagpal 2021; Birnbaum 1997'],
 knee:['Knee joint',[['Nerves to vastus medialis, intermedius and lateralis','core','anterior capsule'],['Superior and inferior genicular nerves','core','anterior capsule'],['Tibial nerve','core','whole posterior capsule'],['Posterior division of obturator nerve','frequent','superomedial posterior capsule'],['Common fibular nerve','frequent','lateral and superolateral'],['Infrapatellar branch of saphenous nerve','variable','']],'Tran 2018; Tran 2019; Fonkoué 2019; Roberts 2020 (12 to 13 nerves in all)'],
 patella:['Patella',[['Superomedial and superolateral patellar nerves','core',''],['Infrapatellar branch of saphenous nerve','frequent','histologically confirmed']],'Maralcan 2005; Suresh 2025'],
 dfem:['Distal femur (bone)',[['Periosteal nerves entering the nutrient foramina','core','71.1% of anterior foramina in the medial half; from the nerves to vastus intermedius and the genicular nerves']],'Tran 2025'],
 ptfj:['Proximal tibiofibular joint',[['Common fibular nerve, articular branch','core','']],'de Sèze 2005'],
 ankle:['Ankle joint',[['Deep fibular nerve','core','anterior'],['Saphenous nerve','core','anterior and medial'],['Tibial nerve','core','medial and posterior'],['Sural nerve','core','lateral'],['Superficial fibular nerve','variable','highly variable']],'Han 2021; Hohenberger 2025'],
 mmal:['Medial malleolus (periosteum)',[['Saphenous nerve','core','5/5 limbs, histology']],'Clendenen 2013'],
 sinus:['Sinus tarsi',[['Deep fibular nerve, lateral terminal branch','core','']],'Rab 2001'],
 sij:['Sacroiliac joint',[['Posterior sacral network: L5 posterior ramus and sacral lateral branches','core','L5 in all specimens'],['L4 posterior ramus','frequent','68.75%'],['L5 anterior ramus','core','anterior joint, 80%'],['L4 anterior ramus','variable','10%']],'Zhu 2021; Roberts 2014; Cox 2017'],
 cfacet:['Cervical facet joints',[['Medial branches of posterior rami','core',''],['Direct branches from the posterior root region','variable','']],'Büsken 2022'],
 tfacet:['Thoracic facet joints',[['Posterior ramus, articular branches','core','origin varies side to side']],'Joshi 2019']};
const DIG=['','thumb','index finger','middle finger','ring finger','little finger'],TOE=['','great toe','second toe','third toe','fourth toe','little toe'],PH=['','proximal phalanx','middle phalanx','distal phalanx (tip)'];
let RIG=null,ROOT=null;let SKIN,MAP=MAPS[Q.get('map')]?Q.get('map'):'eb';let M,scene,camera,renderer,controls,skin,mus,bone,joints=[],mode=Q.get('mode')||'derm',sel=null,att,autoRot=Q.get('spin')!=='0'&&!Q.get('view');
let showOv=Q.get('ov')==='1';let HID=new Set(),HIST=[],PEEL=0,DIS=false,LAYER=null,NL=1,FIDX=null; /* dissection: muscles lifted away, depth layers removed */
const WHITE=new THREE.Color('#ffffff');const ray=new THREE.Raycaster(), col=new THREE.Color(), col2=new THREE.Color();
async function buf(n,T){const r=await fetch(BASE+n+'?v=34');return new T(await r.arrayBuffer());}
/* Fibre tracks (NORA-014). The stored track angle is where each fibre leaves its origin; for a narrow tendinous origin almost every
   fibre leaves from the same side, so the angle barely changes across the belly. Re-spread it per muscle by rank (a monotonic remap of
   the circle, so it stays constant along every fibre), then give each vertex the gradient of cos and sin of the angle: the shader
   rebuilds them as c_i + G_i·(p - p_i) blended across the triangle, which removes the kinks of plain linear interpolation. */
function tracks(P,I,pid,ps,fd){const n=pid.length,out=new Float32Array(n*4),ax=new Float32Array(n*4),mr=new Float32Array(n*2),qp=new Float32Array(n*3),by={};
  /* NORA-015 round 6 fibre id. Lines are drawn per pixel along iso-values of the angle around each muscle's own line of pull (origin
     end → insertion end, taken from the track arc length in mus_ps). That angle is computed analytically in the shader from the rest
     position, so it is smooth inside every triangle (no kinks, no stray peaks that drew nested "wood-grain" loops). Its poles lie on the
     line of pull (inside a fusiform belly, or at the attachments of a flat muscle), where lines converge as real fibres do, and are faded.
     Spacing is evened out by an area-weighted CDF per muscle (texture row), so a flat muscle is not left with all its lines in one band. */
  for(let i=0;i<n;i++){(by[pid[i]]||(by[pid[i]]=[])).push(i);out[i*4+2]=ps[i*4+2];out[i*4+3]=ps[i*4+3];}
  const va=new Float32Array(n);for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2];
    const ar=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/6;va[a]+=ar;va[b]+=ar;va[c]+=ar;}
  const W=256,keys=Object.keys(by),cdf=new Uint8Array(W*keys.length*4);let row=0;
  const cov=(v,f)=>{const M=[0,0,0],S=[0,0,0,0,0,0];let W0=0;for(const i of v){if(f&&!f(i))continue;const w=va[i];W0+=w;for(let q=0;q<3;q++)M[q]+=P[i*3+q]*w;}if(W0<=0)return null;for(let q=0;q<3;q++)M[q]/=W0;
      for(const i of v){if(f&&!f(i))continue;const w=va[i],x=P[i*3]-M[0],y=P[i*3+1]-M[1],z=P[i*3+2]-M[2];S[0]+=w*x*x;S[1]+=w*x*y;S[2]+=w*x*z;S[3]+=w*y*y;S[4]+=w*y*z;S[5]+=w*z*z;}for(let q=0;q<6;q++)S[q]/=W0;return {M,S};};
  const eig=S=>{let e=[1,0.37,0.21];for(let it=0;it<50;it++){const b=[S[0]*e[0]+S[1]*e[1]+S[2]*e[2],S[1]*e[0]+S[3]*e[1]+S[4]*e[2],S[2]*e[0]+S[4]*e[1]+S[5]*e[2]];const l=Math.hypot(b[0],b[1],b[2])||1;e=[b[0]/l,b[1]/l,b[2]/l];}
      return {e,l:S[0]*e[0]*e[0]+S[3]*e[1]*e[1]+S[5]*e[2]*e[2]+2*(S[1]*e[0]*e[1]+S[2]*e[0]*e[2]+S[4]*e[1]*e[2])};};
  const defl=(S,E)=>{const D=S.slice(),e=E.e,l=E.l;D[0]-=l*e[0]*e[0];D[1]-=l*e[0]*e[1];D[2]-=l*e[0]*e[2];D[3]-=l*e[1]*e[1];D[4]-=l*e[1]*e[2];D[5]-=l*e[2]*e[2];return D;};
  for(const k of keys){const v=by[k],m=v.length;const all=cov(v),C=all?all.M:[0,0,0];
    /* line of pull = dominant fibre direction (structure tensor of mus_fd, sign-free); the two ends are the 15% of surface area
       furthest along it each way */
    let a=[0,0,1];if(fd){const S=[0,0,0,0,0,0];for(const i of v){const w=va[i],x=fd[i*4]/127,y=fd[i*4+1]/127,z=fd[i*4+2]/127;S[0]+=w*x*x;S[1]+=w*x*y;S[2]+=w*x*z;S[3]+=w*y*y;S[4]+=w*y*z;S[5]+=w*z*z;}a=eig(S).e;}
    else if(all)a=eig(all.S).e;
    const pr=new Float64Array(m);for(let q=0;q<m;q++){const i=v[q];pr[q]=(P[i*3]-C[0])*a[0]+(P[i*3+1]-C[1])*a[1]+(P[i*3+2]-C[2])*a[2];}
    const op=Array.from({length:m},(_,q)=>q).sort((x,y)=>pr[x]-pr[y]);let tw=0;for(const i of v)tw+=va[i];
    const lo=new Set(),hi=new Set();{let c=0;for(const q of op){if(c>0.15*tw)break;lo.add(v[q]);c+=va[v[q]];}c=0;for(let z=m-1;z>=0;z--){const q=op[z];if(c>0.15*tw)break;hi.add(v[q]);c+=va[v[q]];}}
    const Lo=cov(v,i=>lo.has(i)),Hi=cov(v,i=>hi.has(i));let Q=Lo?Lo.M:C,cls='line';
    if(Lo&&Hi){a=[Hi.M[0]-Lo.M[0],Hi.M[1]-Lo.M[1],Hi.M[2]-Lo.M[2]];
      const Ea=eig(all.S),l2=eig(defl(all.S,Ea)).l,l3=Math.max(0,all.S[0]+all.S[3]+all.S[5]-Ea.l-l2),flat=l3<0.3*l2;
      const El=eig(Lo.S),Eh=eig(Hi.S);
      const fan=(Eb,broad,narrow)=>{const ax=[narrow[0]-broad[0],narrow[1]-broad[1],narrow[2]-broad[2]];const c=[ax[1]*Eb.e[2]-ax[2]*Eb.e[1],ax[2]*Eb.e[0]-ax[0]*Eb.e[2],ax[0]*Eb.e[1]-ax[1]*Eb.e[0]];const cl=Math.hypot(c[0],c[1],c[2]);if(cl<1e-6)return false;a=[c[0]/cl,c[1]/cl,c[2]/cl];Q=narrow;return true;};
      if(flat&&El.l>4*Eh.l&&fan(El,Lo.M,Hi.M))cls='fan';else if(flat&&Eh.l>4*El.l&&fan(Eh,Hi.M,Lo.M))cls='fan';
      /* broad sheets whose two attachments are about equally wide (external oblique, the parts of trapezius, latissimus, serratus):
         fibres run roughly parallel, so the id is the distance across the sheet (no poles at all) */
      else if(flat){const ax=[Hi.M[0]-Lo.M[0],Hi.M[1]-Lo.M[1],Hi.M[2]-Lo.M[2]],axl=Math.hypot(ax[0],ax[1],ax[2])||1;const u0=[ax[0]/axl,ax[1]/axl,ax[2]/axl];
        const D=defl(all.S,Ea),E2=eig(D).e;let b=E2;const dp=b[0]*u0[0]+b[1]*u0[1]+b[2]*u0[2];b=[b[0]-dp*u0[0],b[1]-dp*u0[1],b[2]-dp*u0[2]];const bl=Math.hypot(b[0],b[1],b[2]);
        if(bl>0.3){a=[b[0]/bl,b[1]/bl,b[2]/bl];cls='sheet';}}
      if(/trkdbg/.test(location.search))(window.__trk||(window.__trk={}))[k]={cls,lo:+Math.sqrt(El.l).toFixed(1),hi:+Math.sqrt(Eh.l).toFixed(1),l2:+Math.sqrt(l2).toFixed(1),l3:+Math.sqrt(l3).toFixed(1),L:Lo.M.map(Math.round),H:Hi.M.map(Math.round)};}
    let al=Math.hypot(a[0],a[1],a[2]);if(al<1e-9){a=[0,0,1];al=1;}a=[a[0]/al,a[1]/al,a[2]/al];
    /* same frame as the shader: e1 = normalize(a × r), e2 = a × e1 */
    const r=Math.abs(a[2])<0.9?[0,0,1]:[1,0,0];let e1=[a[1]*r[2]-a[2]*r[1],a[2]*r[0]-a[0]*r[2],a[0]*r[1]-a[1]*r[0]];const l1=Math.hypot(e1[0],e1[1],e1[2]);e1=[e1[0]/l1,e1[1]/l1,e1[2]/l1];
    const e2=[a[1]*e1[2]-a[2]*e1[1],a[2]*e1[0]-a[0]*e1[2],a[0]*e1[1]-a[1]*e1[0]];
    if(cls==='sheet'){let mn=1e9,mx=-1e9;const pr2=new Float64Array(m);for(let q=0;q<m;q++){const i=v[q];pr2[q]=(P[i*3]-C[0])*a[0]+(P[i*3+1]-C[1])*a[1]+(P[i*3+2]-C[2])*a[2];if(pr2[q]<mn)mn=pr2[q];if(pr2[q]>mx)mx=pr2[q];}
      const wd=Math.max(1,mx-mn),Qs=[C[0]+a[0]*mn,C[1]+a[1]*mn,C[2]+a[2]*mn];const u=new Float64Array(m);for(let q=0;q<m;q++)u[q]=Math.min(1,Math.max(0,(pr2[q]-mn)/wd));
      const ou=Array.from({length:m},(_,q)=>q).sort((x,y)=>u[x]-u[y]);let cum=0,ptr=0,tot=0;for(const i of v)tot+=va[i];tot=tot||1;
      for(let jx=0;jx<W;jx++){const uj=jx/(W-1);while(ptr<m&&u[ou[ptr]]<uj){cum+=va[v[ou[ptr]]];ptr++;}let c=0.5*(cum/tot)+0.5*uj;if(jx===W-1)c=1;const v16=Math.min(65535,Math.round(c*65535)),o=(row*W+jx)*4;cdf[o]=v16>>8;cdf[o+1]=v16&255;cdf[o+2]=0;cdf[o+3]=255;}
      for(const i of v){ax[i*4]=a[0];ax[i*4+1]=a[1];ax[i*4+2]=a[2];ax[i*4+3]=0;mr[i*2]=row;mr[i*2+1]=-wd;qp[i*3]=Qs[0];qp[i*3+1]=Qs[1];qp[i*3+2]=Qs[2];}
      row++;continue;}
    const th=new Float64Array(m),rho=new Float64Array(m);let wR=0,wA=0;
    for(let q=0;q<m;q++){const i=v[q],d0=P[i*3]-Q[0],d1=P[i*3+1]-Q[1],d2=P[i*3+2]-Q[2],x=d0*e1[0]+d1*e1[1]+d2*e1[2],y=d0*e2[0]+d1*e2[1]+d2*e2[2];th[q]=Math.atan2(y,x);rho[q]=Math.hypot(x,y);wR+=rho[q]*va[i];wA+=va[i];}
    const ord=Array.from({length:m},(_,q)=>q).sort((p,q)=>th[p]-th[q]);let g=-1,gi=0;for(let q=0;q<m;q++){const d=q+1<m?th[ord[q+1]]-th[ord[q]]:th[ord[0]]+6.283185-th[ord[q]];if(d>g){g=d;gi=q;}}
    const seam=th[ord[gi]]+g*0.5;
    const u=new Float64Array(m);for(let q=0;q<m;q++){let x=(th[q]-seam)/6.283185;x-=Math.floor(x);u[q]=x;}
    const ou=Array.from({length:m},(_,q)=>q).sort((p,q)=>u[p]-u[q]);let cum=0,ptr=0;const tot=wA||1;
    for(let jx=0;jx<W;jx++){const uj=jx/(W-1);while(ptr<m&&u[ou[ptr]]<uj){cum+=va[v[ou[ptr]]];ptr++;}let c=cum/tot;if(jx===W-1)c=1;
      const v16=Math.min(65535,Math.round(c*65535)),o=(row*W+jx)*4;cdf[o]=v16>>8;cdf[o+1]=v16&255;cdf[o+2]=0;cdf[o+3]=255;}
    const mR=wA>0?wR/wA:1;
    for(const i of v){ax[i*4]=a[0];ax[i*4+1]=a[1];ax[i*4+2]=a[2];ax[i*4+3]=seam;mr[i*2]=row;mr[i*2+1]=mR;qp[i*3]=Q[0];qp[i*3+1]=Q[1];qp[i*3+2]=Q[2];}
    row++;}
  return {ps:out,ax,mr,qp,cdf,W,rows:keys.length};}
const NERVEC={'Superficial branch of radial nerve':'#F58A1F','Posterior cutaneous nerve of forearm (radial nerve)':'#F6B73C','Posterior cutaneous nerve of arm (radial nerve)':'#EFC94C','Inferior lateral cutaneous nerve of arm (radial nerve)':'#E9A23B','Median nerve':'#E5484D','Ulnar nerve':'#3E7BFA','Lateral cutaneous nerve of forearm (musculocutaneous nerve)':'#2FB67C','Medial cutaneous nerve of forearm':'#9B6BF2','Medial cutaneous nerve of arm':'#C084FC','Intercostobrachial nerve (T2)':'#35C6E0','Superior lateral cutaneous nerve of arm (axillary nerve)':'#F06292','Supraclavicular nerves (C3, C4)':'#5567D8','Transverse cervical nerve (C2, C3)':'#8E6CD9','Lesser occipital and great auricular nerves (C2, C3)':'#C9B6F2'};
function nervePalette(n){const a=[];for(let i=0;i<n;i++){const c=new THREE.Color().setHSL((i*0.61803)%1,0.62,0.56);a.push('#'+c.getHexString());}return a;}
let NCOL;
function geom(pos,idx){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();return g;}
function paintSkin(){SKIN.paint(M.DN.map(n=>n?SK[n]:null),sel&&sel.kind==='skin'?sel.id:null);SKIN.U.uSoft.value=showOv?0.42:0;}
function paintMus(){const pid=mus.userData.pid,c=mus.geometry.attributes.color.array,mv=sel&&sel.kind==='move';
  for(let i=0;i<pid.length;i++){const p=pid[i],r=M.mrow[p];
    if(mv){col.set(sel.pids.has(p)?'#D9352B':RIG.assist.has(p)?'#CF8173':'#86594F');}
    else{col.set(r<0?'#8A6F6F':DCOL[M.MT[r][0]]||'#B56A6A');if(sel&&sel.kind==='mus'&&r!==sel.row){const g=(col.r+col.g+col.b)/3;col.setRGB(g*0.5+0.14,g*0.5+0.13,g*0.5+0.15);}}
    c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b;} mus.geometry.attributes.color.needsUpdate=true;}
let BCOL=null;
function paintBone(){const a=bone.userData.att,c=bone.geometry.attributes.color.array,on=mode==='bone';for(let i=0;i<a.length;i++){col.set(on?M.BT[a[i]][2]:BCOL&&BCOL.has(bone.userData.pid[i])?BCOL.get(bone.userData.pid[i]):EMB?'#DDD0B7':'#CFC6B4');if(on&&sel&&sel.kind==='bone'&&a[i]!==sel.id){const g=(col.r+col.g+col.b)/3;col.setRGB(g*0.5+0.16,g*0.5+0.16,g*0.5+0.18);}c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b;}bone.geometry.attributes.color.needsUpdate=true;}
function setMode(m){mode=m;sel=null;if(RIG){RIG.stop();markMove(null);clearMove();}const mv=$('#a3-moves');if(mv)mv.style.display=m==='myo'?'':'none';const db=$('#a3-dis');if(db)db.style.display=m==='myo'?'':'none';const dh=$('#a3-dhelp');if(dh)dh.style.display=m==='myo'?'':'none';
  document.querySelectorAll('[data-a3mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a3mode===m));
  skin.visible=(m==='derm'||m==='nerve'); mus.visible=(m==='myo'); bone.visible=(m==='myo'||m==='bone'); joints.forEach(j=>j.visible=(m==='bone'));
  paintBone();
  if(skin.visible)paintSkin(); if(mus.visible)paintMus(); drawLegend(); buildLabels(); info(null); showSrc();}
function showSrc(){const el=$('#a3-source'),mb=$('#a3-maps');if(mb)mb.style.display=mode==='derm'?'':'none';if(el)el.textContent=mode==='derm'?MAPS[MAP].src:'';}
async function setMap(k){if(!MAPS[k])return;MAP=k;document.querySelectorAll('[data-a3map]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a3map===k));$('#a3-source').textContent='Loading map…';await SKIN.setMap(k);sel=null;paintSkin();drawLegend();buildLabels();info(null);showSrc();}
function chip(t,c){return `<span class="a3-chip" style="--c:${c}">${t}</span>`;}
function drawLegend(){let h='';
  if(mode==='derm')h=M.DN.slice(1).filter(n=>n!=='X').map(n=>chip(n==='V'?'CN V':n,SK[n])).join('')+(MAP==='eb'?chip(trx('Variable, overlapping'),'repeating-linear-gradient(135deg,#9AA6BC 0 2px,#E9DCCB 2px 4px)'):'');
  else if(mode==='myo')h=['C4','C5','C6','C7','C8','T1','L2','L3','L4','L5','S1','S2'].map(n=>chip(n,DCOL[n])).join('')+chip(trx('Accessory (XI)'),DCOL.XI)+chip(trx('Intercostal, segmental'),DCOL.T)+chip(trx('Posterior rami'),DCOL.DR);
  else if(mode==='bone')h=M.BT.slice(1).map(t=>chip(t[0],t[2])).join('')+chip(trx('White marker: joint with reviewed nerve supply'),'#ffffff');
  else h='<span class="a3-hint">'+trx('Each colour is one cutaneous nerve. Select the skin to name it.')+'</span>';
  legend.innerHTML=h;}
function where(v){const b7=att[v*4+1],b8=att[v*4+2],reg=M.REG[b7&15],side=(b7>>4&1)?'Left':'Right',pal=b7>>5&1,pl=b7>>6&1,r=b8&7,ph=b8>>3&3;
  if(reg==='digit')return `${side} ${DIG[r]}, ${PH[ph]}, ${pal?'palmar':'dorsal'} surface`;
  if(reg==='hand')return `${side} hand, ${pal?'palm':'dorsum'}${r?', in line with the '+DIG[r]:''}`;
  if(reg==='toe')return `${side} ${TOE[r]}, ${pl?'plantar':'dorsal'} surface`;
  if(reg==='foot')return `${side} foot, ${pl?'sole':'dorsum or border'}`;
  if(reg==='head'||reg==='neck'||reg==='trunk')return reg[0].toUpperCase()+reg.slice(1)+', '+side.toLowerCase()+' side';
  return `${side} ${({arm:'upper arm',forearm:'forearm',thigh:'thigh',leg:'leg'})[reg]}`;}
function extra(v){const b7=att[v*4+1],b8=att[v*4+2],reg=M.REG[b7&15],r=b8&7;
  if(reg==='digit'&&r===2)return 'Published maps place the index finger in C6 or C7. Treat it as shared between the two.';
  if(reg==='digit'&&r===4)return 'The ring finger is shared: C7 and C8 by root, median and ulnar nerves by nerve, split along its midline.';
  if(reg==='digit'&&r===1)return 'The dorsal surface of the proximal phalanx is the C6 key sensory point.';
  if(reg==='toe'&&r===4)return 'The fourth toe lies on the L5 and S1 border.';return '';}
function info(h){
  if(!h){panel.innerHTML=`<p class="a3-hint">${trx(({derm:'Select any point on the skin to see its spinal root (dermatome) and the nerve that supplies it.',nerve:'Select any point on the skin to see the cutaneous nerve and the root level.',myo:DIS?'Tap a muscle to lift it away and see what lies beneath. Its root supply, nerve and action appear here.':'Select a muscle to see its root supply, nerve and action.',bone:'Bones are coloured by the nerve that supplies them. Select any bone for the nerve and its roots, or a white marker for the full nerve supply of that joint.'})[mode])}</p>`;return;}
  panel.innerHTML=h;}
function skinInfo(h){const v=h.v,d=M.DN[h.cls],d2=h.second?M.DN[h.second]:'',ni=att[v*4],n=M.NN[ni];
  if(d==='X'){info(`<p class="a3-where">${where(v)}</p><h3>${chip('Variable, overlapping',SK.X)}</h3><p class="a3-ov">No single root supplies this skin consistently. The evidence-based map leaves it blank because overlap and variation between people are the rule here${d2&&d2!=='X'?'; the nearest consistent area is '+chip(d2,SK[d2]):''}.</p><h3>${chip(n,NCOL[ni])}</h3><p class="a3-ov"><small>nerve that carries sensation from this spot</small></p><p class="a3-note">Switch to the ASIA / ISNCSCI map to see the conventional root label for this area.</p><p class="a3-src">Lee, McPhee, Stringer. Clin Anat 2008;21:363–373.</p>`);return;}
  const nm=x=>x==='V'?'Trigeminal nerve (cranial nerve V)':x; const ex=extra(v);
  info(`<p class="a3-where">${where(v)}</p>
  <h3>${chip(nm(d),SK[d])} <small>dermatome</small></h3>
  ${d2&&h.margin<0.45?`<p class="a3-ov">Border zone with ${chip(nm(d2),SK[d2])}. Adjacent dermatomes share skin, so a single root block or lesion rarely leaves this area numb.</p>`:`<p class="a3-ov">Core zone of ${nm(d)}.</p>`}
  <p><b>Key sensory point:</b> ${KEY[d]||''}</p>
  <h3>${chip(n,NCOL[ni])}</h3><p class="a3-ov"><small>nerve that carries sensation from this spot</small></p>
  ${(SKIN.nerves[h.cls]||[]).length>1?`<p><b>Nerves that carry ${nm(d)} fibres to the skin:</b></p><ul class="a3-nl">${SKIN.nerves[h.cls].map(k=>`<li>${M.NN[k]}</li>`).join('')}</ul>`:''}
  ${ex?`<p class="a3-note">${ex}</p>`:''}
  <p class="a3-src">${MAP==='eb'?'Dermatome: Lee, McPhee, Stringer. Clin Anat 2008;21:363–373.':'Dermatome: ISNCSCI worksheet, ASIA and ISCoS, revised 2019.'} Nerve fields are typical; they vary between people (Keplinger 2018).</p>`);}
function musInfo(p,rm){const r=M.mrow[p],name=M.muscles[p];const t=r<0?null:M.MT[r];
  info(`<p class="a3-where">${name[0].toUpperCase()+name.slice(1)}</p>${rm?'<p class="a3-rm">'+trx('Lifted away. Tap the muscle beneath it, or put it back.')+'</p>':''}`+(t?`<h3>${chip(t[0]==='XI'?'Accessory nerve':t[0]==='T'?'Thoracic, segmental':t[0]==='DR'?'Segmental':t[0],DCOL[t[0]])} <small>main root</small></h3>
  <p><b>All roots:</b> ${t[1]}</p><p><b>Nerve:</b> ${t[2]}</p><p><b>Action:</b> ${t[3]}</p>${sonoo(name)?`<p><b>EMG chart (Sonoo 2023):</b> ${sonoo(name)}</p>`:''}
  <p class="a3-src">${t[4]==='R'?'Root values from nerve root stimulation, lesion and EMG studies in the NORA² review (Schirmer 2011; Bell 2016; Furukawa 2021; Chiba 2015; Zhu 2015; Hashimoto 2024) and the international key muscles.':'Standard anatomical root values. Not yet checked against primary studies in the NORA² review.'} Every muscle receives more than one root.${sonoo(name)?' EMG chart: Sonoo M. J Neurol Neurosurg Psychiatry 2023;94:643–648.':''}</p>`:'<p>Root supply not classified.</p>'));}
function jointInfo(k){const j=JOINT[k];info(`<p class="a3-where">${j[0]}</p><table class="a3-t">${j[1].map(r=>`<tr><td><span class="a3-lv a3-${r[1]}">${r[1]}</span></td><td><b>${r[0]}</b>${r[2]?'<br><small>'+r[2]+'</small>':''}</td></tr>`).join('')}</table><p class="a3-src">${j[2]}</p>`);}
function boneInfo(p,vi){const n=M.bones[p],t=M.BT[bone.userData.att[vi]];info(`<p class="a3-where">${n[0].toUpperCase()+n.slice(1)}</p>`+(t[1]?`<h3>${chip(t[0],t[2])}</h3><p><b>Roots:</b> ${t[1]}</p><p><b>Bone territory of this nerve:</b> ${t[3]}.</p><p class="a3-ov">Periosteum also receives fibres from the nerves to the attached muscles and, where the bone is subcutaneous, from the overlying cutaneous nerve, so territories overlap at their borders.</p><p class="a3-src">Standard osteotome chart used in regional anaesthesia. Human dissection evidence for bone shafts is limited (Ivanusic 2007; Tran 2025; Sonawane 2026). Select a white marker for the reviewed nerve supply of each joint.</p>`:'<p>Not assigned.</p>'));}
function pick(ev){const r=renderer.domElement.getBoundingClientRect();const p=new THREE.Vector2(((ev.clientX-r.left)/r.width)*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(p,camera);
  if(mode==='bone'){const hj=ray.intersectObjects(joints)[0];if(hj){sel={kind:'joint'};paintBone();joints.forEach(j=>j.material.opacity=j===hj.object?0.95:0.45);jointInfo(hj.object.userData.k);return;}
    const hb=ray.intersectObject(bone)[0];if(hb){sel={kind:'bone',id:bone.userData.att[hb.face.a]};joints.forEach(j=>j.material.opacity=0.6);paintBone();boneInfo(bone.userData.pid[hb.face.a],hb.face.a);}else{sel=null;paintBone();info(null);}return;}
  if(mode==='myo'){if(RIG&&RIG.active()){RIG.stop();markMove(null);clearMove();sel=null;paintMus();info(null);return;}const h=ray.intersectObject(mus)[0];if(!h){sel=null;paintMus();info(null);return;}const p=mus.userData.pid[h.face.a];
    if(DIS){HID.add(p);HIST.push(p);sel=null;paintMus();applyDis();musInfo(p,1);return;}
    sel={kind:'mus',row:M.mrow[p]};paintMus();musInfo(p);return;}
  const h=ray.intersectObject(skin)[0];if(!h){sel=null;paintSkin();info(null);return;}
  const hi=SKIN.hit(h);sel={kind:'skin',id:hi.cls};paintSkin();skinInfo(hi);}

function applyDis(){if(!mus||!FIDX)return;const ia=mus.geometry.index,a=ia.array,P=mus.userData.pid,off=new Uint8Array(M.muscles.length);let n=0;
  if(!HID.size&&!PEEL){a.set(FIDX);n=FIDX.length;}
  else{for(let i=0;i<off.length;i++)off[i]=(HID.has(i)||(LAYER&&LAYER[i]<=PEEL))?1:0;for(let t=0;t<FIDX.length;t+=3){if(off[P[FIDX[t]]])continue;a[n]=FIDX[t];a[n+1]=FIDX[t+1];a[n+2]=FIDX[t+2];n+=3;}}
  ia.needsUpdate=true;mus.geometry.setDrawRange(0,n);drawDis();}
function resetDis(){if(!HID.size&&!PEEL&&!DIS)return;HID.clear();HIST=[];PEEL=0;DIS=false;applyDis();}
function drawDis(){const el=$('#a3-dis');if(!el)return;const any=HID.size||PEEL;
  el.innerHTML='<span class="a3-maplab">'+trx('Dissect:')+'</span><button class="btn" id="a3-dtap" aria-pressed="'+DIS+'">'+trx('Tap a muscle to remove it')+'</button>'+
    (LAYER?'<span class="a3-maplab a3-dl">'+trx('Depth:')+'</span>'+Array.from({length:NL},(_,i)=>`<button class="btn" data-a3peel="${i}" aria-pressed="${i===PEEL}">${!i?trx('Surface'):i===NL-1?trx('Deepest'):trx('Layer')+' '+(i+1)}</button>`).join(''):'')+
    `<button class="btn" id="a3-dundo"${HID.size?'':' disabled'}>${trx('Put back last')}</button><button class="btn" id="a3-dall"${any?'':' disabled'}>${trx('Put everything back')}</button>`;
  const quiet=()=>{if(RIG&&RIG.active()){RIG.stop();markMove(null);clearMove();}autoRot=false;$('#a3-spin').setAttribute('aria-pressed','false');};
  $('#a3-dtap').onclick=()=>{DIS=!DIS;quiet();sel=null;paintMus();drawDis();info(null);};
  el.querySelectorAll('[data-a3peel]').forEach(b=>b.onclick=()=>{PEEL=+b.dataset.a3peel;quiet();sel=null;paintMus();applyDis();info(null);});
  $('#a3-dundo').onclick=()=>{const p=HIST.pop();if(p==null)return;HID.delete(p);sel=null;paintMus();applyDis();musInfo(p);};
  $('#a3-dall').onclick=()=>{HID.clear();HIST=[];PEEL=0;sel=null;paintMus();applyDis();info(null);};}
function markMove(id){document.querySelectorAll('[data-a3move]').forEach(b=>b.setAttribute('aria-pressed',!!id&&b.dataset.a3move===id));}
function trx(t){let l='en';try{l=JSON.parse(localStorage.getItem('nora2.lang'))||'en';}catch(e){}const i=['fr','es','de','it','tr','sv','ta'].indexOf(l),d=window.NORA_TEXT&&window.NORA_TEXT[t];return i>=0&&d&&d[i]?d[i]:t;}
let GRP=0;
function buildMoves(){const el=$('#a3-moves');if(!el)return;const cur=RIG&&RIG.active()?RIG.active().id:null;
  el.innerHTML='<div class="a3-gt"><span class="a3-maplab">'+trx('Movements:')+'</span>'+GROUPS.map((g,i)=>`<button class="btn a3-g" data-a3grp="${i}" aria-pressed="${i===GRP}">${trx(g[0])}</button>`).join('')+'</div><div class="a3-mv">'+
    GROUPS[GRP][1].map(id=>{const m=MOVES.find(x=>x.id===id);return `<button class="btn" data-a3move="${m.id}" aria-pressed="${m.id===cur}">${m.root?'<b>'+m.root+'</b> ':''}${trx(m.name)}</button>`;}).join('')+'<button class="btn" data-a3move="" aria-pressed="false">'+trx('Stop')+'</button></div>';
  el.querySelectorAll('[data-a3grp]').forEach(b=>b.onclick=()=>{GRP=+b.dataset.a3grp;buildMoves();});
  el.querySelectorAll('[data-a3move]').forEach(b=>b.onclick=()=>playMove(b.dataset.a3move));}
let arcG=null,MLAB=[];const _v=new THREE.Vector3();
function clearMove(){if(arcG){ROOT.remove(arcG);arcG.traverse(o=>{if(o.geometry)o.geometry.dispose();});arcG=null;}MLAB.forEach(l=>l.el.remove());MLAB=[];const h=$('#a3-hud');if(h)h.style.display='none';}
function playMove(id){if(mode!=='myo')setMode('myo');const m=MOVES.find(x=>x.id===id);if(m)resetDis();autoRot=false;$('#a3-spin').setAttribute('aria-pressed','false');clearMove();
  if(!m){RIG.stop();markMove(null);sel=null;paintMus();info(null);return;}
  const pids=RIG.select(id,performance.now());sel={kind:'move',pids};paintMus();if(!GROUPS[GRP][1].includes(id)){GRP=GROUPS.findIndex((g,i)=>i>0&&g[1].includes(id));if(GRP<0)GRP=0;buildMoves();}markMove(id);
  const t=RIG.focus(m,ROOT),cq=Q.get('cam'),cm=cq?cq.split(',').map(Number):m.cam,cl=Math.hypot(cm[0],cm[1],cm[2])||1;const asp=stage.clientWidth/Math.max(1,stage.clientHeight),ds=cm[3]*(asp<0.85?Math.min(1.9,0.85/asp):1);controls.target.copy(t);camera.position.set(t.x+cm[0]/cl*ds,t.y+cm[1]/cl*ds,t.z+cm[2]/cl*ds);controls.update();
  const pts=RIG.arc(m);if(pts&&pts.length>2){arcG=new THREE.Group();const mat=new THREE.MeshBasicMaterial({color:'#F4B63F',transparent:true,opacity:0.92,depthTest:false});
    const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),56,3.0,8,false),mat);tube.renderOrder=9;arcG.add(tube);
    const a=pts[pts.length-1],b=pts[pts.length-2],dir=a.clone().sub(b).normalize(),cone=new THREE.Mesh(new THREE.ConeGeometry(9.5,26,16),mat);cone.position.copy(a).addScaledVector(dir,9);cone.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);cone.renderOrder=9;arcG.add(cone);ROOT.add(arcG);}
  for(const an of RIG.anchors){const el=document.createElement('span');el.className='a3-ml'+(an.prime?'':' a3-as');el.textContent=an.name;labelsEl.appendChild(el);MLAB.push({el,an,w:0});}
  const root=RIG.root,roots=RIG.roots||[root],nv=[];pids.forEach(p=>{const r=M.mrow[p];if(r>=0)M.MT[r][2].split('; ').forEach(x=>{x=x[0].toUpperCase()+x.slice(1);if(!nv.includes(x))nv.push(x);});});
  const h=$('#a3-hud');if(h){h.style.display='';h.innerHTML=`${roots.map(r=>'<b>'+r+'</b>').join('')}<span>${trx(m.name)}</span><i id="a3-ang"></i><small>${m.group?m.group+' · '+m.comp:nv.join(', ')}</small>`;}
  const row=(p,tag)=>{const r=M.mrow[p];if(r<0)return '';const t=M.MT[r],hd=(M.muscles[p].match(/^(superficial|deep) head of/)||[])[1],nm=M.muscles[p].replace(/\b(right|left) /,'').replace(/^(long|short|lateral|medial|radial|humeroulnar|humeral|ulnar|superficial|deep|oblique|transverse) head of /,'').replace(/^set of /,'').replace(/ of hand$/,'');const sn=sonoo(M.muscles[p]);return [nm+t[1]+t[2],`<tr><td><b>${nm[0].toUpperCase()+nm.slice(1)}${hd?', '+hd+' head':''}</b>${tag}<br><small>${t[2]}</small>${sn?'<br><small class="a3-sn">EMG chart: '+sn+'</small>':''}</td><td>${t[1]}</td></tr>`];};
  const rows=[],seen=new Set();for(const [set,tag] of [[pids,''],[RIG.assist,' <small>(assists)</small>']])set.forEach(p=>{const r=row(p,tag);if(!r||seen.has(r[0]))return;seen.add(r[0]);rows.push(r[1]);});
  info(`<p class="a3-where">${m.key?'ASIA key movement':'Movement'} · right side shown</p><h3>${roots.map(r=>chip(r,DCOL[r]||'#B56A6A')).join(' ')} ${m.name}</h3>
  ${m.group?`<p><b>Muscle group:</b> ${m.group} (${m.comp}).</p><p><b>Tested as:</b> ${m.key}.</p>`:''}<p><b>Nerve supply:</b> ${nv.join('; ')}.</p>
  <table class="a3-t"><tr><td><small>Working muscle and nerve</small></td><td><small>Roots</small></td></tr>${rows.join('')}</table>
  ${m.anta?`<p><b>Opposing group:</b> ${m.anta}.</p>`:''}
  <p class="a3-ov">Bright red muscles are the prime movers and lighter red ones assist. Each is supplied by more than one root; ${m.key?root+' is the level this movement is used to test':(roots.length>1?roots.join(' and ')+' are the main roots':root+' is the main root')+' of the prime movers'}. The line marked EMG chart gives the supply found in patients with a single damaged root, where it has been charted; it does not always match the level used for testing.</p>
  <p class="a3-src">${m.key?'Key movements and testing level: International Standards for Neurological Classification of Spinal Cord Injury (ASIA and ISCoS, revised 2019). ':'Muscles, nerves and roots from the NORA² myotome table. '}EMG chart: Sonoo M. J Neurol Neurosurg Psychiatry 2023;94:643–648 (upper limb from published single-root studies; lower limb from the author’s experience). Select Stop, or the model, to return to single muscles.</p>`);}
function placeMove(){if(!MLAB.length&&!RIG.active())return;const w=stage.clientWidth,h=stage.clientHeight,pl=[];
  for(const l of MLAB){RIG.posed(l.an,_v).applyMatrix4(ROOT.matrixWorld).project(camera);pl.push({l,x:(_v.x+1)/2*w,y:(1-_v.y)/2*h,ok:_v.z<1});}
  pl.sort((a,b)=>a.y-b.y);let last=-1e9;for(const q of pl){if(q.y<last+24)q.y=last+24;last=q.y;if(!q.l.w)q.l.w=q.l.el.offsetWidth||150;q.l.el.style.left=Math.max(4,Math.min(q.x,w-q.l.w-8))+'px';q.l.el.style.top=q.y+'px';q.l.el.style.display=q.ok?'':'none';}
  const a=$('#a3-ang');if(a)a.textContent=Math.round(Math.abs(RIG.state.angle))+'°';}
/* labels for dermatome and myotome views */
let LAB=[];
function buildLabels(){LAB=[];labelsEl.innerHTML='';if(mode!=='derm'||!SKIN.lab)return;
  for(const l of SKIN.lab){const el=document.createElement('span');el.textContent=l.t;el.style.background='transparent';el.style.color='#0B1020';el.style.textShadow='0 0 3px #fff,0 0 3px #fff,0 0 2px #fff';
    const tr=/^(T([2-9]|1[0-2])|C[34]|L1)$/.test(l.t);if(tr){el.style.fontSize='9px';el.style.padding='1px 3px';}labelsEl.appendChild(el);
    LAB.push({el,tr,off:tr&&/^T/.test(l.t)?((+l.t.slice(1))%2?-12:12):0,face:l.f,p:new THREE.Vector3(l.p[0],l.p[1],l.p[2]).applyMatrix4(skin.matrixWorld)});}}
function placeLabels(){if(!LAB.length)return;const dir=new THREE.Vector3();camera.getWorldDirection(dir);const w=stage.clientWidth,h=stage.clientHeight,show=$('#a3-lab').getAttribute('aria-pressed')==='true';
  const used=[];for(const L of LAB){const front=dir.z<-0.5?'F':dir.z>0.5?'B':null;const v=L.p.clone().project(camera);let ok=show&&front===L.face&&v.z<1;const sx=(v.x+1)/2*w,sy=(1-v.y)/2*h;if(ok&&!L.tr){for(const u of used){if(Math.abs(u[0]-sx)<20&&Math.abs(u[1]-sy)<8){ok=false;break;}}if(ok)used.push([sx,sy]);}L.el.style.display=ok?'':'none';if(ok){L.el.style.left=((v.x+1)/2*w+L.off)+'px';L.el.style.top=((1-v.y)/2*h)+'px';}}}
function view(v,zoom){const d=({front:[0,0,1],back:[0,0,-1],right:[-1,0,0],left:[1,0,0]})[v];const t=controls.target;const dist=zoom||3550;camera.position.set(t.x+d[0]*dist,t.y+d[1]*dist,t.z+d[2]*dist);controls.update();}
/* NORA-014: realistic muscle for the stimulator screen. Fascicles follow the model's fibre field (fibre-aligned ridges with
   relief, not paint), a wet epimysium (clear coat), pearly tendon and aponeurosis where the field marks tendon, and colour
   that varies along and across the fascicles. Other muscles become a single translucent layer so the working muscles,
   their origins and insertions on bone stay in view. aHi: 1 stimulated, 2 blocked, 3 injured, 4 near the needle, 5 covered, 6 variably covered. */
let GHOST=[];
/* ambient occlusion, baked once from voxel occupancy: bones shade bones; bones and muscles shade muscles */
let AOM=null,AOB=null;
function bakeAO(){if(AOM&&AOB){const f=a=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++){const v=a[i]/255;o[i]=0.15+0.85*Math.pow(v,1.5);}return o;};mus.geometry.setAttribute('aAO',new THREE.BufferAttribute(f(AOM),1));bone.geometry.setAttribute('aAO',new THREE.BufferAttribute(f(AOB),1));return;}
  const C=7,mp=mus.geometry.attributes.position.array,bp=bone.geometry.attributes.position.array;
  const grid=list=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const P of list)for(let i=0;i<P.length;i+=3)for(let k=0;k<3;k++){const v=P[i+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;}
    const n=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/C)+3),g=new Uint8Array(n[0]*n[1]*n[2]);
    for(const P of list)for(let i=0;i<P.length;i+=3)g[((((P[i+2]-lo[2])/C|0)+1)*n[1]+(((P[i+1]-lo[1])/C|0)+1))*n[0]+(((P[i]-lo[0])/C|0)+1)]=1;
    return (x,y,z)=>{const X=((x-lo[0])/C|0)+1,Y=((y-lo[1])/C|0)+1,Z=((z-lo[2])/C|0)+1;return X<0||Y<0||Z<0||X>=n[0]||Y>=n[1]||Z>=n[2]?0:g[(Z*n[1]+Y)*n[0]+X];};};
  const run=(geo,at)=>{const P=geo.attributes.position.array,N=geo.attributes.normal.array,n=P.length/3,A=new Float32Array(n),D=[11,19,33,52],W=[1,0.75,0.5,0.3],T=[[0,0],[0.8,0],[-0.8,0],[0,0.8],[0,-0.8]];
    for(let i=0;i<n;i++){const px=P[i*3],py=P[i*3+1],pz=P[i*3+2],nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2];let tx=-ny,ty=nx,tz=0;if(Math.abs(nz)>0.9){tx=0;ty=-nz;tz=ny;}const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
      const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;let o=0,w=0;
      for(const q of T){let dx=nx+tx*q[0]+bx*q[1],dy=ny+ty*q[0]+by*q[1],dz=nz+tz*q[0]+bz*q[1];const m=Math.hypot(dx,dy,dz);dx/=m;dy/=m;dz/=m;
        for(let k=0;k<D.length;k++){o+=at(px+dx*D[k],py+dy*D[k],pz+dz*D[k])*W[k];w+=W[k];}}
      const a=1-o/w;A[i]=0.3+0.7*a*a;}
    geo.setAttribute('aAO',new THREE.BufferAttribute(A,1));};
  run(bone.geometry,grid([bp]));run(mus.geometry,grid([bp,mp]));}
let CDFT=null;const CDFN=new THREE.Vector2(1,1);
const DN_ORDER=k=>{const m=/^([CTLS])(\d+)/.exec(k);return m?'CTLS'.indexOf(m[1])*100+(+m[2]):999;};
const PE={uPeelS:{value:-1e9},uPeelM:{value:-1e9},uPeelD:{value:new THREE.Vector3(0,0,-1)},uPeelLag:{value:70},uPeelC:{value:new THREE.Vector4(0,0,0,0)},uPeelX:{value:1e9},uPeelW:{value:new THREE.Vector3(1,1,0)},uPeelW2:{value:new THREE.Vector3(0,0,0)},uCut:{value:-1e9},uDB:{value:0},uHide:{value:new THREE.Vector2(0,0)}}; /* NORA-014 coverage peel: skin, then muscle layers, top to bottom */
function realLook(root){
  const FN=`
float q_h1(float n){return fract(sin(n*127.1)*43758.5453);}
float q_vn(float x){float i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(q_h1(i),q_h1(i+1.0),f);}
float q_h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float q_vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(q_h2(i),q_h2(i+vec2(1.0,0.0)),f.x),mix(q_h2(i+vec2(0.0,1.0)),q_h2(i+vec2(1.0,1.0)),f.x),f.y);}
float q_h3(vec3 p3){p3=fract(p3*0.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
float q_vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(q_h3(i),q_h3(i+vec3(1.0,0.0,0.0)),f.x),mix(q_h3(i+vec3(0.0,1.0,0.0)),q_h3(i+vec3(1.0,1.0,0.0)),f.x),f.y),mix(mix(q_h3(i+vec3(0.0,0.0,1.0)),q_h3(i+vec3(1.0,0.0,1.0)),f.x),mix(q_h3(i+vec3(0.0,1.0,1.0)),q_h3(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z);}
float q_line(float x,float w,float seed,float s){float i=floor(x),f=fract(x),c=0.25+0.5*q_h1(i+seed),fw=fwidth(x);float d=abs(f-c);float a=1.0-smoothstep(w*0.5,w+fw*1.6,d);float aa=1.0-smoothstep(0.14,0.32,fw);float m=mix(0.45,1.0,smoothstep(0.2,0.75,q_vn(s*0.05+q_h1(i+seed+3.0)*40.0)));return a*aa*mix(0.45,1.0,q_h1(i+seed+7.0))*m;}
float q_an(vec3 P,vec3 d,float fa,float fl,float cell,float seed){vec3 g=P/cell,c=floor(g),f=fract(g);f=f*f*(3.0-2.0*f);float s=0.0,w2=0.0;
for(int i=0;i<8;i++){vec3 o=vec3(float(i&1),float((i>>1)&1),float((i>>2)&1)),wv=mix(1.0-f,f,o);float w=wv.x*wv.y*wv.z;vec3 Q=P-(c+o)*cell;float a=dot(Q,d);
vec3 X=(Q-a*d)*fa+d*(a*fl)+vec3(q_h3(c+o+seed),q_h3(c+o+seed+17.0),q_h3(c+o+seed+41.0))*97.0;s+=w*(q_vn3(X)-0.5);w2+=w*w;}
return clamp(0.5+s*inversesqrt(max(w2,1e-4)),0.0,1.0);}
vec3 q_bump(vec3 sp,vec3 n,float h){vec3 sx=dFdx(sp),sy=dFdy(sp);vec3 r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}
`;
  /* muscle surface. Every fibre keeps its own track (media/model3d/mus_ps.wasm: where it leaves its origin on bone, carried along the
     fibre direction to the insertion), so fibre lines, fascicle grooves and gloss run from origin to insertion, converge into the tendon
     and can never close into rings. Tendon only where the muscle narrows into its attachment (mus_fd.wasm). */
  const COL=`
vec3 q_ax=normalize(vAx.xyz),q_rr=abs(q_ax.z)<0.9?vec3(0.0,0.0,1.0):vec3(1.0,0.0,0.0),q_e1=normalize(cross(q_ax,q_rr)),q_e2=cross(q_ax,q_e1),q_dd=vRp-vMc;
vec2 q_pp=vec2(dot(q_dd,q_e1),dot(q_dd,q_e2));bool q_lin=vMr.y<0.0;float q_u=q_lin?clamp(dot(q_dd,q_ax)/(-vMr.y),0.0,1.0):fract((atan(q_pp.y,q_pp.x)-vAx.w)*0.15915494);
vec4 q_cd=texture2D(uCdf,vec2((q_u*(uCdfN.x-1.0)+0.5)/uCdfN.x,(vMr.x+0.5)/uCdfN.y));float q_fm=q_lin?1.0:smoothstep(0.12,0.35,length(q_pp)/max(vMr.y,1.0));
float q_k=floor(vHi+0.5),q_L=max(vPs.z*0.1,4.0),q_s=vPs.w*0.1,q_th=(q_cd.r*65280.0+q_cd.g*255.0)/65535.0*(q_lin?0.5:1.0);
float q_N1=max(56.0,floor(q_L*1.1+0.5)),q_N3=max(37.0,floor(q_L*0.7+0.5)),q_N2=max(11.0,floor(q_L*0.21+0.5));
float q_x1=q_th*q_N1,q_x3=q_th*q_N3,q_x2=q_th*q_N2;
float q_f1=q_line(q_x1,0.07,3.0,q_s)*q_fm,q_f3=q_line(q_x3,0.09,17.0,q_s)*q_fm,q_gr=q_line(q_x2,0.035,41.0,q_s*0.25+50.0)*q_fm;
float q_fw2=fwidth(q_x2),q_a2=1.0-smoothstep(0.2,0.5,q_fw2),q_i2=floor(q_x2),q_bt=mix(0.5,q_h1(q_i2+9.0),q_a2),q_cr=sin(3.14159*fract(q_x2))*q_a2*q_fm;
float q_mo=q_vn3(vRp*0.03+5.0),q_mi=q_vn2(vec2(q_x1*1.7,q_s*0.12))*(1.0-smoothstep(0.2,0.6,fwidth(q_x1)));
float q_te=smoothstep(0.35,0.65,vTe+(q_f1-0.3)*0.16+(q_bt-0.5)*0.2);
float q_b=clamp(0.5+(q_bt-0.5)*0.45+(q_mo-0.5)*0.35+(q_mi-0.5)*0.18+q_cr*0.08,0.0,1.0);
vec3 q_mc=q_b<0.5?mix(vec3(0.27,0.05,0.035),vec3(0.47,0.13,0.085),q_b*2.0):mix(vec3(0.47,0.13,0.085),vec3(0.60,0.215,0.16),(q_b-0.5)*2.0);
q_mc=mix(q_mc,vec3(0.19,0.032,0.026),q_gr*0.6);
q_mc=mix(q_mc,vec3(0.76,0.44,0.37),q_f1*0.26+q_f3*0.15);
vec3 q_tc=mix(vec3(0.66,0.62,0.58),vec3(0.86,0.83,0.78),0.5+0.35*q_f1+0.15*q_f3)+vec3(-0.015,0.0,0.025)*(q_bt-0.5);
vec3 q_col=mix(q_mc,q_tc,q_te);
float QH=(-q_gr*0.06+q_cr*0.035+(q_f1+q_f3)*0.009)*(1.0-0.75*q_te);
float q_lum=dot(q_col,vec3(0.5,0.4,0.1));
if(q_k==1.0)q_col*=vec3(1.08,0.98,0.98);
else if(q_k==2.0)q_col=mix(q_col,vec3(0.07,0.17,0.48)*(0.55+q_lum*1.6),0.62);
else if(q_k==3.0)q_col=mix(q_col,vec3(0.24,0.07,0.34)*(0.55+q_lum*1.6),0.62);
else if(q_k==4.0)q_col=mix(q_col,vec3(0.62,0.34,0.03)*(0.55+q_lum*1.4),0.5);
else if(q_k==5.0)q_col=mix(q_col,vColor.rgb*clamp(q_lum*2.7,0.25,1.4),0.5);
else if(q_k==6.0){float q_sx=(vRp.x+vRp.z)*0.0625,q_sw=fwidth(q_sx)*1.5;q_col=mix(q_col,vColor.rgb*clamp(q_lum*2.7,0.25,1.4),0.5*(1.0-smoothstep(0.5-q_sw,0.5+q_sw,abs(fract(q_sx)-0.5)*2.0)));}
diffuseColor.rgb=q_col;`;
  const AOF='reflectedLight.indirectDiffuse*=vAO;reflectedLight.indirectSpecular*=mix(1.0,vAO,0.75);reflectedLight.directDiffuse*=mix(1.0,vAO,0.62);reflectedLight.directSpecular*=mix(1.0,vAO,0.7);';
  bakeAO();
  const rigFn=mus.material.onBeforeCompile,DISC=/float q_n=fract\([^;]*\);if\(uIsoOn[^\n]*?uGhost\)discard;\}/;
  const pre=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n/*RC*/').replace('#include <common>','#include <common>\nvarying float vAO;'+(s.isMus?'varying vec3 vFd;varying float vTe;varying vec3 vRp;varying vec4 vPs;varying vec4 vAx;varying vec2 vMr;varying vec3 vMc;uniform sampler2D uCdf;uniform vec2 uCdfN;':'')+FN).replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+AOF);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aAO;varying float vAO;'+(s.isMus?'attribute vec4 aFd;attribute vec4 aPs;attribute vec4 aAx;attribute vec2 aMr;attribute vec3 aQp;varying vec3 vFd;varying float vTe;varying vec3 vRp;varying vec4 vPs;varying vec4 vAx;varying vec2 vMr;varying vec3 vMc;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvAO=aAO;'+(s.isMus?'vFd=aFd.xyz;vTe=aFd.w;vRp=position;vPs=aPs;vAx=aAx;vMr=aMr;vMc=aQp;':''));};
  {const pid=mus.userData.pid,ly=new Float32Array(pid.length);for(let i=0;i<pid.length;i++)ly[i]=LAYER&&LAYER[pid[i]]?LAYER[pid[i]]:1;mus.geometry.setAttribute('aLy',new THREE.BufferAttribute(ly,1));
   const Pm=mus.geometry.attributes.position.array,cs={};for(let i=0;i<pid.length;i++){const c=cs[pid[i]]||(cs[pid[i]]=[0,0,0,0]);c[0]+=Pm[i*3];c[1]+=Pm[i*3+1];c[2]+=Pm[i*3+2];c[3]++;}
   const mc=new Float32Array(pid.length*3),lb=new Float32Array(pid.length);for(let i=0;i<pid.length;i++){const c=cs[pid[i]];mc[i*3]=c[0]/c[3];mc[i*3+1]=c[1]/c[3];mc[i*3+2]=c[2]/c[3];lb[i]=mc[i*3]<-170&&mc[i*3+2]>600?1:0;}mus.geometry.setAttribute('aMc',new THREE.BufferAttribute(mc,3));
   /* round 7: muscles of the right upper limb (centroid lateral to x -170, above the knee) are exempt from the lower-body fade */mus.geometry.setAttribute('aLb',new THREE.BufferAttribute(lb,1));
   /* coverage views: a limb that stands between the camera and the painted skin is faded (skin) and its muscles and bones are not drawn.
      Muscles: from the centroid (aMc) in the shader, no extra attribute (the muscle program is at the attribute limit): x = left lower limb
      (centroid left of x 20, below z 860; in skin views everything left of x -20 below z 1000, so the hip, gluteal and perineal muscles do not show through the faded thigh, plus every muscle and bone vertex in the crotch box
      |x| < 80 mm, z 560 to 820 mm, which a ray through the faded thigh can reach from inside the body)
      or left upper limb (left of x 170, above z 600); y = right upper limb (aLb). Bones likewise (aOl: narrow, right arm, skin-view set). */
   {const B=bone.geometry.attributes.position.array,bp=bone.userData.pid,bc={};for(let i=0;i<bp.length;i++){const c=bc[bp[i]]||(bc[bp[i]]=[0,0,0]);c[0]+=B[i*3];c[1]+=B[i*3+2];c[2]++;}const bl=new Float32Array(bp.length),bo=new Float32Array(bp.length*3);for(let i=0;i<bp.length;i++){const c=bc[bp[i]],x=c[0]/c[2],z=c[1]/c[2];bl[i]=x<-170&&z>600?1:0;bo[i*3]=(x>20&&z<700)||(x>170&&z>600)?1:0;bo[i*3+1]=bl[i];bo[i*3+2]=bo[i*3]||(x>-20&&z<1000)?1:0;}bone.geometry.setAttribute('aLb',new THREE.BufferAttribute(bl,1));bone.geometry.setAttribute('aOl',new THREE.BufferAttribute(bo,3));}}
  /* skin views: muscles and bones are drawn 4 mm further from the camera than they are (depth only; nothing moves). Some lie within
     1.5 mm of the skin and, with the skin's polygon offset, came through it as red specks at grazing angles. uDB is set only while the
     skin is shown (coverage stages 0 and 1). A faded limb (uHide) has its muscles and bones left out. */
  const DBV='#include <project_vertex>\nif(uDB>0.0){vec4 q_dp=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-uDB,1.0);gl_Position.z=q_dp.z/q_dp.w*gl_Position.w;}',
        HIDF='if((uHide.x>0.004&&vOl.x>0.5)||(uHide.y>0.004&&vOl.y>0.5))discard;';
  mus.material.onBeforeCompile=s=>{s.isMus=true;Object.assign(s.uniforms,PE,{uCdf:{value:CDFT},uCdfN:{value:CDFN}});pre(s);rigFn(s);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aLy;attribute vec3 aMc;attribute float aLb;varying float vLb;uniform float uPeelM;uniform vec3 uPeelD;uniform vec4 uPeelC;uniform float uPeelLag;uniform float uPeelX;varying float vLy;varying float vPm;varying vec2 vOl;uniform float uDB;').replace('#include <project_vertex>',DBV).replace('#include <begin_vertex>','#include <begin_vertex>\nvOl=vec2(((aMc.x>(uDB>0.0?-20.0:20.0)&&aMc.z<(uDB>0.0?1000.0:860.0))||(aMc.x>170.0&&aMc.z>600.0)||(uDB>0.0&&abs(position.x)<80.0&&position.z>560.0&&position.z<820.0))?1.0:0.0,aLb);vLy=aLy;vLb=aLb;vPm=1e9;if(uPeelM>-1e8&&aMc.x<uPeelX){vPm=(uPeelC.w>0.5?length(aMc-uPeelC.xyz):dot(aMc,uPeelD))+(aLy-1.0)*uPeelLag;float q_b=vPm-uPeelM;if(q_b<46.0){float q_l=clamp(1.0-q_b/46.0,0.0,1.0);float q_e=q_l*q_l*(3.0-2.0*q_l);vec3 q_o=normalize(vec3(aMc.x+1.0,aMc.y+25.0,0.0)+vec3(0.0,0.0,0.001));transformed=mix(transformed,aMc,0.92*q_e)+q_o*(22.0*q_e);}}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uPeelM;uniform vec3 uPeelD;uniform float uPeelLag;uniform float uCut;varying float vLy;varying float vPm;varying float vLb;uniform vec2 uHide;varying vec2 vOl;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+HIDF+'if(uPeelM>-1e8&&vPm<uPeelM)discard;float q_cf=1.0;if(uCut>-1e8&&vLb<0.5){q_cf=smoothstep(uCut,uCut+70.0,vRp.z);if(q_cf<0.004)discard;}');
    s.vertexShader=s.vertexShader.replace('transformed+=normal*aHi*uGlow*2.4;','transformed+=normal*(abs(aHi-1.0)<0.25?1.0:0.0)*uGlow*1.3;');
    s.fragmentShader=s.fragmentShader.replace(DISC,'if(uGhost>0.5&&vHi<0.5)discard;').replace('/*RC*/',COL)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(0.55-0.12*q_f1-0.05*q_f3-0.04*q_cr+0.14*q_gr,0.26,q_te);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=q_bump(-vViewPosition,normal,QH);').replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normal;\n#endif').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=(0.18+1.1*q_f1+0.45*q_f3+0.15*q_cr)*(1.0-0.7*q_gr);material.clearcoatRoughness=clamp(material.clearcoatRoughness-0.06*q_f1-0.03*q_cr+0.22*q_gr-0.05*q_te,0.07,1.0);\n#endif')
      .replace('totalEmissiveRadiance+=vHi*uGlow*vec3(0.42,0.10,0.03);','totalEmissiveRadiance+=(q_k==1.0?uGlow:0.0)*vec3(0.2,0.028,0.012);float q_fr=1.0-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.0,0.5,0.45)*pow(q_fr,2.4)*0.26*(1.0-q_te);').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor*=q_cf;');};
  mus.material.needsUpdate=true;
  /* bone: natural ivory with yellow-grey mottling, fine pores in relief, matte cortex, baked depth shading */
  const BCOLC=`
vec3 q_p=vRest;float b1=q_vn3(q_p*0.04),b2=q_vn3(q_p*0.19),b3=q_vn3(q_p*1.1),b4=q_vn3(q_p*3.4),b5=q_vn3(q_p*7.5);
float BH=b3*0.05+b4*0.035+b5*0.02-(1.0-smoothstep(0.0,0.16,b5))*0.045;
vec3 q_bc=diffuseColor.rgb*mix(0.9,1.04,b1*0.6+b2*0.4)*mix(0.95,1.02,b4);
q_bc=mix(q_bc,q_bc*vec3(0.95,0.88,0.76),smoothstep(0.55,0.88,b2)*0.3);
q_bc=mix(q_bc,q_bc*vec3(0.86,0.85,0.84),(1.0-smoothstep(0.0,0.2,b5))*0.35);
diffuseColor.rgb=q_bc;`;
  const rigB=bone.material.onBeforeCompile;bone.material.envMapIntensity=0.5;
  bone.material.onBeforeCompile=s=>{s.uniforms.uCut=PE.uCut;s.uniforms.uDB=PE.uDB;s.uniforms.uHide=PE.uHide;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aAO;varying float vAO;varying vec3 vRest;attribute float aLb;varying float vLb;attribute vec3 aOl;varying vec2 vOl;uniform float uDB;').replace('#include <project_vertex>',DBV).replace('#include <begin_vertex>','#include <begin_vertex>\nvAO=aAO;vRest=position;vLb=aLb;vOl=vec2(uDB>0.0?max(aOl.z,abs(position.x)<80.0&&position.z>560.0&&position.z<820.0?1.0:0.0):aOl.x,aOl.y);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAO;varying vec3 vRest;varying float vLb;uniform float uCut;uniform vec2 uHide;varying vec2 vOl;'+FN).replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+HIDF+'float q_cf=1.0;if(uCut>-1e8&&vLb<0.5){q_cf=smoothstep(uCut,uCut+70.0,vRest.z);if(q_cf<0.004)discard;}').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor*=q_cf;').replace('#include <color_fragment>','#include <color_fragment>\n/*BC*/').replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+AOF);
    rigB(s);s.fragmentShader=s.fragmentShader.replace('/*BC*/',BCOLC).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=0.8+0.1*b2;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=q_bump(-vViewPosition,normal,BH);');};
  bone.material.needsUpdate=true;
  const sb=skin.material.onBeforeCompile;skin.material.onBeforeCompile=s=>{sb(s);Object.assign(s.uniforms,PE);
    /* NORA-015 round 6: the flap is limited by the smoothed region masks (aPm, a3skin.js) instead of a midline cut; the front is measured per
       fragment from the interpolated rest position with a soft noisy edge, and the rim only curls a few millimetres (no sawtooth) */
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uPeelS;uniform vec3 uPeelD;uniform vec4 uPeelC;uniform vec3 uPeelW;uniform vec3 uPeelW2;attribute vec3 aPm;attribute vec3 aPm2;varying vec3 vPp;varying float vMk;varying float vLm;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvPp=position;vLm=aPm.x;vMk=clamp(dot(aPm,uPeelW)+dot(aPm2,uPeelW2),0.0,1.0);if(uPeelS>-1e8&&vMk>0.3){float q_k=uPeelC.w>0.5?length(position-uPeelC.xyz):dot(position,uPeelD);float q_b=q_k-uPeelS;if(q_b>0.0&&q_b<34.0){float q_l=1.0-q_b/34.0;transformed+=objectNormal*(7.0*q_l*q_l*smoothstep(0.3,0.75,vMk));}}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uPeelS;uniform vec3 uPeelD;uniform vec4 uPeelC;uniform float uCut;varying vec3 vPp;varying float vMk;varying float vLm;\nfloat q_h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat q_sn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(q_h3(i),q_h3(i+vec3(1.0,0.0,0.0)),f.x),mix(q_h3(i+vec3(0.0,1.0,0.0)),q_h3(i+vec3(1.0,1.0,0.0)),f.x),f.y),mix(mix(q_h3(i+vec3(0.0,0.0,1.0)),q_h3(i+vec3(1.0,0.0,1.0)),f.x),mix(q_h3(i+vec3(0.0,1.0,1.0)),q_h3(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z);}')
      .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat q_cf=1.0;if(uCut>-1e8&&vLm<0.5){q_cf=smoothstep(uCut,uCut+70.0,vPp.z);if(q_cf<0.004)discard;}float q_pb=1e9;if(uPeelS>-1e8){float q_n=q_sn(vPp*0.045)+0.5*q_sn(vPp*0.12+7.0);float q_d=(uPeelC.w>0.5?length(vPp-uPeelC.xyz):dot(vPp,uPeelD))+16.0*(q_n-0.75);float q_mk=vMk+0.22*(q_sn(vPp*0.05+3.0)-0.5);q_pb=q_d-uPeelS+(q_mk<0.22?1e5:max(0.0,0.62-q_mk)*300.0);if(q_pb<0.0||(!gl_FrontFacing&&q_pb>14.0))discard;}')
      .replace('diffuseColor.rgb=q_col;','diffuseColor.rgb=q_col;if(uOne>0.5&&uNm<0.5&&(uOne>1.5||vSx<-1.0)&&texture2D(uPal,vec2((q_c1+0.5)/64.0,0.5)).a<0.75){float q_sx=(vPp.x+vPp.z)*0.0625,q_sw=fwidth(q_sx)*1.5;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.851,0.682,0.573),0.62*smoothstep(0.5-q_sw,0.5+q_sw,abs(fract(q_sx)-0.5)*2.0));}if(q_pb<1e4){if(!gl_FrontFacing)diffuseColor.rgb=vec3(0.80,0.50,0.40);else diffuseColor.rgb=mix(vec3(0.72,0.40,0.34),diffuseColor.rgb,smoothstep(0.0,5.0,q_pb));}').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor*=q_cf;');};
  skin.material.needsUpdate=true;
  /* translucent layer: a depth pre-pass, then one blended layer, so only the outermost ghost surface shows */
  const gFn=(s,dp)=>{rigFn(s);s.uniforms.uCut=PE.uCut;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aLb;varying float vLb;varying float vZr;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLb=aLb;vZr=position.z;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uCut;varying float vLb;varying float vZr;').replace(DISC,'if(uGhost<0.5||vHi>0.5)discard;float q_cf=1.0;if(uCut>-1e8&&vLb<0.5){q_cf=smoothstep(uCut,uCut+70.0,vZr);if(q_cf<0.004)discard;}'+(dp?'if(q_cf<0.6)discard;':''))
      .replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat q_fr=1.0-abs(dot(normalize(normal),normalize(vViewPosition)));gl_FragColor.a=(0.09+0.5*pow(q_fr,1.6))*q_cf;');};
  const gd=new THREE.MeshStandardMaterial({colorWrite:false,transparent:true}),gc=new THREE.MeshStandardMaterial({color:0xC0786C,roughness:0.45,transparent:true,depthWrite:false});
  gd.onBeforeCompile=s=>gFn(s,true);gc.onBeforeCompile=s=>gFn(s,false);
  GHOST=[new THREE.Mesh(mus.geometry,gd),new THREE.Mesh(mus.geometry,gc)];GHOST.forEach((m,i)=>{m.frustumCulled=false;m.renderOrder=1+i;m.userData.pid=mus.userData.pid;m.raycast=()=>{};root.add(m);});
}
async function init(){
  M=await (await fetch(BASE+'model.json?v=70')).json(); NCOL=nervePalette(M.NN.length); if(!M.DN.includes('X'))M.DN.push('X');
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));stage.appendChild(renderer.domElement);
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(30,1,50,12000);
  if(!EMB){scene.add(new THREE.HemisphereLight(0xffffff,0x33405e,1.25));const dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(600,900,1500);camera.add(dl);scene.add(camera);}
  else{/* NORA-014 stimulator screen: filmic tone mapping, a soft studio environment for wet specular highlights, key, fill and rim lights */
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
    const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.BoxGeometry(10,10,10),new THREE.MeshBasicMaterial({color:0x1d2433,side:THREE.BackSide})));
    const soft=(r,g,b,x,y,z,sx,sy)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m);};
    soft(7,6.4,5.8,0.5,4.6,2.2,5,2.6);soft(1.3,1.6,2.3,-4.7,0.8,1,2.6,4);soft(3.2,2.8,2.5,4.4,1.8,-3.2,2.4,4.2);soft(0.9,0.8,0.75,0,-4.8,0,6,6);
    scene.environment=pm.fromScene(es,0.035).texture;pm.dispose();
    scene.add(new THREE.HemisphereLight(0xfff4ea,0x3a3240,0.72));
    const key=new THREE.DirectionalLight(0xfff1e2,2.1);key.position.set(-700,1000,1400);camera.add(key);
    const rim=new THREE.DirectionalLight(0xcfe0ff,1.45);rim.position.set(900,500,-1300);camera.add(rim);scene.add(camera);}
  const root=new THREE.Group();root.rotation.x=-Math.PI/2;scene.add(root); /* model: z up, front -y */
  controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,815,0);controls.minDistance=300;controls.maxDistance=5200;controls.autoRotateSpeed=1.1;
  $('#a3-load').textContent='Loading skin…';
  SKIN=await createSkin(root);skin=SKIN.mesh;att=SKIN.att;PE.uHide=SKIN.U.uHide;await SKIN.setMap(MAP);
  $('#a3-load').textContent='Loading bones and muscles…';
  const [bp,bi,bpid,batt,mp,mi,mpid]=await Promise.all([buf('bone_pos.wasm',Float32Array),buf('bone_idx.wasm',Uint32Array),buf('bone_pid.wasm',Uint16Array),buf('bone_att.wasm',Uint8Array),buf('mus_pos.wasm',Float32Array),buf('mus_idx.wasm',Uint32Array),buf('mus_pid.wasm',Uint16Array)]);
  const NB=new Set(M.bones.map((n,i)=>/^eyeball$|ligament|gingiva/i.test(n)?i:-1).filter(i=>i>=0)),bk=[];for(let i=0;i<bi.length;i+=3)if(!NB.has(bpid[bi[i]])&&!NB.has(bpid[bi[i+1]])&&!NB.has(bpid[bi[i+2]]))bk.push(bi[i],bi[i+1],bi[i+2]); /* the bone set ships the eyeballs and plantar ligaments: not bone, so never drawn */
  const bg=geom(bp,new Uint32Array(bk));bg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(bp.length),3));bone=new THREE.Mesh(bg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.6}));bone.userData.pid=bpid;bone.userData.att=batt;root.add(bone);
  const mg=geom(mp,mi);mg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(mp.length),3));mus=new THREE.Mesh(mg,EMB?new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:0.45,metalness:0,clearcoat:0.5,clearcoatRoughness:0.13,sheen:0.32,sheenRoughness:0.5,sheenColor:new THREE.Color(1.0,0.55,0.5),envMapIntensity:0.9}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.5,metalness:0.03}));mus.userData.pid=mpid;root.add(mus);FIDX=mi.slice();try{const lr=await fetch(BASE+'mus_layer.json?v=1');if(lr.ok){LAYER=await lr.json();NL=Math.max.apply(null,LAYER);}}catch(e){LAYER=null;}
  if(EMB){mg.setAttribute('aFd',new THREE.BufferAttribute(await buf('mus_fd.wasm',Int8Array),4,true));{const T=tracks(mp,mi,mpid,await buf('mus_ps.wasm',Int16Array),mg.attributes.aFd.array);mg.setAttribute('aPs',new THREE.BufferAttribute(T.ps,4));mg.setAttribute('aAx',new THREE.BufferAttribute(T.ax,4));mg.setAttribute('aMr',new THREE.BufferAttribute(T.mr,2));mg.setAttribute('aQp',new THREE.BufferAttribute(T.qp,3));CDFT=new THREE.DataTexture(T.cdf,T.W,T.rows,THREE.RGBAFormat);CDFT.magFilter=CDFT.minFilter=THREE.LinearFilter;CDFT.generateMipmaps=false;CDFT.needsUpdate=true;CDFN.set(T.W,T.rows);}try{[AOM,AOB]=await Promise.all([buf('mus_ao.wasm',Uint8Array),buf('bone_ao.wasm',Uint8Array)]);if(AOM.length!==mp.length/3||AOB.length!==bp.length/3)AOM=AOB=null;}catch(e){AOM=AOB=null;}}
  ROOT=root;RIG=await createRig(mus,bone,M,{girdle:EMB});buildMoves();if(EMB)realLook(root);
  for(const j of M.joints){const s=new THREE.Mesh(new THREE.SphereGeometry(j.r,20,14),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.6,depthTest:false}));s.position.set(j.p[0],j.p[1],j.p[2]);s.userData.k=j.k;s.renderOrder=5;root.add(s);joints.push(s);}
  root.updateMatrixWorld(true);$('#a3-load').remove();
  const rs=()=>{const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(rs).observe(stage);rs();
  view(Q.get('view')||'front',+Q.get('zoom')||0); if(Q.get('ty'))controls.target.y=+Q.get('ty'),view(Q.get('view')||'front',+Q.get('zoom')||0); if(Q.get('tx')){controls.target.x=+Q.get('tx');view(Q.get('view')||'front',+Q.get('zoom')||0);}
  setMode(mode);drawDis();
  if(Q.get('peel')||Q.get('hide')||Q.get('dis')){if(mode!=='myo')setMode('myo');autoRot=false;$('#a3-spin').setAttribute('aria-pressed','false');PEEL=Math.max(0,Math.min(NL-1,+Q.get('peel')||0));DIS=Q.get('dis')==='1';if(Q.get('hide')){const re=new RegExp(Q.get('hide'),'i');M.muscles.forEach((n,i)=>{if(re.test(n))HID.add(i);});}applyDis();info(null);}
  if(Q.get('move')){playMove(Q.get('move'));if(Q.get('phase'))RIG.setFrac(+Q.get('phase'));}
  if(Q.get('hl')||Q.get('hr')){const re=Q.get('hl')?new RegExp(Q.get('hl'),'i'):null,hr=Q.get('hr'),pids=new Set();M.muscles.forEach((n,i)=>{if(!n.includes('right'))return;const r=M.mrow[i];if(re?re.test(n.replace(/\b(right|left) /,'')):(r>=0&&M.MT[r][0]===hr))pids.add(i);});
    if(mode!=='myo')setMode('myo');autoRot=false;$('#a3-spin').setAttribute('aria-pressed','false');RIG.assist=new Set();sel={kind:'move',pids};paintMus();RIG.mark(pids,Q.get('hg')==='1');
    const P=mus.geometry.attributes.position.array,pid=mus.userData.pid,bb=new THREE.Box3(),v=new THREE.Vector3();for(let i=0;i<pid.length;i++)if(pids.has(pid[i]))bb.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));
    if(!bb.isEmpty()){ROOT.updateMatrixWorld(true);bb.applyMatrix4(ROOT.matrixWorld);const c=bb.getCenter(new THREE.Vector3()),rr=Math.max(140,bb.getSize(new THREE.Vector3()).length()*0.5),d=(Q.get('hv')||'-0.55,0.22,0.8').split(',').map(Number),l=Math.hypot(d[0],d[1],d[2])||1,k=rr*3.1;controls.target.copy(c);camera.position.set(c.x+d[0]/l*k,c.y+d[1]/l*k,c.z+d[2]/l*k);controls.update();}
    const nm=[...pids].map(p=>M.muscles[p].replace(/\b(right|left) /,'').replace(/^(\w+) (head|part) of /,'')).filter((x,i,a)=>a.indexOf(x)===i);
    info(`<p class="a3-where">Muscles supplied · right side shown</p><h3>${(Q.get('ht')||hr||'').replace(/[<>&]/g,'')}</h3><p>${nm.map(x=>x[0].toUpperCase()+x.slice(1)).join(', ')}.</p><p class="a3-ov">Shown in red. Select any muscle for its roots, nerve and action.</p>`);}
  let down=null;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];autoRot=false;$('#a3-spin').setAttribute('aria-pressed','false');});
  renderer.domElement.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)pick(e);down=null;});
  document.querySelectorAll('[data-a3mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.a3mode));
  document.querySelectorAll('[data-a3map]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.a3map===MAP);b.onclick=()=>setMap(b.dataset.a3map);});
  document.querySelectorAll('[data-a3view]').forEach(b=>b.onclick=()=>{autoRot=false;$('#a3-spin').setAttribute('aria-pressed','false');view(b.dataset.a3view);});
  $('#a3-spin').onclick=e=>{autoRot=!autoRot;e.currentTarget.setAttribute('aria-pressed',autoRot);};$('#a3-spin').setAttribute('aria-pressed',autoRot);
  $('#a3-ov').onclick=e=>{showOv=!showOv;e.currentTarget.setAttribute('aria-pressed',showOv);if(skin.visible)paintSkin();};$('#a3-ov').setAttribute('aria-pressed',showOv);$('#a3-lab').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');};
  (function loop(){controls.autoRotate=autoRot;for(const g of GHOST)g.visible=mus.visible;if(window.__a3stimTick)window.__a3stimTick(performance.now());if(RIG)RIG.tick(performance.now());controls.update();renderer.render(scene,camera);placeLabels();if(RIG&&RIG.active())placeMove();requestAnimationFrame(loop);})();
  /* NORA-014 second screen. The block player beside this frame drives it with A3show(spec):
     kind: 'stim' (2 Hz twitches) | 'near' | 'block' | 'injury' | 'cover' | 'idle'
     groups: [{re: muscle-name regex, root: 'C5' or ['C5','C6'] (main root), k: tint 1-6}]
     move: rig movement for a twitch; scap {t:[x,y,z] mm, ry, rz degrees, piv:'g'|'c'} and dia (mm) move the right girdle and dome:
     with twitch:true they scale with each pulse, otherwise they are a held posture (e.g. winging after nerve injury).
     amp 0-1; ghost (default on); view {hv:[x,y,z,zoom]} | {move:1, zoom} | {body:'arm'|'shoulder'|'back'|'trunk'}; cover {tab, derm, bones}. */
  (function(){if(!EMB)return;const ST={spec:null,key:'',lab:[],cam:null},V=new THREE.Vector3();
   const pidsOf=(g,bil)=>{const s=new Set(),re=g.re?new RegExp(g.re,'i'):null,rs=g.root?[].concat(g.root):null,nt=g.not?new RegExp(g.not,'i'):null;bil=bil||g.both;
     M.muscles.forEach((n,i)=>{if(/\bleft\b/.test(n)&&!bil)return;const R=/\bright\b/.test(n)||(bil&&/\bleft\b/.test(n)),nn=n.replace(/\b(right|left) /,''),r=M.mrow[i];
       if(nt&&nt.test(nn))return;if((re&&re.test(nn))||(rs&&R&&r>=0&&rs.includes(M.MT[r][0])))s.add(i);});return s;};
   const disp=n=>{const s=n.replace(/\b(right|left) /,'').replace(/^set of /,'').replace(/^(long|short|lateral|medial|superficial|deep|humeroulnar|humeral|ulnar|radial|oblique|transverse) head of /,'').replace(/^(clavicular|acromial|spinal|descending|transverse|ascending|abdominal|sternocostal) part of /,'').replace(/ muscle$/,'').replace(/^scalenus (\w+)/,'$1 scalene');return s.charAt(0).toUpperCase()+s.slice(1);};
   function labelsFor(pids,max){const sk=mus.geometry.attributes.aSk.array,P=mus.geometry.attributes.position.array,pid=mus.userData.pid,G={};
     for(let i=0;i<pid.length;i++){const p=pid[i];if(!pids.has(p))continue;const d=disp(M.muscles[p]),g=G[d]||(G[d]={n:d,c:0,seg:{},x:0,y:0,z:0,v:[]});const sg=sk[i*3+2]<0.5?sk[i*3]:sk[i*3+1];g.seg[sg]=(g.seg[sg]||0)+1;g.c++;g.x+=P[i*3];g.y+=P[i*3+1];g.z+=P[i*3+2];if(g.v.length<4000)g.v.push(i);}
     return Object.values(G).sort((a,b)=>b.c-a.c).slice(0,max||6).map(g=>{const cx=g.x/g.c,cy=g.y/g.c,cz=g.z/g.c;let best=g.v[0],bd=1e18;for(const i of g.v){const d=(P[i*3]-cx)**2+(P[i*3+1]-cy)**2+(P[i*3+2]-cz)**2;if(d<bd){bd=d;best=i;}}
       const seg=sk[best*3+2]<0.5?sk[best*3]:sk[best*3+1];return {n:g.n,a:{p:new THREE.Vector3(P[best*3],P[best*3+1],P[best*3+2]),seg},v:g.v,c:[cx,cy,cz]};});}
   /* move each label's anchor to the part of its muscle that faces the camera; hide labels of muscles seen only from behind */
   const IM=new THREE.Matrix4(),DV=new THREE.Vector3();function faceLabs(arr){if(!arr||!arr.length)return;ROOT.updateMatrixWorld(true);IM.copy(ROOT.matrixWorld).invert();DV.copy(camera.position).sub(controls.target).transformDirection(IM);
     const P=mus.geometry.attributes.position.array,Nn=mus.geometry.attributes.normal.array,sk=mus.geometry.attributes.aSk.array,pid=mus.userData.pid;
     const CP=camera.position.clone().applyMatrix4(IM),VX=5,occ=new Map(),key=(x,y,z)=>(Math.floor(x/VX)+512)+(Math.floor(y/VX)+512)*1024+(Math.floor(z/VX)+64)*1048576;
     {const hi=mus.geometry.attributes.aHi&&mus.geometry.attributes.aHi.array;for(let i=0;i<pid.length;i++){if(hi&&hi[i]<0.25)continue;occ.set(key(P[i*3],P[i*3+1],P[i*3+2]),pid[i]);}
      if(bone.visible){const B=bone.geometry.attributes.position.array;for(let i=0;i<B.length;i+=3)occ.set(key(B[i],B[i+1],B[i+2]),-1);}}
     const clear=(x,y,z,own)=>{let dx=CP.x-x,dy=CP.y-y,dz=CP.z-z;const l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;for(let t=4;t<Math.min(l,420);t+=2.5){const o=occ.get(key(x+dx*t,y+dy*t,z+dz*t));if(o!==undefined&&!own.has(o))return false;}return true;};
     for(const L of arr){if(!L.v)continue;let R=1;for(const i of L.v)R=Math.max(R,Math.hypot(P[i*3]-L.c[0],P[i*3+1]-L.c[1],P[i*3+2]-L.c[2]));
       /* round 6: candidates ranked by how squarely they face the camera, then the first one with a clear line of sight wins (a coarse
          voxel map of the solid muscles and bones is ray-marched towards the camera); a muscle hidden behind another loses its label */
       const cand=[];for(const i of L.v){const f=Nn[i*3]*DV.x+Nn[i*3+1]*DV.y+Nn[i*3+2]*DV.z;if(f<0.2)continue;const o=(P[i*3]-L.c[0])*DV.x+(P[i*3+1]-L.c[1])*DV.y+(P[i*3+2]-L.c[2])*DV.z;cand.push([f+0.6*o/R-0.8*Math.hypot(P[i*3]-L.c[0],P[i*3+1]-L.c[1],P[i*3+2]-L.c[2])/R,i]);}
       cand.sort((a,b)=>b[0]-a[0]);const own=new Set();for(const i of L.v)own.add(pid[i]);let best=-1;
       for(let c=0;c<cand.length&&c<80;c+=c<20?1:4){const i=cand[c][1];if(!occ||clear(P[i*3]+Nn[i*3]*3,P[i*3+1]+Nn[i*3+1]*3,P[i*3+2]+Nn[i*3+2]*3,own)){best=i;break;}}
       L.hide=best<0;if(best>=0){L.a.p.set(P[best*3],P[best*3+1],P[best*3+2]);L.a.seg=sk[best*3+2]<0.5?sk[best*3]:sk[best*3+1];}}}
   stage.style.position='relative';const LS=document.createElementNS('http://www.w3.org/2000/svg','svg');LS.setAttribute('class','a3-stimlab');LS.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;font:600 12.5px/1 system-ui,-apple-system,Segoe UI,sans-serif';stage.appendChild(LS);
   function boneLabels(bs){const out=[];if(!bs)return out;const P=bone.geometry.attributes.position.array,pid=bone.userData.pid,sk=bone.geometry.attributes.aSk.array;
     /* round 6: the small bones of the hand are grouped (carpals, metacarpals, phalanges) so a hand-covering block does not list fifteen
        phalanges; at most five labels, proximal first */
     const grp=n=>{const m=n.replace(/^(right|left) /,'');if(/phalanx/.test(m))return 'Phalanges';if(/metacarpal/.test(m))return 'Metacarpals';if(/scaphoid|lunate|triquetr|pisiform|trapez|capitate|hamate/.test(m))return 'Carpals';if(/^(radius|ulna)$/.test(m))return 'Radius and ulna';return m.charAt(0).toUpperCase()+m.slice(1);};
     const G={};for(const n in bs){if(bs[n]!=='yes'&&bs[n]!=='part')continue;const id=M.bones.indexOf(n);if(id<0)continue;const k=grp(n),g=G[k]||(G[k]={ids:new Set(),y:0,p:0});g.ids.add(id);if(bs[n]==='yes')g.y++;else g.p++;}
     for(const k in G){const g=G[k];let cx=0,cy=0,cz=0,c=0;for(let i=0;i<pid.length;i++)if(g.ids.has(pid[i])){cx+=P[i*3];cy+=P[i*3+1];cz+=P[i*3+2];c++;}if(!c)continue;cx/=c;cy/=c;cz/=c;
       let best=-1,bd=1e18;for(let i=0;i<pid.length;i++)if(g.ids.has(pid[i])){const d=k==='Scapula'?-(P[i*3+2]+0.6*P[i*3]*Math.sign(cx)):(P[i*3]-cx)**2+(P[i*3+1]-cy)**2+(P[i*3+2]-cz)**2-(P[i*3+1]<cy?400:0);if(d<bd){bd=d;best=i;}}
       const seg=sk[best*3+2]<0.5?sk[best*3]:sk[best*3+1];out.push({n:k+(bs.__plain?'':(g.p===0?' · covered':' · partly covered')),z:cz,a:{p:new THREE.Vector3(P[best*3],P[best*3+1],P[best*3+2]),seg}});}
     return out.sort((a,b)=>b.z-a.z).slice(0,5);}
   /* bony landmarks for the skin stage of a coverage view (dermatomes or nerves): taken from the bone meshes and carried to the nearest
      skin point on the right side; each one is hidden while its skin faces away from the camera */
   const SMK={};
   function skinMarks(kind){if(!kind)return [];if(SMK[kind])return SMK[kind];
     const P=bone.geometry.attributes.position.array,pid=bone.userData.pid,sk=bone.geometry.attributes.aSk.array,SP=SKIN.pos,SN=SKIN.nrm,SA=SKIN.att,nB=SKIN.nB,L=[];
     const of=nm=>{const id=M.bones.indexOf(nm),o=[];if(id>=0)for(let i=0;i<pid.length;i++)if(pid[i]===id)o.push(i);return o;};
     const X=i=>P[i*3],Y=i=>P[i*3+1],Z=i=>P[i*3+2],zr=a=>{let lo=1e9,hi=-1e9;for(const i of a){lo=Math.min(lo,Z(i));hi=Math.max(hi,Z(i));}return [lo,hi];};
     const best=(a,keep,sc)=>{let b=-1,bs=-1e18;for(const i of a)if(keep(i)){const q=sc(i);if(q>bs){bs=q;b=i;}}return b;};
     const put=(n,i,q)=>{if(i<0)return;const p=q||[X(i),Y(i),Z(i)];let bv=-1,bd=3600;for(let v=0;v<nB;v++){if(SP[v*3]>-2||((SA[v*4+1]>>4)&1))continue;const d=(SP[v*3]-p[0])**2+(SP[v*3+1]-p[1])**2+(SP[v*3+2]-p[2])**2;if(d<bd){bd=d;bv=v;}}if(bv<0)return;
       L.push({n,a:{p:new THREE.Vector3(SP[bv*3],SP[bv*3+1],SP[bv*3+2]),seg:sk[i*3+2]<0.5?sk[i*3]:sk[i*3+1]},nrm:new THREE.Vector3(SN[bv*3],SN[bv*3+1],SN[bv*3+2]),th:kind==='leg'?0.1:-0.2});};
     if(kind==='leg'){const hip=of('right hip bone'),fem=of('right femur'),pat=of('right patella'),tib=of('right tibia'),fib=of('right fibula'),[,ft]=zr(fem),[tl,th]=zr(tib),[fl,fh]=zr(fib);
       let hx=0,hn=0;for(const i of fem)if(Z(i)>ft-25){hx+=X(i);hn++;}hx/=hn||1;
       const asis=best(hip,i=>Z(i)>ft+20&&X(i)-hx<-8,i=>-Y(i)),pt=best(hip,i=>X(i)>-30&&X(i)<-10&&Z(i)<ft,i=>-Y(i));
       put('ASIS',asis);if(asis>=0&&pt>=0)put('Inguinal ligament',asis,[(X(asis)+X(pt))/2,(Y(asis)+Y(pt))/2,(Z(asis)+Z(pt))/2]);
       put('Patella',best(pat,()=>true,i=>-Y(i)));put('Tibial tuberosity',best(tib,i=>Z(i)<th-25&&Z(i)>th-75,i=>-Y(i)));put('Head of fibula',best(fib,i=>Z(i)>fh-25,i=>-X(i)));
       put('Medial malleolus',best(tib,i=>Z(i)<tl+45,i=>X(i)));put('Lateral malleolus',best(fib,i=>Z(i)<fl+40,i=>-X(i)));}
     else{const sc=of('right scapula'),hum=of('right humerus'),ul=of('right ulna'),ra=of('right radius'),[,sh]=zr(sc),[hl]=zr(hum),[,uh]=zr(ul);
       put('Acromion',best(sc,i=>Z(i)>sh-45,i=>-X(i)));put('Lateral epicondyle',best(hum,i=>Z(i)<hl+45,i=>-X(i)));put('Medial epicondyle',best(hum,i=>Z(i)<hl+45,i=>X(i)));
       put('Olecranon',best(ul,i=>Z(i)>uh-40,i=>Y(i)));put('Radial styloid',best(ra,()=>true,i=>-Z(i)));put('Ulnar styloid',best(ul,()=>true,i=>-Z(i)));}
     return SMK[kind]=L;}
   const SMV=new THREE.Vector3(),SMI=new THREE.Matrix4();
   function faceSkinMarks(){ROOT.updateMatrixWorld();SMI.copy(ROOT.matrixWorld).invert();const cp=camera.position.clone().applyMatrix4(SMI);
     for(const L of ST.lab){if(!L.nrm)continue;SMV.copy(cp).sub(L.a.p).normalize();L.hide=SMV.dot(L.nrm)<(L.th??-0.2);}}  /* leg marks need the skin to face the camera (seen edge-on, the far groin was labelled); arm marks keep a looser test (epicondyles) */
   let CHIP=['Skin · dermatomes','Muscle · myotomes','Bone · osteotomes'];
   function legMode(){if(!ST.seq)return 0;const st=ST.seq.st;return st<=1?1:(st===2||(st===3&&(ST.seq.tt||0)<10.4))?2:3;}
   function legLay(w){const md=legMode();let L=md===1?ST.leg:md===2?ST.legM:ST.legB;if(!L||!L.length)return null;const mw=Math.max(150,w*0.5-10),h=stage.clientHeight,y0=md<=2?20:12,ymax=Math.max(y0+21*3,h*0.5);
     /* round 7: long nerve names are shortened, fully covered entries come first, and the legend never takes more than half the pane */
     const AB=t=>t.replace('Superficial branch of radial nerve','Superficial radial n.').replace(/cutaneous/g,'cut.').replace(/ nerve of /g,' n. of ').replace(/ nerves\b/g,' nn.').replace(/ nerve\b/g,' n.');
     L=L.map(q=>[md===1?AB(q[0]):q[0],q[1]]);if(md===1)L=L.filter(q=>!/\(partly\)/.test(q[0])).concat(L.filter(q=>/\(partly\)/.test(q[0])));
     const lay=A=>{let x=10,y=y0;const it=[];for(const q of A){const iw=14+6+q[0].length*6.7+12;if(x>10&&x+iw>mw){x=10;y+=21;}it.push({q,x,y});x+=iw;}return {it,y};};
     let r=lay(L),k=L.length;while(r.y>ymax&&k>1){k--;r=lay(L.slice(0,k).concat([['+'+(L.length-k)+' more in the list','']]))}
     return {md,it:r.it,H:r.y+21+6};}
   function legH(){const g=legLay(stage.clientWidth);return g?g.H:0;}
   function chips(w,h){const g=legLay(w);if(!g)return '';const sp=[];for(const {q} of g.it)if(q[1].indexOf('stripe:')===0&&sp.indexOf(q[1].slice(7))<0)sp.push(q[1].slice(7));let o='<defs>'+sp.map((c,i)=>'<pattern id="a3s'+i+'" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#D9AE92"/><rect width="3" height="6" fill="'+c+'"/></pattern>').join('')+'</defs><defs><pattern id="a3str" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#C4524A"/><rect width="3" height="6" fill="#E8C2B4"/></pattern><pattern id="a3hat" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="4" height="4" fill="#9AA6BC"/><rect width="2" height="4" fill="#E9DCCB"/></pattern></defs>';
     if(g.md<=2)o+='<text x="10" y="14" fill="#fff" stroke="rgba(6,12,28,.9)" stroke-width="3" paint-order="stroke" style="font-size:11px">'+(g.md===1?(ST.legT||'Numb skin'):(ST.legMT||'Weak muscles, by root'))+'</text>';
     for(const {q,x,y} of g.it)o+=!q[1]?'<text x="'+x+'" y="'+(y+11)+'" fill="#fff" stroke="rgba(6,12,28,.9)" stroke-width="3" paint-order="stroke" style="font-style:italic">'+q[0]+'</text>':'<g><rect x="'+x+'" y="'+y+'" width="14" height="14" rx="3" fill="'+(q[1]==='hatch'?'url(#a3hat)':q[1]==='stripe'?'url(#a3str)':q[1].indexOf('stripe:')===0?'url(#a3s'+sp.indexOf(q[1].slice(7))+')':q[1])+'" stroke="rgba(255,255,255,.8)"/><text x="'+(x+20)+'" y="'+(y+11)+'" fill="#fff" stroke="rgba(6,12,28,.9)" stroke-width="3" paint-order="stroke">'+q[0]+'</text></g>';return o;}
   function drawLabels(){const w=stage.clientWidth,h=stage.clientHeight;if(!ST.lab.length){const c=chips(w,h);if(c)LS.innerHTML=c;else if(LS.firstChild)LS.innerHTML='';return;}
     ROOT.updateMatrixWorld();const pts=[];for(const L of ST.lab){if(L.hide)continue;RIG.posed(L.a,V);V.applyMatrix4(ROOT.matrixWorld).project(camera);if(V.z>1||Math.abs(V.x)>1.05||Math.abs(V.y)>1.05)continue;{let n=L.n;const mx=Math.floor((w*0.62-28)/6.7);if(n.length>mx){const AB={Extensor:'Ext.',Flexor:'Flex.',Abductor:'Abd.',Adductor:'Add.',digitorum:'dig.',pollicis:'poll.',radialis:'rad.',ulnaris:'uln.',longus:'long.',brevis:'brev.',superficialis:'superf.',profundus:'prof.',minimi:'min.',indicis:'ind.'};n=n.replace(/\w+/g,x=>AB[x]||x);}if(n.length>mx)n=n.slice(0,Math.max(4,mx-1)).replace(/\s+\S*$/,'')+'…';pts.push({n,x:(V.x+1)/2*w,y:(1-V.y)/2*h,tw:n.length*6.7});}}
     const LH=legH();const side=(arr,right)=>{arr.sort((a,b)=>a.y-b.y);let y=right?14:Math.max(14,LH+10);for(const p of arr){p.ly=Math.max(p.y,y);y=p.ly+21;}const over=y-21-(h-12);if(over>0)for(const p of arr)p.ly-=over;
       return arr.map(p=>{const room=Math.floor(((right?w-p.x:p.x)-36)/6.7);if(p.n.length>room){p.n=p.n.replace(' · partly covered',' · partly').replace(' · covered','').replace(/^Lateral /,'Lat. ').replace(/^Medial /,'Med. ');if(p.n.length>room)p.n=p.n.slice(0,Math.max(4,room-1)).replace(/\s+\S*$/,'')+'…';p.tw=p.n.length*6.7;}
       const x0=right?w-12:12,xe=right?x0-p.tw-6:x0+p.tw+6;return '<path d="M'+xe.toFixed(1)+' '+p.ly.toFixed(1)+'L'+p.x.toFixed(1)+' '+p.y.toFixed(1)+'" stroke="rgba(255,255,255,.8)" stroke-width="1.1" fill="none"/><circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="3" fill="#fff" stroke="rgba(0,0,0,.5)"/><text x="'+x0+'" y="'+(p.ly+4).toFixed(1)+'" text-anchor="'+(right?'end':'start')+'" fill="#fff" stroke="rgba(6,12,28,.9)" stroke-width="3.2" paint-order="stroke">'+p.n+'</text>';}).join('');};
     {/* round 6: when most anchors sit on one half (a limb seen from the side), put every label on that side so no leader crosses the trunk */V.set(0,-20,1250).applyMatrix4(ROOT.matrixWorld).project(camera);const tcx=(V.x+1)/2*w,nl=pts.filter(p=>p.x<tcx).length,one=pts.length>1&&(nl>=0.6*pts.length||nl<=0.4*pts.length)?(nl>=0.6*pts.length?'L':'R'):null;
     const oneR=one==='R'||(one==='L'&&LH&&pts.length*21>h-LH-24);LS.innerHTML=chips(w,h)+(one?side(pts,oneR):side(pts.filter(p=>p.x<w/2),false)+side(pts.filter(p=>p.x>=w/2),true));}}
   function fly(t,p){ST.cam={t0:performance.now(),ft:controls.target.clone(),fp:camera.position.clone(),tt:t,tp:p};}
   function camTick(now){const c=ST.cam;if(!c)return;const k=Math.min(1,(now-c.t0)/750),e=k*k*(3-2*k);controls.target.lerpVectors(c.ft,c.tt,e);camera.position.lerpVectors(c.fp,c.tp,e);if(k>=1){ST.cam=null;faceLabs(ST.lab);faceLabs(ST.labM);}}
   const asp=()=>{const a=stage.clientWidth/Math.max(1,stage.clientHeight);return a<0.85?Math.min(1.9,0.85/a):1;};
   function aimPids(pids,hv){const P=mus.geometry.attributes.position.array,pid=mus.userData.pid,bb=new THREE.Box3();for(let i=0;i<pid.length;i++)if(pids.has(pid[i]))bb.expandByPoint(V.set(P[i*3],P[i*3+1],P[i*3+2]));if(bb.isEmpty())return null;
     ROOT.updateMatrixWorld(true);bb.applyMatrix4(ROOT.matrixWorld);const c=bb.getCenter(new THREE.Vector3()),rr=Math.max(140,bb.getSize(new THREE.Vector3()).length()*0.5),d=hv||[-0.55,0.22,0.8],l=Math.hypot(d[0],d[1],d[2])||1,k=rr*(d[3]||3.1)*asp();
     return {t:c,p:new THREE.Vector3(c.x+d[0]/l*k,c.y+d[1]/l*k,c.z+d[2]/l*k)};}
   function aimMove(id,zoom){const mv=MOVES.find(q=>q.id===id);if(!mv||!mv.cam)return null;const t=RIG.focus(mv,ROOT),cm=mv.cam,cl=Math.hypot(cm[0],cm[1],cm[2])||1,ds=cm[3]*(zoom||1)*asp();return {t,p:new THREE.Vector3(t.x+cm[0]/cl*ds,t.y+cm[1]/cl*ds,t.z+cm[2]/cl*ds)};}
   const BODY={arm:[[-200,-70,1180],[-1,0.15,0.55],1150],shoulder:[[-150,-50,1300],[-0.8,0.25,0.75],900],back:[[-80,30,1300],[-0.3,0.25,-0.95],1350],trunk:[[-40,-60,1150],[-0.35,0.15,1],1900],derm:[[-170,-60,1130],[-0.5,0.15,1],2150],limb:[[-175,-70,1080],[-0.75,0.12,0.7],1720],backarm:[[-200,-50,1120],[-0.9,0.2,-0.6],1150],elbow:[[-228,-82,1040],[-0.6,0.1,1],560],forearm:[[-245,-100,900],[-0.8,0.1,0.75],760],hand:[[-268,-128,730],[-0.45,0.12,1],460],handback:[[-268,-118,730],[-0.45,0.15,-1],460],neck:[[-70,-40,1400],[-0.85,0.15,0.75],700],head:[[-30,-90,1555],[-0.95,0.12,0.35],520],face:[[0,-110,1555],[-0.22,0.08,1],470],occiput:[[-15,-40,1560],[-0.35,0.18,-1],520],headneck:[[-45,-60,1480],[-0.85,0.12,0.6],820],sacrum:[[0,10,885],[-0.25,0.35,-1],640],lumbar:[[0,0,1000],[-0.3,0.3,-1],780],thorback:[[-10,10,1180],[-0.35,0.25,-1],860],abdomen:[[-25,-160,1010],[-0.35,0.15,1],900],groin:[[-70,-150,885],[-0.45,0.2,1],640],flank:[[-110,-60,1020],[-1,0.15,0.25],820],legs:[[0,-60,720],[-0.3,0.12,1],1900],backlegs:[[0,0,760],[-0.3,0.22,-1],1950],perineum:[[0,-60,800],[-0.15,-0.6,-1],760]};
   function aimBody(v){const b=BODY[v.body]||BODY.shoulder,t=new THREE.Vector3(b[0][0],b[0][1],b[0][2]).applyMatrix4(ROOT.matrixWorld),d=v.hv||b[1],l=Math.hypot(d[0],d[1],d[2])||1,k=b[2]*(v.zoom||1)*asp();return {t,p:new THREE.Vector3(t.x+d[0]/l*k,t.y+d[1]/l*k,t.z+d[2]/l*k)};}
   const mix=(a,b,k)=>{const x=new THREE.Color(a),y=new THREE.Color(b);return '#'+x.lerp(y,k).getHexString();};
   window.A3show=function(s){if(!RIG)return;s=s||{kind:'idle'};ST.spec=s;const key=JSON.stringify(s,(k,v)=>k==='amp'?undefined:v);if(key===ST.key)return;ST.key=key;
     autoRot=false;const sp=$('#a3-spin');if(sp)sp.setAttribute('aria-pressed','false');clearMove();PE.uPeelX.value=1e9;PE.uPeelS.value=-1e9;PE.uPeelM.value=-1e9;PE.uCut.value=-1e9;PE.uDB.value=0;PE.uHide.value.set(0,0);SKIN.ghost.visible=false;ST.fade=null;ST.seq=null;SKIN.U.uOne.value=0;SKIN.U.uNm.value=0;PE.uPeelC.value.set(0,0,0,0);if(skin.material.side!==THREE.FrontSide){skin.material.side=THREE.FrontSide;skin.material.needsUpdate=true;}
     const tab=s.cover&&s.cover.tab,want=tab==='derm'?'derm':'myo';if(mode!==want)setMode(want);joints.forEach(j=>j.visible=false);
     const mp=new Map(),all=new Set();(s.groups||[]).forEach(g=>pidsOf(g,s.cover&&s.cover.bilat).forEach(p=>{if(!mp.has(p)||(g.k||1)<mp.get(p))mp.set(p,g.k||1);all.add(p);}));
     if(s.move){RIG.select(s.move,performance.now());RIG.setFrac(0.12);}else RIG.stop();
     RIG.assist=new Set();sel=null;paintMus();RIG.markT(mp,s.ghost!==false);RIG.glow(0);RIG.girdle(s.twitch?null:(s.scap||null),s.twitch?0:(s.dia||0));
     const SEQ=s.kind==='cover'&&s.cover&&s.cover.seq;BCOL=null;let bc=null;if((tab==='osteo'||SEQ)&&s.cover.bones){bc=new Map();for(const n in s.cover.bones){const v=s.cover.bones[n];if(v!=='yes'&&v!=='part')continue;const i=M.bones.indexOf(n);if(i>=0)bc.set(i,s.cover.bones[n]==='yes'?'#FFB43C':'#F6B97A');}}if(!SEQ)BCOL=bc;paintBone();
     if(tab==='derm'){const cv=s.cover.derm||{};SKIN.paint(M.DN.map(n=>!n?null:cv[n]==='yes'?DCOL[n]||'#E5484D':cv[n]==='part'?mix(DCOL[n]||'#E5484D','#D8C9BC',0.55):'#D8C9BC'),null);SKIN.U.uSoft.value=0;}
     ST.lab=s.labels===false||tab==='derm'?[]:labelsFor(all,s.maxLab||6);
     if(SEQ){/* coverage as a dissection: dermatomes on the skin, the skin peels away; blocked myotomes on the muscles, the muscles peel away layer by layer; osteotomes on the bone */
       const cv=s.cover.derm||{},SKT='#D9AE92';SKIN.paint(M.DN.map(n=>!n?null:cv[n]==='yes'||cv[n]==='part'?DCOL[n]||'#E5484D':SKT),null,M.DN.map(n=>!!n&&cv[n]==='part'));SKIN.U.uSoft.value=0;SKIN.U.uOne.value=s.cover.bilat?2:1;
       if(s.cover.nerves){const nv=s.cover.nerves,keys=Object.keys(nv);SKIN.U.uNm.value=1;M.NN.forEach((n,i)=>{if(i>=SKIN.U.uNC.value.length)return;let st=nv[n];if(!st)for(const k of keys)if(k.charAt(0)==='/'&&new RegExp(k.slice(1,-1),'i').test(n)){st=nv[k];break;}
         const base=NERVEC[n]||(NCOL&&NCOL[i])||'#E5484D';SKIN.U.uNC.value[i].set(st==='yes'?base:st==='part'?mix(base,'#FFF4EA',0.5):SKT);});}
       skin.visible=mus.visible=bone.visible=true;skin.material.side=THREE.DoubleSide;skin.material.needsUpdate=true;
       const pc=s.cover.peel||{},cc=pc.c||[-150,-60,1250],R=pc.r||760;PE.uPeelC.value.set(cc[0],cc[1],cc[2],1);PE.uPeelX.value=pc.x!=null?pc.x:-1;{const W={limb:[1,0,0],shoulder:[1,1,0],neck:[1,1,1],leg:[0,0,0,1,0,0],trunk:[0,0,0,0,1,0],trunkleg:[0,0,0,1,1,0],back:[0,0,0,0,0,1],backleg:[0,0,0,1,0,1]}[pc.rg||(cc[2]>=1150?'shoulder':'limb')]||[1,1,0];PE.uPeelW.value.set(W[0],W[1],W[2]);PE.uPeelW2.value.set(W[3]||0,W[4]||0,W[5]||0);}CHIP=[s.cover.nerves?'Skin · nerves':'Skin · dermatomes','Muscle · myotomes','Bone · osteotomes'];
       ST.leg=s.cover.nerves?Object.keys(s.cover.nerves).filter(k=>k.charAt(0)!=='/'&&(s.cover.nerves[k]==='yes'||s.cover.nerves[k]==='part')).map(k=>{const b=NERVEC[k]||(NCOL&&NCOL[M.NN.indexOf(k)])||'#E5484D';return [k.replace(/ \(.*\)$/,'')+(s.cover.nerves[k]==='part'?' (partly)':''),s.cover.nerves[k]==='part'?mix(b,'#FFF4EA',0.5):b];}):Object.keys(cv).filter(k=>cv[k]==='yes'||cv[k]==='part').map(k=>[k+(cv[k]==='part'?' (partly)':''),(cv[k]==='part'?'stripe:':'')+(DCOL[k]||'#E5484D')]);ST.legT=s.cover.legT||(s.cover.nerves?'Numb skin, by nerve':'Numb skin, by root');ST.legMT=s.cover.legMT||null;ST.bW=s.cover.boneWords||null;/* legMT, boneWords [whole, part]: other wording for views that show what a nerve supplies, not what a block covers */
       /* evidence-based map: the zones it leaves to overlap and variation are hatched in the two neighbouring roots' colours */
       if(!s.cover.nerves&&MAP==='eb'&&SKIN.xn&&Object.keys(cv).some(k=>(cv[k]==='yes'||cv[k]==='part')&&SKIN.xn.has(M.DN.indexOf(k))))ST.leg.push(['Overlap / variable','hatch']);
       /* legends for the muscle and bone stages: muscles are tinted by the root that chiefly supplies them (the same colours as the
          dermatomes), striped where the block is partial; bones amber where covered, light where partly covered */
       {const rs={};let part=false;mp.forEach((k,p)=>{const r=M.mrow[p];if(r<0)return;const rt=M.MT[r][0];if(k>=6)part=true;if(!rs[rt])rs[rt]=1;});
        ST.legM=Object.keys(rs).sort((a,b)=>DN_ORDER(a)-DN_ORDER(b)).slice(0,6).map(k=>[k,DCOL[k]||'#B56A6A']);if(part)ST.legM.push(['Striped: partly blocked','stripe']);
        const bv=Object.values(s.cover.bones||{});ST.legB=[];{const bw=s.cover.boneWords;if(bv.includes('yes'))ST.legB.push([bw?bw[0]:'Bone covered','#FFB43C']);if(bv.includes('part'))ST.legB.push([bw?bw[1]:'Partly covered','#F6B97A']);}}
       PE.uCut.value=s.cover.cut!=null?s.cover.cut:(/leg|trunk|back/.test(pc.rg||'')?-1e9:1010);/* round 7: the limb is exempt from the fade (aLb), so the lower body can fade for hand-level views too */
       ST.labM=labelsFor(all,s.maxLab||5);ST.labB=boneLabels(s.cover.boneWords?Object.defineProperty(Object.assign({},s.cover.bones),'__plain',{value:true,enumerable:false}):s.cover.bones);ST.lab=[];{const rg=pc.rg||(cc[2]>=1150?'shoulder':'limb');ST.labS=s.labels===false?[]:skinMarks(/leg/.test(rg)?'leg':rg==='limb'||rg==='shoulder'?'arm':null);ST.fade={o:!s.cover.bilat,a:/leg|trunk|back/.test(rg)};}ST.mp=mp;ST.bcol=bc;ST.seq={t0:performance.now(),hold:s.cover.hold!=null?s.cover.hold:null,st:-1,s0:-30,s1:R,m0:-60,m1:R+PE.uPeelLag.value*Math.max(1,NL)+60};PE.uPeelS.value=-30;PE.uPeelM.value=-60;RIG.markT(mp,false);}
     let c=null;if(s.view&&s.view.move&&s.move)c=aimMove(s.move,s.view.zoom);else if(s.view&&s.view.body)c=aimBody(s.view);else if(all.size)c=aimPids(all,s.view&&s.view.hv);else c=aimBody({body:'shoulder'});if(c)fly(c.t,c.p);};
   window.__a3stimTick=function(now){camTick(now);const s=ST.spec;if(!s||!RIG)return;
     if(s.kind==='stim'){const ph=(now%500)/500,x=ph<0.06?ph/0.06:Math.max(0,1-(ph-0.06)/0.22),c=(s.amp||0)*x;
       if(s.move)RIG.setFrac(0.12+0.38*c);else RIG.glow(Math.min(1,c*2.4));
       if(s.twitch&&(s.scap||s.dia)){const q=s.scap;RIG.girdle(q?{t:q.t.map(v=>v*c),ry:(q.ry||0)*c,rz:(q.rz||0)*c,piv:q.piv}:null,(s.dia||0)*c);}}
     if(ST.seq){const q=ST.seq,tt=q.hold!=null?q.hold:(now-q.t0)/1000,e=(a,b)=>{const k=Math.min(1,Math.max(0,(tt-a)/(b-a)));return k*k*(3-2*k);};
       PE.uPeelS.value=q.s0+(q.s1-q.s0)*e(2.4,5.6);PE.uPeelM.value=q.m0+(q.m1-q.m0)*e(8.6,12.2);const st=tt<2.4?0:tt<5.6?1:tt<8.6?2:tt<12.2?3:4;q.tt=tt;
       if(st!==q.st){q.st=st;skin.visible=st<2;mus.visible=st<4;PE.uDB.value=st<2?4:0;if(st===2||st===3)RIG.markT(ST.mp,true);else RIG.markT(ST.mp,false);if((st>=3)!==(BCOL===ST.bcol)){BCOL=st>=3?ST.bcol:null;paintBone();}ST.lab=st===2?ST.labM:st===4?ST.labB:st<=1?ST.labS||[]:[];if(window.A3onStage)try{window.A3onStage(st);}catch(er){}}}
     if(ST.seq&&ST.fade)fadeLimbs();
     if(ST.seq&&ST.lab===ST.labS&&ST.lab.length)faceSkinMarks();drawLabels();};
   /* coverage views painted on the right side: seen from the patient's left (medial view of the right limb), the left arm and leg stand
      in front of the painted skin and fade to a faint outline; for the lower limb and trunk, the right arm fades too when the view is
      from the right side (it hangs over the lateral thigh and flank). Ramped with the view direction, so turning the model is smooth. */
   function fadeLimbs(){const d=camera.position.clone().sub(controls.target).normalize(),ss=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
     const o=ST.fade.o?ss(0.25,0.55,d.x):0,a=ST.fade.a?ss(0.6,0.85,-d.x):0;PE.uHide.value.set(o,a);SKIN.ghost.visible=skin.visible&&(o>0.004||a>0.004);}
  })();
  window.__a3ready=true;if(/trkdbg/.test(location.search)){window.__M=M;window.__mus=mus;window.__bone=bone;}
}
init().catch(e=>{$('#a3-load').textContent='The 3D model could not be loaded: '+e.message;});
