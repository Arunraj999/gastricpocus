/* Interpreting outcome data: zero-event slider, range tool, chart answers. Nothing is stored or sent. */
(function(){
  'use strict';
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var fmt=function(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');};
  function pc(x){var v=x*100;return (v>0&&v<10?v.toFixed(1):Math.round(v))+'%';}
  function wilson(k,n){var z=1.959964,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [k===0?0:Math.max(0,c-h),k===n?1:Math.min(1,c+h)];}
  var S=[10,20,30,50,75,100,150,200,300,500,750,1000,1500,2000,3000,5000,7500,10000];
  var z=$('#ct-zero');
  if(z){
    var u=function(){var n=S[+z.value],hi=1-Math.pow(0.05,1/n),one=Math.round(1/hi);
      $('#ct-zn').textContent=fmt(n);$('#ct-zr').textContent='1 in '+fmt(one);z.setAttribute('aria-valuetext',fmt(n)+' blocks');
      var y=n/460;$('#ct-zy').textContent=y<1?'less than a year':(y<1.5?'about one year':'about '+Math.round(y)+' years');
      var D=hi>=0.03?100:hi>=0.003?1000:10000;$('#ct-zk').textContent=Math.round(hi*D);$('#ct-zs').textContent=fmt(D);};
    z.addEventListener('input',u);u();
  }
  var n=$('#ct-n'),k=$('#ct-k');
  if(n&&k){
    var r=function(){var N=+n.value;k.max=N;if(+k.value>N)k.value=N;var K=+k.value,w=wilson(K,N);
      $('#ct-nv').textContent=N;$('#ct-kv').textContent=K;$('#ct-p').textContent=pc(K/N);$('#ct-lo').textContent=pc(w[0]);$('#ct-hi').textContent=pc(w[1]);
      var b=$('#ct-band');b.style.left=(w[0]*100)+'%';b.style.width=((w[1]-w[0])*100)+'%';$('#ct-dot').style.left=(K/N*100)+'%';
      var q=w[1]-w[0];$('#ct-say').textContent=q>0.3?'The confidence interval is wide, so the estimate is imprecise.':q>0.08?'Do not use this estimate to rank departments.':'The confidence interval spans no more than eight percentage points.';};
    n.addEventListener('input',r);k.addEventListener('input',r);r();
  }
  $$('.ct-g').forEach(function(g){var a=g.getAttribute('data-a'),out=$('.ct-a',g);out.hidden=true;$('.gh-b',g).hidden=false;
    $$('.gh-b button',g).forEach(function(b){b.addEventListener('click',function(){
      $$('.gh-b button',g).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      $('.ct-v',g).textContent=b.getAttribute('data-v')===a?'Correct. ':'Incorrect. ';out.hidden=false;g.classList.add('done');});});});
})();
