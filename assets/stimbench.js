/* NORA² nerve stimulator bench: the screen (FND-02). Four linked views of one state object: front panel, circuit,
   oscilloscope, tissue and response; a strength-duration chart; five short investigations; one closing question.
   The numbers come from assets/stimmodel.js (pure functions, tested). Every dial value is a synthetic bench value.
   Rules kept here: nothing is called safe, no current is turned into a distance, no twitch strength is predicted,
   the electrical model and the biological illustration stay apart. Citation numbers come from the mounting page. */
import { DEFAULTS, LIMITS, WIDTHS, FREQS, LOADS, stimModel, sdThreshold, PREP, CONTEXTS, POSITIONS, conceptResponse, fmt } from './stimmodel.js?v=2';

const CSS = `
.sb{background:#0b1020;border:1px solid #26304d;border-radius:18px;padding:20px;color:#e9eefb;font-size:15px;line-height:1.5;container-type:inline-size}
.sb h3{margin:0 0 2px;font-size:20px;color:#fff}.sb h4{margin:0 0 8px;font-size:15px;color:#fff}
.sb p{margin:0 0 8px}.sb-sub{color:#b8c3de;max-width:720px}
.sb-tag{display:inline-block;font:700 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;background:#f2c14e;color:#1b1503;border-radius:5px;padding:5px 8px;margin:6px 0 14px}
.sb-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.sb-card{background:#121a30;border:1px solid #26304d;border-radius:14px;padding:14px;min-width:0}.sb-wide{grid-column:1/-1}
@container (max-width:820px){.sb-grid{grid-template-columns:1fr}}
@media (max-width:520px){.sb{padding:12px}.sb-card{padding:10px}.sb-house{padding:10px}}
.sb-house{background:#0e1528;border:1px solid #2b3658;border-radius:14px;padding:14px}
.sb-dev{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start}
@container (max-width:820px){.sb-dev{grid-template-columns:1fr}.sb-bands{grid-template-columns:1fr!important}}
.sb-guide{margin-top:16px}.sb-guide h4{margin-bottom:6px}.sb-now{font-size:14.5px}.sb-close{color:#ff9db0;margin-left:4px}
.sb-bands{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:8px}
.sb-band{background:#0e1528;border:1px solid #2b3658;border-radius:12px;padding:10px 12px;opacity:.74}.sb-band b{display:block;color:#fff;margin-bottom:4px}.sb-band p{font-size:13.5px;margin:0;color:#c9d3ea}
.sb-band.on{opacity:1;border-color:#f2c14e;box-shadow:0 0 0 1px #f2c14e inset}.sb-band.warn.on{border-color:#ff7f96;box-shadow:0 0 0 1px #ff7f96 inset;background:#2a1018}
.sb-lcd{background:#0a0f1e;border:1px solid #2b3658;border-radius:8px;padding:10px 12px;font:600 14px/1.5 ui-monospace,Menlo,monospace;color:#dfe6f7;display:grid;grid-template-columns:1fr 1fr;gap:2px 14px}
.sb-lcd b{font-size:20px;color:#fff}.sb-lcd small{display:block;font-size:10.5px;letter-spacing:.08em;color:#9fb0d6;text-transform:uppercase}
.sb-lcd .sb-stat{grid-column:1/-1;border-top:1px solid #2b3658;margin-top:6px;padding-top:6px;font-size:12.5px}
.sb-lcd .sb-warn{color:#ffc857}.sb-lcd .sb-fault{color:#ff9db0}.sb-sim{grid-column:1/-1;font-size:10.5px;letter-spacing:.14em;color:#9fb0d6}
.sb-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px}.sb-lab{flex:0 0 100%;font-size:12px;color:#c5cce0;letter-spacing:.04em}
.sb input[type=range]{flex:1 1 150px;min-width:120px;accent-color:#f2c14e;height:28px}
.sb button{font-weight:600;font-size:13px;line-height:1.2;font-family:inherit;color:#e9eefb;background:#232b42;border:1px solid #3a4566;border-radius:9px;padding:9px 11px;cursor:pointer;min-height:38px}
.sb button:hover{border-color:#8fa3d8}.sb button:focus-visible,.sb input:focus-visible{outline:3px solid #f2c14e;outline-offset:2px}
.sb button[aria-pressed=true]{background:#f2c14e;color:#1b1503;border-color:#f2c14e}.sb button:disabled{opacity:.45;cursor:not-allowed}
.sb-hot{outline:2px dashed #f2c14e;outline-offset:6px;border-radius:10px}
.sb canvas{display:block;width:100%}.sb svg{display:block;width:100%;max-width:460px;margin:0 auto;height:auto}
.sb-note{font-size:12.5px;color:#aab6d3;margin:8px 0 0}.sb-key{font-size:13px;color:#c9d3ea;margin:8px 0 0;padding:0;list-style:none}.sb-key li{margin:3px 0}
.sb-out{background:#0e1528;border-left:3px solid #7fd6ff;border-radius:6px;padding:8px 10px;margin-top:10px;font-size:14px}
.sb-inv{margin-top:16px}.sb-q{background:#17213b;border:1px solid #33416b;border-radius:12px;padding:12px 14px;margin-top:10px}
.sb-q strong{color:#f2c14e}.sb-ans{margin-top:8px;border-top:1px solid #33416b;padding-top:8px}
.sb-two{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}@container (max-width:700px){.sb-two{grid-template-columns:1fr}}
.sb-ctx{background:#0e1528;border:1px solid #2b3658;border-radius:12px;padding:12px}.sb-verdict{background:#2a1f05;border:1px solid #f2c14e;border-radius:12px;padding:12px 14px;margin-top:12px;color:#fff3cf}
.sb-fact{background:#10203a;border:1px solid #27477a;border-radius:12px;padding:10px 14px;margin-top:14px}.sb-fact b{color:#7fd6ff}
.sb-pond{background:#231b06;border:1px solid #6d5514;border-radius:12px;padding:10px 14px;margin-top:10px}.sb-pond b{color:#f2c14e}
.sb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
`;
function ensureCss() { if (document.getElementById('sb-css')) return; const s = document.createElement('style'); s.id = 'sb-css'; s.textContent = CSS; document.head.appendChild(s); }

