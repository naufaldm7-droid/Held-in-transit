// Alat bersama: tekstur, material, bentuk dasar.
import * as THREE from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
export {THREE, mergeGeometries as gabung};

export const W = 1.4, H = 2.1, PT = .18;                       // lebar & tinggi halaman, tebal separuh buku
export const KLIP = new THREE.Plane(new THREE.Vector3(0, 1, 0), -PT); // semua benda lahir menembus kertas
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const halus = (x, a = 0, b = 1) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const muncul = x => { x = clamp(x); const c = 1.25; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
let benih = 7;
export const acak = (a = 0, b = 1) => { benih = (benih * 16807) % 2147483647; return a + (b - a) * (benih / 2147483647); };
export const tanam = s => { benih = s * 7919 + 13; };

const T = {};
export function muatTekstur(manager, aniso) {
  const L = new THREE.TextureLoader(manager), u = 'assets/';
  const wrn = ['kain', 'rumput', 'tanah', 'daun', 'cover', 'wood', 'rust', 'mud', 'tile', 'stone', 'edge', 'page0', 'page1', 'page2'];
  const dt = ['cover_n', 'cover_rm', 'paper_n', 'wood_n', 'rust_n', 'rust_rm', 'mud_n', 'tile_n', 'stone_n', 'water_n', 'rumput_n', 'tanah_n', 'daun_n'];
  for (const n of [...wrn, ...dt]) {
    const t = T[n] = L.load(u + n + '.webp');
    t.anisotropy = aniso; if (wrn.includes(n)) t.colorSpace = THREE.SRGBColorSpace;
    if (!n.startsWith('page') && !n.startsWith('cover')) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  return T;
}
export const tex = (n, rx = 1, ry = rx) => { if (rx === 1 && ry === 1) return T[n]; const t = T[n].clone(); t.repeat.set(rx, ry); return t; };
export function kanvas(w, h, f) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const kl = o => ({clippingPlanes: [KLIP], clipShadows: true, ...o});
export const M = {};
export function buatMaterial() {
  const S = o => new THREE.MeshStandardMaterial(kl(o)), n = (x) => new THREE.Vector2(x, x);
  M.papan = S({color: '#e9dfc9', roughness: .92, normalMap: tex('paper_n', 2), normalScale: n(.5)});
  M.papan2 = S({color: '#cbb995', roughness: .92, normalMap: tex('paper_n', 2), normalScale: n(.5)});
  M.kayu = S({map: tex('wood', 1.6), normalMap: tex('wood_n', 1.6), normalScale: n(.6), roughness: .62});
  M.kayuTua = S({map: tex('wood', 2.4), color: '#7d5f49', normalMap: tex('wood_n', 2.4), normalScale: n(.9), roughness: .7});
  M.karat = S({map: tex('rust', 1.3), normalMap: tex('rust_n', 1.3), normalScale: n(.7), roughnessMap: tex('rust_rm', 1.3), metalnessMap: tex('rust_rm', 1.3), roughness: 1, metalness: 1});
  M.besi = S({color: '#24262b', roughness: .42, metalness: .85});
  M.baja = S({color: '#b9bec6', roughness: .24, metalness: 1});
  M.kuningan = S({color: '#d9a552', roughness: .24, metalness: 1});
  M.batu = S({map: tex('stone', 1.5), normalMap: tex('stone_n', 1.5), normalScale: n(.8), roughness: .9});
  M.batuTua = S({map: tex('stone', 2.2), color: '#a59884', normalMap: tex('stone_n', 2.2), normalScale: n(1.3), roughness: .95});
  M.lumpur = S({map: tex('mud', 1.1), normalMap: tex('mud_n', 1.1), normalScale: n(1.5), roughness: .95});
  M.tanah = S({map: tex('stone', .9), color: '#d0b086', normalMap: tex('paper_n', 2), normalScale: n(1.6), roughness: .95});
  M.tanah2 = S({map: tex('stone', .9), color: '#b08e6c', normalMap: tex('paper_n', 2), normalScale: n(1.6), roughness: .95});
  M.daun = S({map: tex('daun', 2), normalMap: tex('daun_n', 2), normalScale: n(1.6), roughness: .8, side: 2});
  M.kerikil = S({map: tex('stone', 1), color: '#a39a8a', normalMap: tex('stone_n', 1), roughness: .95});
  M.bilah = S({color: '#7d8748', roughness: .8, side: 2});
  M.alam = S({map: tex('tanah', 1), normalMap: tex('tanah_n', 1), normalScale: n(1.3), roughness: .97, vertexColors: true, side: 2});
  M.alam.onBeforeCompile = s => { s.uniforms.tR = {value: tex('rumput')}; s.vertexShader = 'attribute float rp;varying float vRp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRp=rp;'); s.fragmentShader = 'uniform sampler2D tR;varying float vRp;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 tn=texture2D(map,vMapUv),rm=texture2D(tR,vMapUv*1.7);float mx=smoothstep(.3,.7,vRp+(tn.g-.45)*.9);diffuseColor*=mix(tn,rm*1.25,mx);'); };
  M.genteng = S({map: tex('tile', 1), normalMap: tex('tile_n', 1), normalScale: n(1), roughness: .75, side: 2});
  M.dinding = S({color: '#e6d6b6', roughness: .9, normalMap: tex('paper_n', 3)});
  M.gelap = S({color: '#0c0b0a', roughness: .9});
  M.air = air({color: '#0f4a55', opacity: .74});
  M.kaca = air({color: '#dfeff2', opacity: .1, roughness: .03, tepi: .75, normal: 0});
  M.nyala = nyala(7, 3.6, 1.25);
}
// Air resin & kaca: tepi lebih pekat (fresnel), pantulan tetap terang.
export function air(o, polos) {
  const {color, opacity, roughness = .06, tepi = .97, normal = .35, rep = 1.3} = o;
  const m = new THREE.MeshPhysicalMaterial(kl({color, roughness, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity, envMapIntensity: 1.7, depthWrite: false, emissive: color, emissiveIntensity: normal ? .16 : 0}));
  if (normal && !polos) m.userData.sisi = air({...o, opacity: opacity * .8, tepi: tepi * .85}, true);
  if (normal && !polos) { m.normalMap = tex('water_n', rep); m.normalScale = new THREE.Vector2(normal, normal); }
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);
      float lum=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.33));
      diffuseColor.a=clamp(mix(diffuseColor.a,${tepi.toFixed(2)},fr)+lum*.8,0.,1.);\n#include <opaque_fragment>`);
  };
  return m;
}
export const nyala = (r, g, b) => { const m = new THREE.MeshBasicMaterial(kl({})); m.color.setRGB(r, g, b); return m; };
export const std = o => new THREE.MeshStandardMaterial(kl(o));
let tGlow;
export function pendar(r, g, b, s) {
  tGlow ||= kanvas(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.18, 'rgba(255,255,255,.55)'); q.addColorStop(.5, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
  const m = new THREE.SpriteMaterial(kl({map: tGlow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true})); m.color.setRGB(r, g, b);
  const o = new THREE.Sprite(m); o.scale.setScalar(s); return o;
}
export const teksturPendar = () => (pendar(1, 1, 1, 1), tGlow);

export function mesh(g, m, x = 0, y = 0, z = 0, sh = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; return o; }
export const kotak = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const silinder = (r1, r2, h, m, x, y, z, s = 24) => mesh(new THREE.CylinderGeometry(r1, r2, h, s), m, x, y, z);
export const bola = (r, m, x, y, z, s = 20) => mesh(new THREE.SphereGeometry(r, s, s * .7 | 0), m, x, y, z);
const _o = new THREE.Object3D();
export function banyak(g, m, arr) { // arr: [x,y,z, ry, sx,sy,sz, rx, rz]
  const o = new THREE.InstancedMesh(g, m, arr.length);
  arr.forEach((a, i) => { _o.position.set(a[0], a[1], a[2]); _o.rotation.set(a[7] || 0, a[3] || 0, a[8] || 0); _o.scale.set(a[4] ?? 1, a[5] ?? a[4] ?? 1, a[6] ?? a[4] ?? 1); _o.updateMatrix(); o.setMatrixAt(i, _o.matrix); });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
// Pelat papan maket: bentuk di bidang x/z, ditebalkan ke atas.
export function bidang(pts) { return new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); }
export function gumpal(cx, cz, rx, rz, s = 1, amp = .16, n = 90) {
  const a = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, r = 1 + amp * (Math.sin(t * 2 + s) * .6 + Math.sin(t * 3 + s * 2.3) * .5 + Math.sin(t * 5 + s * 1.7) * .22); a.push([cx + Math.cos(t) * rx * r, cz + Math.sin(t) * rz * r]); } return a;
}
export const persegi = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function pelat(pts, y, h, m, lubang = [], bevel = .004) {
  const s = bidang(pts); for (const l of lubang) s.holes.push(new THREE.Path(l.map(p => new THREE.Vector2(p[0], -p[1]))));
  const g = new THREE.ExtrudeGeometry(s, {depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 4});
  g.rotateX(-Math.PI / 2); g.translate(0, y + bevel, 0); return mesh(g, m.userData?.sisi ? [m, m.userData.sisi] : m);
}
export function atap(w, d, y0, h, ov = .05, rep = 5) { // limasan dengan lengkung dan ujung terangkat
  const n = 8, m = 6, A = w / 2 + ov, B = d / 2 + ov, rr = w * .2, gs = [], pt = (sisi, u, k) => { const X = lerp(A, rr, Math.pow(u, .92)), Z = lerp(B, .001, Math.pow(u, .92)), e = k * 2 - 1, up = (1 - u) ** 3 * h * (.1 * e ** 4 - .03 * (1 - e * e)); const y = y0 + h * (Math.pow(u, 1.75) * .78 + u * .22) + up; return sisi === 0 ? [X * e, y, Z] : sisi === 1 ? [X, y, -Z * e] : sisi === 2 ? [-X * e, y, -Z] : [-X, y, Z * e]; };
  for (let s = 0; s < 4; s++) { const v = [], uv = [], ix = []; let L = 0, pr = null; for (let i = 0; i <= n; i++) { const c = pt(s, i / n, .5); if (pr) L += Math.hypot(c[0] - pr[0], c[1] - pr[1], c[2] - pr[2]); pr = c; for (let j = 0; j <= m; j++) { const p = pt(s, i / n, j / m); v.push(...p); uv.push((s % 2 ? p[2] : p[0]) * rep, L * rep); if (i < n && j < m) { const q = i * (m + 1) + j; ix.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); gs.push(g); }
  return mergeGeometries(gs);
}
export function rumah(m = {}) { // rumah kecil untuk kampung: tiga geometri
  const w = .27, d = .2, h = .12, bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); return g; };
  return {dinding: bx(w, h, d, 0, h / 2, 0), atap: atap(w, d, h - .012, .15, .045, 7),
    jendela: gabung2([bx(.034, .046, .004, -.075, .068, d / 2), bx(.034, .046, .004, .075, .068, d / 2), bx(.04, .078, .004, 0, .04, d / 2), bx(.004, .046, .04, w / 2, .068, .03), bx(.004, .046, .04, -w / 2, .068, -.02)])};
}
export const gabung2 = a => mergeGeometries(a);
export function kampung(arr, api = M.nyala) { const r = rumah(), g = new THREE.Group(), j = banyak(r.jendela, api, arr); j.castShadow = false; g.add(banyak(r.dinding, M.papanDinding ||= std({map: tex('wood', 1), color: '#d8b98f', normalMap: tex('wood_n', 1), roughness: .8}), arr), banyak(r.atap, M.genteng, arr), j); return g; }
export function rel(curve, {n = 44, lebar = .085, m = M.baja, bantalan = M.kayuTua, y = 0} = {}) {
  const g = new THREE.Group(), L = [], R = [], sl = [], p = new THREE.Vector3(), t = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, p); curve.getTangentAt(i / n, t); const nx = t.z, nz = -t.x, l = Math.hypot(nx, nz) || 1; L.push(new THREE.Vector3(p.x + nx / l * lebar / 2, p.y + .022 + y, p.z + nz / l * lebar / 2)); R.push(new THREE.Vector3(p.x - nx / l * lebar / 2, p.y + .022 + y, p.z - nz / l * lebar / 2)); if (i < n || !curve.closed) sl.push([p.x, p.y + .006 + y, p.z, Math.atan2(t.x, t.z), 1, 1, 1, 0, 0]); }
  for (const a of [L, R]) g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a, curve.closed), n * 3, .0065, 5, curve.closed), m));
  g.add(banyak(new THREE.BoxGeometry(lebar * 1.75, .014, .026), bantalan, sl)); return g;
}
export function gambarAmplop(nama = '') {
  return kanvas(1024, 680, (c, w, h) => {
    c.fillStyle = '#efe4ca'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${90 + Math.random() * 60},70,40,${Math.random() * .05})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); }
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.rect(26, h - 26, w - 52, -(h - 52)); c.clip('evenodd');
    for (let i = -12, k = 0; i < 40; i++, k++) { c.fillStyle = ['#9a3d2e', '#efe4ca', '#22335f', '#efe4ca'][k & 3]; c.beginPath(); c.moveTo(i * 44, 0); c.lineTo(i * 44 + 44, 0); c.lineTo(i * 44 + 44 - 400, h); c.lineTo(i * 44 - 400, h); c.fill(); } c.restore();
    c.strokeStyle = '#22335f'; c.fillStyle = '#22335f';
    c.save(); c.translate(w - 178, 60); c.fillStyle = '#2a5860'; c.fillRect(0, 0, 118, 146); c.strokeStyle = '#efe4ca'; c.lineWidth = 3; c.strokeRect(9, 9, 100, 128); for (let k = 0; k < 6; k++) { c.beginPath(); for (let x = 14; x <= 104; x += 5) c.lineTo(x, 60 + k * 12 + Math.sin(x * .09 + k) * 7); c.stroke(); } c.beginPath(); c.arc(82, 34, 11, 0, 7); c.stroke(); c.restore();
    c.save(); c.translate(w - 250, 170); c.rotate(-.2); c.globalAlpha = .8; c.lineWidth = 5; for (const r of [92, 62]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.font = '600 46px "Jost"'; c.textAlign = 'center'; c.fillText('1978', 0, 15); c.lineWidth = 3; for (let k = 0; k < 5; k++) { c.beginPath(); for (let x = 96; x < 200; x += 6) c.lineTo(x, -34 + k * 17 + Math.sin(x * .07) * 6); c.stroke(); } c.restore();
    c.globalAlpha = .9; c.font = nama ? '58px "Rozan"' : '96px "Rozan"'; c.fillText('KePaDa', 92, nama ? 230 : 300); c.lineWidth = 2; for (const y of nama ? [] : [430, 512, 594]) { c.globalAlpha = .35; c.beginPath(); c.moveTo(92, y); c.lineTo(660, y); c.stroke(); }
    c.globalAlpha = 1; if (nama) { let s = 170; nama = nama.toUpperCase(); do { c.font = `${s}px "Rozan"`; s -= 4; } while (c.measureText(nama).width > 800 && s > 40); c.fillText(nama, 92, 452); c.font = '500 40px "Jost"'; c.fillText('tertahan di perjalanan', 98, 556); }
  });
}
export function amplop(t, s = 1) { // kertas tipis yang melengkung, bukan papan
  const g = new THREE.Group(), w = .42 * s, h = .28 * s, G = new THREE.PlaneGeometry(w, h, 18, 12), dasar = G.attributes.position.array.slice(), muka = std({map: t, roughness: .88, normalMap: tex('paper_n', 1.4), normalScale: new THREE.Vector2(.9, .9)}), blk = std({color: '#dccfae', roughness: .9, normalMap: tex('paper_n', 1.4), side: 1});
  const a = mesh(G, muka), b = mesh(G, blk); g.add(a, b); const F = new THREE.PlaneGeometry(1, 1, 12, 6), fl = mesh(F, std({color: '#d3c4a0', roughness: .9, normalMap: tex('paper_n', 1), side: 2})); g.add(fl); const lil = mesh(new THREE.SphereGeometry(.03 * s, 20, 10), std({color: '#8c2318', roughness: .32})); lil.scale.z = .3; g.add(lil);
  const z = (x, y, T, k) => s * (k * (.09 * Math.sin(x / w * 2.4 + T) * (x / w) + .05 * Math.cos(y / h * 2 + T * .8)) + .05 * ((x / w) ** 2 - .1));
  g.userData = {muka, lentur(T, k = 1) { const p = G.attributes.position; for (let i = 0; i < p.count; i++) p.array[i * 3 + 2] = z(dasar[i * 3], dasar[i * 3 + 1], T, k); p.needsUpdate = true; G.computeVertexNormals(); const q = F.attributes.position; for (let j = 0; j <= 6; j++) for (let i = 0; i <= 12; i++) { const v = j / 6, x = (i / 12 - .5) * w * (1 - v), y = h / 2 - v * h * .6, o = j * 13 + i; q.setXYZ(o, x, y, z(x, y, T, k) - .006 * s - .012 * s * Math.sin(v * Math.PI)); } q.needsUpdate = true; F.computeVertexNormals(); lil.position.set(0, -h * .08, z(0, -h * .08, T, k) - .022 * s); }}; g.userData.lentur(0, .3); return g;
}
// ---------- alam ----------
const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const derau = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
export const fbm = (x, y, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * derau(x, y); x = x * 2.03 + 5.2; y = y * 2.03 + 1.7; a *= .5; } return s; };
export function tanahan({rx = 1.05, rz = .8, s = 1, h = () => .03, rp = () => .6, m = M.alam, nr = 46, na = 128, tepi = .13, kasar = .02, warna = () => 1}) { // bukit, lembah, dan tepi yang sobek alami
  const R = a => 1 + .13 * (fbm(Math.cos(a) * 1.6 + s * 3, Math.sin(a) * 1.6 + s) - .47) * 2 + .03 * Math.sin(a * 9 + s), Y = (x, z) => { const a = Math.atan2(z / rz, x / rx), q = Math.hypot(x / rx, z / rz) / R(a); return PT - .014 + halus((1 - q) / tepi) * (h(x, z) + .012 + (fbm(x * 5 + s, z * 5) - .45) * kasar * 2.4 + (derau(x * 26, z * 26) - .5) * kasar * .35); };
  const v = [], uv = [], ix = [], c = [], g2 = []; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const a = j / na * Math.PI * 2, r = (i / nr) ** .85 * R(a), x = Math.cos(a) * r * rx, z = Math.sin(a) * r * rz, y = Y(x, z); v.push(x, y, z); uv.push(x * 2.1, z * 2.1); const k = clamp(rp(x, z, y - PT) + (fbm(x * 4 + 9, z * 4 + s) - .47) * 1.3), w = warna(x, z, y - PT) * (.72 + .5 * fbm(x * 3 + s, z * 3)); g2.push(k); c.push(w, w, w * .98); if (i < nr && j < na) { const q = i * (na + 1) + j; ix.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.setAttribute('rp', new THREE.Float32BufferAttribute(g2, 1)); G.setIndex(ix); G.computeVertexNormals(); const o = mesh(G, m); o.userData.y = Y; return o;
}
export function genangan(pts, y0, t, mt, r = .07) { // air dengan tepi membulat seperti tetes
  const s = bidang(pts), g = new THREE.ExtrudeGeometry(s, {depth: Math.max(.001, t - r * 1.6), bevelEnabled: true, bevelSize: r, bevelOffset: -r, bevelThickness: r * .8, bevelSegments: 7, curveSegments: 4}); g.rotateX(-Math.PI / 2); g.translate(0, y0 + r * .8, 0); let q = g; const p = q.attributes.position, nn = q.attributes.normal; for (let i = 0; i < p.count; i++) { } const o = mesh(q, [mt, mt.userData.sisi || mt]); o.castShadow = false; return o;
}
export function batuG(s = 1, d = 2, k = .35) { const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position, uv = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 1 + (fbm(x * 1.5 + s * 7 + 4, y * 1.5 + z * 1.2 + 9, 3) - .45) * k * 2; p.setXYZ(i, x * r, y * r, z * r); uv.push(Math.atan2(z, x) / 3.14 + .5, y * .5 + .5); } g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const w = mergeVerticesHalus(g); return w; }
function mergeVerticesHalus(g) { const p = g.attributes.position, m = new Map(), n = []; g.computeVertexNormals(); const a = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); const q = m.get(k) || [0, 0, 0]; q[0] += a.getX(i); q[1] += a.getY(i); q[2] += a.getZ(i); m.set(k, q); n.push(q); } n.forEach((q, i) => { const l = Math.hypot(...q) || 1; a.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }); return g; }
let gB, gD, gR; 
export function pohon(arr) { // [x,y,z,ry,skala]
  if (!gB) { const bt = [], dn = [], K = [[0, .3, 0, .13], [.1, .25, .05, .1], [-.1, .27, -.03, .11], [.03, .37, -.06, .1], [-.05, .36, .07, .09], [.07, .33, -.08, .085], [-.02, .24, .1, .085]]; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -.02, 0), new THREE.Vector3(.012, .1, .006), new THREE.Vector3(-.008, .2, 0), new THREE.Vector3(.004, .3, 0)]); bt.push(new THREE.TubeGeometry(c, 10, .015, 7)); K.forEach((k, i) => { const b = batuG(i + 2, 2, .55); b.scale(k[3], k[3] * .78, k[3]); b.translate(k[0], k[1], k[2]); dn.push(b); if (i) bt.push(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, .15 + i * .015, 0), new THREE.Vector3(k[0], k[1], k[2])), 2, .006, 5)); }); gB = mergeGeometries(bt); gD = mergeGeometries(dn); }
  const g = new THREE.Group(); g.add(banyak(gB, M.kayuTua, arr), banyak(gD, M.daun, arr)); return g; }
