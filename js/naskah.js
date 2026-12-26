// Teks, navigasi, dan amplop: dipakai bersama oleh kedua mesin (klip dan 3D).
import {CERITA as SEMUA} from './cerita.js';
export const CERITA = window.URUT ? window.URUT.map(i => SEMUA[i]) : SEMUA, N = CERITA.length, $ = s => document.querySelector(s);
const tangan = s => [...s.toUpperCase()].map((c, i) => (i * 7 + s.length) % 3 && c !== 'I' && c !== 'H' ? c.toLowerCase() : c).join(''); // huruf berselang-seling seperti tulisan asli
let nk = 0; const k = (isi, kl = '', at = '') => `<span class="k ${kl}" style="--d:${(nk++ * .06).toFixed(2)}s"${at}>${isi}</span>`;
const kata = s => s.split(' ').map(w => { const m = w.match(/^\[(.+?)\](.*)$/); return m ? k(tangan(m[1]), 'tl', ` aria-label="${m[1]}"`) + (m[2] ? k(m[2]) : '') : k(w); }).join(' ');
$('#naskah').innerHTML = CERITA.map((c, i) => { nk = 0; const a = k(tangan('Bagaimana kalau'), 'kalau', ' aria-label="Bagaimana kalau"'); nk = 7; const b = kata(c.tanya); nk += 4; return `<section aria-label="Halaman ${i + 1} dari ${N}"><h2>${a} <span class="tanya">${b}</span></h2><p class="bait">${document.body.classList.contains('m3d') ? kata(c.bait) : k(c.bait, 'blok')}</p></section>`; }).join('');
$('#kaki').innerHTML = CERITA.map((c, i) => `<div class="cat"><b class="tl" aria-label="${c.angka}">${tangan(c.angka)}</b><p>${c.catatan}</p><button class="ketuk" data-i="${i}">${c.ketuk}</button></div>`).join('');
$('#rel').innerHTML = CERITA.map((c, i) => `<button aria-label="Ke halaman ${i + 1}" data-i="${i}"></button>`).join('');
export const sek = [...document.querySelectorAll('#naskah section')], cat = [...document.querySelectorAll('.cat')], tik = [...$('#rel').children];
let kini = -1;
export function tampil(i) { if (i === kini) return; for (const a of [sek, cat]) { a[kini]?.classList.remove('on'); a[i]?.classList.add('on'); } kini = i; }
export function tandai(i) { tik.forEach((b, j) => b.toggleAttribute('aria-current', i === j)); document.body.classList.toggle('terbuka', i >= 0); }
export function hubungkan(m, S) { // m: {ke, ketuk, nama, get i}
  const bunyi = v => { S.pernah = 1; S.atur(v); $('#bunyi').setAttribute('aria-pressed', v); };
  $('#buka').onclick = () => { S.pernah || bunyi(true); m.ke(0); }; $('#rel').onclick = e => { const b = e.target.closest('button'); if (b) m.ke(+b.dataset.i); }; $('#kaki').onclick = e => { const b = e.target.closest('.ketuk'); if (b) m.ketuk(+b.dataset.i); }; $('#bunyi').onclick = () => bunyi(!S.nyala);
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight' || e.key === ' ') m.ke(m.i + 1); if (e.key === 'ArrowLeft') m.ke(m.i - 1); if (e.key === 'Enter' && document.activeElement === document.body) m.i < 0 ? m.ke(0) : m.ketuk(m.i); });
  $('#amplop form').onsubmit = e => { e.preventDefault(); const n = $('#nama').value.trim().slice(0, 28); if (!n) return $('#nama').focus(); $('#nama').blur(); m.nama(n); document.body.classList.remove('surat'); document.body.classList.add('terkirim'); S.denting(6); };
  $('#amplop .tutup').onclick = () => document.body.classList.remove('surat'); $('#ulang').onclick = () => { document.body.classList.remove('terkirim'); m.ke(-1); }; return bunyi;
}
