// Buku 3D langsung untuk semua perangkat. Hanya yang terbukti tidak kuat yang dipindahkan ke versi ringan (klip). Paksa dengan ?3d atau ?klip.
const q = new URLSearchParams(location.search), body = document.body; let ingat = ''; try { ingat = sessionStorage.getItem('mesin'); } catch (e) {}
let klip = !(q.has('film') || window.FILM || q.has('3d')) && (q.has('klip') || ingat === 'klip'); body.classList.add(klip ? 'mklip' : 'm3d');
if (!klip) { let ok = false; try { ok = await (await import('./main.js')).mulai(); } catch (e) { console.warn(e); } if (ok === false) { klip = true; body.classList.replace('m3d', 'mklip'); try { sessionStorage.setItem('mesin', 'klip'); } catch (e) {} } }
if (klip) await (await import('./klip.js')).mulai();
if (!window.FILM && !q.has('film')) { // tahun berjalan sendiri lewat CSS (2,4 detik); bukunya muncul begitu keduanya siap
  const a = document.getElementById('tahun').getAnimations?.()[0], t = a ? +a.currentTime || 0 : performance.now(); if (t < 2650) await new Promise(r => setTimeout(r, 2650 - t));
  if (window.HIT) HIT.D.U.terang.value = Math.max(.8, HIT.D.U.terang.value); body.classList.add('siap'); }