export function rumputan(tn, n, ok, s = 1) { if (!gR) { const v = [], ix = []; for (let b = 0; b < 7; b++) { const a = b * 2.4, l = .7 + (b % 3) * .25, c = Math.cos(a), d = Math.sin(a), o = v.length / 3; for (let k = 0; k <= 3; k++) { const f = k / 3, w = .055 * (1 - f * f), r = .08 + f * f * .42 * l, y = f * l; v.push(c * r - d * w, y, d * r + c * w, c * r + d * w, y, d * r - c * w); if (k < 3) { const q = o + k * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } } gR = new THREE.BufferGeometry(); gR.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); gR.setIndex(ix); gR.computeVertexNormals(); }
  const a = []; let k = 0; while (a.length < n && k++ < n * 12) { const x = acak(-1.05, 1.05), z = acak(-.8, .8); if (ok(x, z)) { const q = acak(.022, .05) * s; a.push([x, tn.userData.y(x, z) - .003, z, acak(0, 6.28), q, q * acak(.8, 1.5), q]); } } const o = banyak(gR, M.bilah, a), c = new THREE.Color(); a.forEach((_, i) => o.setColorAt(i, c.setHSL(acak(.15, .24), acak(.3, .5), acak(.5, .95)))); return o; }
export function kerikil(tn, n, ok, s = 1) { const a = []; let k = 0; while (a.length < n && k++ < n * 14) { const x = acak(-1.05, 1.05), z = acak(-.8, .8); if (ok(x, z)) { const q = acak(.006, .02) * s; a.push([x, tn.userData.y(x, z) + q * .2, z, acak(0, 6), q, q * .7, q * acak(.8, 1.3), acak(0, 1), 0]); } } return banyak(batuG(3, 1, .5), M.kerikil, a); }
export function tumpul(w, h, d, m, x, y, z, r = .012) { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.absarc(a, -b, r, -Math.PI / 2, 0); s.lineTo(a + r, b); s.absarc(a, b, r, 0, Math.PI / 2); s.lineTo(-a, b + r); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.lineTo(-a - r, -b); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(.001, d - r * 1.2), bevelEnabled: true, bevelSize: r * .5, bevelOffset: -r * .5, bevelThickness: r * .6, bevelSegments: 3, curveSegments: 5}); g.translate(0, 0, -d / 2 + r * .6); return mesh(g, m, x, y, z); }
export function kasarkan(o, k = .008, f = 14) { const g = o.geometry, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + (derau(y * f + 3, z * f + x * f) - .5) * k, y + (derau(x * f, z * f + 8) - .5) * k, z + (derau(x * f + 5, y * f) - .5) * k); } g.computeVertexNormals(); return o; }
