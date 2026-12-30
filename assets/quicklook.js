/* NORA² "quick look" layer: charts, cases and the folded chapter. Own work, plain DOM, no library. Data sit in the page beside each chart. */
(function(){
"use strict";
var D=document,H=D.documentElement;H.classList.add("ql-js");
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(s,r){return (r||D).querySelector(s);} function $$(s,r){return [].slice.call((r||D).querySelectorAll(s));}
function data(box){return JSON.parse($("script[type='application/json']",box).textContent);}
function tabs(box,list,pick){var t=$(".ql-tabs",box),bs=list.map(function(e,i){var b=D.createElement("button");b.type="button";b.textContent=e.tab;b.addEventListener("click",function(){go(i);});t.appendChild(b);return b;});
  function go(i){bs.forEach(function(b,k){b.setAttribute("aria-pressed",k===i);});pick(list[i],i);} go(0);}
/* 10,000 dots, one per block: the number coloured is the published rate */
$$("[data-ql=dots]").forEach(function(box){var d=data(box),c=$("canvas",box),g=c.getContext("2d"),N=100,S=1000,cell=S/N,now=0,raf;c.width=c.height=S;
  var half=0;
  function dot(x,y,r,a,b){g.beginPath();g.arc(x,y,r,a||0,b||6.2832);g.fill();}
  function draw(k){var few=k<10&&(k||half);g.clearRect(0,0,S,S);for(var i=0;i<N*N;i++){var on=!few&&i<k;g.fillStyle=on?"#F0A81C":"#48609C";dot((i%N+.5)*cell,(Math.floor(i/N)+.5)*cell,on?cell*.44:cell*.3);}
    /* a handful of dots is drawn larger, so that it can be found */
    if(few)for(var j=0;j<(k||1);j++){var x=(6.5+8*j)*cell,y=6.5*cell;g.fillStyle="#0F2A66";dot(x,y,cell*2.6);g.fillStyle="#F0A81C";if(half)dot(x,y,cell*1.7,-1.5708,1.5708);else dot(x,y,cell*1.7);}}
  tabs(box,d.items,function(e){$(".n",box).textContent=e.big;$(".r1",box).innerHTML=e.text;$(".r2",box).innerHTML=e.note||"";c.setAttribute("aria-label",e.alt);cancelAnimationFrame(raf);half=e.half||0;
    var from=now,to=e.dots,t0=null;if(calm){now=to;draw(to);return;}
    (function f(t){if(t0===null)t0=t||0;var p=Math.min(1,((t||0)-t0)/650);p=1-Math.pow(1-p,3);now=Math.round(from+(to-from)*p);draw(now);if(p<1)raf=requestAnimationFrame(f);})();now=to;draw(to);});});
/* two exponential declines from published half-lives, read with a slider or by pointing at the chart */
$$("[data-ql=decay]").forEach(function(box){var d=data(box),svg=$("svg",box),r=$("input",box),W=440,Hh=290,L=56,R=14,T=16,B=36,X=function(h){return L+(W-L-R)*h/d.max;},Y=function(p){return T+(Hh-T-B)*(1-p);},f=function(s,h){return Math.pow(.5,h/s.half);};
  var o="";[0,.25,.5,.75,1].forEach(function(p){o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(p)+'" y2="'+Y(p)+'" stroke="rgba(255,255,255,.13)"/><text x="'+(L-8)+'" y="'+(Y(p)+6)+'" text-anchor="end" font-size="17" fill="#B9C8E8">'+p*100+"%</text>";});
  for(var h=0;h<=d.max;h+=6)o+='<text x="'+X(h)+'" y="'+(Hh-10)+'" text-anchor="middle" font-size="17" fill="#B9C8E8">'+h+(h?"":" h")+"</text>";
  d.series.forEach(function(s){var p="";for(var h=0;h<=d.max;h+=.5)p+=(h?"L":"M")+X(h).toFixed(1)+" "+Y(f(s,h)).toFixed(1);o+='<path d="'+p+'" fill="none" stroke="'+s.col+'" stroke-width="2.5" stroke-linecap="round"/><text x="'+(X(s.at)+8)+'" y="'+(Y(f(s,s.at))-9)+'" font-size="17" font-weight="700" fill="#EEF3FF">'+s.name+"</text>";});
  o+='<line class="cur" y1="'+T+'" y2="'+(Hh-B)+'" stroke="#FFD05A" stroke-width="1.5"/>'+d.series.map(function(s){return '<circle class="pt" r="6" fill="'+s.col+'" stroke="#0F2A66" stroke-width="2"/>';}).join("");svg.setAttribute("viewBox","0 0 "+W+" "+Hh);svg.innerHTML=o;
  var cur=$(".cur",svg),pt=$$(".pt",svg),out=$$(".ql-two b",box),hr=$(".hr",box);
  function set(h){h=Math.max(0,Math.min(d.max,Math.round(h)));r.value=h;hr.textContent=h;cur.setAttribute("x1",X(h));cur.setAttribute("x2",X(h));d.series.forEach(function(s,i){var v=f(s,h);pt[i].setAttribute("cx",X(h));pt[i].setAttribute("cy",Y(v));out[i].textContent=(v>=.0095?Math.round(v*100):"<1")+"%";});r.setAttribute("aria-valuetext",h+" hours: "+d.series.map(function(s,i){return s.name+" "+out[i].textContent;}).join(", "));}
  r.max=d.max;r.addEventListener("input",function(){set(+r.value);});svg.addEventListener("pointermove",function(e){var b=svg.getBoundingClientRect();set(((e.clientX-b.left)/b.width*W-L)/(W-L-R)*d.max);});set(d.start);});
/* two groups, one measure at a time */
$$("[data-ql=pair]").forEach(function(box){var d=data(box),p=$(".ql-pair",box);
  p.innerHTML=d.series.map(function(s){return '<div class="ql-row"><div class="lab"><span><i class="ql-key-sw" style="background:'+s.col+'"></i>'+s.name+' <small></small></span><b></b></div><div class="ql-track"><span class="ql-fill" style="width:0;background:'+s.col+'"></span></div></div>';}).join("");
  tabs(box,d.items,function(e){$$(".ql-row",p).forEach(function(r,i){$("b",r).textContent=e.show[i];$("small",r).textContent=e.n[i];$(".ql-fill",r).style.width=e.v[i]/e.max*100+"%";});$(".r1",box).innerHTML=e.text;});});
/* one value on a slider, read against two or more published statements */
$$("[data-ql=scale]").forEach(function(box){var d=data(box),r=$("input",box),v=$(".v",box),t=$(".ql-two",box);r.min=d.min;r.max=d.max;r.value=d.start;
  t.innerHTML=d.rows.map(function(x){return "<div><span><strong>"+x.name+"</strong></span><p></p></div>";}).join("");
  function set(){var n=+r.value;v.textContent=n;d.rows.forEach(function(x,i){var b=x.bands.filter(function(b){return n<=b.to;})[0],e=t.children[i];e.className=b.k;$("p",e).textContent=b.t;});r.setAttribute("aria-valuetext",n+" "+d.unit);}
  r.addEventListener("input",set);set();});
/* charge = current x time */
$$("[data-ql=charge]").forEach(function(box){var r=$$("input",box),a=$(".a",box),w=$(".w",box),o=$(".ql-sum",box),t=$(".r1",box);
  function set(){var i=+r[0].value,d=+r[1].value,q=i*d*1000;a.textContent=i.toFixed(1);w.textContent=d.toFixed(2);o.textContent=Math.round(q)+" nC";t.textContent="A pulse of 0.1 ms would need "+(i*d/.1).toFixed(d<.1?2:1)+" mA to deliver the same charge.";}
  r.forEach(function(x){x.addEventListener("input",set);});set();});
/* strength-duration curve in multiples of rheobase and chronaxie */
$$("[data-ql=curve]").forEach(function(box){var svg=$("svg",box),r=$("input",box),W=420,Hh=270,L=44,R=14,T=16,B=36,mx=6,my=5,X=function(d){return L+(W-L-R)*d/mx;},Y=function(i){return T+(Hh-T-B)*(1-i/my);},f=function(d){return 1+1/d;},o="",p="",d;
  for(d=0;d<=my;d++)o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(d)+'" y2="'+Y(d)+'" stroke="rgba(255,255,255,'+(d===1?.45:.13)+')"'+(d===1?' stroke-dasharray="6 5"':"")+'/><text x="'+(L-8)+'" y="'+(Y(d)+6)+'" text-anchor="end" font-size="17" fill="#B9C8E8">'+d+"×</text>";
  for(d=1;d<=mx;d++)o+='<text x="'+X(d)+'" y="'+(Hh-10)+'" text-anchor="middle" font-size="17" fill="#B9C8E8">'+d+"×</text>";
  for(d=.25;d<=mx;d+=.05)p+=(p?"L":"M")+X(d).toFixed(1)+" "+Y(f(d)).toFixed(1);
  o+='<path d="'+p+'" fill="none" stroke="#1FA698" stroke-width="2.5"/><text x="'+(W-R-4)+'" y="'+(Y(1)+21)+'" text-anchor="end" font-size="17" font-weight="700" fill="#EEF3FF">Rheobase</text><line class="cur" y1="'+T+'" y2="'+(Hh-B)+'" stroke="#FFD05A" stroke-width="1.5"/><circle class="pt" r="6" fill="#1FA698" stroke="#0F2A66" stroke-width="2"/>';
  svg.setAttribute("viewBox","0 0 "+W+" "+Hh);svg.innerHTML=o;var c=$(".cur",svg),pt=$(".pt",svg);
  function set(){var d=+r.value,i=f(d);$(".hr",box).textContent=d;$(".i",box).textContent=i.toFixed(2);$(".q",box).textContent=(d+1).toFixed(2);c.setAttribute("x1",X(d));c.setAttribute("x2",X(d));pt.setAttribute("cx",X(d));pt.setAttribute("cy",Y(i));r.setAttribute("aria-valuetext",d+" times chronaxie: threshold "+i.toFixed(2)+" times rheobase");}
  r.addEventListener("input",set);set();});
/* choose a part, read what supplies it */
$$("[data-ql=pick]").forEach(function(box){var d=data(box),o=$(".ql-out",box);tabs(box,d.items,function(e){o.innerHTML=e.html;});});
/* choose one or more blocks, see which parts the published studies say they reach: 2 = reached, 1 = in part or not in everyone */
$$("[data-ql=cover]").forEach(function(box){var d=data(box),t=$(".ql-tabs",box),L=$(".ql-reach",box),sum=$(".ql-sum",box),note=$(".ql-note",box),on={},W=["Not shown","In part, or expected from anatomy","Reached in studies"];(d.start||[]).forEach(function(k){on[k]=1;});
  d.blocks.forEach(function(b){var e=D.createElement("button");e.type="button";e.textContent=b.name;e.addEventListener("click",function(){on[b.id]=!on[b.id];set();});b.el=e;t.appendChild(e);});
  L.innerHTML=d.rows.map(function(r){return '<li><i aria-hidden="true"></i><span><b>'+r.name+"</b><small>"+r.nerve+'</small></span><em></em></li>';}).join("");
  function set(){var full=0,part=0,sel=d.blocks.filter(function(b){b.el.setAttribute("aria-pressed",!!on[b.id]);return on[b.id];});
    d.rows.forEach(function(r,i){var m=0,by=[];sel.forEach(function(b){var v=r.by[b.id]||0;if(v)by.push(b.short||b.name);m=Math.max(m,v);});var e=L.children[i];e.className="s"+m;$("em",e).innerHTML="<strong>"+W[m]+"</strong>"+(by.length?"<small>"+by.join(", ")+"</small>":"");if(m===2)full++;if(m===1)part++;});
    sum.textContent=sel.length?full+" of "+d.rows.length+" parts reached in studies"+(part?", "+part+" in part or expected":""):"Choose one or more blocks";
    note.innerHTML=sel.map(function(b){return "<p><b>"+b.name+".</b> "+b.note+"</p>";}).join("");}
  set();});
/* cases, one at a time */
$$("[data-ql=cases]").forEach(function(box){var cs=$$(".ql-case",box),k=0,st=D.createElement("div");st.className="ql-step";
  st.innerHTML='<button type="button">Previous case</button><span aria-live="polite"></span><button type="button">Next case</button>';box.appendChild(st);var b=$$("button",st),n=$("span",st);
  function show(i,move){k=i;cs.forEach(function(c,j){c.hidden=j!==i;});n.textContent="Case "+(i+1)+" of "+cs.length;b[0].disabled=!i;b[1].disabled=i===cs.length-1;if(move)box.scrollIntoView({block:"start",behavior:calm?"auto":"smooth"});}
  b[0].addEventListener("click",function(){show(k-1,1);});b[1].addEventListener("click",function(){show(k+1,1);});
  $$(".ql-opts>div",box).forEach(function(o){var q=$("button",o),fb=$(".fb",o);fb.hidden=true;q.setAttribute("aria-expanded","false");q.addEventListener("click",function(){var on=fb.hidden;fb.hidden=!on;o.classList.toggle("open",on);q.setAttribute("aria-expanded",on);});});show(0);});
/* folded chapter: a link into a closed part opens it first */
function reveal(id,go){var t=id&&D.getElementById(id);if(!t)return false;var hit=false,x=$(":scope>.ql-ch",t);if(x&&!x.open){x.open=true;hit=true;}for(var p=t.parentElement;p;p=p.parentElement)if(p.tagName==="DETAILS"&&!p.open){p.open=true;hit=true;}if(go)t.scrollIntoView({block:"start"});return hit;}
D.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href^='#']");if(a)reveal(a.getAttribute("href").slice(1));},true);
window.addEventListener("hashchange",function(){reveal(location.hash.slice(1),1);});if(location.hash)setTimeout(function(){reveal(location.hash.slice(1),1);},60);
var all=$("#ql-all");if(all)all.addEventListener("click",function(){var ds=$$(".ql-ch"),o=ds.some(function(d){return !d.open;});ds.forEach(function(d){d.open=o;});all.textContent=o?"Close every section":"Open every section";});
window.addEventListener("beforeprint",function(){$$(".ql-ch").forEach(function(d){d.open=true;});});
})();
