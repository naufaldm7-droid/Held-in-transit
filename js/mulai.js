// Pilih mesin: HP memakai klip (selalu mulus), komputer memakai 3D langsung. Paksa dengan ?3d atau ?klip.
const q = new URLSearchParams(location.search), body = document.body; let ingat = ''; try { ingat = sessionStorage.getItem('mesin'); } catch (e) {}
const hp = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|Mobile|Instagram/i.test(navigator.userAgent);
const klip = !(q.has('film') || window.FILM || q.has('3d')) && (q.has('klip') || hp || ingat === 'klip'); body.classList.add(klip ? 'mklip' : 'm3d');
const m = await import(klip ? './klip.js' : './main.js'); await m.mulai();
if (!window.FILM && !q.has('film')) { const el = document.getElementById('tahun'), sisa = Math.max(700, 1500 - performance.now() * .3); // tahun meluncur ke 2026, lalu bukunya muncul
  try { const a = el.animate([{transform: getComputedStyle(el).transform}, {transform: 'translate3d(0,-57.6em,0)'}], {duration: sisa, easing: 'cubic-bezier(.4,0,.12,1)', fill: 'forwards'}); await Promise.race([a.finished, new Promise(r => setTimeout(r, sisa + 300))]); } catch (e) {} body.classList.add('siap'); }
