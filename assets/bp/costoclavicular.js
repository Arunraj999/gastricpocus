/* NORA² costoclavicular block: the ultrasound picture and the second screen (3D anatomy linked to the needle).
   Reference numbers are those on costoclavicular.html. */
(function () {
  var C = function (n) { return '<a class="cite" href="#ref-' + n + '">' + n + "</a>"; };
  /* muscles reached through each cord (BodyParts3D names, right side; anchored where a lower-limb muscle shares the name) */
  var LC = "coracobrachialis|biceps brachii|\\bbrachialis|pronator teres|flexor carpi radialis",
    MC = "flexor carpi ulnaris|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis|pronator quadratus|abductor pollicis brevis|opponens pollicis|adductor pollicis|digiti minimi (brevis )?of hand|interossei of hand|lumbricals of hand",
    PC = "triceps brachii|anconeus|brachioradialis|extensor carpi radialis|supinator|^extensor digitorum$|extensor digiti minimi|abductor pollicis longus|extensor pollicis|extensor indicis",
    AX = "deltoid|teres minor", SS = "supraspinatus|infraspinatus";
  var bones = { "right scapula": "part", "right humerus": "yes", "right radius": "yes", "right ulna": "yes" };
  ["scaphoid", "lunate", "triquetral", "pisiform", "trapezium", "trapezoid", "capitate", "hamate"].forEach(function (b) { bones["right " + b] = "yes"; });
  ["first", "second", "third", "fourth", "fifth"].forEach(function (m) { bones["right " + m + " metacarpal bone"] = "yes"; });
  bones["proximal phalanx of right thumb"] = bones["distal phalanx of right thumb"] = "yes";
  ["index finger", "middle finger", "ring finger", "little finger"].forEach(function (f) { ["proximal", "middle", "distal"].forEach(function (p) { bones[p + " phalanx of right " + f] = "yes"; }); });

  /* The scan plane of the tissue block on this page: lateral on the left, medial on the right, skin at the top.
     mm per px 0.105 (field 6.7 cm wide, 3.7 cm deep), so that the second rib and the pleura are in view; a linear probe face is
     narrower than this field. Coordinates are written as the picture is seen. The player steers its needle from the right-hand
     side, so turn() hands it the scene turned over, and face() turns the finished drawing back. */
  var SCENE = {
    entry: [0, 46], target: [216.2, 220.3], mm: 0.105, up: 0, ori: ["Lateral", "Medial"],
    fascia: [
      { id: "inv", n: "Deep fascia over deltoid and pectoralis major", res: 12, d: "M0 74.6C0 74.6 74.1 74.3 77.1 74.6C80.2 74.9 83.3 75.7 85.4 76.2C87.5 76.8 89.2 77.2 91.1 78.1C93 79.1 94.4 80.1 96.1 81.4C97.8 82.7 101.6 85 103.8 87.9C106.1 90.8 107.9 94.9 108.6 97.4C109.1 100 108.8 103 109.1 104.7C109.4 106.5 109.6 108 110.4 109.6C111.2 111.3 112.2 112.3 113.4 113.7C114.6 115 117.5 117.9 119 118.9C120.6 120 122 120.7 123.8 121.1C125.7 121.5 276.4 121.1 277.1 121.2C277.8 121.3 278.4 121.5 279 121.8C279.7 122.1 280.3 122.5 281 123C281.6 123.6 286 128.7 286.7 129.3C287.3 129.9 287.8 130.5 288.6 130.9C289.4 131.3 291 131.9 292.4 131.9C293.8 132 295.4 131.5 296.2 131.2C296.9 130.9 297.5 130.5 298.1 129.9C298.7 129.4 299.4 128.6 300 127.8C300.6 127 302 125 302.9 123.4C303.7 121.7 304.8 119 305.7 116.5C306.6 114 311.5 94.9 313.3 91.3C315.2 87.8 318.7 84.1 320.1 82.5C321.5 81 322.6 79.7 324.4 78.5C326.2 77.4 327.8 77 329.8 76.4C331.8 75.8 335.1 74.9 338.1 74.6C341.1 74.3 640 74.6 640 74.6", t: "The first layer under the subcutaneous tissue: over deltoid at the lateral end and over pectoralis major at the medial end. Between the two muscles the line follows the upper surface of subclavius." },
      { id: "pre", n: "Clavipectoral fascia deep to subclavius", res: 18, d: "M0 227C0 227 137.3 227.2 139.9 226.9C142.4 226.7 144.6 226.6 146.9 225.4C149.2 224.3 150.6 222.7 152.4 220.8C154.2 219 164.9 204.4 166.7 202.6C168.5 200.7 169.9 199.1 172.2 198C174.5 196.9 176.6 196.8 179.2 196.5C181.8 196.2 254.7 197.3 274.3 196.5C293.9 195.6 309.1 193.7 328.6 191.7C348.1 189.7 391.4 185 395.2 184.1C399.1 183.2 402.8 181.9 405.7 180.6C408.6 179.2 412 176.5 413.3 175.9C414.6 175.3 415.7 174.8 417.1 174.6C418.6 174.4 640 174.6 640 174.6", t: "The roof of the costoclavicular space. The artery, the vein and the three cords lie under it." },
      { id: "sheathtop", n: "Sheath round the cords", res: 10, d: "M166.1 246.5L166.2 236.3C166.2 236.3 167.6 233.8 168.1 232.3C168.6 230.8 169.5 224.1 170 222C170.5 220 171 218.4 171.9 216.5C172.8 214.6 174.9 211.4 176.7 209.3C178.5 207.2 181.7 204.7 182.4 204.2C183 203.7 183.6 203.3 184.3 203C185 202.6 191.1 200 194.8 199.2C198.5 198.4 201.5 198.4 205.2 198.2C209 198 255.5 197.9 257.6 198.2C259.8 198.5 262.2 199.5 263.3 200.1C264.4 200.6 265.2 201.1 266.2 201.8C267.1 202.6 268.2 203.5 269 204.6C269.9 205.7 270.9 208.4 271.9 209.7C272.9 211 275.2 212.8 275.2 212.8L273.8 215", t: "The fascia that surrounds the three cords. It is often not visible until the injection outlines it (Areeruk 2021)." },
      { id: "sheathbase", n: "Sheath round the cords, deep side", res: 10, d: "M166.1 246.5L166.2 257.2C166.2 257.2 167.6 258.3 168.1 259.2C168.5 260.1 169.5 268.6 170 270C170.5 271.4 171.3 272.8 171.9 273.6C172.5 274.5 173.2 275.2 173.8 275.8C174.4 276.3 175 276.7 175.7 277.1C176.5 277.5 179.3 278.9 181.4 279.3C183.6 279.7 244.2 279.7 245.2 279.5C246.3 279.3 247.1 278.9 248.1 278.5C249.1 278.1 250 277.9 251 277.3C251.9 276.6 253 275.3 253.8 274.3C254.6 273.3 255.2 272.5 255.7 271.4C256.3 270.2 257.1 268 257.6 266C258.2 264.1 259.9 255.2 260.5 253C261.1 250.7 261.8 249.1 262.4 246.9C262.9 244.7 264 238.2 264.3 237.2C264.6 236.3 264.8 235.5 265.2 234.6C265.6 233.7 271.1 222.2 271.9 220.9C272.8 219.7 274.5 218.3 274.8 217.9C275 217.4 275.2 216.5 275.2 216.5L273.8 215", t: "The deep side of the fascia that surrounds the three cords." },
      { id: "sep", n: "Septum between the cords", res: 10, d: "M169.1 235.6L170.1 233.7C170.1 233.7 260.2 235.9 260.6 235.8C260.9 235.8 261.2 235.6 261.5 235.4C261.8 235.2 263.2 233.2 263.2 233.2", t: "It often separates the lateral cord from the medial and posterior cords, and can hold the local anaesthetic on one side. It is not always seen before the injection (Monzó 2021)." }
    ],
    shapes: [
      { id: "delt", t: "muscle", n: "Deltoid", l: "DELT", k: "path", d: "M105.7 111.7C107.2 109.5 109.9 103.9 109.5 99.3C109.1 94.7 106.7 91.5 103.8 87.9C101 84.3 96.2 79.7 91.4 77.4C86.7 75.1 82.4 75.1 77.1 74.6C71.9 74.1 0 74.6 0 74.6L0 119.4C0 119.4 81.8 119.9 86.7 119.3C91.5 118.8 97.6 117.6 100 116.5C102.4 115.3 104.2 113.9 105.7 111.7Z", lx: 80, ly: 93, x: "At the lateral end of the view, where the needle goes in. With a lateral-to-medial needle it was crossed in six of eight cadaver needle paths.", c: 6 },
      { id: "pmaj", t: "muscle", n: "Pectoralis major", l: "PMaj", k: "path", d: "M640 174.6L640 74.6C640 74.6 341.3 74.3 338.3 74.6C335.2 74.9 332 75.6 330 76.2C328 76.8 326.3 77.2 324.5 78.3C322.8 79.5 321.7 80.7 320.3 82.3C318.8 83.8 313.7 88.9 311.6 93.6C309.5 98.3 306.3 111.7 305.9 122.2C305.4 132.7 308.9 152.4 309.7 155.5C310.5 158.7 312.1 162.1 313 163.9C314 165.7 314.8 167.2 316.4 168.4C318 169.6 319.8 169.8 321.7 170.2C323.7 170.6 367.9 173.7 394 174.5C420 175.3 640 174.6 640 174.6Z", lx: 470, ly: 129, rec: "strong", x: "The superficial muscle of the chest wall, at the medial end of the view. The costoclavicular space lies deeper, beneath subclavius.", c: 1 },
      { id: "scl", t: "muscle", n: "Subclavius", l: "SCL", k: "path", d: "M401.9 181.6C402.2 181.4 402.4 181.3 402.6 181.1C402.8 180.8 402.8 180.4 402.9 180.2C402.9 180.1 402.9 180 402.9 179.9C402.8 179.7 402.6 179.1 402.6 179.1C402.6 179.1 402.1 178.9 401.9 178.8C401.6 178.7 318.7 175 316.5 174.6C314.2 174.2 312.3 174 310.4 172.8C308.5 171.6 307.5 170 306.2 168.2C304.8 166.3 285.4 129.8 284.2 128C282.9 126.3 281.9 124.7 280.1 123.7C278.2 122.6 276.4 122.5 274.3 122.2C272.1 121.9 0 122.2 0 122.2L0 227C0 227 137.3 227.2 139.9 227C142.4 226.7 144.5 226.6 146.9 225.4C149.2 224.3 150.6 222.7 152.4 220.8C154.2 219 164.9 204.4 166.7 202.6C168.5 200.7 169.9 199.1 172.2 198C174.5 196.9 176.6 196.8 179.2 196.5C181.8 196.2 254.7 197.3 274.3 196.5C293.9 195.6 309.1 193.7 328.6 191.7C348.1 189.7 392.7 184.7 395.2 184.1C397.7 183.5 401.6 181.7 401.9 181.6Z", lx: 232, ly: 160, rec: "strong", x: "Beneath the clavicle, forming the roof of the costoclavicular space. The cords lie deep to it.", c: 1 },
      { id: "av", t: "vein", n: "Axillary vein", l: "AV", k: "ellipse", cx: 357.1, cy: 217.4, rx: 26.2, ry: 22.4, lx: 357.1, ly: 222, avoid: 1, rec: "strong", x: "The most medial structure in the space, and compressible. Keep the needle lateral to the artery." },
      { id: "aa", t: "artery", n: "Axillary artery", l: "AA", k: "circle", cx: 300.0, cy: 250.8, r: 35.7, lx: 300, ly: 256, avoid: 1, rec: "strong", x: "Round and pulsatile. The three cords are clustered on its lateral side.", c: 1 },
      { id: "lc", t: "nerve", n: "Lateral cord", l: "LC", k: "circle", cx: 254.3, cy: 216.5, r: 14.9, lx: 288, ly: 210, rec: "strong", target: 1, bright: 1, m: "Biceps and brachialis through the musculocutaneous nerve, and the lateral root of the median nerve", s: "Elbow flexes", x: "The most superficial cord, in front of the other two. The first one the needle meets.", c: 2 },
      { id: "mc", t: "nerve", n: "Medial cord", l: "MC", k: "circle", cx: 242.9, cy: 254.6, r: 14.0, lx: 240, ly: 283, rec: "strong", target: 1, bright: 1, m: "Finger flexors and the small muscles of the hand through the ulnar nerve and the medial root of the median nerve", s: "Fingers flex", x: "Directly behind the lateral cord and medial to the posterior cord.", c: 2 },
      { id: "pc", t: "nerve", n: "Posterior cord", l: "PC", k: "circle", cx: 186.7, cy: 260.3, r: 16.0, lx: 153, ly: 262, rec: "strong", target: 1, bright: 1, m: "Triceps and the wrist and finger extensors through the radial nerve, and deltoid through the axillary nerve", s: "Wrist and fingers extend", x: "The most lateral cord, beside the medial cord. It lies behind and lateral to the lateral cord.", c: 2 },
      { id: "sa", t: "muscle", n: "Serratus anterior", l: "SA", k: "path", d: "M198.4 383C199 382.8 199.6 382.7 200.1 382.2C200.5 381.8 200.6 380.8 200.7 380.5C200.7 380.2 200.7 380 200.7 379.7C200.8 379.4 200.9 378.3 201.1 377.6C201.4 376.9 201.8 376.4 202.2 375.8C202.7 375.1 260.3 306.2 261.1 305.1C261.9 303.9 262.6 303 263.1 301.7C263.6 300.3 263.7 298.3 263.8 297.8C263.8 297.2 263.9 296.7 263.8 296.2C263.7 295.6 263.5 293.8 262.8 292.8C262 291.7 261 291.3 259.8 290.8C258.7 290.2 242.7 283.8 232.5 282.2C222.4 280.6 188.4 282.5 184.3 282.2C180.1 281.9 176.8 281.7 172.9 280.6C168.9 279.4 164.8 277 162.4 275.7C160.1 274.4 158.5 272.9 156.1 271.6C153.8 270.2 149.7 267.9 145.7 266.7C141.7 265.5 138.4 265.3 134.3 265C130.1 264.8 0 265 0 265L0 393.6C0 393.6 37.2 393.1 41 392.7C44.7 392.4 47.7 392.2 51.3 390.9C54.9 389.6 57.3 387.9 60.5 385.9C63.7 383.8 69.7 377.5 75.7 374.2C81.7 370.9 93.5 366.3 99.5 365.4C105.4 364.5 110.3 365.1 116.2 366.5C122 367.9 147 379.9 151.4 381.5C155.9 383.1 159.4 384.4 164 385.1C168.7 385.8 172.4 385.5 177.1 385.3C181.9 385.1 197.8 383.1 198.4 383Z", lx: 100, ly: 320, x: "On the chest wall, forming the floor of the costoclavicular space. In this view the second rib lies deep to it.", c: 21 },
      { id: "ic", t: "muscle", n: "Intercostal muscles", l: "IC", k: "path", d: "M640 314.2L640 232.7C640 232.7 586.8 229.3 557.1 232.7C527.5 236.2 308.5 291.2 300.9 292.4C293.4 293.7 282.6 294.1 279.7 294.6C276.8 295.2 274.4 295.6 271.7 297.1C269.1 298.5 267.5 300.3 265.4 302.4C263.3 304.6 203.6 379 203.2 379.8C202.7 380.5 202.3 382 202.3 382C202.3 382 203.7 382.5 204.6 382.7C205.4 382.8 206.1 382.5 206.9 382.7C207.8 382.8 210.3 383.7 210.3 383.7C210.3 383.7 211.3 385.8 211.6 387.1C211.8 388.3 212.1 400 212.1 400L232.5 400C239.5 397.9 261.9 377.9 280.4 368.8C298.9 359.7 323.4 352.6 347.1 345.5C370.8 338.5 389.4 333.2 413.8 328.9C438.1 324.6 485.3 319.6 525.7 317C566.1 314.4 640 314.2 640 314.2Z", lx: 430, ly: 304, x: "Part of the chest wall, medial to the second rib in this view. The pleura lies deep to them.", c: 32 },
      { id: "rib", t: "bone", n: "Second rib", l: "RIB 2", k: "path", d: "M205.5 400C205.5 400 209.3 395 209.7 393.7C210.1 392.3 209.7 389.8 209.7 389.8C209.7 389.8 208.8 389 208.2 388.9C207.6 388.7 193.8 388.7 186.2 389.7C178.7 390.7 173.2 394.9 165.6 394.5C158 394.1 146 388.7 139.6 385.5C133.2 382.3 127 376.3 123.1 374.3C119.1 372.3 113.4 370.5 111.6 370.1C109.7 369.7 108.2 369.4 106.4 369.6C104.5 369.9 90.8 374 82.9 378.4C75.1 382.8 55.5 400 55.5 400Z", cortex: "M57.1 398.7C57.1 398.7 67.3 389.6 71.4 386.5C75.6 383.3 79.2 380.5 83.3 378.2C87.4 375.9 91.1 374.4 95.2 372.9C99.4 371.4 105.4 369.8 107.1 369.7C108.9 369.5 110.2 369.8 111.9 370.2C113.6 370.6 118.2 372.1 121.4 373.7C124.7 375.3 133.2 382.2 140.5 385.8C147.8 389.3 155.6 393.6 164.3 394.2C173 394.9 181.3 390.3 188.1 389.6C194.9 388.8 206.2 388.7 207.1 388.9C208 389 209.5 389.7 209.5 389.7", lx: 112, ly: 393, avoid: 1, x: "Part of the chest wall in this view. A bright line with a dark shadow beneath it.", c: 21, hit: ["Chest wall: second rib", "Stop and withdraw. The tip is at the chest wall, next to the pleura."] },
      { id: "chest", t: "bone", n: "Pleura", l: "PLEURA", k: "path", d: "M640 400L640 317.7C640 317.7 581.1 318.2 566.1 318.8C551.1 319.3 536 320.2 524.5 321C513 321.8 497 323.2 492.6 323.7C488.2 324.2 484.9 324.8 480.5 325.4C476.2 325.9 437.6 329.1 423.7 331.8C409.8 334.4 396.5 339.4 385.7 342.1C374.9 344.8 366.1 345.7 355.4 348.9C344.7 352 334.6 356.8 322.8 360.9C310.9 365 300.8 366.8 289.1 371.9C277.5 377 264.3 385.7 258.4 389.3C252.5 392.9 242.5 400 242.5 400Z", cortex: "M242.9 399.8C242.9 399.8 253.4 392.4 259.5 388.7C265.7 384.9 287.3 372.9 288.1 372.5C288.9 372.1 289.6 371.8 290.5 371.5C291.3 371.1 312.6 364.4 323.8 360.5C335 356.6 343.8 352.4 354.8 349.1C365.7 345.9 374.6 344.8 385.7 342.1C396.8 339.3 409.9 334.4 423.8 331.8C437.8 329.1 473.4 326.2 478.6 325.6C483.7 325 487.7 324.2 492.9 323.6C498 323.1 512.7 321.8 523.8 321.1C535 320.3 551.2 319.3 566.7 318.7C582.1 318.2 638.1 317.7 638.1 317.7", lx: 500, ly: 356, avoid: 1, x: "Deep to the chest wall. In this view it lies nearest the skin at the medial end. A needle carried too deep or too far is heading for the pleura.", feel: ["Stop: the tip is at the pleura", 0.3, "hard"], hit: ["Pleura", "Stop and withdraw. The tip is at the pleura."] }
    ],
    groove: "M0 227C0 227 137.3 227.2 139.9 226.9C142.4 226.7 144.6 226.6 146.9 225.4C149.2 224.3 150.6 222.7 152.4 220.8C154.2 219 164.9 204.4 166.7 202.6C168.5 200.7 169.9 199.1 172.2 198C174.5 196.9 176.6 196.8 179.2 196.5C181.8 196.2 254.7 197.3 274.3 196.5C293.9 195.6 309.1 193.7 328.6 191.7C348.1 189.7 391.4 185 395.2 184.1C399.1 183.2 402.8 181.9 405.7 180.6C408.6 179.2 412 176.5 413.3 175.9C414.6 175.3 415.7 174.8 417.1 174.6C418.6 174.4 640 174.6 640 174.6L640 235.5L576.2 235.7L557.1 236.9L547.6 238.3L300 295.5L271.4 298.4L242.9 289.6L225.7 286.1L204.8 285.1L176.2 285.1L166.7 281.6L157.1 275.5L147.6 272L138.1 269.6L128.6 268.4L0 267.9Z",
    zones: {
      air: ["Above the skin", "The needle has not entered yet. Insert it at the lateral end of the probe, in plane."],
      subcut: ["Skin and subcutaneous tissue", "The first layer. Deltoid lies beneath it at the lateral end, and pectoralis major at the medial end."],
      tri: ["Between the superficial muscles and subclavius", "Above the costoclavicular space. An injection here does not reach the cords."],
      groove: ["The costoclavicular space", "Beneath subclavius and the clavipectoral fascia, above serratus anterior: the artery, the vein and the three cords."],
      deep: ["Deep to the space", "Too deep: serratus anterior and the chest wall lie this way. Withdraw."]
    },
    zoneNote: { delt: ["", "Still superficial. "], pmaj: ["", "Too superficial and too far medial. Withdraw and aim for the cords beneath subclavius. "], scl: ["", "Inside subclavius. The cords lie just deep to it. "], sa: ["warn", "Too deep: the chest wall is beneath. "], ic: ["warn", "Stop: the tip is in the chest wall, next to the pleura. Withdraw. "] },
    wrongNote: "Redirect towards the cords, lateral to the artery.",
    targetNote: "This is the first target: beside the lateral cord, above the septum.",
    la: { "in": [216.2, 220.3, 40, 20] },
    avoidNote: "Find the artery and the vein before the needle moves, run colour Doppler over the needle path, and keep the chest wall and the pleura in view. If the cephalic vein or the thoracoacromial artery comes into view, tilt further towards the head (Dost 2021).",
    inj: {
      skin: "A skin wheal only.",
      refuse: "In a study at the interscalene roots, opening injection pressure reached 15 psi or more in 35 of 36 injections with the needle touching a root; 1 mm away it stayed below 15 psi.",
      tri: "The fluid spreads above the clavipectoral fascia. It does not reach the cords.", triZ: [],
      z: { delt: ["The fluid swells inside deltoid.", 20, 8], pmaj: ["The fluid swells inside pectoralis major. The cords lie deeper and more lateral.", 26, 10], scl: ["The fluid swells inside subclavius. The cords lie just beneath.", 24, 8], sa: ["The fluid is in serratus anterior, on the chest wall. Withdraw.", 22, 7], ic: ["The fluid is in the chest wall, next to the pleura. Withdraw.", 22, 7] },
      deep: "Too deep. Withdraw to the cords, lateral to the artery.",
      medial: [267, "The fluid is beside the artery, medial to the cords. Withdraw slightly and redirect lateral to the artery."],
      far: [42, "The fluid is in the costoclavicular space but away from the cords. Redirect towards the cords."],
      good: { "in": "The fluid spreads beside the cords on this side of the septum, lateral to the artery." },
      tail: "In the first clinical description, 20 mL of ropivacaine 0.5% placed in this space was successful in 29 of 30 patients."
    },
    steps: [
      { to: 14, say: "The needle enters at the lateral end of the probe, in plane, and appears beneath the skin." },
      { to: "inv+3", fas: "inv", hold: 4600 },
      { to: "scl+50", say: "It crosses deltoid, then subclavius. Keep the whole shaft in view.", hold: 3600 },
      { to: "pre+3", pre: "Through the ", fas: "pre", hold: 3400 },
      { to: "L+0", say: "First stop: the tip lies beside the lateral cord, above the septum and lateral to the artery. With the stimulator at 1.0 mA, a twitch in the arm or hand confirms the plexus.", on: 1, ma: 1, hold: 4600 },
      { say: "Turn the current down. At 0.5 mA the twitch fades.", ma: 0.5, hold: 2600 },
      { to: "L+7", say: "Advance a little. The twitch returns at 0.5 mA. If it persists at 0.2 mA, the tip may be inside a cord: withdraw.", hold: 3800 },
      { say: "Inject against low pressure. The fluid spreads beside the lateral cord, above the septum.", inject: 1, hold: 3800 },
      { say: "A septum often divides the lateral cord from the other two. Two injections, one each side of the septum, are described (Monzó 2021; Lee 2022).", hold: 4600 },
      { xy: [22, 66.4], say: "Withdraw to just under the skin, in the same puncture, and turn the needle a little.", hold: 1600 },
      { xy: [214.3, 245.0], say: "Second stop: the needle passes through each layer again, then through the septum. The tip lies beneath it, between the medial and posterior cords.", hold: 4200 },
      { say: "Inject against low pressure. The fluid spreads beside the medial and posterior cords. All three cords are now reached.", inject: 1, hold: 7000 },
      { say: "Now try it yourself: drag the needle, change the current, and see what happens off target.", hold: 3200 }
    ]
  };
  var NEXT = "The lateral cord is reached. The second injection goes beneath the septum.";
  /* the scene turned over for the player */
  function turn(q) {
    var W = 640, X = function (x) { return Math.round((W - x) * 10) / 10; }, D = function (d) { return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (m, x, y) { return X(+x) + " " + y; }); };
    q.entry[0] = X(q.entry[0]); q.target[0] = X(q.target[0]); q.la["in"][0] = X(q.la["in"][0]); q.inj.medial[0] = X(q.inj.medial[0]); q.ori.reverse(); q.groove = D(q.groove);
    q.fascia.forEach(function (f) { f.d = D(f.d); }); q.steps.forEach(function (s) { if (s.xy) s.xy[0] = X(s.xy[0]); });
    q.shapes.forEach(function (s) { if (s.d) s.d = D(s.d); if (s.cortex) s.cortex = D(s.cortex); if (s.cx != null) s.cx = X(s.cx); s.lx = X(s.lx); });
    return q;
  }
  /* the finished drawing turned back: lateral, and the needle, on the left; words, scales and the probe mark stay the right way round */
  function face(el) {
    var sv = el.querySelector("svg.bp-svg"); if (!sv || sv.getAttribute("data-face")) return; sv.setAttribute("data-face", "1");
    var F = "translate(640 0) scale(-1 1)", all = function (q, fn) { [].forEach.call(sv.querySelectorAll(q), fn); }, set = Element.prototype.setAttribute;
    all(".bp-us, .bp-an, .bp-la, .bp-tent, .bp-ndl, .bp-dop rect, .bp-dop text", function (e) { e.setAttribute("transform", F); });
    all(".bp-lbl text", function (e) { e.setAttribute("x", 640 - e.getAttribute("x")); });
    var o = [].filter.call(sv.children, function (e) { return e.classList.contains("ori") && e.getAttribute("y") === "20"; }), w = o.length === 2 && o[0].textContent;
    if (w) { o[0].textContent = o[1].textContent; o[1].textContent = w; }
    var tw = sv.querySelector(".bp-twitch"); if (tw) { tw.setAttribute("y", 38); tw.style.fontSize = "12px"; }   /* long responses stay clear of the two side names */
    var pop = sv.querySelector(".bp-pop"); if (pop) pop.setAttribute = function (k, v) { set.call(this, k, k === "x" ? 658 - v : v); };
    var M = sv.createSVGMatrix(), G = sv.getScreenCTM; M.a = -1; M.e = 640; sv.getScreenCTM = function () { return G.call(sv).multiply(M); };
    spread(el, sv, all); near(el, sv);
    var psi = el.querySelector(".bp-psi"), noPsi = '<p class="bp-psit"><b>Do not inject: the tip is at the pleura</b></p>';
    if (psi) new MutationObserver(function () { if (psi.innerHTML && psi.innerHTML !== noPsi && el.__bpState().zone === "chest") psi.innerHTML = noPsi; }).observe(psi, { childList: true });
    var stage = el.querySelector(".bp-stage"), wide = document.createElement("p"); wide.className = "bp-wide"; wide.style.cssText = "font-size:12.5px;color:var(--mute);margin:8px 2px 0"; wide.textContent = "The view is wider than the probe."; if (stage) stage.insertBefore(wide, stage.querySelector(".bp-hint"));
    var hint = el.querySelector(".bp-hint"); if (hint) hint.textContent = hint.textContent.replace("left and right advance and withdraw", "right and left advance and withdraw");
    el.addEventListener("keydown", function (ev) {   /* the right arrow advances, as it looks on the screen */
      var k = ev.key === "ArrowRight" ? "ArrowLeft" : ev.key === "ArrowLeft" ? "ArrowRight" : ""; if (!k || ev.turned || !sv.contains(ev.target)) return;
      ev.preventDefault(); ev.stopImmediatePropagation(); var e2 = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }); e2.turned = 1; ev.target.dispatchEvent(e2);
    }, true);
  }
  /* The septum can hold the fluid on one side. A cord is coloured once the fluid has reached it, and the block is complete, with its coverage, only when all three have been reached. */
  function spread(el, sv, all) {
    var pool = sv.querySelector(".bp-lau g[filter] > g"), card = el.querySelector(".bp-injr"), note = el.querySelector(".bp-svs"), cords = SCENE.shapes.filter(function (s) { return s.target; }), list = el.classList, on = list.toggle, wet = {}, good = false, full = "", part = "";
    if (!pool || !card) return;
    if (!document.getElementById("bp-cord-css")) { var c = document.createElement("style"); c.id = "bp-cord-css"; c.textContent = ".bp .st.t-nerve.reached .shape{fill:#3F8DE0!important;stroke:#D5ECFF;transition:fill 1.6s .8s}"; document.head.appendChild(c); }
    function done() { return cords.every(function (s) { return wet[s.id]; }); }
    list.toggle = function (k, f) { if (k !== "blocked") return arguments.length > 1 ? on.call(list, k, f) : on.call(list, k); good = !!f; return on.call(list, k, good && done()); };
    function words() {
      var h = card.innerHTML; if (h !== part) full = h;
      if (full.indexOf("Good spread") > -1) { part = "<p><b>Good spread.</b> " + SCENE.inj.good["in"] + "</p>"; var w = done() ? full : part; if (h !== w) card.innerHTML = w; }
      if (note && note.textContent.indexOf(NEXT) === 0 && !(wet.lc && !wet.mc && !wet.pc)) note.textContent = good && !wet.lc && wet.mc && wet.pc ? "The medial and posterior cords are reached. The other injection goes above the septum." : "These muscles will be weak while the block lasts.";
    }
    new MutationObserver(function (recs) {
      if (!pool.firstChild) { wet = {}; good = false; }
      else if (good) recs.forEach(function (r) { [].forEach.call(r.addedNodes, function (c) { cords.forEach(function (s) { if (!wet[s.id] && Math.hypot(c.getAttribute("cx") - s.cx, c.getAttribute("cy") - s.cy) - s.r <= 4) wet[s.id] = 1; }); }); });
      cords.forEach(function (s) { all('.st[data-id="' + s.id + '"]', function (e) { e.classList.toggle("reached", !!wet[s.id]); }); });
      if (good && done()) list.add("blocked"); words();
    }).observe(pool, { childList: true });
    new MutationObserver(words).observe(card, { childList: true }); if (note) new MutationObserver(words).observe(note, { childList: true });
  }
  /* While the tip only presses on the septum, an injection stays on the near side of it. */
  function near(el, sv) {
    var p = sv.querySelector('.bp-us .fas[data-f="sep"]'), tent = sv.querySelector(".bp-tent"), line = [], back = null, i; if (!p || !tent) return;
    for (i = 0; i <= p.getTotalLength(); i++) { var q = p.getPointAtLength(i); line.push([q.x, q.y]); }
    function hit(ev) { return ev.target.closest && (ev.target.closest('[data-a="inject"]') && ev.type === "click" || ev.target.closest(".bp-hold") && (ev.type === "pointerdown" || ev.type === "keydown" && (ev.key === "Enter" || ev.key === " "))); }
    function before(ev) {
      if (!hit(ev)) return; var t = el.__bpState().tip, s = line.reduce(function (a, b) { return Math.abs(b[0] - t[0]) < Math.abs(a[0] - t[0]) ? b : a; }), d = t[1] - s[1], e = SCENE.entry;
      if (Math.abs(s[0] - t[0]) > 2 || d < -5 || d > (tent.getAttribute("d") ? 7.5 : 0.5)) return;
      var k = (d + 5) / (t[1] - e[1]); back = t; el.__bpSet({ tip: [t[0] + (e[0] - t[0]) * k, t[1] + (e[1] - t[1]) * k] });
    }
    function after() { if (back) { var t = back; back = null; el.__bpSet({ tip: t }); } }
    ["click", "pointerdown", "keydown"].forEach(function (k) { el.addEventListener(k, before, true); el.addEventListener(k, after); });
  }
  function watch() { [].forEach.call(document.querySelectorAll('.block-player[data-block="costoclavicular"]'), function (el) {
    if (el.__face) return; el.__face = 1; face(el); new MutationObserver(function () { face(el); }).observe(el, { childList: true }); }); }
  watch(); if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);

  (window.NORA_BP = window.NORA_BP || {})["costoclavicular"] = Object.assign(turn(SCENE), {   /* the scene first: "set", "r3" and "stim" are laid on its shapes */
    refs: { stim: 26, sens: 27, press: 28, cons: 1, where: 1, dog: 40, last: 41 },
    set: {
      lc: { x: "The most superficial cord, in front of the other two. The first one the needle meets." + C(2) + " In cadavers the needle touched it in six of eight paths and punctured it in three.", c: 6 },
      mc: { x: "Directly behind the lateral cord and medial to the posterior cord. The arrangement was consistent in cadavers." + C(2) + " In one trial half the dose was placed beside it once the fingers flexed at 0.4 mA, and the rest beside the lateral cord.", c: 42 }
    },
    r3: {
      lc: { cap: "Elbow flexion", who: "Lateral cord → musculocutaneous nerve (biceps, brachialis) and the lateral root of the median nerve",
        re: LC, move: "elbowflex", view: { move: 1, zoom: 0.8 },
        mus: ["Biceps brachii", "Brachialis", "Coracobrachialis", "Pronator teres", "Flexor carpi radialis"],
        palsy: "Weak elbow flexion, and weaker pronation and wrist flexion; numb outer forearm." },
      mc: { cap: "Finger flexion", who: "Medial cord → ulnar nerve and the medial root of the median nerve",
        re: MC, move: "fingerflex", view: { move: 1, zoom: 0.8 },
        mus: ["Flexor digitorum profundus", "Flexor digitorum superficialis", "Flexor carpi ulnaris", "Flexor pollicis longus", "Adductor pollicis", "Dorsal interossei", "Abductor digiti minimi"],
        palsy: "Weak grip and weak small muscles of the hand; numb little finger and inner forearm." },
      pc: { cap: "Wrist and finger extension", who: "Posterior cord → radial nerve (and the axillary nerve to deltoid)",
        re: PC + "|" + AX, move: "wristext", view: { move: 1, zoom: 0.8 },
        mus: ["Extensor carpi radialis longus and brevis", "Extensor digitorum", "Extensor pollicis longus", "Brachioradialis", "Triceps brachii", "Deltoid"],
        palsy: "Wrist drop and weak finger, thumb and elbow extension, with weak shoulder abduction; numb back of the arm, forearm and hand on the thumb side." }
    },
    sv: { region: "Right arm", view: { body: "limb" },
      level: ["Cords", "The three cords lie together beside the axillary artery, in the costoclavicular space behind the middle of the clavicle. Here the probe is centred lateral to the middle of the clavicle: Arun Mohanraj's practice. The suprascapular nerve leaves the plexus above the clavicle, yet in cadavers the injectate still reached it.", 5] },
    cover: {
      spreadNote: NEXT,
      derm: { C3: "no", C4: "no", C5: "yes", C6: "yes", C7: "yes", C8: "yes", T1: "yes", T2: "no" },
      dermL: [["C3–4", "Top of the shoulder and clavicle: supraclavicular nerves of the cervical plexus, which need their own block", "no"], ["C5", "Outer upper arm", "yes"],
        ["C6", "Outer forearm and thumb", "yes"], ["C7", "Middle finger", "yes"], ["C8", "Little finger and inner hand", "yes"],
        ["T1", "Inner forearm", "yes"], ["T2", "Inner upper arm and axilla: intercostobrachial nerve, outside the plexus", "no"]],
      groups: [{ re: LC + "|" + MC + "|" + PC + "|" + AX + "|palmaris longus", k: 5 }, { re: SS, k: 6 }],
      myoTitle: "Motor block by nerve",
      myo: [["MC", "Elbow flexion", "Biceps, brachialis", "yes"], ["R", "Wrist extension", "Extensor carpi radialis longus and brevis", "yes"],
        ["M", "Thumb opposition", "Opponens pollicis", "yes"], ["U", "Finger abduction", "Interossei", "yes"],
        ["AX", "Shoulder abduction", "Deltoid", "yes"], ["SS", "Shoulder external rotation", "Infraspinatus", "part"]],
      myoNote: "The first series tested the median, radial, ulnar and musculocutaneous nerves. Supraspinatus and infraspinatus are shown pale: complete motor block of the suprascapular nerve was seen in 53% at 20 minutes and 87% at 30 minutes, against 66% and 91% after interscalene block.",
      osteo: [["Scapula and shoulder joint", "part", 25], ["Humerus and elbow", "yes", 16], ["Radius and ulna", "yes", 1], ["Bones of the hand", "yes", 1]],
      bones: bones,
      view: { body: "limb" },
      peel: { c: [-120, -50, 1300], r: 820 },
      level: ["One injection or two", "This picture assumes the injectate reaches all three cords. A septum often separates the lateral cord from the other two: after a single central injection all four nerves were blocked in 44.1%, against 91.2% after a septum-based double injection.", 13],
      cites: { derm: [1, 5, 23], myo: [1, 25], osteo: [25, 16, 1] },
      note: "Draft awaiting review. The model colours whole bones and whole dermatomes: a pale one means part of it is covered, or it is covered in some patients only."
    }
  });
})();

