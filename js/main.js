import {THREE, M, W, H, PT, KLIP, muatTekstur, buatMaterial, lerp, clamp, halus, muncul} from './kit.js';
import {buatDunia} from './dunia.js';
import {buatBuku} from './buku.js';
import {ADEGAN} from './adegan.js';
import {CERITA as SEMUA} from './cerita.js';
import {buatSuara} from './suara.js';

const CERITA = window.URUT ? window.URUT.map(i => SEMUA[i]) : SEMUA;
const $ = s => document.querySelector(s), FILM = new URLSearchParams(location.search).has('film') || window.FILM, HP = matchMedia('(pointer:coarse)').matches, TENANG = matchMedia('(prefers-reduced-motion:reduce)').matches;
const Q = {bayang: HP ? 1536 : 2048, msaa: 4, pantul: HP ? .4 : .5, kabut: HP ? 4 : 6, serbuk: 180, ...(window.QX || {})}, N = CERITA.length, DASAR = .012;
const kan = $('#panggung'), S = buatSuara();
let renderer; try { renderer = new THREE.WebGLRenderer({canvas: kan, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!FILM}); } catch (e) { document.body.classList.add('tanpa3d'); }

// ---------- teks ----------
const tangan = s => [...s.toUpperCase()].map((c, i) => (i * 7 + s.length) % 3 && c !== 'I' && c !== 'H' ? c.toLowerCase() : c).join(''); // huruf berselang-seling seperti tulisan asli
const kata = s => s.split(' ').map(w => { const m = w.match(/^\[(.+?)\](.*)$/); return m ? `<span class="k tl" aria-label="${m[1]}">${tangan(m[1])}</span>${m[2] ? `<span class="k">${m[2]}</span>` : ''}` : `<span class="k">${w}</span>`; }).join(' ');
$('#naskah').innerHTML = CERITA.map((c, i) => `<section aria-label="Halaman ${i + 1} dari ${N}"><h2><span class="kalau k" aria-label="Bagaimana kalau">${tangan('Bagaimana kalau')}</span> <span class="tanya">${kata(c.tanya)}</span></h2><p class="bait">${kata(c.bait)}</p></section>`).join('');
$('#kaki').innerHTML = CERITA.map((c, i) => `<div class="cat"><b class="tl" aria-label="${c.angka}">${tangan(c.angka)}</b><p>${c.catatan}</p><button class="ketuk" data-i="${i}">${c.ketuk}</button></div>`).join('');
$('#rel').innerHTML = CERITA.map((c, i) => `<button aria-label="Ke halaman ${i + 1}" data-i="${i}"></button>`).join('');
const sek = [...document.querySelectorAll('#naskah section')], cat = [...document.querySelectorAll('.cat')], tik = [...$('#rel').children], ks = sek.map(s => [...s.querySelectorAll('.k')]);

if (renderer) mulai().catch(e => { console.error(e); document.body.classList.add('tanpa3d'); });
else sek[0].style.visibility = 'visible';

