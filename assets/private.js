/* NORA² "Confidentiality and privacy" page: choose how to ask, and see who hears. Own work for NORA²; nothing is stored or sent. */
(function () {
  "use strict";
  var root = document.querySelector("[data-room]"); if (!root) return;
  var bar = root.querySelector(".wr-b"), bs = Array.prototype.slice.call(bar.querySelectorAll("button")), rs = Array.prototype.slice.call(root.querySelectorAll(".wr-r"));
  function show(s) {
    root.setAttribute("data-s", s);
    bs.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-s") === s)); });
    rs.forEach(function (r) { r.hidden = r.getAttribute("data-s") !== s; });
  }
  bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) show(b.getAttribute("data-s")); });
  bar.hidden = false; show("0");
})();