/* Nerve stimulator records, keyed by shape id. Reference numbers are those on the page; other papers are given in full. Current thresholds are a teaching model, not measured values. */
(function () {
  var P = (window.NORA_BP = window.NORA_BP || {}); P.costoclavicular = P.costoclavicular || {};
  var ROOTS = "Roots: standard anatomy (Gray's Anatomy)";
  var NEAL = { short: "Neal 2009", cite: "Neal JM, Gerancher JC, Hebl JR, Ilfeld BM, McCartney CJL, Franco CD, Hogan QH. Upper extremity regional anesthesia: essentials of our current understanding, 2008. Reg Anesth Pain Med 2009; 34: 134-70.", url: "https://doi.org/10.1097/AAP.0b013e31819624eb" };
  var LECAM = { short: "Lecamwasam 2006", cite: "Lecamwasam H, Mayfield J, Rosow L, Chang Y, Carter C, Rosow C. Stimulation of the posterior cord predicts successful infraclavicular block. Anesth Analg 2006; 102: 1564-8.", url: "https://doi.org/10.1213/01.ane.0000205750.58424.b2" };
  var BLOC06 = { short: "Bloc 2006", cite: "Bloc S, Garnier T, Komly B, Leclerc P, Mercadal L, Morel B, Dhonneur G. Single-stimulation, low-volume infraclavicular plexus block: influence of the evoked distal motor response on success rate. Reg Anesth Pain Med 2006; 31: 433-7.", url: "https://doi.org/10.1016/j.rapm.2006.04.009" };
  var ASRAN = { short: "Khurana 2020 (ASRA News)", cite: "Khurana J, Ip VHY, Sondekoppam Vijayashankar R, Tsui B. Nerve stimulator in regional anesthesia: is it out of vogue? ASRA News, 1 November 2020.", url: "https://asra.com/guidelines-articles/how-i-do-it/asra-news/2020/11/01/nerve-stimulator-in-regional-anesthesia-is-it-out-of-vogue" };
var BORG01 = { short: "Borgeat 2001", cite: "Borgeat A, Ekatodramis G, Dumont C. An evaluation of the infraclavicular block via a modified approach of the Raj technique. Anesth Analg 2001; 93: 436-41.", url: "https://doi.org/10.1097/00000539-200108000-00040" };
var BORG09 = { short: "Borgeat 2009", cite: "Borgeat A. Continuous infraclavicular block. In: Chelly JE, editor. Peripheral Nerve Blocks: A Color Atlas. 3rd ed. Philadelphia: Lippincott Williams & Wilkins; 2009. ISBN 978-0-7817-6876-4." };
      var MODEL = 0.3, SLOPE = 0.04, LIMIT = 6.5, NOTE_THR = "Teaching model: 0.3 mA at contact, rising with the square of the distance. No study has measured stimulation thresholds at the cords; the 0.2 mA warning was measured at the trunks (ref 26).";
  function rec(responses, sources) { return { threshold_mA: MODEL, slope: SLOPE, limit_mm: LIMIT, pulse_ms: 0.1, threshold_note: NOTE_THR, responses: responses, sources: sources }; }
  P.costoclavicular.stim = {
    start_mA: 1.0, pulse_ms: 0.1, frequency_Hz: 2,
    note: "None of this page's sources describes a stimulator end point at the costoclavicular space; one trial on the page used a stimulating needle without describing stimulation (ref 25). The virtual stimulator starts at 1.0 mA, 0.1 ms, 2 Hz, and is turned down to 0.5 mA (1 to 1.5 mA is usual when searching for a nerve, Khurana 2020). What is known comes from the classical infraclavicular block: a posterior cord (radial-type) response predicted success, failure 5.8% against 28.3% after the lateral cord and 15.4% after the medial cord, and stimulating more than one cord also predicted success (Lecamwasam 2006); success 90% after a radial-type, 74% after a median-type and 68% after an ulnar-type response (Bloc 2006). The three cords lie together here, lateral to the artery (ref 1), but a septum often separates the lateral cord from the other two: after one central injection all four nerves were blocked in 44.1%, against 91.2% with a septum-based double injection (ref 13).",
    sources: ["ref:1", "ref:13", "ref:25", "ref:26", LECAM, BLOC06, NEAL, ASRAN, BORG01, BORG09],
    other: [
  { movement: "Local twitch of the pectoral muscles", muscles: "pectoralis major, pectoralis minor, subclavius", nerve: "the muscle itself as the needle passes through it, or the lateral and medial pectoral nerves (subclavius: the nerve to subclavius)", roots: "C5 to T1 (pectoral nerves); C5, C6 (nerve to subclavius)", acceptable: false,
    action: "do not inject: the tip is short of the costoclavicular space. Advance under ultrasound until it lies beside the cords",
    note: "Described for the infraclavicular block, a little further down. The first movement often comes from direct stimulation of pectoralis major and minor as the needle passes through them, and the needle has to go further to reach a response in the hand (Borgeat 2009). The infraclavicular block succeeded in 97% after a response in the wrist or fingers and in 44% after a triceps or biceps response (Borgeat 2001)." }
 ],
    lc: rec([
      { movement: "Elbow flexion", muscles: "biceps, brachialis, coracobrachialis", nerve: "musculocutaneous nerve, from the lateral cord", roots: "C5, C6, C7", acceptable: true, move: "elbowflex", sketch: "elbowflex",
        note: "Sources differ, and none is written for this space. In the costoclavicular space the three cords lie side by side and the musculocutaneous nerve has not yet left (ref 1), so a lateral cord response places the tip in the cluster; but a septum may keep the injection from the other two cords (ref 13), and at the classical infraclavicular site a lateral cord response went with 28.3% failure (Lecamwasam 2006) and an elbow flexion response is not accepted in place of a distal one (Neal 2009). Prefer the posterior cord, or inject between the cords or on both sides of the septum (ref 13)." },
      { movement: "Forearm pronation and wrist flexion", muscles: "pronator teres, flexor carpi radialis", nerve: "lateral root of the median nerve", roots: "C6, C7", acceptable: true, move: "pro", sketch: "wristflex" }
    ], ["ref:1", "ref:13", LECAM, NEAL, BLOC06, ROOTS]),
    mc: rec([
      { movement: "Finger flexion, with the ring and little fingers curling and the thumb drawing in", muscles: "flexor digitorum profundus (ulnar half), flexor carpi ulnaris, adductor pollicis, the small muscles of the hand", nerve: "ulnar nerve and the medial root of the median nerve", roots: "C8, T1", acceptable: true, move: "fingerflex", sketch: "fingerflex",
        note: "A distal response in the hand. At the classical infraclavicular site success was 68% after an ulnar-type and 74% after a median-type response, against 90% after a radial-type (Bloc 2006); failure 15.4% after the medial cord against 5.8% after the posterior (Lecamwasam 2006). Not written for this space." }
    ], [BLOC06, LECAM, NEAL, ROOTS]),
    pc: rec([
      { movement: "Wrist and finger extension: a radial-type response", muscles: "extensor carpi radialis longus and brevis, extensor digitorum", nerve: "radial nerve, from the posterior cord", roots: "C6, C7, C8", acceptable: true, move: "wristext", sketch: "wristext",
        note: "The response to prefer: at the classical infraclavicular site a posterior cord response predicted success (failure 5.8%, Lecamwasam 2006; success 90%, Bloc 2006). Not written for this space." },
      { movement: "Shoulder abduction and elbow extension", muscles: "deltoid, triceps", nerve: "axillary and radial nerves, from the posterior cord", roots: "C5, C6 (deltoid); C6, C7, C8 (triceps)", acceptable: true, move: "elbowext", sketch: "elbowext" }
    ], [LECAM, BLOC06, NEAL, ROOTS])
  };
})();
