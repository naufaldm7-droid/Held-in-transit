// Peta: data OpenStreetMap (format Overpass) -> bidang meter setempat. 1 satuan = 1 meter.
// Urutan sumber: 1) data/purwosari.osm.json yang ditanam saat menyusun, 2) Overpass langsung bila alamat memakai ?osm=1, 3) cadangan di data/purwosari.cadangan.json.
import cadangan from '../data/purwosari.cadangan.json';
export const ASAL = { lat: -7.5617, lon: 110.7965 }; // Stasiun Purwosari
const KX = 111320 * Math.cos(ASAL.lat * Math.PI / 180), KZ = 110574;
export const keMeter = (lat, lon) => [(lon - ASAL.lon) * KX, -(lat - ASAL.lat) * KZ], keLintang = (x, z) => [ASAL.lat - z / KZ, ASAL.lon + x / KX];
export const KUERI = `[out:json][timeout:25];(way(around:900,${ASAL.lat},${ASAL.lon})[highway][name~"Slamet Riyadi"];way(around:420,${ASAL.lat},${ASAL.lon})[building];node(around:420,${ASAL.lat},${ASAL.lon})[natural=tree];node(around:420,${ASAL.lat},${ASAL.lon})[highway=street_lamp];);out tags geom;`;
// Penampang jalan. Lajur 3,5 m; lampu 4-5 m tiap 20 m; bangku 40 cm x 1,5 m tiap 10 m (survei City Walk, Sinektika 13/1, 2013).
export const T = { muka: -15, pandu: [-9.9, -9.6], kerbU: [-8, -7.75], lambat: [-7.35, -3.85], median: [-3.85, -3.2], raya: [-3.2, 7.35], hijau: [7.6, 9.2], rel: [9.2, 12.4], kerbS: [12.4, 12.65], panduS: [16.9, 17.2], mukaS: 21 };
export const LAJUR = [-5.6, -1.45, 2.1, 5.6];
export const peta = { sumber: '', lampu: 20, pohon: 10, persil: { u: [], s: [] }, tabel: null, s0: -260, ds: 5 };
const N = 246;
function garis(titik) { // titik [x,z] -> tabel z tiap 5 m, dihaluskan dan dibatasi kemiringannya
  let mx = 0, mz = 0; for (const [x, z] of titik) { mx += x; mz += z; } mx /= titik.length; mz /= titik.length; let xx = 0, xz = 0, zz = 0; for (const [x, z] of titik) { xx += (x - mx) ** 2; xz += (x - mx) * (z - mz); zz += (z - mz) ** 2; }
  const a = .5 * Math.atan2(2 * xz, xx - zz), c = Math.cos(a), n = Math.sin(a), q = titik.map(([x, z]) => [x * c + z * n, -x * n + z * c]), w = new Float64Array(N), v = new Float64Array(N); // sumbu utama jalan menjadi sumbu s
  for (const [x, z] of q) { const i = (x - peta.s0) / peta.ds; for (let j = Math.max(0, Math.floor(i) - 4); j <= Math.min(N - 1, Math.floor(i) + 5); j++) { const b = Math.exp(-((i - j) ** 2) / 5); w[j] += b; v[j] += b * z; } }
  const h = Array.from(w, (b, i) => b > .02 ? v[i] / b : null); let d = h.findIndex(x => x != null), e = N - 1; while (h[e] == null) e--; for (let i = 0; i < N; i++) if (h[i] == null) { if (i < d) h[i] = h[d]; else if (i > e) h[i] = h[e]; else { let j = i; while (h[j] == null) j++; h[i] = h[i - 1] + (h[j] - h[i - 1]) / (j - i + 1); } }
  for (let k = 0; k < 6; k++) { const b = h.slice(); for (let i = 1; i < N - 1; i++) h[i] = (b[i - 1] + 2 * b[i] + b[i + 1]) / 4; } let kasar = 0; for (let i = 1; i < N; i++) kasar = Math.max(kasar, Math.abs(h[i] - h[i - 1]) / peta.ds); if (kasar > .16) throw new Error('garis jalan terlalu tajam'); return { h, a, c, n };
}
export function terapkan(d, nama) { // kembalikan false bila datanya tidak layak, supaya cadangan yang dipakai
  try {
    const E = d.elements || [], jl = E.filter(e => e.type === 'way' && e.tags?.highway && /Slamet Riyadi/i.test(e.tags.name || '') && e.geometry?.length > 1); if (!jl.length) return false;
    const tt = []; for (const w of jl) for (let i = 1; i < w.geometry.length; i++) { const a = keMeter(w.geometry[i - 1].lat, w.geometry[i - 1].lon), b = keMeter(w.geometry[i].lat, w.geometry[i].lon), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 5)); for (let k = 0; k < n; k++) tt.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    if (tt.length < 40) return false; const g = garis(tt), h0 = g.h[Math.round(-peta.s0 / peta.ds)], tb = g.h.map(z => z - h0), st = (x, z) => { const s = x * g.c + z * g.n, u = Math.max(0, Math.min(N - 2, (s - peta.s0) / peta.ds)), i = Math.floor(u), zj = g.h[i] + (g.h[i + 1] - g.h[i]) * (u - i); return [s, -x * g.n + z * g.c - zj]; };
    const jarak = L => { const s = L.sort((a, b) => a - b), q = s.slice(1).map((x, i) => x - s[i]).filter(x => x > 4 && x < 60).sort((a, b) => a - b); return q.length > 4 ? q[q.length >> 1] : null; }, simpul = f => E.filter(e => e.type === 'node' && f(e.tags || {})).map(e => st(...keMeter(e.lat, e.lon))).filter(([, t]) => Math.abs(t) < 24);
    const lp = jarak(simpul(t => t.highway === 'street_lamp').filter(p => p[1] < 0).map(p => p[0])), ph = jarak(simpul(t => t.natural === 'tree').filter(p => p[1] > 0).map(p => p[0]));
    const ps = { u: [], s: [] }; for (const b of E.filter(e => e.type === 'way' && e.tags?.building && e.geometry?.length > 3)) { const q = b.geometry.map(p => st(...keMeter(p.lat, p.lon))), s0 = Math.min(...q.map(p => p[0])), s1 = Math.max(...q.map(p => p[0])), t0 = Math.min(...q.map(p => p[1])), t1 = Math.max(...q.map(p => p[1])); if (s1 - s0 < 3.5 || s1 - s0 > 40) continue; const o = [s0, Math.min(s1, s0 + 16), +(b.tags['building:levels'] || 0) || 0]; if (t1 < -8 && t1 > -34) ps.u.push(o); else if (t0 > 12 && t0 < 40) ps.s.push(o); }
    for (const k of ['u', 's']) { const o = []; for (const p of ps[k].sort((a, b) => a[0] - b[0])) { const a = o[o.length - 1]; if (a && p[0] < a[1]) p[0] = a[1]; if (p[1] - p[0] >= 4) o.push(p); } ps[k] = o; }
    peta.tabel = tb; peta.persil = ps; peta.lampu = Math.max(12, Math.min(30, lp || 20)); peta.pohon = Math.max(7, Math.min(20, ph || 10)); peta.sumber = nama; return true;
  } catch (e) { console.warn('Peta tidak dipakai:', e.message); return false; }
}
export async function siapkanPeta(langsung) {
  if (typeof PETA_OSM !== 'undefined' && PETA_OSM && terapkan(PETA_OSM, 'OpenStreetMap')) return peta;
  if (langsung) { const kunci = 'amplop.osm'; try { const s = localStorage.getItem(kunci); if (s && terapkan(JSON.parse(s), 'OpenStreetMap (tersimpan)')) return peta; } catch { } try { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000), r = await fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(KUERI), { signal: c.signal }); clearTimeout(t); const d = await r.json(); if (terapkan(d, 'OpenStreetMap')) { try { localStorage.setItem(kunci, JSON.stringify(d)); } catch { } return peta; } } catch (e) { console.warn('Overpass tidak terjangkau, memakai cadangan.'); } }
  terapkan(cadangan, 'cadangan'); return peta;
}
terapkan(cadangan, 'cadangan');
// garis tengah jalan sebagai lengkung kubik
export const zc = s => { const u = Math.max(1, Math.min(N - 3, (s - peta.s0) / peta.ds)), i = Math.floor(u), f = u - i, h = peta.tabel, a = h[i - 1], b = h[i], c = h[i + 1], d = h[i + 2]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
export const sudut = s => { const u = Math.max(1, Math.min(N - 3, (s - peta.s0) / peta.ds)), i = Math.floor(u), f = u - i, h = peta.tabel, a = h[i - 1], b = h[i], c = h[i + 1], d = h[i + 2]; return Math.atan((.5 * (c - a) + f * (2 * a - 5 * b + 4 * c - d) + 1.5 * f * f * (3 * (b - c) + d - a)) / peta.ds); };
export const P = (s, t) => { const a = sudut(s); return [s - Math.sin(a) * t, zc(s) + Math.cos(a) * t]; };
export function balik(x, z) { let s = x, t = 0; for (let i = 0; i < 4; i++) { const a = sudut(s); t = (z - zc(s)) * Math.cos(a) - (x - s) * Math.sin(a); s = x + Math.sin(a) * t; } return [s, t]; }
