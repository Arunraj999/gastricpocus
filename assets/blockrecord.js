/* NORA² "Documentation of nerve blocks" page: twelve questions for the reader's own last note. Own work for NORA²; nothing is stored or sent. */
(function () {
  "use strict";
  var box = document.getElementById("br"); if (!box) return;
  var rows = Array.prototype.slice.call(box.querySelectorAll(".br-q")), H = document.getElementById("br-h"), P = document.getElementById("br-p"), U = document.getElementById("br-l"), s = {}, h0 = H.textContent, p0 = P.textContent;
  function read() {
    var done = rows.filter(function (r, i) { return s[i]; }).length, no = rows.filter(function (r, i) { return s[i] === "n"; });
    U.textContent = "";
    if (!done) { H.textContent = h0; P.textContent = p0; return; }
    H.textContent = "Your record answers " + (done - no.length) + " of " + rows.length;
    P.textContent = done < rows.length ? "Questions remaining: " + (rows.length - done) + "." : no.length ? "Include these missing items in your next block record:" : "You answered yes to every question. Check that the night team has the information needed to take over care.";
    no.forEach(function (r) { var l = document.createElement("li"); l.textContent = r.getAttribute("data-l"); U.appendChild(l); });
  }
  rows.forEach(function (r, i) {
    var bs = Array.prototype.slice.call(r.querySelectorAll("button"));
    bs.forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-v"), on = s[i] === v; if (on) delete s[i]; else s[i] = v;
        bs.forEach(function (x) { x.setAttribute("aria-pressed", String(!on && x === b)); }); read();
      });
    });
  });
  document.getElementById("br-reset").addEventListener("click", function () { s = {}; Array.prototype.forEach.call(box.querySelectorAll(".br-q button"), function (x) { x.setAttribute("aria-pressed", "false"); }); read(); });
})();
