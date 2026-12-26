/* NORA² "Which nerve is it?" page: bedside findings to a likely level. Own work for NORA²; nothing is stored or sent.
   No level is named until all six findings are set. A finding that is not set is never read as normal. */
(function () {
  "use strict";
  var box = document.getElementById("wn"); if (!box) return;
  var H = document.getElementById("wn-h"), P = document.getElementById("wn-p"), L = document.getElementById("wn-look"), rows = Array.prototype.slice.call(box.querySelectorAll(".wn-t"));
  var h0 = H.textContent, p0 = P.textContent, s = {}, K = ["up", "out", "in", "down", "sole", "hip"];
  var NAME = { up: "pulling the foot up", out: "turning the sole outwards", "in": "turning the sole inwards", down: "pushing the foot down", sole: "feeling on the sole", hip: "moving the hip out" };
  function level(f) {
    var up = f.up === "w", out = f.out === "w", inn = f["in"] === "w", down = f.down === "w", sole = f.sole === "w", hip = f.hip === "w", per = up || out, tib = down || sole;
    if (!per && !inn && !tib && !hip) return ["No weakness found", "Write it down with the time. Repeat it as the block wears off, or if anything changes.", ""];
    if (hip) {
      if (!per && !inn && !tib) return ["Look higher than the foot", "The hip is weak and the foot is not. Pain or the operation may explain it. Test the other hip.", "The hip, the back and the pelvis."];
      if (sole) return ["Look above the sciatic nerve", "The hip is weak too, and the sole is numb. L5 alone does not explain that. Think of several roots, the plexus, or more than one injury.", "The back and the pelvis. Test the knee, the reflexes and the other leg. Ask about bladder and bowel."];
      if (inn) return ["The L5 root fits", "Turning in and the hip are both weak. The common peroneal nerve moves neither the hip nor tibialis posterior. The plexus can look the same.", "The back. Ask about low back pain, or pain in the back and side of the thigh. Test the other leg."];
      if (down) return ["Look above the sciatic nerve", "The hip is weak too. Think of a root, the plexus, or more than one injury.", "The back and the pelvis. Test the ankle jerk, the knee and the other leg."];
      return ["Look higher than the common peroneal nerve", "That nerve does not move the hip. Test turning in once more, with the foot pointed down. L5 usually weakens it.", "The back, the pelvis and the head of the fibula. There may be two problems, or pain at the hip."];
    }
    if (per && !up && down && !inn) return ["Check the S1 root", "Turning out and pushing down are weak, and pulling up is spared. S1, the plexus or the sciatic nerve could fit.", "The ankle jerk, bending the knee and straightening the hip. Then the back."];
    if (per && tib) return ["The sciatic nerve could fit", "Movements or feeling from both of its branches are affected. The plexus or the roots can look the same.", "The whole course: buttock, thigh, back of the knee, the block site and the surgery. Is there a haematoma? Then the back."];
    if (per && inn) return ["More than the common peroneal nerve", "Turning in is weak. Consider the L5 root, the plexus and the sciatic nerve. A normal hip does not settle it.", "The back, and the sciatic nerve from the buttock to the knee."];
    if (up && out) return ["The common peroneal nerve fits", "Turning in, pushing down and the sole are spared. A partial sciatic injury can look exactly the same, so do not close the case.", "The head of the fibula. Take off anything that presses there. Then the block site and the surgery."];
    if (up) return ["The deep peroneal nerve fits", "Turning out is spared. Check the feeling between the first and second toes.", "The front compartment of the leg, and the head of the fibula."];
    if (out) return ["The superficial peroneal nerve fits", "Pulling up is spared. Check the feeling on the outer calf and the top of the foot.", "The outer compartment and the nerve high in the leg. Injury near the ankle usually affects feeling only."];
    if (sole && !down && !inn) return ["Feeling on the sole is reduced", "All five movements tested are normal. The tibial nerve or its branches fit, and so does an S1 root. Test the ankle jerk.", "Behind the knee, the calf and the inner ankle. Then the back."];
    if (inn && !tib) return ["Only turning in is weak", "Tibialis posterior does this. Its nerve is the tibial nerve, and its main root is L5. Pain or a tendon problem can also explain it.", "The inner ankle for the tendon. Then the nerve behind the knee, and the back."];
    return ["The tibial nerve fits", "Pulling up and turning out are spared. An S1 root can look similar. Test the ankle jerk.", "Behind the knee and the deep calf. If only the feeling is lost, check the inner ankle too."];
  }
  function read() {
    var left = K.filter(function (k) { return !s[k]; }), r;
    if (left.length === K.length) r = [h0, p0, ""];
    else if (left.length) r = [left.length === 1 ? "One test left" : left.length + " tests left", "Still to test: " + left.map(function (k) { return NAME[k]; }).join(", ") + ". No level is named until all six are done.", ""];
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
