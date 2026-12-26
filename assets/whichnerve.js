/* NORA² "Which nerve is it?" page: bedside findings to a likely level. Own work for NORA²; nothing is stored or sent.
   No level is named until all six findings are set. A finding that is not set is never read as normal. */
(function () {
  "use strict";
  var box = document.getElementById("wn"); if (!box) return;
  var H = document.getElementById("wn-h"), P = document.getElementById("wn-p"), L = document.getElementById("wn-look"), rows = Array.prototype.slice.call(box.querySelectorAll(".wn-t"));
  var h0 = H.textContent, p0 = P.textContent, s = {}, K = ["up", "out", "in", "down", "sole", "hip"];
  var NAME = { up: "ankle dorsiflexion", out: "eversion", "in": "inversion", down: "plantarflexion", sole: "sensation on the sole", hip: "hip abduction" };
  function level(f) {
    var up = f.up === "w", out = f.out === "w", inn = f["in"] === "w", down = f.down === "w", sole = f.sole === "w", hip = f.hip === "w", per = up || out, tib = down || sole;
    if (!per && !inn && !tib && !hip) return ["No weakness found", "Record the result and the time. Repeat the tests as the block wears off, or if anything changes.", ""];
    if (hip) {
      if (!per && !inn && !tib) return ["Isolated weakness of hip abduction", "Hip abduction is weak. The foot movements tested are normal. Pain or the operation may explain this. Test the other hip.", "The hip, the back and the pelvis."];
      if (sole) return ["Consider involvement of several roots or the plexus", "Hip abduction is also weak, and sensation on the sole is reduced. An L5 root lesion alone does not explain this. Consider several roots, the plexus, or more than one injury.", "The back and the pelvis. Test the knee, the reflexes and the other leg. Ask about bladder and bowel function."];
      if (inn) return ["The findings are consistent with an L5 root lesion", "Inversion and hip abduction are both weak. The common peroneal nerve supplies neither the hip abductors nor tibialis posterior. A plexus lesion can look the same.", "The back. Ask about low back pain, or pain in the back and side of the thigh. Test the other leg."];
      if (down) return ["Consider a root or plexus lesion", "Hip abduction is also weak. Consider a root, the plexus, or more than one injury.", "The back and the pelvis. Test the ankle jerk, the knee and the other leg."];
      return ["Consider a more proximal lesion", "The common peroneal nerve does not supply the hip abductors. Test inversion once more, with the foot pointed down, because an L5 root lesion usually weakens it.", "The back, the pelvis and the head of the fibula. There may be two problems, or pain at the hip."];
    }
    if (per && !up && down && !inn) return ["Assess S1 function", "Eversion and plantarflexion are weak, and dorsiflexion is spared. A lesion of the S1 root, the plexus or the sciatic nerve could fit.", "The ankle jerk, knee flexion and hip extension. Then the back."];
    if (per && tib) return ["The findings could indicate a sciatic nerve lesion", "The findings involve both the tibial and common peroneal divisions of the sciatic nerve. A lesion of the plexus or the roots can look the same.", "The whole course of the nerve: buttock, thigh, back of the knee, the block site and the surgical site. Check for a haematoma. Then examine the back."];
    if (per && inn) return ["Consider a lesion beyond the common peroneal nerve", "Inversion is weak. Consider the L5 root, the plexus and the sciatic nerve. Normal hip abduction does not distinguish between these possibilities.", "The back, and the sciatic nerve from the buttock to the knee."];
    if (up && out) return ["The findings are consistent with a common peroneal nerve lesion", "Inversion, plantarflexion and sensation on the sole are spared. A partial sciatic injury can look exactly the same, so continue to consider it.", "The head of the fibula. Remove anything that presses there. Then examine the block site and the surgical site."];
    if (up) return ["The findings are consistent with a deep peroneal nerve lesion", "Eversion is spared. Check sensation between the first and second toes.", "The front compartment of the leg, and the head of the fibula."];
    if (out) return ["The findings are consistent with a superficial peroneal nerve lesion", "Dorsiflexion is spared. Check sensation on the outer calf and the top of the foot.", "Examine the lateral compartment of the leg and the proximal course of the superficial peroneal nerve. Injury near the ankle usually affects sensation only."];
    if (sole && !down && !inn) return ["Sensation on the sole is reduced", "All five movements tested are normal. Consider a lesion of the tibial nerve, one of its branches or the S1 root. Test the ankle jerk.", "Behind the knee, the calf and the inner ankle. Then the back."];
    if (inn && !tib) return ["Only inversion is weak", "Tibialis posterior inverts the foot. It is supplied by the tibial nerve, and its main root is L5. Pain or a tendon problem can also explain the weakness.", "The inner ankle for the tendon. Then the nerve behind the knee, and the back."];
    return ["The findings are consistent with a tibial nerve lesion", "Dorsiflexion and eversion are spared. An S1 root lesion can look similar. Test the ankle jerk.", "Behind the knee and the deep calf. If only sensation is lost, check the inner ankle as well."];
  }
  function read() {
    var left = K.filter(function (k) { return !s[k]; }), r;
    if (left.length === K.length) r = [h0, p0, ""];
    else if (left.length) r = [left.length === 1 ? "One test remaining" : left.length + " tests remaining", "Tests still to complete: " + left.map(function (k) { return NAME[k]; }).join(", ") + ". No level is suggested until all six tests are complete.", ""];
    else r = level(s);
    H.textContent = r[0]; P.textContent = r[1]; L.hidden = !r[2]; L.querySelector("p").textContent = r[2];
  }
  rows.forEach(function (r) {
    var k = r.getAttribute("data-t"), bs = Array.prototype.slice.call(r.querySelectorAll("button"));
    bs.forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-v"), on = s[k] === v;
        if (on) delete s[k]; else s[k] = v;
        bs.forEach(function (x) { x.setAttribute("aria-pressed", String(!on && x === b)); });
        read();
      });
    });
  });
  document.getElementById("wn-reset").addEventListener("click", function () {
    s = {}; Array.prototype.forEach.call(box.querySelectorAll(".wn-b button"), function (x) { x.setAttribute("aria-pressed", "false"); }); read();
  });
  if (typeof window !== "undefined") window.NORA2_WN_LEVEL = level;
})();
