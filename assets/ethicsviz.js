/* NORA² ethics page: find the identifying details in a fictitious post. Own work for NORA²; nothing is stored or sent. */
(function () {
  "use strict";
  var post = document.getElementById("et-post"); if (!post) return;
  var btns = Array.prototype.slice.call(post.querySelectorAll(".et-clue")), n = document.getElementById("et-n"), why = document.getElementById("et-why");
  btns.forEach(function (b) {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      b.setAttribute("aria-pressed", "true");
      var left = btns.filter(function (x) { return x.getAttribute("aria-pressed") !== "true"; }).length;
      n.textContent = left; n.nextSibling.textContent = left === 1 ? " identifying detail remaining" : " identifying details remaining";
      why.textContent = b.getAttribute("data-why") + (left ? "" : " You have found all the identifying details in this example. Ask the patient for permission before posting, even if you remove them all.");
    });
  });
})();
