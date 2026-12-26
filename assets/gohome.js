/* NORA² "Discharge after a nerve block" page: ten phone calls, sorted by how fast the patient must be seen. Own work for NORA²; nothing is stored, scored or sent. */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll(".gh-call"), function (c) {
    var right = c.getAttribute("data-a"), a = c.querySelector(".gh-a"), v = c.querySelector(".gh-v"), bs = Array.prototype.slice.call(c.querySelectorAll(".gh-b button"));
    c.querySelector(".gh-b").hidden = false; a.hidden = true;
    bs.forEach(function (b) {
      b.addEventListener("click", function () {
        var ok = b.getAttribute("data-v") === right;
        bs.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        v.textContent = ok ? "Correct. " : "Incorrect. "; a.hidden = false; c.classList.add("done");
      });
    });
  });
})();
