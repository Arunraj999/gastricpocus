/* NORA² live gastric scanner. Sagittal epigastric plane at the level of the aorta, curved array.
   Simulated in real time on the graphics card: speckle that moves with the tissue, breathing, antral contractions,
   posterior enhancement behind fluid and acoustic shadowing behind solid content.
   Original simulation by NORA² (Dr Arun Mohanraj FRCA EDRA). Not a recording of a patient.
   GSCAN.mount(el, {state:'empty'|'fluid'|'milk'|'solid', pos:'rld'|'supine', labels:true}) */
(function () {
  "use strict";
  var RC = 45, TH = 0.62, DEPTH = 150;               // probe radius (mm), half-angle (rad), depth (mm)
  // antrum geometry per state, in mm: centre x (+ caudad), depth y, radii a (cranio-caudal) and b (antero-posterior), wall thickness
  var ANT = {
    empty: { x: 18, y: 47, a: 11.5, b: 8.5, w: 5.6, k: 0 },
    fluid: { x: 24, y: 55, a: 25, b: 17, w: 2.6, k: 1 },
    milk:  { x: 25, y: 56, a: 26, b: 18, w: 2.6, k: 2 },
    solid: { x: 26, y: 57, a: 29, b: 20, w: 2.5, k: 3 }
  };
  var SUPINE = { empty: 1, fluid: 0.62, milk: 0.86, solid: 0.9 };   // relative antral size when supine

  var VS = "attribute vec2 p;varying vec2 v;void main(){v=p*0.5+0.5;gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision highp float;varying vec2 v;",
    "uniform vec2 res;uniform float t,bx,con,gain,frz;uniform vec4 an;uniform vec2 aw;uniform vec4 view;",
    "const float RC=45.,TH=0.62,DEP=150.;",
    "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
    "float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fbm(vec2 p){return .55*vn(p)+.3*vn(p*2.1+7.)+.15*vn(p*4.3+3.);}",
    "float ell(vec2 p,vec2 c,vec2 r,float a){p-=c;float s=sin(a),co=cos(a);p=vec2(co*p.x+s*p.y,-s*p.x+co*p.y);float k=length(p/r);return (k-1.)*min(r.x,r.y);}",
    // antrum: returns signed distance to the serosa, using the animated radii
    "vec4 antr(){float sc=1.-con*(an.w<.5?.22:.09);return vec4(an.x+bx,an.y,aw.x*sc,aw.y*sc);}",
    "float wallW(){return an.z*(1.+con*(an.w<.5?.30:.35));}",
    "float liverD(vec2 p){float rr=length(p+vec2(0.,45.))-45.;float lo=40.-.5*p.x-.0012*p.x*p.x+1.5*sin(p.x*.06);return max(max(21.3-rr,(p.y-lo)*.88),-150.-p.x);}",
    "float aoY(float x){return 104.+.045*x;}",
    "float smaY(float x){return mix(aoY(x)-10.,88.+.03*x,smoothstep(-40.,-14.,x));}",
    // attenuation weight of the tissue at p (soft tissue = 1, compensated by the time-gain curve)
    "float att(vec2 p,vec2 q){vec4 A=antr();float d=ell(q,A.xy,A.zw,-.08);",
    " if(d<0.){float inner=d+wallW();if(inner<0.){if(an.w<.5)return 1.;if(an.w<1.5)return .12;if(an.w<2.5)return 1.25;return (inner>-9.? 9.:14.);}return 1.;}",
    " if(ell(q,vec2(80.,33.),vec2(10.,7.),.25)<0.)return 7.;",
    " if(abs(p.y-aoY(p.x))<10.)return .15;",
    " if(p.y>122.+.045*p.x){float u=mod(p.x+140.,34.);return u>6.?30.:4.;}",
    " return 1.;}",
    "void main(){",
    " vec2 px=v*res;px.y=res.y-px.y;",
    " vec2 p=vec2((px.x-view.x)/view.z,(px.y-view.y)/view.z);",                    // mm, y = depth from skin at the centre
    " vec2 o=p-vec2(0.,-RC);float r=length(o)-RC,th=atan(o.x,o.y);",
    " if(r<0.||r>DEP||abs(th)>TH){gl_FragColor=vec4(0.,0.,0.,1.);return;}",
    " float mob=smoothstep(18.,24.,r);vec2 q=vec2(p.x-bx*mob,p.y);",                   // deep organs move with breathing
    " float tt=t*(1.-frz);",
    // speckle: two noise fields fixed in tissue, a little decorrelation over time
    " vec2 sp=vec2(q.x/(.85+r*.008),q.y/.4);",
    " float n1=vn(sp)+vn(sp*1.9+11.)*.6-.8,n2=vn(sp+37.)+vn(sp*1.9+53.)*.6-.8;",
    " float n3=vn(sp+vec2(tt*.7,0.)+91.)-.5;",
    " float spk=sqrt(n1*n1+n2*n2+.35*n3*n3)*2.05;",
    " float e=.34;float edge=0.;",
    " float rd=r;",
    // abdominal wall, following the face of the probe
    " if(rd<1.4)e=1.1;",
    " else if(rd<10.5){e=.13+.9*smoothstep(.62,.8,fbm(vec2(th*90.,rd*.9)));}",
    " else if(rd<11.6)e=.95;",
    " else if(rd<18.8){e=.18+.42*smoothstep(.45,.75,vn(vec2(th*14.,rd*1.6)));}",
    " else if(rd<20.)e=1.15;",
    " else if(rd<21.3)e=.5;",
    " else{",
    "  vec4 A=antr();float ww=wallW();float dA=ell(q,A.xy,A.zw,-.08);",
    "  float dL=liverD(q);",
    "  if(dA<0.){",
    "   float f=-dA/ww;",
    "   if(f<1.){e=f<.13?1.15:f<.55?.06:f<.72?1.0:f<.93?.16:1.2;}",               // serosa, muscularis propria, submucosa, mucosa, mucosal interface
    "   else{float g=-dA-ww;",
    "    if(an.w<.5){e=.75+.4*vn(q*1.3+tt*.2);}",                                    // collapsed lumen: apposed mucosa
    "    else if(an.w<1.5){vec2 b=q*vec2(1.4,1.7)+vec2(sin(tt*.5)*1.5,-tt*1.1);float s=vn(b);e=.012+2.2*smoothstep(.93,.985,s)*smoothstep(0.,4.,g);}",
    "    else if(an.w<2.5){e=.72+.22*fbm(q*.5+vec2(tt*.15,tt*.1));}",
    "    else{float fr=smoothstep(0.,1.5,g)*exp(-g/6.);e=.35+2.6*fr*(.6+.8*fbm(q*.9));}",
    "   }",
    "  }else if(dL<0.){e=.27+.04*fbm(q*.08);",
    "   float vd=min(ell(q,vec2(-48.,52.),vec2(4.,3.2),0.),min(ell(q,vec2(-90.,40.),vec2(5.,3.6),0.),ell(q,vec2(-25.,34.),vec2(2.6,2.),0.)));",
    "   if(vd<0.)e=.02;edge+=.55*exp(-vd*vd*4.);",
    "  }else if(ell(q,vec2(80.,33.),vec2(10.,7.),.25)<0.){e=.6;}",
    "  else if(ell(q,vec2(-12.,76.),vec2(34.,8.),.04)<0.){e=.68+.2*fbm(q*.9);}",
    "  else if(ell(q,vec2(-30.,82.),vec2(4.2,3.6),0.)<0.){e=.02;}",
    "  else{float ay=aoY(p.x),sy=smaY(p.x);",
    "   if(abs(p.y-ay)<10.){e=.015;}",
    "   else if(p.x>-46.&&abs(p.y-sy)<3.3){e=.02;}",
    "   else if(p.y>122.+.045*p.x){float u=mod(p.x+140.,34.);e=u>6.?(p.y<123.6+.045*p.x?1.7:.03):.1;}",
    "   else if(p.y>ay+10.){e=.17+.15*fbm(q*.4);}",
    "   else{e=.5+.75*smoothstep(.3,.9,fbm(q*.35))+.45*smoothstep(.6,.92,vn(q*1.1));}",
    "  }",
    // bright interfaces, strongest where the boundary faces the beam
    "  vec2 bd=normalize(o);",
    "  float g1=dA;edge+=1.3*exp(-g1*g1*2.2);",
    "  edge+=1.2*exp(-dL*dL*1.6)*step(21.5,p.y);",
    "  float dp=ell(q,vec2(-12.,76.),vec2(34.,8.),.04);edge+=.45*exp(-dp*dp*1.2);",
    "  float da=abs(abs(p.y-aoY(p.x))-10.);edge+=1.7*exp(-da*da*3.);",
    "  float ds=abs(abs(p.y-smaY(p.x))-3.3);edge+=1.0*exp(-ds*ds*4.)*step(-46.,p.x);",
    "  float dv=ell(q,vec2(-30.,82.),vec2(4.2,3.6),0.);edge+=.9*exp(-dv*dv*3.);",
    "  float db=ell(q,vec2(80.,33.),vec2(10.,7.),.25);edge+=2.2*exp(-db*db*.8)*step(db,.8);",
    " }",
    // attenuation along the beam: posterior enhancement and shadows
    " float T=0.;float st=r/28.;",
    " for(int i=1;i<28;i++){float rr=st*float(i);vec2 pp=vec2(0.,-RC)+(RC+rr)*vec2(sin(th),cos(th));vec2 qq=vec2(pp.x-bx*smoothstep(18.,24.,rr),pp.y);T+=(att(pp,qq)-1.)*st;}",
    " float tr=exp(-T*.022);tr=clamp(tr,.03,2.2);",
    " float val=(e*spk+edge*(.55+.5*spk))*tr;",
    " val*=gain*(1.+.25*smoothstep(80.,150.,r))*smoothstep(0.,.02,TH-abs(th))*(1.-smoothstep(DEP-5.,DEP,r));",
    " float db2=20.*log(val+1e-4)/2.3026;float g=clamp((db2+28.)/36.,0.,1.);g=pow(g,1.7);",
    " gl_FragColor=vec4(vec3(g*.985,g*.99,g)*1.,1.);",
    "}"].join("\n");

  function mount(el, opt) {
    opt = opt || {};
    var st = opt.state || "empty", pos = opt.pos || "rld", gain = 1, frozen = false, showLab = opt.labels !== false, meas = false;
    el.classList.add("gscan");
    el.innerHTML = '<canvas></canvas><svg class="gs-ov" xmlns="http://www.w3.org/2000/svg"></svg>';
    var cv = el.querySelector("canvas"), ov = el.querySelector("svg");
    var gl = cv.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
    if (!gl) { el.innerHTML = '<p class="note">This browser cannot show the live scanner (WebGL is switched off).</p>'; return null; }
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); } return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["res", "t", "bx", "con", "gain", "frz", "an", "aw", "view"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var lastBx = 0, W = 0, H = 0, view = [0, 0, 1], t0 = performance.now(), tf = 0, cur = null, tgt = null;
    function geomFor(s, ps) { var A = ANT[s], k = ps === "supine" ? SUPINE[s] : 1; return { x: A.x - (1 - k) * 6, y: A.y - (1 - k) * 4, a: A.a * k, b: A.b * k, w: A.w * (k < 1 && A.k ? 1.15 : 1), k: A.k }; }
    function size() {
      var r = el.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(320, Math.round(r.width * dpr)); H = Math.round(W * 0.72);
      cv.width = W; cv.height = H; gl.viewport(0, 0, W, H);
      var hw = (RC + DEPTH) * Math.sin(TH), sag = RC * (1 - Math.cos(TH)), k = Math.min(W * 0.98 / (2 * hw), H * 0.95 / (DEPTH + sag));
      view = [W / 2, H * 0.03 + sag * k, k];
      ov.setAttribute("viewBox", "0 0 " + W + " " + H); drawOv();
    }
    function X(x) { return view[0] + x * view[2]; } function Y(y) { return view[1] + y * view[2]; }
    cur = geomFor(st, pos); tgt = cur;
    function drawOv() {
      var s = "", k = view[2], fs = Math.max(11, W / 52), A = cur, bxn = frozen ? 0 : 0;
      // depth scale (cm)
      for (var d = 0; d <= 14; d += 2) { var yy = Y(d * 10); s += '<line x1="' + (W - 18) + '" x2="' + (W - 8) + '" y1="' + yy + '" y2="' + yy + '" stroke="#9fb2d8" stroke-width="1.5"/><text x="' + (W - 24) + '" y="' + (yy + 4) + '" fill="#9fb2d8" font-size="' + fs * 0.85 + '" text-anchor="end" font-family="DM Mono,monospace">' + d + '</text>'; }
      s += '<circle cx="' + X(-62) + '" cy="' + Y(4) + '" r="' + fs * 0.45 + '" fill="#3ee6c8"/>';
      s += '<text x="10" y="' + (H - 10) + '" fill="#9fb2d8" font-size="' + fs * 0.85 + '" font-family="DM Mono,monospace">' + T("Cephalad") + '</text><text x="' + (W - 10) + '" y="' + (H - 10) + '" fill="#9fb2d8" font-size="' + fs * 0.85 + '" text-anchor="end" font-family="DM Mono,monospace">' + T("Caudad") + '</text>';
      if (showLab) {
        var L = [[T("Liver (left lobe)"), -55, 38, "#ffffff"], [T("Antrum"), A.x + lastBx, A.y - A.b - 4, "#F6B92B"], [T("Pancreas"), -30, 74, "#ffffff"], [T("SMA"), 52, 82, "#ff8a8a"], [T("Aorta"), -40, 106, "#ff6b6b"], [T("Vertebral body"), 20, 137, "#dfe6f5"], [T("Rectus abdominis"), -20, 15.5, "#dfe6f5"]];
        L.forEach(function (l) { s += '<text x="' + X(l[1]) + '" y="' + Y(l[2]) + '" fill="' + l[3] + '" font-size="' + fs + '" font-weight="700" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" paint-order="stroke" stroke="rgba(0,0,0,.75)" stroke-width="3">' + l[0] + '</text>'; });
      }
      if (meas) {
        var ax = X(A.x + lastBx), ay = Y(A.y), ra = A.a * k, rb = A.b * k;
        s += '<ellipse cx="' + ax + '" cy="' + ay + '" rx="' + ra + '" ry="' + rb + '" transform="rotate(' + (-0.08 * 57.3) + ' ' + ax + ' ' + ay + ')" fill="none" stroke="#3ee6c8" stroke-width="2" stroke-dasharray="6 4"/>';
        s += '<line x1="' + (ax - ra) + '" y1="' + ay + '" x2="' + (ax + ra) + '" y2="' + ay + '" stroke="#F6B92B" stroke-width="2"/><line x1="' + ax + '" y1="' + (ay - rb) + '" x2="' + ax + '" y2="' + (ay + rb) + '" stroke="#F6B92B" stroke-width="2"/>';
        var cc = 2 * A.a / 10, ap = 2 * A.b / 10, csa = Math.PI * cc * ap / 4;
        s += '<rect x="10" y="10" rx="8" width="' + fs * 15 + '" height="' + fs * (A.k !== 1 ? 6.2 : 4.4) + '" fill="rgba(7,20,50,.85)" stroke="#3ee6c8"/>' +
          '<text x="' + (10 + fs * 0.7) + '" y="' + (10 + fs * 1.4) + '" fill="#fff" font-size="' + fs * 0.9 + '" font-family="DM Mono,monospace">CC ' + cc.toFixed(1) + ' cm · AP ' + ap.toFixed(1) + ' cm</text>' +
          '<text x="' + (10 + fs * 0.7) + '" y="' + (10 + fs * 2.6) + '" fill="#F6B92B" font-size="' + fs * 0.9 + '" font-family="DM Mono,monospace">CSA = π × CC × AP / 4</text>' +
          '<text x="' + (10 + fs * 0.7) + '" y="' + (10 + fs * 3.8) + '" fill="#3ee6c8" font-size="' + fs * 1.0 + '" font-weight="700" font-family="DM Mono,monospace">= ' + csa.toFixed(1) + ' cm²</text>' + (A.k !== 1 ? '<text x="' + (10 + fs * 0.7) + '" y="' + (10 + fs * 5.6) + '" fill="#ff8a8a" font-size="' + fs * 0.8 + '" font-family="Plus Jakarta Sans,sans-serif" font-weight="700">' + T(A.k === 0 ? 'Empty: no volume to estimate' : 'Not clear fluid: treat as a full stomach; no volume needed') + '</text>' : '');
      }
      ov.innerHTML = s;
    }
    function T(s) { return window.NORA_T ? window.NORA_T(s) : s; }
    var raf = 0, vis = true;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!vis) return;
      if (!frozen) tf = (now - t0) / 1000;
      // ease the antrum towards its target (filling or emptying when the state or position changes)
      var e = 0.06; ["x", "y", "a", "b", "w"].forEach(function (k) { cur[k] += (tgt[k] - cur[k]) * e; }); cur.k = tgt.k;
      var t = tf, bx = 3.4 * Math.sin(2 * Math.PI * t / 4.2), ph = (t % 20) / 20, con = ph > 0.25 && ph < 0.6 ? Math.pow(Math.sin(Math.PI * (ph - 0.25) / 0.35), 2) : 0;
      if (cur.k > 0) con *= 0.6; lastBx = bx;
      gl.uniform2f(U.res, W, H); gl.uniform1f(U.t, t); gl.uniform1f(U.bx, bx); gl.uniform1f(U.con, con); gl.uniform1f(U.gain, gain); gl.uniform1f(U.frz, frozen ? 1 : 0);
      gl.uniform4f(U.an, cur.x, cur.y, cur.w, cur.k); gl.uniform2f(U.aw, cur.a, cur.b); gl.uniform4f(U.view, view[0], view[1], view[2], 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (showLab || meas) { var old = el._lastOv || 0; if (now - old > 120) { el._lastOv = now; drawOv(); } }
    }
    size(); window.addEventListener("resize", size);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { vis = en[0].isIntersecting; }).observe(el);
    raf = requestAnimationFrame(frame);
    return {
      state: function (s) { if (s) { st = s; tgt = geomFor(st, pos); if (frozen) cur = Object.assign({}, tgt); drawOv(); } return st; },
      pos: function (p) { if (p) { pos = p; tgt = geomFor(st, pos); drawOv(); } return pos; },
      gain: function (g) { gain = g; },
      labels: function (v) { showLab = v; drawOv(); },
      freeze: function (v) { frozen = v; if (v) cur = Object.assign({}, tgt); drawOv(); },
      measure: function (v) { meas = v; if (v) { frozen = true; cur = Object.assign({}, tgt); } drawOv(); },
      geo: function () { return cur; }
    };
  }
  window.GSCAN = { mount: mount, ANT: ANT };
})();