/* Text content. {n} marks a citation by the evidence pack's reference number. */
export const INVESTIGATIONS = [
  { id: 'width', name: 'Duration only', hot: 'width', todo: 'Press the pulse-duration keys. Watch the rectangle, the shaded area and the point on the chart.',
    q: 'Which variable changed the charge?', a: 'Only the duration. Charge per pulse is the delivered current multiplied by the pulse duration. The current did not change, so a longer pulse carries more charge.{4}' },
  { id: 'freq', name: 'Frequency only', hot: 'freq', todo: 'Change the repetition rate and watch the spacing of the lines in the pulse train. With motion on, press Start to see the twitch cadence.',
    q: 'Why did the twitch cadence change?', a: 'Frequency sets the gap between pulses (period = 1 ÷ frequency). Each pulse is unchanged: the same current, the same duration, the same charge. A review describes 1 or 2 Hz, a twitch looked for each second or each half second.{7}' },
  { id: 'load', name: 'Load only', hot: 'load', todo: 'Step the test load from 1 to 20 kΩ. Watch the set and the delivered current.',
    q: 'Why can the display and the delivered current diverge?', a: 'A constant-current source raises its voltage as the load rises (voltage = current × resistance). When it needs more voltage than it has, the delivered current falls below the set current. In a bench test of 15 stimulators, accuracy fell at low currents. The waveform distorted as the load rose. Their highest voltages ranged from 7.4 to 336 V.{6}' },
  { id: 'pad', name: 'Circuit continuity', hot: 'pad', todo: 'Take the return pad off, then press Single pulse.',
    q: 'Which observation establishes a circuit fault?', a: 'The delivered current reads zero while the set current has not changed, and the open-circuit warning shows. With no current there can be no response, wherever the needle is.' },
  { id: 'ctx', name: 'Biological context', hot: 'ctx', todo: 'Keep the dials still. Change the context under the tissue view and send a pulse each time.',
    q: 'Why can an absent movement have several explanations?', a: 'The target may hold no motor fibres. The threshold may be raised: in one study it was about seven times higher in patients with diabetic foot gangrene than in patients without diabetes.{12} A neuromuscular blocking drug stops the muscle answering, although the nerve still fires. This is a general property of neuromuscular block. In one monitoring study, evoked contractions became invisible after such a drug.{19} In pigs, 1 mL of saline abolished the twitch at once, an electrical effect of the fluid.{20}' }
];
export const FACTS = [
  'On a bench test of 15 stimulators, the highest voltage each could give ranged from 7.4 to 336 V.{6}',
  'In 29 volunteers, the mean impedance measured at the median nerve was 21.1 kΩ in the axilla and 36.6 kΩ at the elbow.{5}',
  'With the needle wired as the positive terminal, 10 patients needed about 2.4 times the current for a first twitch and 3.1 times for the strongest twitch.{8}',
  'In pigs, 1 mL of saline abolished every twitch at once. One millilitre of dextrose 5% brought it back.{20}',
  'The hyperbolic strength-duration formula is Weiss\'s (1901). Lapicque\'s (1907) is a different, exponential formula.{23}',
  'A trial in 87 unsedated patients did not confirm the idea that a shorter pulse hurts less.{24}',
  'In 30 patients having an interscalene block, the needle first produced a paraesthesia. As the current was raised to 1.0 mA at 0.2 ms, only 30% had any motor response.{28}'
];
export const PONDER = [
  '<b>Why might the delivered current be lower than the value on the display?</b> The display shows the set current. As resistance increases, the stimulator raises its output voltage. If the voltage required exceeds its maximum output, the delivered current falls below the set current. If the return electrode detaches and breaks the circuit, no current flows.',
  '<b>Why might a twitch disappear after injection of 1 mL?</b> The needle may have moved away from the nerve. In pigs, 1 mL of saline immediately abolished the twitch by reducing the current density at the nerve.{20}',
  '<b>Does the same threshold in two patients mean that the needle tips are equally close to the nerve?</b> No. Response thresholds vary between patients and between nerves, so a current cannot be converted into a distance.{16,1}'
];
const CTX_SAY = {
  motor: '', sensory: 'This target has no motor fibres. Its sensory axons can fire, but no muscle is connected to them, so nothing moves.',
  neuropathy: 'In this example the threshold is raised four times (a teaching value, not a measurement).',
  nmb: 'The nerve fires, but neuromuscular block prevents a visible twitch in response.'
};
const PATHS = { tib: ['Tibial example', 'Possible movement: plantar flexion (tibial nerve to gastrocnemius and soleus).{11}'], cf: ['Common fibular example', 'Possible movement: dorsiflexion (deep fibular branch to tibialis anterior).{11,12}'] };

