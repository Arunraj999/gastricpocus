/* NORA² "Guarding the nerve": four interactive panels on preventing nerve injury. Own work for NORA². Plain DOM and SVG, no library.
   1 Four safeguards: what each can show and what it cannot (counts drawn as one dot per patient or per block).
   2 Block first, or spinal first: what the patient can report, and what has and has not been studied.
   3 Awake, sedated or asleep: adults and children side by side, with the children's registry figures.
   4 Consent and follow-up in the United Kingdom.
   Every statement carries the reference number of the page it is mounted on (opts.refs maps source ids N.. to numbers).
   Facts and wording follow docs/nora2-ai/foundations/ni-safety-order-facts.md. Educational, not a protocol: no dose, no technique,
   and no value is presented as safe. Where sources disagree they are shown side by side. */

export const COUNTS = {
  usNeck: { n: 100, hit: 17 }, usSciatic: { n: 100, hit: 16 },            /* injection inside the nerve, per 100 ultrasound-guided blocks (17% and 16.3%) */
  twitch: { n: 24, after: 20, none: 4 },                                    /* popliteal blocks: when the twitch appeared */
  feel: { n: 30, hit: 21 },                                                 /* anaesthetists injecting by feel */
  report: { n: 34, hit: 21 },                                               /* neurological complications with paraesthesia or pain on injection */
  pran: [{ k: 'Under general anaesthesia', v: 0.93, lo: 0.7, hi: 1.2 }, { k: 'Sedated or awake', v: 6.82, lo: 4.2, hi: 10.5 }]
};
export const FACTS = [
  ['In 1977 a rabbit study compared needle bevels. The short 45 degree bevel injured fascicles less often than the long 14 degree bevel.', ['N1']],
  ['In rabbits, one in five injections made inside a fascicle tracked as far as the spinal cord.', ['N2']],
  ['In a 1979 axillary block study, 40% of patients felt paraesthesia even though the anaesthetist was not seeking it.', ['N3']],
  ['Near the neck, about half the tissue inside the epineurium of the brachial plexus is not nerve tissue. Lower down it is about two thirds.', ['N21']],
  ['In one ultrasound study, 72 of 104 nerves received an apparent injection inside the nerve. No patient had a deficit at 6 months.', ['N23']],
  ['A needle passed through a cadaver sciatic nerve mostly went between fascicles. Only the sharp needle damaged any fascicle.', ['N5']],
  ['In 20 of 24 popliteal blocks, the twitch appeared only after the needle had entered the nerve.', ['N25']],
  ['Needles of the same size from different makers varied up to 20-fold in injection pressure.', ['N11']],
  ['In more than 50,000 children, nerve symptoms were less common after blocks placed under general anaesthesia than after blocks placed sedated or awake.', ['N39']]
];
export const PONDER = [
  'After a spinal the patient is awake, but the leg cannot feel. For that leg, is the patient awake or asleep?',
  'Injection inside the epineurium is common and usually harmless. What decides the rare case that is not?',
  'Children are blocked asleep as standard. Adults are mostly blocked awake. Is that difference evidence, or the lack of it?',
  'A twitch at a very low current may mean the tip is inside the nerve. No twitch does not mean it is outside. Is a twitch a target or a warning?',
  'No single safeguard has been shown to reduce nerve injury. Does combining them reduce it, or does it only feel safer?'
];
const GUARDS = [
  { id: 'us', name: 'Ultrasound',
    pic: r => `<div class="sv-two">${unit(100, COUNTS.usNeck.hit, '#3FE0F0', 'Blocks at the neck', '17 in every 100: an injection inside the nerve that was not intended (42 patients; 257 enrolled)')}${unit(100, COUNTS.usSciatic.hit, '#3FE0F0', 'Sciatic blocks below the buttock', '16 in every 100 (46 patients, 16.3%; 325 enrolled)')}</div><p class="sv-cap">Each grid shows the rate per 100 ultrasound-guided blocks. Neither series found a neurological complication, but series this size cannot rule out a rare injury.${r('N26', 'N27')}</p>`,
    can: r => [`The path of the needle.${r('N42')}`, `On injection: the nerve swelling and its fascicles moving apart. This is a sign of injection inside the epineurium.${r('N6', 'N7')}`],
    cannot: r => [`Whether the perineurium has been breached.${r('N6', 'N7')}`, `It has not been shown to lower the rate of nerve injury.${r('N35', 'N42')}`] },
  { id: 'stim', name: 'Nerve stimulator',
    pic: r => `${unit(COUNTS.twitch.n, COUNTS.twitch.after, '#F6B92B', 'Popliteal blocks, 24 patients', `${COUNTS.twitch.after} of 24: the twitch came only after the needle had entered the nerve`, COUNTS.twitch.none, '#FF8FA3', `${COUNTS.twitch.none} of 24: no twitch even at 1.5 mA, with the needle inside the nerve`)}<p class="sv-cap">Each dot is one patient. No patient had a nerve problem afterwards, in a study of 24 patients.${r('N25')}</p>`,
    can: r => [`In one study of supraclavicular block (39 patients), a twitch at 0.2 mA or less was seen only with the needle inside the nerve.${r('N24')}`],
    cannot: r => [`A twitch between 0.2 and 0.5 mA did not rule out a needle inside the nerve.${r('N24')}`, `No twitch does not mean the tip is outside the nerve.${r('N25')}`, `It does not prevent nerve injury in anaesthetised patients.${r('N35')}`] },
  { id: 'press', name: 'Injection pressure',
    pic: r => `${unit(COUNTS.feel.n, COUNTS.feel.hit, '#C9B8FF', 'Thirty anaesthetists injecting by feel, on a bench', `${COUNTS.feel.hit} of 30 (70%) began the injection at more than 20 psi`)}<p class="sv-cap">Each dot is one anaesthetist. This shows how much hand feel varies. It is not a limit.${r('N11')}</p>`,
    can: r => [`A higher opening pressure when the needle is pressed against a nerve root (patients).${r('N28')}`, `A higher opening pressure when the injection is inside the nerve (cadaver, dog and rabbit studies).${r('N18', 'N8', 'N9', 'N2')}`],
    cannot: r => [`No human data confirm or refute that watching the pressure limits nerve injury.${r('N35')}`, `"Syringe feel" is not a measurement: it varies widely between anaesthetists.${r('N11')}`],
    differ: r => `<b>Sources differ.</b> A study of 16 patients counted 15 psi or more as high; it measured detection of needle-nerve contact, not injury.${r('N28')} A review lists avoiding injection pressure above 25 psi.${r('N42')} No value has been tested against nerve injury in patients.${r('N35')}` },
  { id: 'pt', name: 'What the patient reports',
    pic: r => `${unit(COUNTS.report.n, COUNTS.report.hit, '#8BE39A', 'Neurological complications in a French survey of regional anaesthesia of all kinds', `${COUNTS.report.hit} of 34 had paraesthesia during puncture or pain on injection`)}<p class="sv-cap">Each dot is one patient with a complication. Twelve patients with a complication after a spinal had neither warning; most of them had received the same spinal drug, so not every injury comes from the needle.${r('N34')}</p>`,
    can: r => [`Possibly, that the needle is close to a nerve.${r('N35')}`],
    cannot: r => [`Pain and paraesthesia are neither sensitive nor specific for nerve injury.${r('N35')}`, `Most meetings of needle and nerve are not felt by the patient.${r('N42')}`, `Paraesthesia is common: 40% of patients in one study felt it even when it was not sought.${r('N3')}`] }
];
const ORDER = [
  { id: 'block', name: 'Block first, then spinal', seq: ['Nerve block', 'Spinal', 'Surgery'], feel: true, say: 'The leg can still feel. If the patient is not heavily sedated, they can report pain or tingling while the block is placed. Whether this changes the risk of nerve injury has not been studied.' },
  { id: 'spinal', name: 'Spinal first, then block', seq: ['Spinal', 'Nerve block', 'Surgery'], feel: false, say: 'The spinal is working. The patient is awake, but cannot report pain or tingling from that leg. Whether this changes the risk of nerve injury has not been studied.' }
];
const EVID = [
  ['GUIDANCE', '#C9B8FF', (r) => `We found no published guidance that says which order is preferred for lower-limb surgery. Searched on 22 December 2026: PubMed, the 2008 ASRA advisory, the RA-UK guideline list and the 2026 Association of Anaesthetists consent guideline.`],
  ['ADVISORY', '#C9B8FF', (r) => `The one advisory sentence on the point says that data are limited on the risk, if any, of a nerve block placed while a spinal or epidural has not worn off.${r('N35')}`],
  ['TRIAL', '#8BE39A', (r) => `One randomised trial, 60 patients having a hip hemiarthroplasty: fascia iliaca block before the spinal, or after surgery. Block first gave a better recovery score at the first check and less fentanyl before surgery. The abstract does not say whether the spinal was still working when the later block was placed. Nerve injury was not an outcome, and 60 patients cannot detect it.${r('N45')}`],
  ['REVIEW', '#3FE0F0', (r) => `Hip fracture: a block first can make positioning for the spinal comfortable, so sedatives can usually be avoided. This is about comfort, not nerve injury.${r('N44')}`],
  ['NOT STUDIED', '#FF8FA3', () => `No study was found, in adults, that compares nerve injury with the block before the spinal against the block after it.`]
];
const FOLLOW = {
  steps: ['Review every patient within 48 hours of the block. Ask: is a nerve problem suspected?', 'Suspect a problem if there is new numbness, tingling or weakness, unexplained excessive pain, or a block that lasts longer than expected (more than 48 hours after a single injection).', 'Compare with any deficit present before the block. If it is the same, record that it was there before. If it is new: tell the surgical and anaesthesia teams, review the records, and examine every function of the nerve and the colour, swelling and pulses of the limb. Consider loosening bandages, splitting a plaster or gently repositioning the limb.'],
  urgent: ['Weakness, symptoms getting worse, or a painful deficit.', 'Seek senior surgical or neurology help. Consider urgent ultrasound or MRI. Surgical decompression may be needed, for example for a haematoma or compartment syndrome.'],
  routine: ['None of those features.', 'Reassure. Protect the limb. Consider the chronic pain team, especially if there is allodynia. Review in 2 to 4 weeks. If the deficit persists, consider nerve conduction studies, EMG and MRI, and refer to neurology or a nerve injury specialist.']
};