const jeda = () => FILM ? 0 : new Promise(r => { const c = new MessageChannel(); requestAnimationFrame(() => c.port2.postMessage(0)); c.port1.onmessage = r; setTimeout(r, 60); }); // beri napas ke peramban
async function mulai() {
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true; renderer.info.autoReset = !FILM;
  const man = new THREE.LoadingManager(), siap = new Promise(r => man.onLoad = r); 
  const TEKS = muatTekstur(man, Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  await Promise.all([siap, document.fonts.load('40px "Rozan"'), document.fonts.load('600 40px "Jost"')]);
  buatMaterial(); const D = buatDunia(renderer, Q), B = buatBuku(), poros = new THREE.Group(); poros.add(B.g); D.scene.add(poros);
  const pg = new THREE.Group(); pg.position.y = DASAR; D.scene.add(pg); KLIP.constant = -(PT + DASAR - .003);
  const A = []; for (let i = 0; i < N; i++) { const a = ADEGAN[CERITA[i].adegan](); a.k = 0; a.waktu = 0; a.g.visible = false; pg.add(a.g); A.push(a); a.parts.forEach(p => p.y = p.o.position.y); await jeda(); }

  // ---------- keadaan ----------
  let P = -1, Pv = 0, tuju = -1, seret = null, dik = 0, wd = 0, T = 0, aktif = -1, sentuh = {x: 0, y: 0, hx: 0, hy: 0}, putarX = 0, putarV = 0, sr = -1, tinggi = 0, lebar = 0, usia = 0;
  const cam = D.cam, tgt = new THREE.Vector3(), ray = new THREE.Raycaster(), nd = new THREE.Vector2(), tmp = new THREE.Vector3(), bid = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.02);
  let dpr = Math.min(window.devicePixelRatio || 1, HP ? 2 : 1.75); if (Q.dpr) dpr = Q.dpr;
  const ukur = () => { const w = innerWidth, h = innerHeight; if (document.activeElement?.tagName === 'INPUT' && w === lebar) return; lebar = w; tinggi = h; D.ukur(w, h, dpr); }; addEventListener('resize', ukur); ukur();

  const ke = i => { i = clamp(i, -1, N - 1); if (i === tuju) return; if (tuju < 0 && i >= 0) { S.denting(4, .05); } else S.kertas(); tuju = i; document.body.classList.toggle('terbuka', i >= 0); };
  const ketukAdegan = i => { const a = A[i]; if (!a || a.k < .85) return; const r = a.tap(); if (!r) return; D.tebar(0, PT + .7, .2, 26, 1.1, .5); S[r === 'peluit' ? 'peluit' : 'denting'](r === 'bintang' ? 6 : 3); if (i === N - 1) setTimeout(() => document.body.classList.add('surat'), 700); };

  function kamera(dt) {
    const o = halus(clamp(P + 1), .1, 1), pot = lebar / tinggi, sempit = pot < .85, tf = Math.tan(cam.fov * Math.PI / 360);
    const a0 = A[clamp(Math.floor(P), 0, N - 1)].kam, a1 = A[clamp(Math.floor(P) + 1, 0, N - 1)].kam, f = halus(P - Math.floor(P), .1, .9), mk = (n, d) => lerp(a0[n] ?? d, a1[n] ?? d, P < 0 ? 0 : f);
    const yaw = mk('yaw', 0), el = mk('el', .35), ty = mk('ty', .5), balik = P > 0 ? Math.sin(Math.PI * clamp(P - Math.floor(P))) : 0, dolly = P >= 0 ? 1.07 - .1 * (1 - Math.exp(-usia * .28)) : 1.05;
    const lw = lerp(2.12, 2.5, o), lh = lerp(3.5, sempit ? 4.4 : 3.3, o); let d = Math.max(lw / 2 / (tf * pot), lh / 2 / tf) * lerp(1, dolly, o) * (1 + balik * .1); D.camZoom && (d *= D.camZoom);
    const s = T * .13, y = lerp(.0, yaw, o) + Math.sin(s) * .035 + sentuh.hx * .13 + putarX * o, e = lerp(.06, el, o) + Math.sin(s * 1.7) * .012 - sentuh.hy * .06;
    tgt.set(0, lerp(1.42, ty * .8, o), 0); cam.position.set(tgt.x + Math.sin(y) * Math.cos(e) * d, Math.max(.12, tgt.y + Math.sin(e) * d), tgt.z + Math.cos(y) * Math.cos(e) * d); cam.lookAt(tgt);
    const gx = sempit ? 0 : lerp(0, -.17, o), gy = sempit ? lerp(-.005, -.112, o) : lerp(0, -.03, o); cam.setViewOffset(lebar, tinggi, gx * lebar, gy * tinggi, lebar, tinggi); D.fokus.value = .5 + gy * .8;
  }
  function teks(dt) {
    for (let i = 0; i < N; i++) { const jauh = Math.abs(P - i), on = jauh < .3 && A[i].waktu > 0, z = A[i].waktu * (FILM ? 1.45 : 1), pudar = clamp(1 - jauh / .22); if (!on) { if (sek[i].dataset.on) { sek[i].style.visibility = cat[i].style.visibility = 'hidden'; delete sek[i].dataset.on; } continue; }
      sek[i].dataset.on = 1; sek[i].style.visibility = 'visible'; sek[i].style.opacity = pudar; sek[i].style.transform = `translateX(${(i - P) * 60}px)`;
      if (z < 6.5 || sek[i].dataset.r !== '1') { ks[i].forEach((w, j) => { const nb = ks[i].length, m = j === 0 ? .15 : .75 + j * .075 + (w.closest('.bait') ? .5 : 0), r = halus(z, m, m + (j ? .85 : 1.3)); w.style.opacity = r; w.style.filter = r < .995 ? `blur(${((1 - r) * (j ? 9 : 14)).toFixed(1)}px)` : 'none'; w.style.transform = r < 1 ? `translateY(${((1 - r) * 12).toFixed(1)}px)` : 'none'; }); sek[i].dataset.r = z > 6.5 ? '1' : '0'; }
      const c = halus(z, 2.6, 3.8) * pudar; cat[i].style.visibility = c > .01 ? 'visible' : 'hidden'; cat[i].style.opacity = c; }
    const n = clamp(Math.round(P), -1, N - 1); if (n !== sr) { sr = n; tik.forEach((b, i) => b.toggleAttribute('aria-current', i === n)); }
  }
  function langkah(dt) {
    T += dt; usia += dt;
    if (!seret) { const w = P < -.02 && tuju >= 0 ? 1.75 : tuju < 0 ? 2.4 : 3.3, a = w * w * (tuju - P) - 2 * w * Pv; Pv += a * dt; P += Pv * dt; if (Math.abs(tuju - P) < .0006 && Math.abs(Pv) < .002) { P = tuju; Pv = 0; } }
    const o = clamp(P + 1), turun = halus(o, 0, .55), buka = halus(o, .3, .97), p = Math.max(0, P), i0 = Math.floor(p), tl = clamp((p - i0 - .12) / .76);
    // buku: melayang tegak -> turun ke air -> terbuka
    const ay = Math.sin(T * .5) * .16 + putarX * 2.2 + sentuh.hx * .25; poros.rotation.set(lerp(1.3 + Math.sin(T * .37) * .04, 0, turun), 0, lerp(-ay, 0, turun), 'XZY'); poros.position.set(0, lerp(1.42 + Math.sin(T * .8) * .045, DASAR, turun), 0);
    B.g.position.set(lerp(-W / 2, 0, buka), lerp(-PT, 0, turun), 0); B.set(buka, i0 + tl, Math.max(.004, Math.min(dt, .034)), T, putarV * .02 + putarX * .5 + (seret && P < 0 ? (P + 1) * .25 : 0));
    if (!D.basah && turun > .985) { D.basah = 1; for (let i = 0; i < 4; i++) D.riak((i % 2 ? 1 : -1) * .8, i < 2 ? .9 : -.9, 1.5); } if (turun < .5) D.basah = 0;
    D.airU.buku.value.set(lerp(0, 0, buka), 0, lerp(W / 2, W + .03, buka), turun);
    // adegan
    let lA = null; for (let i = 0; i < N; i++) { const a = A[i], j = Math.abs(P - i) + (B.sibuk && a.k === 0 ? .06999 : 0); if (j < .0699 && a.k === 0) { a.masuk?.(); a.waktu = 0; usia = 0; D.tebar(0, PT + .15, 0, 34, 1.3, .7); if (P === tuju || i === tuju) S.denting(3, .045); for (let q = 0; q < 2; q++) D.riak(q ? 1.6 : -1.6, .4, .7); }
      if (j < .0699) a.k = Math.min(1, a.k + dt / (FILM ? 1.75 : 2.3)); else if (j > .02) a.k = Math.min(a.k, clamp(1 - (j - .05) / .15)); if (a.k > 0) a.waktu += dt; a.g.visible = a.k > 0; if (a.k <= 0) { a.k = 0; if (j > .4) a.waktu = 0; continue; }
      const x = a.k * 1.55; for (const q of a.parts) q.o.position.y = q.y - (1 - muncul(x - q.d)) * q.h; a.update(T, dt, muncul(x - .25), D);
      for (const [L, s] of [[D.lampA, a.lA], [D.lampB, a.lB]]) { L.color.set(s.c); L.position.copy(s.p); L.position.y += DASAR; L.intensity = s.i * .5 * halus(a.k, .3, 1); } lA = a; }
    if (!lA) D.lampA.intensity = D.lampB.intensity = 0; D.airU.hangat.value.set(1, .62, .3).multiplyScalar(.35 + D.lampA.intensity * .8 + D.lampB.intensity * .7);
    D.kunci.intensity = lerp(265, 98, o); D.kunci.color.setRGB(1, lerp(.80, .66, o), lerp(.60, .37, o)); D.isi.intensity = lerp(2.2, .55, o); D.U.terang.value = Math.min(1, D.U.terang.value + dt / 2.6);
    putarX += putarV * dt; putarV *= 1 - 4 * dt; putarX *= 1 - 1.1 * dt; sentuh.hx = lerp(sentuh.hx, sentuh.x, 1 - Math.exp(-dt * 3)); sentuh.hy = lerp(sentuh.hy, sentuh.y, 1 - Math.exp(-dt * 3));
    const nm = CERITA[Math.round(P)]?.adegan; S.suasana(nm === 'beranda' ? D.laju ?? 1 : 0, nm === 'keretaPindah' || nm === 'relMenyelam' ? .5 : 0); if (T - wd > 5 && !seret) { wd = T; D.riak((Math.random() - .5) * 5, 1.4 + Math.random() * 2, .7); }
    D.maju(dt); kamera(dt); teks(dt);
  }

  // ---------- jari ----------
  const arah = e => { nd.set(e.clientX / lebar * 2 - 1, 1 - e.clientY / tinggi * 2); ray.setFromCamera(nd, cam); };
  kan.addEventListener('pointerdown', e => { kan.setPointerCapture?.(e.pointerId); seret = {x: e.clientX, y: e.clientY, P0: P, t: performance.now(), g: 0, lx: e.clientX, lt: performance.now(), v: 0, basis: tuju}; if (!S.pernah) { S.pernah = 1; S.atur(true); $('#bunyi').setAttribute('aria-pressed', true); } });
  kan.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { sentuh.x = e.clientX / lebar * 2 - 1; sentuh.y = e.clientY / tinggi * 2 - 1; } arah(e); const s = seret;
    if (s || e.pointerType === 'mouse') { const q = Math.min(D.cam.position.length() * .82, 9); ray.ray.at(q * .98, tmp); if (s || Math.random() < .25) D.tebar(tmp.x, tmp.y, tmp.z, s ? 2 : 1, .16, .12); if (ray.ray.intersectPlane(bid, tmp) && T - dik > .16 && tmp.length() < 9) { dik = T; D.riak(tmp.x, tmp.z, s ? .8 : .3); } }
    if (!s) return; const dx = e.clientX - s.x, now = performance.now(); s.g = Math.max(s.g, Math.hypot(dx, e.clientY - s.y)); s.v = lerp(s.v, (e.clientX - s.lx) / Math.max(1, now - s.lt), .4); s.lx = e.clientX; s.lt = now; if (s.g < 9) return;
    const ln = Math.min(lebar * .85, 620), b = s.basis, r = s.P0 - dx / ln; Pv = 0; const lo = Math.max(-1, b - 1), hi = Math.min(N - 1, b + 1); P = clamp(r, lo - .0, hi); if (b === N - 1 && dx < 0 || b === -1 && dx > 0) putarX = clamp(dx / lebar * .5, -.3, .3); });
  const lepas = e => { const s = seret; seret = null; if (!s) return; if (s.g < 9) { arah(e); if (P < -.5) return ke(0); const i = Math.round(P), kena = A[i]?.k > .85 && ray.intersectObject(A[i].g, true).some(h => h.point.y > PT); if (kena) return ketukAdegan(i); if (ray.ray.intersectPlane(bid, tmp)) { for (let q = 0; q < 3; q++) D.riak(tmp.x, tmp.z, 1.3 - q * .3); D.tebar(tmp.x, .05, tmp.z, 14, .7, .6); S.denting(1, .05); } return; }
    const dx = e.clientX - s.x; let t = s.basis; if (Math.abs(s.v) > .25 || Math.abs(dx) > lebar * .2) t = s.basis + (((Math.abs(s.v) > .25 ? s.v : dx) < 0) ? 1 : -1); t = clamp(t, -1, N - 1); if (t === s.basis) tuju = t; else { tuju = s.basis; ke(t); } };
  kan.addEventListener('pointerup', lepas); kan.addEventListener('pointercancel', e => { if (seret) { tuju = seret.basis; seret = null; } });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight' || e.key === ' ') ke(tuju + 1); if (e.key === 'ArrowLeft') ke(tuju - 1); if (e.key === 'Enter' && document.activeElement === document.body) tuju < 0 ? ke(0) : ketukAdegan(tuju); });
  addEventListener('deviceorientation', e => { if (e.gamma == null || !HP) return; sentuh.x = clamp(e.gamma / 28, -1, 1); sentuh.y = clamp((e.beta - 48) / 34, -1, 1); });
  $('#buka').onclick = () => ke(0); $('#rel').onclick = e => { const b = e.target.closest('button'); if (b) ke(+b.dataset.i); }; $('#kaki').onclick = e => { const b = e.target.closest('.ketuk'); if (b) ketukAdegan(+b.dataset.i); };
  $('#bunyi').onclick = () => { S.pernah = 1; const v = !S.nyala; S.atur(v); $('#bunyi').setAttribute('aria-pressed', v); };
  $('#amplop form').onsubmit = e => { e.preventDefault(); const n = $('#nama').value.trim().slice(0, 28); if (!n) return $('#nama').focus(); $('#nama').blur(); A[N - 1].nama(n); document.body.classList.remove('surat'); document.body.classList.add('terkirim'); D.tebar(0, PT + .8, .5, 60, 1.6, .8); S.denting(6); };
  $('#amplop .tutup').onclick = () => document.body.classList.remove('surat');
  $('#ulang').onclick = () => { document.body.classList.remove('terkirim'); ke(-1); };

  // Siapkan dunia satu per satu di kanvas mungil: tekstur, shader (paralel), lalu satu gambar uji.
  async function hangatkan(a) {
    A.forEach(b => b.g.visible = b === a); a.parts.forEach(q => q.o.position.y = q.y); a.update(0, .016, 1, D);
    await Promise.race([renderer.compileAsync(a.g, cam, D.scene).catch(() => 0), new Promise(r => setTimeout(r, 2500))]); A.forEach(b => b.g.visible = b === a); D.gambar(); a.g.visible = false; a.waktu = a.k = 0; }
  const segera = !FILM && !Q.cepat; let sisa = [];
  if (segera) { for (const t of Object.values(TEKS)) { renderer.initTexture(t); await jeda(); } D.ukur(64, 96, 1); }
  langkah(1 / 60); D.gambar(); // pengujian ini menyetel bidang potong, jadi shader berikutnya tepat sekali jadi
  if (segera) { for (let i = 0; i < N; i++) { if (i > 0 && performance.now() > 9000) { sisa = A.slice(i); break; } await jeda(); await hangatkan(A[i]); } D.ukur(lebar, tinggi, dpr); }
  D.U.terang.value = 0; P = tuju = -1; Pv = 0; T = 0;
  if (!FILM) { langkah(1 / 60); D.gambar(); D.U.terang.value = 0; const el = $('#tahun'); await jeda();
    try { const an = el.animate([{transform: getComputedStyle(el).transform}, {transform: 'translate3d(0,-57.6em,0)'}], {duration: 1500, easing: 'cubic-bezier(.35,0,.12,1)', fill: 'forwards'}); await Promise.race([an.finished, new Promise(r => setTimeout(r, 1900))]); } catch (e) {} await new Promise(r => setTimeout(r, 260)); }
  document.body.classList.add('siap');
  window.HIT = {langkah, gambar: D.gambar, D, A, ke, loncat(i) { P = tuju = i; Pv = 0; }, ketuk: ketukAdegan, set P(v) { P = v; Pv = 0; }, get P() { return P; }, get T() { return T; }, tahan(v) { tuju = v; }, putar(v) { putarX = v; }, ukur, renderer};
  if (FILM) return;
  (async () => { for (const a of sisa) { await new Promise(r => setTimeout(r, 350)); if (P > -.98 || a.k > 0) continue; await renderer.compileAsync(a.g, cam, D.scene).catch(() => 0); } })();
  let lalu = performance.now(), n = -30, sum = 0; const putaran = now => { requestAnimationFrame(putaran); const ms = now - lalu; lalu = now; if (document.hidden) return; langkah(Math.min(.05, ms / 1000)); D.gambar(); if (ms < 200) { if (n >= 0) sum += ms; if (++n === 50) { const r = sum / n; n = sum = 0; if (r > 25 && dpr > .85) { dpr = Math.max(.85, dpr * .82); D.ukur(lebar, tinggi, dpr); } } } };
  requestAnimationFrame(putaran);
}