export function mountStimBench(host, { refs = {} } = {}) {
  ensureCss();
  const r = (...ns) => ns.map(n => (refs[n] ? `<a class="cite" href="#ref-${refs[n]}">${refs[n]}</a>` : '')).join('');
  const cite = s => s.replace(/\{([\w,]+)\}/g, (_, a) => r(...a.split(',')));
  const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const S = { ...DEFAULTS, run: false, ctx: 'motor', path: 'tib', inv: -1, fact: 0, pond: 0, assume: false, pos: 'near' };
  const posMul = () => (POSITIONS[S.pos] || POSITIONS.near).mul; let m = stimModel(S), resp = conceptResponse(S, m, S.ctx, posMul());
  const keys = (name, list, f) => list.map(v => `<button type="button" data-k="${name}" data-v="${v}">${f(v)}</button>`).join('');

  host.innerHTML = `<div class="sb">
  <h3>Nerve stimulator bench</h3>
  <p class="sb-sub">What did the instrument deliver, and what does the response establish? Turn the dials and watch four views of the same pulse.</p>
  <span class="sb-tag">Simulation · bench values, not patient settings</span>
  <div class="sb-grid">
    <div class="sb-card sb-wide"><h4>1 · The stimulator</h4>
      <div class="sb-dev"><div data-o="dev3d"></div>
      <div class="sb-house">
        <div class="sb-lcd" aria-live="off">
          <span class="sb-sim">SIMULATION</span>
          <span><small>Set current</small><b data-o="iset"></b></span><span><small>Delivered (model)</small><b data-o="idel"></b></span>
          <span><small>Pulse duration</small><span data-o="w"></span></span><span><small>Repetition rate</small><span data-o="f"></span></span>
          <span><small>Test load</small><span data-o="load"></span></span><span><small>Charge per pulse</small><span data-o="q"></span></span>
          <span class="sb-stat" data-o="stat"></span>
        </div>
        <div class="sb-row" data-g="iSet"><span class="sb-lab" id="sb-l-i">Set current (mA): drag the dial on the model, or use the slider and the minus and plus keys</span>
          <button type="button" data-step="-0.05" aria-label="Current down 0.05 milliamp">−</button>
          <input type="range" min="0" max="5" step="0.05" aria-labelledby="sb-l-i" data-o="range">
          <button type="button" data-step="0.05" aria-label="Current up 0.05 milliamp">+</button></div>
        <div class="sb-row" data-g="width"><span class="sb-lab">Pulse duration (ms)</span>${keys('width', WIDTHS, v => +(v * 1e3).toFixed(2))}</div>
        <div class="sb-row" data-g="freq"><span class="sb-lab">Repetition rate (Hz)</span>${keys('freq', FREQS, v => v)}</div>
        <div class="sb-row" data-g="load"><span class="sb-lab">Test load (kΩ): a plain resistor</span>${keys('load', LOADS, v => v / 1e3)}</div>
        <div class="sb-row" data-g="pad"><span class="sb-lab">Return pad</span><button type="button" data-a="pad" aria-pressed="true">Pad connected</button></div>
        <div class="sb-row"><button type="button" data-a="run">Start</button><button type="button" data-a="one">Single pulse</button><button type="button" data-a="reset">Reset</button><span class="sb-lab" data-o="still" hidden>Motion is reduced on this device. Use Single pulse. The start key on the model also gives a single pulse.</span></div>
        <div class="sb-row" data-g="pos"><span class="sb-lab">Needle tip in the model (illustrative)</span>${Object.values(POSITIONS).map(q => `<button type="button" data-k="pos" data-v="${q.id}">${q.label}</button>`).join('')}</div>
        <p class="sb-note">${cite('Illustrative only. In this model, touching the nerve always lowers the threshold. In people it may not: with the needle seen on the nerve, a motor response at 0.5 mA or less was present in 74.5%, not in all,{14} and in volunteers thresholds on the nerve ranged up to 4.5 mA.{17} Try Touching the nerve with the context set to Nerve with a neuropathy, or to Neuromuscular blocking drug given: the twitch at 0.2 mA goes.')}</p>
      </div></div>
      <div class="sb-guide" data-o="guide"></div>
      <p class="sb-note">The model: a rectangular pulse from an ideal current source with a 10 V limit, into a resistor. Tissue is more complex than a resistor, and its impedance depends on frequency. Modern stimulators are designed to hold the current steady as impedance varies.${r(4)}</p>
    </div>
    <div class="sb-card"><h4>2 · Oscilloscope</h4>
      <canvas data-o="scope" height="410" role="img" aria-label="Oscilloscope: one pulse in detail above, the pulse train below"></canvas>
      <p class="sb-note">Both traces show the size of the current, not its sign. Frequency changes the spacing of the pulses. It does not lengthen a pulse. In the lower trace a pulse is too brief for its width to show.</p>
    </div>
    <div class="sb-card"><h4>3 · Circuit</h4>
      <svg viewBox="0 0 360 236" role="img" aria-label="Circuit: current source, insulated needle with a bare tip as the negative terminal, tissue, and a skin return pad as the positive terminal">
        <rect x="14" y="18" width="142" height="74" rx="10" fill="#1c2540" stroke="#4a5a8c"/>
        <text x="85" y="42" text-anchor="middle" fill="#e9eefb" font-size="12.5" font-weight="700">Current source</text>
        <text x="85" y="59" text-anchor="middle" fill="#b8c3de" font-size="11.5">holds the set current</text>
        <text x="85" y="76" text-anchor="middle" fill="#ffc857" font-size="11.5" data-o="lim">limit 10 V</text>
        <text x="166" y="38" fill="#7fd6ff" font-size="15" font-weight="700">−</text><text x="92" y="108" fill="#ff9db0" font-size="15" font-weight="700">+</text>
        <rect x="196" y="112" width="140" height="100" rx="16" fill="#4a2b2b" stroke="#7a4a44"/>
        <text x="262" y="204" text-anchor="middle" fill="#f0d5cc" font-size="11.5">Tissue (conducts)</text>
        <path d="M156 44 H208 L214 34" fill="none" stroke="#7fd6ff" stroke-width="2"/>
        <line x1="214" y1="34" x2="258" y2="146" stroke="#9aa3b5" stroke-width="6" stroke-linecap="round"/>
        <line x1="258" y1="146" x2="262" y2="156" stroke="#f2c14e" stroke-width="3.5" stroke-linecap="round"/>
        <text x="226" y="28" fill="#7fd6ff" font-size="11.5">Needle − (cathode)</text>
        <text x="204" y="168" fill="#f2c14e" font-size="11">bare tip</text>
        <rect x="336" y="138" width="9" height="44" rx="3" fill="#ff9db0"/>
        <text x="346" y="104" text-anchor="end" fill="#ff9db0" font-size="11.5">Pad + (anode)</text>
        <path data-o="wire" d="M85 92 V226 H354 V160 H345" fill="none" stroke="#ff9db0" stroke-width="2"/>
        <g data-o="brk" display="none"><rect x="344" y="186" width="20" height="22" fill="#121a30"/><text x="354" y="203" text-anchor="middle" fill="#ff9db0" font-size="16" font-weight="700">×</text></g>
        <g data-o="cur" opacity="0" stroke="#ffe08a" stroke-width="2" fill="#ffe08a">
          <path d="M332 150 L282 152" fill="none"/><path d="M282 152 l9 -5 v10z"/>
          <path d="M332 170 L284 162" fill="none"/><path d="M284 162 l10 -3 l-2 10z"/></g>
      </svg>
      <ul class="sb-key"><li><span style="color:#ffe08a">→</span> Conventional current in the tissue during the pulse: from the positive pad to the negative needle tip.</li>
        <li><span style="color:#7fd6ff">●</span> The action potential is a separate event. It travels along the axon (view 4).</li></ul>
      <div class="sb-out" data-o="volt"></div>
      <p class="sb-note">In 10 patients, the needle wired as the positive terminal needed about 2.4 to 3.1 times the current.${r(8)} In a field model, the stimulating region of an insulated needle was nearly circular and centred close to the tip.${r(10)}</p>
    </div>
    <div class="sb-card"><h4>4 · Tissue and response</h4>
      <svg viewBox="0 0 360 132" role="img" aria-label="One model motor axon: stimulation near the tip, an action potential travelling along the axon, then the muscle">
        <defs><linearGradient id="sb-mus" x1="0" x2="1"><stop offset="0" stop-color="#8e3b34"/><stop offset=".5" stop-color="#b5524a"/><stop offset="1" stop-color="#8e3b34"/></linearGradient></defs>
        <g data-o="ndl"><circle data-o="halo" cx="94" cy="52" r="17" fill="#ffe08a" opacity="0"/>
        <path d="M70 12 L88 39" stroke="#9aa3b5" stroke-width="5" stroke-linecap="round"/><path d="M88 39 L91 44" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/></g>
        <path d="M60 64 C110 52 170 78 250 64" fill="none" stroke="#f3e3b8" stroke-width="7" stroke-linecap="round" stroke-dasharray="26 4"/>
        <path d="M60 64 C110 52 170 78 250 64" fill="none" stroke="#c9b27a" stroke-width="2"/>
        <circle data-o="dot" cx="94" cy="60" r="6" fill="#7fd6ff" opacity="0"/>
        <path d="M250 64 l10 -6 v12z" fill="#c9b27a"/>
        <ellipse data-o="mus" cx="304" cy="64" rx="44" ry="19" fill="url(#sb-mus)" stroke="#5e2520"/>
        <text x="102" y="24" fill="#ffe08a" font-size="11.5">stimulation near the tip</text>
        <text x="156" y="100" text-anchor="middle" fill="#7fd6ff" font-size="11.5">action potential travels</text>
        <text x="304" y="104" text-anchor="middle" fill="#f0b8b0" font-size="11.5" data-o="musl">muscle</text>
        <text x="180" y="124" text-anchor="middle" fill="#aab6d3" font-size="10.5">Slow-motion replay · timing not to scale</text>
      </svg>
      <div class="sb-row" data-g="ctx"><span class="sb-lab">Context (pre-set examples)</span>${Object.values(CONTEXTS).map(c => `<button type="button" data-k="ctx" data-v="${c.id}">${c.label}</button>`).join('')}</div>
      <div class="sb-row"><span class="sb-lab">Motor pathway shown (illustrative)</span>${Object.keys(PATHS).map(k => `<button type="button" data-k="path" data-v="${k}">${PATHS[k][0]}</button>`).join('')}</div>
      <div class="sb-out" data-o="resp" aria-live="polite"></div>
    </div>
    <div class="sb-card sb-wide"><h4>5 · Strength and duration (model)</h4>
      <div class="sb-two" style="margin-top:0;align-items:start">
        <canvas data-o="sd" height="230" role="img" aria-label="Strength-duration chart on normalised axes with the present pulse marked"></canvas>
        <div><ul class="sb-key" style="margin-top:0"><li><span style="color:#f2c14e">━</span> The curve: the current the model axon needs at each pulse duration. A shorter pulse needs more current.</li>
          <li><span style="color:#7fd6ff">●</span> The dot: the pulse on the front panel. Filled, it is above the curve and the model axon fires. Hollow, it is below.</li>
          <li>The axes are ratios, so the picture holds for any rheobase and chronaxie.</li>
          <li>Try 1 mA at 0.2 ms, then 2 mA at 0.1 ms. The charge is the same (0.2 µC). Is the dot in the same place against the curve?</li></ul>
          <div class="sb-row"><button type="button" data-a="assume" aria-expanded="false" aria-controls="sb-assume">Show the assumptions</button></div>
          <p class="sb-note" data-o="assume" id="sb-assume" hidden>Weiss strength-duration model (hyperbolic): threshold = rheobase × (1 + chronaxie ÷ duration).${r(23, 22)} Rheobase is the threshold for a very long pulse. Chronaxie is the duration at which the threshold is twice the rheobase.${r(22)} The rheobase (0.3 mA) and chronaxie (0.15 ms) here are teaching values chosen so that the bench default sits above the curve. They are not tissue measurements. They are not values for any fibre type. Published chronaxie values vary widely.${r(22)} Equal charge need not mean equal effect.${r(23)} A point above the curve says nothing about where a needle is.</p></div>
      </div>
    </div>
  </div>
  <div class="sb-inv"><h4>Five short investigations</h4>
    <div class="sb-row" style="margin-top:0">${INVESTIGATIONS.map((v, i) => `<button type="button" data-inv="${i}" aria-pressed="false">${i + 1} · ${v.name}</button>`).join('')}</div>
    <div data-o="inv"></div></div>
  <div class="sb-inv"><h4>The same reading in two clinical situations</h4>
    <p class="sb-sub">The display reads 0.50 mA at 0.1 ms, and no muscle moves. Hold that reading still. Here it is in two different situations.</p>
    <div class="sb-row" style="margin-top:6px"><button type="button" data-a="two" aria-expanded="false" aria-controls="sb-two">Reveal the two contexts</button></div>
    <div data-o="two" id="sb-two" hidden>
      <div class="sb-two">
        <div class="sb-ctx"><b>Context A · the needle is touching the nerve</b><p style="margin-top:6px">In 102 patients having an axillary block, with the needle seen in contact with the nerve on ultrasound, a motor response at 0.5 mA or less was present in 74.5%. In the other 25.5% there was no motor response at 0.5 mA or less.${r(14)}</p></div>
        <div class="sb-ctx"><b>Context B · the tip is inside the nerve</b><p style="margin-top:6px">In 24 patients having a popliteal block, 20 had a motor response only once the tip appeared inside the nerve on ultrasound. The other 4 had none at 1.5 mA even then.${r(15)} In pigs, thresholds with the needle touching the nerve and with the tip inside it were alike.${r(25)}</p></div>
      </div>
      <div class="sb-verdict"><b>Can this reading establish needle position?</b> No. Response thresholds vary between patients and between nerves. An absent response cannot exclude nerve contact or a tip inside the nerve. No single current proves a safe site for injection.${r(16, 1)}</div>
    </div></div>
  <div class="sb-fact"><b>Background:</b> <span data-o="fact"></span> <button type="button" data-a="fact" style="margin-left:6px">Next fact</button></div>
  <div class="sb-pond"><b>Points to ponder.</b> <span data-o="pond"></span> <button type="button" data-a="pond" style="margin-left:6px">Another</button></div>
  <p class="sb-note">A teaching simulation. It is not a protocol and gives no setting for a patient.</p>
  <span class="sb-sr" aria-live="polite" data-o="sr"></span></div>`;

  const $ = k => host.querySelector(`[data-o="${k}"]`), root = host.querySelector('.sb');
  const runBtn = host.querySelector('[data-a="run"]'), padBtn = host.querySelector('[data-a="pad"]');
  let pulseAt = -1e9, tRun = 0, nextPulse = 0, last = 0, lastFault = null, stillTimer = 0, lastResp = '', dev = null, lastGuide = '', wasClose = false;
  const NDL = { far: 'translate(-10 -12)', near: 'translate(0 0)', touch: 'translate(1 11)' };
  const BANDS = [
    ['0.2 mA or less', 'A twitch that is still present here is a warning sign: the tip may be touching the nerve or inside it.{25,27} In one study of 39 patients it was never seen with the tip outside the nerve.{27} One review advises repositioning the needle if a twitch is seen at 0.2 mA, and notes that injury may already have happened.{16} A UK education review lists a current set at 0.2 mA, with no twitch expected.{33}'],
    ['Above 0.2 and up to 0.5 mA', 'One review says most authors suggest a twitch in this range as the end point, at a 0.1 ms pulse.{16} In the same study of 39 patients, a twitch in this range could not rule out a tip inside the nerve.{27}'],
    ['Above 0.5 mA', 'A twitch that needs this much does not rule out contact. In volunteers, thresholds with the needle on the nerve ranged up to 4.5 mA.{17} In pigs, a response above 0.5 mA may not exclude a tip inside the nerve.{26}']
  ];
  function guideHtml(band, close, open, lim) {
    const now = open ? 'No current flows, so there is nothing to read.' : `Set to <b>${fmt.mA(S.iSet)}</b> at ${fmt.ms(S.width)}.${lim ? ` Delivered <b>${fmt.mA(m.iDel)}</b>: the band below follows the delivered current.` : ''} Model: <b>${resp.moves ? 'twitch present' : resp.fires ? 'the axon fires, but no muscle moves' : 'no twitch'}</b>.`;
    return `<h4>Interpretation of the minimum current required to elicit a twitch</h4><p class="sb-now">${now}${close ? ' <strong class="sb-close">Twitch at 0.2 mA or less: the tip may be touching the nerve or inside it.</strong>' : ''}</p>
      <div class="sb-bands">${BANDS.map((b, i) => `<div class="sb-band${i === band && !open ? ' on' : ''}${i === 0 ? ' warn' : ''}"><b>${b[0]}</b><p>${cite(b[1])}</p></div>`).join('')}</div>
      <p class="sb-note">${Math.abs(S.width - 0.1e-3) > 1e-9 ? 'The review\'s range is quoted for a 0.1 ms pulse.' + r(16) + ' Pulse duration changes the threshold: in volunteers, the threshold at 0.1 ms was on average 1.82 times that at 0.3 ms.' + r(5) + ' ' : ''}A missing twitch does not exclude contact or a tip inside the nerve.${r(14, 15)} No single current proves a safe site for injection.${r(16, 1)} In this model the threshold falls as the tip nears the nerve. In tissue the relation changes with the surroundings and the equipment,${r(1, 4)} so a current cannot be read back as a distance.${r(1)}</p>`;
  }
  if (still) { runBtn.disabled = true; $('still').hidden = false; }

  function fit(cv, h) {
    const w = cv.clientWidth || 300, d = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = h + 'px'; }
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.font = '12px system-ui,-apple-system,sans-serif'; return [g, w];
  }
  function axes(g, x0, y0, x1, y1) { g.strokeStyle = '#5b6a94'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke(); }

  function drawScope() {
    const [g, w] = fit($('scope'), 410), x0 = 40, x1 = w - 12, top = 34, bot = 190, open = !m.valid || m.open;
    const yMax = [1, 2, 5].find(v => v * 1e-3 >= S.iSet * 1.08) || 5, X = t => x0 + (t / 1.3e-3) * (x1 - x0), Y = a => bot - (a / (yMax * 1e-3)) * (bot - top);
    g.fillStyle = '#c9d3ea'; g.fillText('One pulse · current (mA)', x0, 16); axes(g, x0, top - 6, x1, bot);
    g.fillStyle = '#8f9cc0'; g.textAlign = 'right'; [0, yMax / 2, yMax].forEach(v => g.fillText(String(v), x0 - 6, Y(v * 1e-3) + 4));
    g.textAlign = 'center'; [0, 0.5, 1].forEach(v => g.fillText(String(v), X(v * 1e-3 + 1e-4), bot + 15)); g.fillText('time (ms)', (x0 + x1) / 2, bot + 30);
    const a = X(1e-4), b = X(1e-4 + S.width);
    if (m.valid && m.limited) { g.setLineDash([5, 4]); g.strokeStyle = '#ffc857'; g.strokeRect(a, Y(S.iSet), b - a, bot - Y(S.iSet)); g.setLineDash([]); g.fillStyle = '#ffc857'; g.textAlign = 'left'; g.fillText('set', b + 5, Y(S.iSet) + 4); }
    if (!open && m.iDel > 0) { g.fillStyle = 'rgba(127,214,255,.28)'; g.fillRect(a, Y(m.iDel), b - a, bot - Y(m.iDel)); }
    g.strokeStyle = '#7fd6ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, bot);
    if (!open && m.iDel > 0) { g.lineTo(a, bot); g.lineTo(a, Y(m.iDel)); g.lineTo(b, Y(m.iDel)); g.lineTo(b, bot); } g.lineTo(x1, bot); g.stroke();
    g.fillStyle = '#e9eefb'; g.textAlign = 'left';
    g.fillText(open ? 'No current: open circuit' : `shaded area = charge = ${fmt.uC(m.charge)}`, Math.min(b + 8, x1 - 190), top + 6);
    /* train */
    const t0 = 290, t1 = 364, span = 2, XT = t => x0 + (t / span) * (x1 - x0);
    g.fillStyle = '#c9d3ea'; g.fillText('Pulse train · one line per pulse', x0, 252); axes(g, x0, t0 - 6, x1, t1);
    g.fillStyle = '#8f9cc0'; g.textAlign = 'center'; [0, 0.5, 1, 1.5, 2].forEach(v => g.fillText(String(v), XT(v), t1 + 15)); g.fillText('time (s)', (x0 + x1) / 2, t1 + 30);
    if (m.valid) {
      const cur = S.run ? tRun % span : -1, h = open ? 0 : Math.max(8, (m.iDel / (yMax * 1e-3)) * (t1 - t0));
      for (let t = 0; t <= span + 1e-9; t += m.period) { g.strokeStyle = cur < 0 || t <= cur ? '#7fd6ff' : '#3c5c7a'; g.lineWidth = 2; g.beginPath(); g.moveTo(XT(t), t1); g.lineTo(XT(t), t1 - h); g.stroke(); }
      if (cur >= 0) { g.strokeStyle = '#f2c14e'; g.lineWidth = 1; g.beginPath(); g.moveTo(XT(cur), t0 - 6); g.lineTo(XT(cur), t1); g.stroke(); }
      const p = Math.min(m.period, span); g.strokeStyle = '#c9d3ea'; g.lineWidth = 1; g.beginPath(); g.moveTo(XT(0), t0 - 2); g.lineTo(XT(p), t0 - 2); g.stroke();
      g.fillStyle = '#e9eefb'; g.textAlign = 'left'; g.fillText(`period ${+(m.period * 1e3).toFixed(0)} ms · duty ${fmt.pct(m.duty)}`, XT(0) + 4, t0 - 8);
    }
    g.textAlign = 'left';
  }

  function drawSD() {
    const [g, w] = fit($('sd'), 230), x0 = 44, x1 = w - 14, y0 = 14, y1 = 186, c = CONTEXTS[S.ctx], yMax = c.thr > 1 ? 14 : 6, xMax = 7;
    const X = v => x0 + (v / xMax) * (x1 - x0), Y = v => y1 - (Math.min(v, yMax) / yMax) * (y1 - y0);
    axes(g, x0, y0, x1, y1); g.fillStyle = '#8f9cc0'; g.textAlign = 'right'; [0, yMax / 2, yMax].forEach(v => g.fillText(String(v), x0 - 6, Y(v) + 4));
    g.textAlign = 'center'; [1, 2, 4, 6].forEach(v => g.fillText(String(v), X(v), y1 + 15)); g.fillText('pulse duration ÷ chronaxie', (x0 + x1) / 2, y1 + 32);
    g.save(); g.translate(12, (y0 + y1) / 2); g.rotate(-Math.PI / 2); g.fillText('current ÷ rheobase', 0, 0); g.restore();
    const curve = (k, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); let first = true; for (let x = 0.12; x <= xMax; x += 0.04) { const y = sdThreshold(x) * k; if (y > yMax) continue; first ? g.moveTo(X(x), Y(y)) : g.lineTo(X(x), Y(y)); first = false; } g.stroke(); };
    g.setLineDash([4, 4]); g.strokeStyle = '#8f9cc0'; g.beginPath(); g.moveTo(x0, Y(c.thr)); g.lineTo(x1, Y(c.thr)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#aab6d3'; g.textAlign = 'right'; g.fillText('rheobase', x1, Y(c.thr) + 14);
    if (c.thr > 1) curve(1, '#4b5d86', 1.5); curve(c.thr, '#f2c14e', 2.5);
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(X(1), Y(2 * c.thr), 4, 0, 7); g.fill(); g.beginPath(); g.arc(x0 + 62, y0 + 6, 4, 0, 7); g.fill(); g.textAlign = 'left'; g.fillText('chronaxie: threshold is twice the rheobase', x0 + 72, y0 + 10);
    if (m.valid && !m.open) {
      const px = X(Math.min(resp.x, xMax)), py = Y(resp.y); g.lineWidth = 2; g.strokeStyle = '#7fd6ff'; g.fillStyle = resp.fires ? '#7fd6ff' : '#0b1020';
      g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e9eefb'; g.textAlign = px > (x0 + x1) / 2 ? 'right' : 'left';
      g.fillText((resp.y > yMax ? '▲ above the scale · ' : '') + (resp.fires ? 'this pulse: above the curve' : 'this pulse: below the curve'), px + (px > (x0 + x1) / 2 ? -12 : 12), py + (resp.fires && py > y0 + 34 ? -12 : 22));
    }
    g.textAlign = 'left';
  }

  function paint() {
    m = stimModel(S); resp = conceptResponse(S, m, S.ctx, posMul());
    const open = m.valid && m.open, lim = m.valid && m.limited;
    $('iset').textContent = fmt.mA(S.iSet); $('idel').textContent = m.valid ? fmt.mA(m.iDel) : '—';
    $('w').textContent = `${fmt.ms(S.width)} (${fmt.us(S.width)})`; $('f').textContent = fmt.Hz(S.freq);
    $('load').textContent = S.pad ? fmt.kOhm(S.load) : 'pad off'; $('q').textContent = m.valid ? fmt.uC(m.charge) : '—';
    const st = $('stat'); st.className = 'sb-stat' + (open ? ' sb-fault' : lim ? ' sb-warn' : '');
    st.textContent = open ? 'OPEN CIRCUIT · no current flows' : lim ? 'VOLTAGE LIMIT · delivered current is below the set current' : 'Circuit complete · delivered current equals set current';
    $('range').value = String(S.iSet * 1e3);
    host.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(String(S[b.dataset.k]) === b.dataset.v)));
    padBtn.setAttribute('aria-pressed', String(S.pad)); padBtn.textContent = S.pad ? 'Pad connected' : 'Pad off';
    runBtn.textContent = S.run ? 'Pause' : 'Start'; $('mus').setAttribute('opacity', S.ctx === 'sensory' ? '0.22' : '1'); $('musl').textContent = S.ctx === 'sensory' ? 'no muscle connected' : 'muscle'; $('range').setAttribute('aria-valuetext', fmt.mA(S.iSet));
    $('brk').setAttribute('display', open ? 'inline' : 'none'); $('wire').setAttribute('stroke-dasharray', open ? '5 5' : 'none');
    $('lim').textContent = lim ? 'at its 10 V limit' : 'limit 10 V';
    $('volt').innerHTML = open ? 'Open circuit: the loop is broken, so no current can flow.' : `Voltage needed = set current × load = <b>${fmt.V(m.vReq)}</b>. Available: ${fmt.V(S.vMax)}.` + (lim ? ' The source cannot give more, so the delivered current falls.' : '');
    const respHtml = (open ? 'No current flows. Nothing is stimulated.' : `Model axon: <b>${resp.fires ? 'fires' : 'does not fire'}</b> at this current and duration. Muscle: <b>${resp.moves ? 'moves' : 'no movement'}</b>.`)
      + (CTX_SAY[S.ctx] ? ' ' + CTX_SAY[S.ctx] : '') + (resp.moves ? ` <span style="color:#c9d3ea">${PATHS[S.path][0]}. ${cite(PATHS[S.path][1])} Movements are illustrative; no twitch strength is predicted.</span>` : ''); if (respHtml !== lastResp) { $('resp').innerHTML = respHtml; lastResp = respHtml; }
    const fault = open ? 'open' : lim ? 'limit' : null;
    if (fault !== lastFault) { $('sr').textContent = open ? 'Open circuit. No current flows.' : lim ? `Voltage limit. Delivered ${fmt.mA(m.iDel)}.` : 'Circuit complete.'; lastFault = fault; }
    root.querySelectorAll('.sb-hot').forEach(e => e.classList.remove('sb-hot'));
    host.querySelectorAll('[data-inv]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === S.inv)));
    const v = INVESTIGATIONS[S.inv], box = $('inv');
    if (v) { const grp = host.querySelector(`[data-g="${v.hot}"]`); if (grp) grp.classList.add('sb-hot');
      if (box.dataset.i !== String(S.inv)) { box.dataset.i = String(S.inv); box.innerHTML = `<div class="sb-q"><p>${v.todo}</p><p><strong>${v.q}</strong></p><button type="button" data-a="ans" aria-expanded="false" aria-controls="sb-ans">Show the answer</button><div class="sb-ans" id="sb-ans" hidden>${cite(v.a)}</div></div>`; } }
    else { box.innerHTML = ''; box.dataset.i = ''; }
    $('fact').innerHTML = cite(FACTS[S.fact % FACTS.length]); $('pond').innerHTML = cite(PONDER[S.pond % PONDER.length]);
    const iB = m.valid ? m.iDel : S.iSet, band = iB <= 0.2e-3 + 1e-9 ? 0 : iB <= 0.5e-3 + 1e-9 ? 1 : 2, close = resp.moves && m.valid && m.iDel <= 0.2e-3 + 1e-9, gk = [band, resp.moves, resp.fires, close, S.width, S.iSet, iB, open, lim].join('|');
    if (gk !== lastGuide) { lastGuide = gk; $('guide').innerHTML = guideHtml(band, close, open, lim); }
    if (close && !wasClose) $('sr').textContent = 'Twitch at 0.2 milliamp or less: the tip may be touching the nerve or inside it.'; wasClose = close;
    $('ndl').setAttribute('transform', NDL[S.pos] || NDL.near);
    if (dev) dev.update({ iSet: S.iSet, iDel: m.valid ? m.iDel : 0, width: S.width, freq: S.freq, load: S.load, pad: S.pad, open, limited: lim, run: S.run, charge: m.valid ? m.charge : 0 });
    drawScope(); drawSD(); if (still || !S.run) pose(performance.now());
  }

  /* one pulse, replayed slowly: stimulation flash, travelling action potential, then the muscle */
  const tri = (p, a, b) => (p <= a || p >= b ? 0 : 1 - Math.abs((p - (a + b) / 2) / ((b - a) / 2)));
  function pose(ts, hold) {
    const ph = hold ? -1 : ts - pulseAt, on = m.valid && !m.open && m.iDel > 0, flash = hold ? (on ? 1 : 0) : on ? tri(ph, 0, 90) : 0;
    $('halo').setAttribute('opacity', String(0.75 * flash)); $('cur').setAttribute('opacity', String(flash));
    const go = hold ? (resp.fires ? 1 : -1) : resp.fires && ph > 40 && ph < 150 ? (ph - 40) / 110 : -1, dot = $('dot');
    dot.setAttribute('opacity', go < 0 ? '0' : '1'); if (go >= 0) { const q = 0.22 + 0.78 * go, u = 1 - q, bz = (p0, p1, p2, p3) => u * u * u * p0 + 3 * u * u * q * p1 + 3 * u * q * q * p2 + q * q * q * p3; dot.setAttribute('cx', String(bz(60, 110, 170, 250))); dot.setAttribute('cy', String(bz(64, 52, 78, 64))); }
    const c = hold ? (resp.moves ? 1 : 0) : resp.moves ? tri(ph, 140, 235) : 0, mus = $('mus');
    mus.setAttribute('rx', String(44 - 8 * c)); mus.setAttribute('ry', String(19 + 6 * c));
  }
  function pulse(ts) { pulseAt = ts; if (dev) dev.pulse(); if (still) { pose(ts, true); clearTimeout(stillTimer); stillTimer = setTimeout(() => { pulseAt = -1e9; pose(performance.now()); }, 1600); } }
  function loop(ts) {
    requestAnimationFrame(loop); const dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts;
    if (S.run && m.valid) { tRun += dt; if (tRun >= nextPulse) { pulse(ts); nextPulse += m.period; if (nextPulse < tRun) nextPulse = tRun + m.period; } drawScope(); }
    pose(ts);
  }

  host.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !host.contains(b)) return; const d = b.dataset;
    if (d.k) { S[d.k] = d.k === 'ctx' || d.k === 'path' || d.k === 'pos' ? d.v : +d.v; if (d.k === 'freq') nextPulse = tRun; }
    else if (d.step) S.iSet = Math.min(LIMITS.iSet[1], Math.max(0, Math.round((S.iSet + +d.step * 1e-3) * 2e4) / 2e4));
    else if (d.inv) { const i = +d.inv; Object.assign(S, DEFAULTS, { inv: S.inv === i ? -1 : i, ctx: 'motor', pos: 'near' }); }
    else if (d.a === 'pad') S.pad = !S.pad;
    else if (d.a === 'run') { S.run = !S.run && !still; tRun = 0; nextPulse = 0; }
    else if (d.a === 'one') pulse(performance.now());
    else if (d.a === 'reset') { Object.assign(S, DEFAULTS, { run: false, ctx: 'motor', path: 'tib', inv: -1, pos: 'near' }); tRun = 0; }
    else if (d.a === 'fact') S.fact++;
    else if (d.a === 'pond') S.pond++;
    else if (d.a === 'assume' || d.a === 'two' || d.a === 'ans') { const t = d.a === 'ans' ? b.nextElementSibling : $(d.a), show = t.hidden; t.hidden = !show; b.setAttribute('aria-expanded', String(show)); if (d.a !== 'ans') b.textContent = d.a === 'assume' ? (show ? 'Hide the assumptions' : 'Show the assumptions') : (show ? 'Hide the two contexts' : 'Reveal the two contexts'); if (d.a === 'two' && show) { Object.assign(S, DEFAULTS, { iSet: 0.5e-3, width: 0.1e-3, ctx: 'motor', run: false, pos: 'near' }); paint(); } return; }
    paint(); if (d.step) $('sr').textContent = `Set ${fmt.mA(S.iSet)}, delivered ${m.valid ? fmt.mA(m.iDel) : 'none'}.` + (wasClose ? ' Twitch at 0.2 milliamp or less: the tip may be touching the nerve or inside it.' : '');
  });
  $('range').addEventListener('input', e => { S.iSet = +e.target.value * 1e-3; paint(); });
  if (window.ResizeObserver) new ResizeObserver(() => { drawScope(); drawSD(); }).observe(root);
  paint(); if (!still) requestAnimationFrame(loop);
  /* the rotatable 3D stimulator; the controls beside it stay the keyboard and screen-reader path */
  const nextKey = name => { const bs = [...host.querySelectorAll(`[data-k="${name}"]`)], i = bs.findIndex(b => b.getAttribute('aria-pressed') === 'true'); bs[(i + 1) % bs.length].click(); };
  const no3d = () => { const box = host.querySelector('.sb-dev'), lab = host.querySelector('#sb-l-i'); if (box) box.style.gridTemplateColumns = '1fr'; if ($('dev3d')) $('dev3d').hidden = true; if (lab) lab.textContent = 'Set current (mA): use the slider or the minus and plus keys'; };
  import('./stim3d.js?v=2').then(mod => {
    dev = mod.mountStim3D($('dev3d'), { reduced: still, onCurrent: mA => { S.iSet = mA * 1e-3; paint(); },
      onKey: k => { if (k === 'width' || k === 'freq') nextKey(k); else if (k === 'run') (still ? host.querySelector('[data-a="one"]') : runBtn).click(); else if (k === 'one') host.querySelector('[data-a="one"]').click(); else if (k === 'pad') padBtn.click(); } });
    if (dev) paint(); else no3d();
  }).catch(no3d);
  return { dev: () => dev, state: S, model: () => m, response: () => resp, paint, pulse: () => pulse(performance.now()), set(k, v) { S[k] = v; paint(); } };
}
