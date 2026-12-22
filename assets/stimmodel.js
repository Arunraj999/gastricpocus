/* NORA² nerve stimulator bench: the model. Pure functions, no drawing, SI units inside (A, s, Hz, ohm, V, C, J).
   Brief: "FND-02 extension | Peripheral nerve stimulator laboratory" (visual design pack, 21 December 2026).
   The electrical model is a rectangular monophasic pulse from an ideal current source with a voltage limit, into a plain
   resistor. Every default below is a synthetic bench value. None of them is a patient setting.
   The biological illustration (conceptResponse) is kept apart from the electrical model on purpose. */

export const DEFAULTS = Object.freeze({ iSet: 1e-3, width: 0.2e-3, freq: 2, load: 5e3, vMax: 10, pad: true });
export const LIMITS = Object.freeze({ iSet: [0, 5e-3], width: [0.05e-3, 1e-3], freq: [1, 4], load: [500, 50e3], vMax: [1, 100] });
export const WIDTHS = Object.freeze([0.05e-3, 0.1e-3, 0.2e-3, 0.3e-3, 0.5e-3, 1e-3]);
export const FREQS = Object.freeze([1, 2, 4]);
export const LOADS = Object.freeze([1e3, 5e3, 10e3, 20e3]);

/* stimModel(state) -> everything the four views draw. Invalid input is reported, never silently clamped. */
export function stimModel(s) {
  const errors = [], num = v => typeof v === 'number' && !Number.isNaN(v);
  if (!num(s.freq) || !(s.freq > 0) || !Number.isFinite(s.freq)) errors.push('freq');
  if (!num(s.width) || !(s.width > 0) || !Number.isFinite(s.width)) errors.push('width');
  if (!num(s.iSet) || s.iSet < 0 || !Number.isFinite(s.iSet)) errors.push('iSet');
  if (!num(s.vMax) || !(s.vMax > 0) || !Number.isFinite(s.vMax)) errors.push('vMax');
  const open = s.pad === false || s.load === Infinity;                       /* return pad off, or a broken loop */
  if (!open && (!num(s.load) || !(s.load >= LIMITS.load[0]) || !Number.isFinite(s.load))) errors.push('load');   /* short or invalid load: rejected on this bench */
  if (!errors.length && s.width >= 1 / s.freq) errors.push('width>=period');
  if (errors.length) return { valid: false, errors };
  const period = 1 / s.freq, vReq = open ? Infinity : s.iSet * s.load, iDel = open ? 0 : Math.min(s.iSet, s.vMax / s.load);
  const limited = !open && s.iSet * s.load > s.vMax * (1 + 1e-9);
  return {
    valid: true, errors, open, limited, fault: open ? 'open' : limited ? 'limit' : null,
    period,                                   /* T = 1/f */
    vReq,                                     /* Vreq = Iset × R */
    vOut: open ? 0 : iDel * s.load,           /* what the source actually has to give */
    iDel,                                     /* Idel = min(Iset, Vmax/R); 0 on an open circuit */
    charge: iDel * s.width,                   /* Q = I × w, with the DELIVERED current */
    duty: s.freq * s.width,                   /* D = f × w */
    energy: open ? 0 : iDel * iDel * s.load * s.width,   /* E = Idel² × R × w, in the resistor */
    chargePerSecond: iDel * s.width * s.freq
  };
}

/* Weiss-Lapicque strength-duration relation on normalised axes: Ith/Irh = 1 + c/w. x = w/c. */
export function sdThreshold(wOverC) { return typeof wOverC === 'number' && wOverC > 0 && Number.isFinite(wOverC) ? 1 + 1 / wOverC : NaN; }

/* ---- the biological illustration: one conceptual motor axon. Teaching values only. ---------------------------------
   The rheobase and chronaxie below are chosen so that the bench's own default pulse sits above the curve. They are not
   tissue measurements and they say nothing about where a needle is. */
export const PREP = Object.freeze({ rheobase: 0.3e-3, chronaxie: 0.15e-3 });

/* Pre-authored contexts for the fifth investigation. Each one changes the story, not the electricity. */
export const CONTEXTS = Object.freeze({
  motor: { id: 'motor', label: 'Mixed nerve with motor fibres', thr: 1, axon: true, muscle: true },
  sensory: { id: 'sensory', label: 'Sensory nerve (no motor fibres)', thr: 1, axon: true, muscle: false },
  neuropathy: { id: 'neuropathy', label: 'Nerve with a neuropathy', thr: 4, axon: true, muscle: true },
  nmb: { id: 'nmb', label: 'Neuromuscular blocking drug given', thr: 1, axon: true, muscle: false }
});

/* Illustrative tip positions for the bench: the threshold falls as the tip nears the nerve.
   Pre-authored multipliers on the model threshold, not patient values; 'near' leaves every earlier fixture unchanged. */
export const POSITIONS = Object.freeze({
  far: { id: 'far', label: 'Well away', mul: 3 },
  near: { id: 'near', label: 'Close', mul: 1 },
  touch: { id: 'touch', label: 'Touching the nerve', mul: 0.25 }
});

export function conceptResponse(s, m, ctxId = 'motor', posMul = 1) {
  const c = CONTEXTS[ctxId] || CONTEXTS.motor;
  if (!m || !m.valid) return { fires: false, moves: false, thr: NaN, x: NaN, y: NaN, yThr: NaN, ctx: c };
  const x = s.width / PREP.chronaxie, yThr = sdThreshold(x) * c.thr * (Number.isFinite(posMul) && posMul > 0 ? posMul : 1), thr = PREP.rheobase * yThr, y = m.iDel / PREP.rheobase;
  const fires = c.axon && m.iDel >= thr && m.iDel > 0;
  return { fires, moves: fires && c.muscle, thr, x, y, yThr, ctx: c };
}

/* ---- display helpers (plain text; the renderers add the mark-up) ---- */
const trim = (v, d) => (+v.toFixed(d)).toString();
export const fmt = {
  mA: a => trim(a * 1e3, 2) + ' mA',
  ms: t => trim(t * 1e3, 2) + ' ms',
  us: t => trim(t * 1e6, 0) + ' µs',
  Hz: f => trim(f, 1) + ' Hz',
  kOhm: r => (r === Infinity ? 'open' : trim(r / 1e3, 1) + ' kΩ'),
  V: v => (v === Infinity ? 'no limit reached' : trim(v, 1) + ' V'),
  uC: q => trim(q * 1e6, 3) + ' µC',
  uJ: e => trim(e * 1e6, 3) + ' µJ',
  pct: d => trim(d * 100, 3) + '%'
};