const CSS = `.sv{--g:#F6B92B;--c:#3FE0F0;--m:#C9D5EE;background:#0E1630;border:1px solid rgba(255,255,255,.1);border-radius:16px;color:#EEF2FB;overflow:hidden;font-size:1rem;line-height:1.45}
.sv *{box-sizing:border-box}.sv-head{padding:18px 20px 4px}.sv-head h3{margin:0 0 4px;font-size:1.2rem;color:#fff}.sv-head p{margin:0;color:var(--m);max-width:62ch}
.sv-tabs,.sv-sub{display:flex;flex-wrap:wrap;gap:8px;padding:12px 20px}.sv-sub{padding:0 0 12px}
.sv button{font:inherit;cursor:pointer}.sv-tabs button,.sv-sub button,.sv-btn{min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.05);color:#EEF2FB;font-weight:600;font-size:.9rem}
.sv-tabs button[aria-selected="true"],.sv-sub button[aria-pressed="true"]{background:#fff;color:#0B1020;border-color:#fff}.sv button:focus-visible{outline:3px solid var(--c);outline-offset:2px}
.sv-panel{padding:6px 20px 20px;border-top:1px solid rgba(255,255,255,.08)}.sv-panel[hidden]{display:none}.sv-panel h4{margin:14px 0 8px;font-size:1.05rem;color:#fff}
.sv-key{margin:10px 0 14px;font-size:1.05rem;color:#fff;max-width:64ch}.sv-key b{color:var(--g)}
.sv-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:18px;align-items:start}.sv-two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.sv-unit{margin:0}.sv-unit figcaption{font:600 .72rem "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.05em;text-transform:uppercase;color:var(--m);margin:0 0 6px}
.sv-dots{display:flex;flex-wrap:wrap;gap:3px;max-width:330px}.sv-dots i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.16)}.sv-dots.big{gap:6px;max-width:300px}.sv-dots.big i{width:18px;height:18px}
.sv-unit p{margin:7px 0 0;font-size:.9rem}.sv-unit p span{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.sv-cap,.sv-note{color:var(--m);font-size:.86rem;margin:10px 0 0;max-width:66ch}
.sv-cc{display:grid;gap:10px}.sv-can,.sv-cannot,.sv-card{border-radius:12px;padding:12px 14px;background:rgba(255,255,255,.05);border-left:4px solid #8BE39A}.sv-cannot{border-left-color:#FF8FA3}
.sv-can h5,.sv-cannot h5,.sv-card h5{margin:0 0 6px;font:700 .72rem "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#8BE39A}.sv-cannot h5{color:#FF8FA3}
.sv ul{margin:0;padding-left:18px}.sv li{margin:0 0 5px;font-size:.93rem}.sv-differ{margin:12px 0 0;padding:10px 14px;border-radius:12px;border:1px dashed rgba(246,185,43,.6);font-size:.92rem}.sv-differ b{color:var(--g)}
.sv-all{margin:16px 0 0;padding:12px 14px;border-radius:12px;background:rgba(63,224,240,.09);border:1px solid rgba(63,224,240,.3)}
.sv-seq{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 12px}.sv-seq span{padding:6px 12px;border-radius:8px;background:rgba(255,255,255,.08);font-weight:600;font-size:.9rem}.sv-seq span.on{background:var(--g);color:#0B1020}.sv-seq em{color:var(--m);font-style:normal}
.sv-lane{max-width:560px;margin:10px 0 0;padding:18px 8px 14px;border-radius:14px;background:rgba(255,255,255,.04)}.sv-track{position:relative;height:6px;margin:26px 16.66% 0;border-radius:2px;background:rgba(255,255,255,.28)}.sv-lane.cut .sv-track{background:linear-gradient(90deg,rgba(255,255,255,.28) 50%,rgba(255,255,255,.08) 50%)}
.sv-lane.cut .sv-track:after{content:"";position:absolute;left:calc(50% + 34px);top:-26px;width:8px;height:58px;border-radius:3px;background:#FF8FA3}
.sv-pulse{position:absolute;top:-7px;left:0;width:20px;height:20px;margin-left:-10px;box-shadow:0 0 14px #3FE0F0;z-index:2;border-radius:50%;background:#3FE0F0;animation:sv-run 2.6s linear infinite}.sv-lane.cut .sv-pulse{animation-name:sv-half}
@keyframes sv-run{0%{left:0;opacity:0}8%{opacity:1}92%{opacity:1}100%{left:100%;opacity:0}}@keyframes sv-half{0%{left:0;opacity:0}8%{opacity:1}42%{left:50%;opacity:1}56%,100%{left:50%;opacity:0}}
.sv-nodes{display:grid;grid-template-columns:1fr 1fr 1fr;margin-top:-30px;text-align:center}.sv-nodes span{display:grid;justify-items:center;gap:2px;position:relative}.sv-nodes i{width:54px;height:54px;border-radius:50%;border:4px solid #131C3A;position:relative;z-index:1}.sv-nodes b{font-size:1rem;margin-top:4px}.sv-nodes small{color:var(--m);font-size:.84rem}
.sv-say{margin:14px 0 0;font-size:1.05rem;color:#fff;max-width:46ch}.sv-tag{display:inline-block;margin:8px 0 0;padding:2px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.3);color:var(--m);font:600 .66rem "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase}
.sv-ev{list-style:none;margin:0;padding:0;display:grid;gap:9px}.sv-ev li{margin:0;font-size:.92rem}.sv-ev b{display:inline-block;margin-right:7px;padding:1px 7px;border-radius:999px;color:#0B1020;font:700 .64rem "DM Mono",ui-monospace,Menlo,monospace;letter-spacing:.06em;vertical-align:1px}
.sv-bars{max-width:560px;padding-right:8px}.sv-row{margin:0 0 12px}.sv-row p{margin:0 0 4px;font-size:.93rem}.sv-row small{color:var(--m);font-size:.78rem}.sv-bt{position:relative;height:24px;border-radius:5px;background:rgba(255,255,255,.07)}
.sv-bt i.b{position:absolute;left:0;top:0;bottom:0;border-radius:5px;transform-origin:left center;transition:transform .9s cubic-bezier(.2,.7,.2,1)}.sv-bars.zero i.b{transform:scaleX(0)}.sv-bt u{position:absolute;top:11px;height:2px;background:#fff}.sv-bt u:before,.sv-bt u:after{content:"";position:absolute;top:-6px;width:2px;height:14px;background:#fff}.sv-bt u:before{left:0}.sv-bt u:after{right:0}
.sv-ax{position:relative;height:18px;border-top:1px solid rgba(255,255,255,.2)}.sv-ax span{position:absolute;top:3px;transform:translateX(-50%);color:var(--m);font-size:.74rem}
.sv-card{border-left-color:var(--c)}.sv-card h5{color:var(--c)}.sv-card.kid{border-left-color:var(--g)}.sv-card.kid h5{color:var(--g)}.sv-card.both{border-left-color:#C9B8FF}.sv-card.both h5{color:#C9B8FF}
.sv-sw{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);margin:0 0 8px;cursor:pointer}.sv-sw input{width:22px;height:22px;margin:2px 0 0;accent-color:#F6B92B;flex:none}
.sv-verdict{margin:10px 0 0;padding:12px 14px;border-radius:12px;font-weight:700;background:rgba(255,255,255,.06)}.sv-verdict.yes{background:var(--g);color:#0B1020}
.sv-flow{list-style:none;margin:0;padding:0;counter-reset:f}.sv-flow li{position:relative;margin:0 0 10px;padding:10px 12px 10px 46px;border-radius:12px;background:rgba(255,255,255,.05);font-size:.93rem}.sv-flow li:before{counter-increment:f;content:counter(f);position:absolute;left:12px;top:10px;width:24px;height:24px;border-radius:50%;background:var(--g);color:#0B1020;font-weight:800;font-size:.8rem;display:grid;place-items:center}
.sv-branch{padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.2);font-size:.93rem}.sv-branch.u{border-color:#FF8FA3}.sv-branch b{display:block;margin-bottom:4px}
.sv-foot{padding:14px 20px 18px;border-top:1px solid rgba(255,255,255,.08);display:grid;grid-template-columns:1fr 1fr;gap:14px}.sv-box{border-radius:12px;padding:12px 14px;background:rgba(246,185,43,.1);border:1px solid rgba(246,185,43,.35)}.sv-box.p{background:rgba(201,184,255,.1);border-color:rgba(201,184,255,.4)}.sv-box b{display:block;margin-bottom:4px}.sv-box p{margin:0 0 8px;font-size:.95rem}
.sv-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.sv a.cite{margin-left:2px}
@media (max-width:820px){.sv-grid,.sv-foot,.sv-two{grid-template-columns:1fr}.sv-head,.sv-tabs,.sv-panel,.sv-foot{padding-left:14px;padding-right:14px}}
@media (pointer:coarse){.sv-tabs button,.sv-sub button,.sv-btn{min-height:44px}}
@media (prefers-reduced-motion:reduce){.sv-pulse{animation:none;left:100%}.sv-lane.cut .sv-pulse{left:50%}.sv-bt i.b{transition:none}}`;

