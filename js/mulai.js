// Buku 3D langsung untuk semua perangkat. Hanya yang terbukti tidak kuat yang dipindahkan ke versi ringan (klip). Paksa dengan ?3d atau ?klip.
const q = new URLSearchParams(location.search), body = document.body; let ingat = ''; try { ingat = sessionStorage.getItem('mesin'); } catch (e) {}
let klip = !(q.has('film') || window.FILM || q.has('3d')) && (q.has('klip') || ingat === 'klip'); body.classList.add(klip ? 'mklip' : 'm3d');
if (!klip) { let ok = false; try { ok = await (await import('./main.js')).mulai(); } catch (e) { console.warn(e); } if (ok === false) { klip = true; body.classList.replace('m3d', 'mklip'); try { sessionStorage.setItem('mesin', 'klip'); } catch (e) {} } }
if (klip) await (await import('./klip.js')).mulai();
if (!window.FILM && !q.has('film')) { const el = document.getElementById('tahun'), sisa = Math.max(700, 1500 - performance.now() * .3); // tahun meluncur ke 2026, lalu bukunya muncul
  try { const a = el.animate([{transform: getComputedStyle(el).transform}, {transform: 'translate3d(0,-57.6em,0)'}], {duration: sisa, easing: 'cubic-bezier(.4,0,.12,1)', fill: 'forwards'}); await Promise.race([a.finished, new Promise(r => setTimeout(r, sisa + 300))]); } catch (e) {} body.classList.add('siap'); }
