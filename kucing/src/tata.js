// Pendaftar letak: setiap benda mendaftarkan kotaknya (berputar, dengan rentang tinggi) sebelum dipasang.
// Yang bersinggungan dicoba digeser; kalau tetap bersinggungan, tidak dipasang.
export const benda = []; const PT = 10, petak = new Map();
export const kotak = (jenis, x, z, r, w, d, y0, y1, induk = 0) => ({ jenis, x, z, c: Math.cos(r), n: Math.sin(r), w: w / 2, d: d / 2, y0, y1, induk });
export function tumpang(a, b, tol = .015) { // sumbu pemisah pada bidang datar + rentang tinggi; hasil = dalamnya tusukan
  const y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (y <= tol) return 0; const dx = b.x - a.x, dz = b.z - a.z; let m = y;
  for (const [ux, uz] of [[a.c, -a.n], [a.n, a.c], [b.c, -b.n], [b.n, b.c]]) { const ra = a.w * Math.abs(a.c * ux - a.n * uz) + a.d * Math.abs(a.n * ux + a.c * uz), rb = b.w * Math.abs(b.c * ux - b.n * uz) + b.d * Math.abs(b.n * ux + b.c * uz), k = ra + rb - Math.abs(dx * ux + dz * uz); if (k <= tol) return 0; m = Math.min(m, k); } return m;
}
const sel = (b, f) => { const R = Math.hypot(b.w, b.d); for (let i = Math.floor((b.x - R) / PT); i <= Math.floor((b.x + R) / PT); i++) for (let j = Math.floor((b.z - R) / PT); j <= Math.floor((b.z + R) / PT); j++) f(i * 9973 + j); };
export function daftar(b) { b.id = benda.length; benda.push(b); sel(b, k => { if (!petak.has(k)) petak.set(k, []); petak.get(k).push(b); }); return b; }
export function bentrok(b) { let h = null; sel(b, k => { if (h) return; for (const o of petak.get(k) || []) if (!(b.induk && b.induk === o.induk) && tumpang(b, o)) { h = o; return; } }); return h; }
export function taruh(...bs) { if (bs.some(bentrok)) return false; bs.forEach(daftar); return true; }
export function periksa() { const s = new Set(), h = []; for (const L of petak.values()) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.induk && a.induk === b.induk) continue; const k = Math.min(a.id, b.id) * 1e6 + Math.max(a.id, b.id); if (s.has(k)) continue; s.add(k); const t = tumpang(a, b); if (t) h.push([a.jenis, b.jenis, +t.toFixed(3), +a.x.toFixed(1), +a.z.toFixed(1)]); } return { benda: benda.length, pasangan: s.size, bentrok: h }; }
