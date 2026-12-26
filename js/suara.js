// Suara dibuat langsung di peramban: air malam, dengung rel, denting, dan kertas.
export function buatSuara() {
  let c, induk, gema, nyala = false, hujan, rel; const nada = Array.from({length: 11}, (_, i) => 146.83 * 2 ** (i / 5)) /* laras slendro */;
  const bising = (d, f) => { const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0); f(a); return b; };
  function siap() {
    c = new (window.AudioContext || window.webkitAudioContext)(); induk = c.createGain(); induk.gain.value = 0; const k = c.createDynamicsCompressor(); induk.connect(k).connect(c.destination);
    gema = c.createConvolver(); gema.buffer = (() => { const b = c.createBuffer(2, c.sampleRate * 4, c.sampleRate); for (let h = 0; h < 2; h++) { const a = b.getChannelData(h); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3.2); } return b; })(); const gg = c.createGain(); gg.gain.value = .5; gema.connect(gg).connect(induk);
    const coklat = bising(6, a => { let l = 0; for (let i = 0; i < a.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; a[i] = l * 3.2; } const n = c.sampleRate / 2 | 0; for (let i = 0; i < n; i++) a[i] = a[i] * i / n + a[a.length - n + i] * (1 - i / n); });
    const putih = bising(3, a => { for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; });
    const lapis = (b, tipe, f, q, g) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; if (b === coklat) s.loopEnd = 5.5; const l = c.createBiquadFilter(); l.type = tipe; l.frequency.value = f; l.Q.value = q; const v = c.createGain(); v.gain.value = g; s.connect(l).connect(v).connect(induk); s.start(); return {v, l}; };
    const w = lapis(coklat, 'lowpass', 420, .4, .5); const o = c.createOscillator(), og = c.createGain(); o.frequency.value = .11; og.gain.value = 170; o.connect(og).connect(w.l.frequency); o.start();
    hujan = lapis(putih, 'highpass', 2600, .3, 0); rel = lapis(coklat, 'bandpass', 95, 2.5, 0);
    for (const [f, g] of [[73.42, .05], [110.2, .026], [146.6, .016], [220.7, .006]]) { const a = c.createOscillator(), v = c.createGain(), l = c.createOscillator(), lg = c.createGain(); a.type = 'sine'; a.frequency.value = f; v.gain.value = g; l.frequency.value = .04 + f * .0004; lg.gain.value = g * .5; l.connect(lg).connect(v.gain); a.connect(v); v.connect(induk); v.connect(gema); a.start(); l.start(); }
    S.kertasBuf = putih;
  }
  const S = {
    get nyala() { return nyala; },
    atur(v) { nyala = v; if (v && !c) { try { siap(); } catch (e) { return; } } if (c) { c.resume(); induk.gain.setTargetAtTime(v ? .8 : 0, c.currentTime, .6); } },
    denting(n = 2, g = .07) { if (!nyala || !c) return; for (let i = 0; i < n; i++) { const t = c.currentTime + i * .13 + Math.random() * .04, f = nada[Math.random() * nada.length | 0]; for (const [m, a] of [[1, 1], [2.76, .3], [5.4, .1]]) { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = f * m; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g * a, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + 2.4 / m); o.connect(v); v.connect(gema); v.connect(induk); o.start(t); o.stop(t + 2.6); } } },
    kertas() { if (!nyala || !c) return; const t = c.currentTime, s = c.createBufferSource(), l = c.createBiquadFilter(), v = c.createGain(); s.buffer = S.kertasBuf; l.type = 'bandpass'; l.Q.value = .7; l.frequency.setValueAtTime(900, t); l.frequency.linearRampToValueAtTime(3400, t + .34); l.frequency.linearRampToValueAtTime(700, t + .8); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.13, t + .2); v.gain.linearRampToValueAtTime(.05, t + .5); v.gain.linearRampToValueAtTime(0, t + .85); s.connect(l).connect(v).connect(induk); s.start(t, Math.random()); s.stop(t + .9); },
    peluit() { if (!nyala || !c) return; const t = c.currentTime; for (const f of [311, 370, 466]) { const o = c.createOscillator(), v = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .15); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.03, t + .12); v.gain.setValueAtTime(.03, t + .8); v.gain.exponentialRampToValueAtTime(.0001, t + 1.7); o.connect(v); v.connect(gema); o.start(t); o.stop(t + 1.8); } },
    suasana(h, r) { if (!c) return; hujan.v.gain.setTargetAtTime(h * .05, c.currentTime, .3); rel.v.gain.setTargetAtTime(r * 1.1, c.currentTime, .5); },
  };
  return S;
}
