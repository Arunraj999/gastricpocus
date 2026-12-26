/* NORA² myth or fact cards: choose, then read. Own work for NORA²; nothing is stored or sent. */
(function () {
  "use strict";
  var grid = document.getElementById("my-grid"), score = document.getElementById("my-score"); if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".my-card")), done = 0, same = 0;
  cards.forEach(function (c) {
    var ans = c.querySelector(".my-ans"), btns = Array.prototype.slice.call(c.querySelectorAll(".my-btns button")), first = true;
    ans.hidden = true; ans.setAttribute("aria-live", "polite");
    btns.forEach(function (b) {
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        ans.hidden = false;
        if (!first) return; first = false; done++;
        var v = c.getAttribute("data-v"), agree = b.getAttribute("data-a") === "1";
        if (v === "h" || agree === (v === "t")) same++;
        score.hidden = false;
        score.textContent = done < cards.length ? done + " of " + cards.length + " statements opened" : "You have opened all " + cards.length + " statements. Your responses matched the assessments for " + same + " of them.";
      });
    });
  });
})();