/* a count drawn as dots: n dots, the first `a` in one colour and (optionally) the next `b` in a second colour */
function unit(n, a, colA, title, textA, b, colB, textB) {
  const big = n <= 40, dots = Array.from({ length: n }, (_, i) => `<i${i < a ? ` style="background:${colA}"` : b && i < a + b ? ` style="background:${colB}"` : ''}></i>`).join('');
  return `<figure class="sv-unit"><figcaption>${title}</figcaption><div class="sv-dots${big ? ' big' : ''}" aria-hidden="true">${dots}</div><p><span style="background:${colA}"></span>${textA}</p>${b ? `<p><span style="background:${colB}"></span>${textB}</p>` : ''}</figure>`;
}
let UID = 0;
export function mountSafetyViz(host, opts = {}) {
  if (!document.getElementById('sv-css')) { const s = document.createElement('style'); s.id = 'sv-css'; s.textContent = CSS; document.head.appendChild(s); }
  const refs = opts.refs || {}, r = (...keys) => keys.map(k => refs[k]).filter(Boolean).map(n => `<a class="cite" href="#ref-${n}">${n}</a>`).join(''), id = 'sv' + (++UID);
  const TABS = ['Four safeguards', 'Block or spinal first?', 'Awake or asleep?', 'Consent and follow-up'];
  const S = { tab: 0, guard: 0, order: 0, m1: false, m2: false, urgent: false, fact: 0 };
  const guardHtml = g => `<div class="sv-grid"><div>${g.pic(r)}</div><div class="sv-cc"><div class="sv-can"><h5>Can show</h5><ul>${g.can(r).map(t => `<li>${t}</li>`).join('')}</ul></div><div class="sv-cannot"><h5>Cannot show</h5><ul>${g.cannot(r).map(t => `<li>${t}</li>`).join('')}</ul></div></div></div>${g.differ ? `<p class="sv-differ">${g.differ(r)}</p>` : ''}`;
  const laneHtml = o => `<div class="sv-seq" aria-label="Order of events">${o.seq.map((t, i) => `<span${t === 'Nerve block' ? ' class="on"' : ''}>${t}</span>${i < 2 ? '<em>then</em>' : ''}`).join('')}</div>
<div class="sv-lane${o.feel ? '' : ' cut'}" role="img" aria-label="${o.feel ? 'A signal from the leg travels through the spinal cord to the brain.' : 'A signal from the leg stops at the spinal cord, where the spinal anaesthetic is working. It does not reach the brain.'}"><div class="sv-track"><i class="sv-pulse"></i></div>
<div class="sv-nodes"><span><i style="background:#F6B92B"></i><b>Leg</b><small>needle here</small></span><span><i style="background:${o.feel ? '#33406A' : '#FF8FA3'}"></i><b>Spinal cord</b><small>${o.feel ? 'no spinal yet' : 'spinal working'}</small></span><span><i style="background:${o.feel ? '#8BE39A' : '#33406A'}"></i><b>Brain</b><small>${o.feel ? 'can report' : 'cannot report'}</small></span></div></div>
<p class="sv-say">${o.say}</p>${o.feel ? '' : '<span class="sv-tag">Our reading &middot; the advisory does not say this</span>'}`;
  const pc = v => (v / 12 * 100).toFixed(2) + '%', bars = COUNTS.pran.map((d, i) => `<div class="sv-row"><p>${d.k}: <b>${d.v}</b> per 1000</p><div class="sv-bt"><i class="b" style="width:${pc(d.v)};background:${i ? '#3FE0F0' : '#F6B92B'}"></i><u style="left:${pc(d.lo)};width:${pc(d.hi - d.lo)}"></u></div><small>95% confidence interval ${d.lo} to ${d.hi}</small></div>`).join('');
  const axis = `<div class="sv-ax" aria-hidden="true">${[0, 3, 6, 9, 12].map(v => `<span style="left:${pc(v)}">${v}</span>`).join('')}</div>`;
  host.innerHTML = `<div class="sv"><div class="sv-head"><h3>Guarding the nerve</h3><p>Four questions, shown as pictures. What each safeguard can tell you, the order of block and spinal, awake or asleep, and consent.</p></div>
<div class="sv-tabs" role="tablist" aria-label="Safety topics">${TABS.map((t, i) => `<button type="button" role="tab" id="${id}t${i}" aria-controls="${id}p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join('')}</div>
<div class="sv-panel" role="tabpanel" id="${id}p0" aria-labelledby="${id}t0" tabindex="0"><p class="sv-key">Each safeguard shows <b>something</b>. None shows <b>everything</b>.</p><div class="sv-sub" role="group" aria-label="Safeguard">${GUARDS.map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${i === 0}">${g.name}</button>`).join('')}</div><div class="sv-guard"></div>
<p class="sv-all"><b>Taken together.</b> No single method has been shown to reduce nerve injury.${r('N35', 'N42')} A review advises combining them.${r('N42')}</p></div>
<div class="sv-panel" role="tabpanel" id="${id}p1" aria-labelledby="${id}t1" tabindex="0" hidden><p class="sv-key">For a leg operation under spinal: nerve block <b>before</b> the spinal, or <b>after</b> it?</p><div class="sv-sub" role="group" aria-label="Order">${ORDER.map((o, i) => `<button type="button" data-o="${i}" aria-pressed="${i === 0}">${o.name}</button>`).join('')}</div>
<div class="sv-grid"><div class="sv-order"></div><div><h4 style="margin-top:0">What has been published</h4><ul class="sv-ev">${EVID.map(e => `<li><b style="background:${e[1]}">${e[0]}</b>${e[2](r)}</li>`).join('')}</ul></div></div></div>
<div class="sv-panel" role="tabpanel" id="${id}p2" aria-labelledby="${id}t2" tabindex="0" hidden><p class="sv-key">Adults and children get <b>different advice</b>. The evidence behind each is different too.</p>
<div class="sv-grid"><div><h4 style="margin-top:0">Children: nerve symptoms after surgery, per 1000 blocks</h4><div class="sv-bars zero">${bars}${axis}</div>
<p class="sv-cap">More than 50,000 blocks in a children's registry. Only one symptom lasted more than 6 months: a small sensory deficit in a sedated child. No child was paralysed.${r('N39')} The registry is observational: children blocked awake may differ from those blocked asleep.</p>
<p class="sv-cap">A later report from the same registry, more than 100,000 blocks: no permanent deficit (95% confidence interval 0 to 0.4 per 10,000), and a passing deficit in 2.4 per 10,000.${r('N40')}</p></div>
<div class="sv-cc"><div class="sv-card"><h5>Adults</h5><ul><li>Expert opinion (ASRA, 2008): do not place a block under general anaesthesia or heavy sedation, unless doctor and patient conclude that the benefit clearly outweighs the risk.${r('N35')}</li><li>A review calls the awake patient a possible "gold standard". It adds that neither pain nor paraesthesia is a reliable sign of injury.${r('N42')}</li></ul></div>
<div class="sv-card kid"><h5>Children</h5><ul><li>A joint European and American committee: blocks under general anaesthesia or deep sedation have acceptable safety and should be seen as the standard of care.${r('N41')}</li></ul></div>
<div class="sv-card both"><h5>Both</h5><ul><li>Interscalene block is the exception: the same advisory says it should not be placed in anaesthetised or heavily sedated adults or children.${r('N35')}</li><li>"Heavy sedation" here means too sedated to notice or report an unusual sensation.${r('N35')}</li></ul></div></div></div></div>
<div class="sv-panel" role="tabpanel" id="${id}p3" aria-labelledby="${id}t3" tabindex="0" hidden><p class="sv-key">United Kingdom. <b>No percentage decides</b> whether a risk is discussed.${r('N46')}</p>
<div class="sv-grid"><div><h4 style="margin-top:0">Is this risk "material"?</h4><label class="sv-sw"><input type="checkbox" data-m="1"><span>A reasonable person in this patient's position would be likely to attach significance to the risk.</span></label><label class="sv-sw"><input type="checkbox" data-m="2"><span>You know, or should reasonably know, that it matters to this particular patient.</span></label>
<p class="sv-verdict" role="status"></p><p class="sv-cap">Either one is enough. No percentage sets the line: what matters is the importance of the risk to this patient, found by talking with them.${r('N46')}</p>
<h4>In the consent talk</h4><ul><li>How the block will be done: awake, sedated or asleep, and the position.${r('N46')}</li><li>The plan if it does not work, for example a general anaesthetic.${r('N46')}</li><li>Benefits, risks and alternatives, including no anaesthetic treatment.${r('N46')}</li><li>Write the discussion down.${r('N46')}</li></ul></div>
<div><h4 style="margin-top:0">Follow-up after a nerve block</h4><ol class="sv-flow">${FOLLOW.steps.map(t => `<li>${t}</li>`).join('')}</ol><div class="sv-sub" role="group" aria-label="Features"><button type="button" data-u="0" aria-pressed="true">No worrying features</button><button type="button" data-u="1" aria-pressed="false">Weak, worsening or painful</button></div><div class="sv-follow" role="status"></div>
<p class="sv-cap">From the RA-UK and British Orthopaedic Association algorithm, 2021. It is a simplified algorithm and does not replace clinical judgement.${r('N47')}</p></div></div></div>
<div class="sv-foot"><div class="sv-box"><b>Did you know?</b><p class="sv-fact" role="status"></p><button type="button" class="sv-btn sv-next">Another fact</button></div><div class="sv-box p"><b>Points to ponder.</b><ul>${PONDER.map(t => `<li>${t}</li>`).join('')}</ul></div></div>
<p class="sv-note" style="padding:0 20px 16px">Educational, not a protocol. These panels give no dose and no technique, and they do not mark any value as safe.</p></div>`;
  const el = host.firstElementChild, $ = q => el.querySelector(q), $$ = q => [...el.querySelectorAll(q)];
  const paint = () => {
    $('.sv-guard').innerHTML = guardHtml(GUARDS[S.guard]); $$('[data-g]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.g === S.guard)));
    $('.sv-order').innerHTML = laneHtml(ORDER[S.order]); $$('[data-o]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.o === S.order)));
    const mat = S.m1 || S.m2, v = $('.sv-verdict'); v.className = 'sv-verdict' + (mat ? ' yes' : ''); v.textContent = mat ? 'Material: take reasonable care that the patient knows about this risk.' : 'Tick either statement to see the result.';
    const f = S.urgent ? FOLLOW.urgent : FOLLOW.routine; $('.sv-follow').innerHTML = `<div class="sv-branch${S.urgent ? ' u' : ''}"><b>${S.urgent ? 'Urgent' : 'Not urgent'}: ${f[0]}</b>${f[1]}</div>`; $$('[data-u]').forEach(b => b.setAttribute('aria-pressed', String(!!+b.dataset.u === S.urgent)));
    $('.sv-fact').innerHTML = FACTS[S.fact][0] + r(...FACTS[S.fact][1]);
  };
  const show = (i, focus) => { S.tab = i; $$('[role="tab"]').forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; if (j === i && focus) t.focus(); }); $$('[role="tabpanel"]').forEach((p, j) => { p.hidden = j !== i; });
    if (i === 2) requestAnimationFrame(() => requestAnimationFrame(() => $('.sv-bars').classList.remove('zero'))); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.getAttribute('role') === 'tab') return show($$('[role="tab"]').indexOf(b));
    if (b.dataset.g != null) S.guard = +b.dataset.g; else if (b.dataset.o != null) S.order = +b.dataset.o; else if (b.dataset.u != null) S.urgent = !!+b.dataset.u; else if (b.classList.contains('sv-next')) S.fact = (S.fact + 1) % FACTS.length; else return; paint(); });
  el.addEventListener('change', e => { const m = e.target.dataset && e.target.dataset.m; if (!m) return; S['m' + m] = e.target.checked; paint(); });
  $('.sv-tabs').addEventListener('keydown', e => { if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); return show(e.key === 'Home' ? 0 : TABS.length - 1, true); } const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); show((S.tab + d + TABS.length) % TABS.length, true); });
  paint();
  return { state: S, show, paint };
}
