/* NORA² "Communicating risk to patients" page: 10,000 dots for one risk. Own work for NORA²; nothing is stored or sent. */
(function () {
  "use strict";
  var c = document.getElementById("wd-dots"); if (!c || !c.getContext) return;
  var bs = Array.prototype.slice.call(document.querySelectorAll("[data-wd]")), out = document.getElementById("wd-say");
  var order = [], seed = 7, i, j, t;
  for (i = 0; i < 10000; i++) order.push(i);
  for (i = 9999; i > 0; i--) { seed = (seed * 16807) % 2147483647; j = seed % (i + 1); t = order[i]; order[i] = order[j]; order[j] = t; }
  function draw(n) {
    var x = c.getContext("2d"), s = c.width / 100, k, p, few = n < 100;
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = "rgba(201,213,238,.30)";
    for (k = 0; k < 10000; k++) x.fillRect((k % 100) * s + s * .25, Math.floor(k / 100) * s + s * .25, s * .5, s * .5);
    x.fillStyle = "#FFD05A";
    for (k = 0; k < n; k++) { p = order[k]; t = p % 100; j = Math.floor(p / 100); if (few) { t = Math.min(97, Math.max(2, t)); j = Math.min(97, Math.max(2, j)); } x.beginPath(); x.arc(t * s + s / 2, j * s + s / 2, few ? s * 1.5 : s * .5, 0, 7); x.fill(); }
  }
  function pick(b) {
    var n = +b.getAttribute("data-wd");
    bs.forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
    draw(n); out.textContent = b.getAttribute("data-say"); c.setAttribute("aria-label", n.toLocaleString("en-GB") + " of 10,000 dots are yellow");
  }
  bs.forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
  pick(bs[0]);
  Array.prototype.forEach.call(document.querySelectorAll('.gh-call button'), function (b) { b.addEventListener('click', function () { var v = b.closest('.gh-call').querySelector('.gh-v'); if (/^Not/.test(v.textContent)) v.textContent = 'Check your answer. '; }); });
})();
