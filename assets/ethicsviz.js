/* NORA² ethics page: find the clues in an invented post. Own work for NORA²; nothing is stored or sent. */
(function () {
  "use strict";
  var post = document.getElementById("et-post"); if (!post) return;
  var btns = Array.prototype.slice.call(post.querySelectorAll(".et-clue")), n = document.getElementById("et-n"), why = document.getElementById("et-why");
  btns.forEach(function (b) {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      b.setAttribute("aria-pressed", "true");
      var left = btns.filter(function (x) { return x.getAttribute("aria-pressed") !== "true"; }).length;
      n.textContent = left; n.nextSibling.textContent = left === 1 ? " clue left" : " clues left";
      why.textContent = b.getAttribute("data-why") + (left ? "" : " That was the last one. Even now, ask the patient before you post.");
    });
  });
})();
