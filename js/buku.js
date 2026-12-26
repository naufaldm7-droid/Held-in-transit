// Buku lentur: sampul papan berkain yang bisa menekuk, blok kertas, lembar lepas yang terangkat, dan beberapa lembar yang dibalik.
import {THREE, W, H, PT, tex, lerp, clamp, halus} from './kit.js';
const w6 = window.KLIP ? Math.PI / 3 : 0, W6 = w6 || .95; // klip berulang tepat tiap 6 detik
const N = 36, MZ = 14, C = .03, HB = PT - C;

// lekuk halus di GPU, berlaku juga untuk bayangannya
const LENTUR = `float s_=clamp(transformed.x/1.45,0.,1.),z_=transformed.z;transformed.y+=sg*(uL.x*s_*s_+uL.y*s_*s_*z_+uL.z*s_*sin(s_*3.1+z_*1.5+uL.w));`;
function lentur(m, U, sg) {
  const u = {uL: {value: U}, sg: {value: sg}};
  const f = s => { Object.assign(s.uniforms, u); s.vertexShader = 'uniform vec4 uL;uniform float sg;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + LENTUR)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n{float s=clamp(position.x/1.45,0.,1.),z=position.z,a=s*3.1+z*1.5+uL.w;float dx=(2.*uL.x*s+2.*uL.y*s*z+uL.z*(sin(a)+s*3.1*cos(a)))/1.45,dz=uL.y*s*s+uL.z*s*1.5*cos(a);objectNormal=normalize(objectNormal-sg*vec3(dx,0.,dz)*objectNormal.y);}`); };
  m.onBeforeCompile = f; m.customProgramCacheKey = () => 'lentur'; const d = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking}); d.onBeforeCompile = f; d.customProgramCacheKey = () => 'lenturD'; m.userData.d = d; return m;
}
function titik(out, h, k, lipat, riak) { // integrasikan sudut sepanjang lebar kertas
  let x = 0, y = C + h * .25; out[0][0] = x; out[0][1] = y; const ds = W / N;
  for (let i = 1; i <= N; i++) { const s = (i - .5) / N, up = Math.atan(h * .75 / .11 * Math.exp(-s * W / .11)) * lipat, th = lerp(up, Math.PI - up, k(s)) + (riak ? riak(s) : 0); x += Math.cos(th) * ds; y += Math.sin(th) * ds; out[i][0] = x; out[i][1] = y; } return out;
}
const kisi = () => { const n = (N + 1) * (MZ + 1), v = new Float32Array(n * 3), u = new Float32Array(n * 2), ix = [], g = new THREE.BufferGeometry(); for (let j = 0; j <= MZ; j++) for (let i = 0; i <= N; i++) { const q = j * (N + 1) + i; u[q * 2] = i / N; u[q * 2 + 1] = 1 - j / MZ; if (i < N && j < MZ) ix.push(q, q + N + 1, q + 1, q + N + 1, q + N + 2, q + 1); } g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(ix); return g; };
const baris = () => Array.from({length: N + 1}, () => [0, 0]);

export function buatBuku() {
  const g = new THREE.Group(), n = a => new THREE.Vector2(a, a), M = o => new THREE.MeshStandardMaterial(o), UA = new THREE.Vector4(), UB = new THREE.Vector4();
  const kainO = {map: tex('kain', 1.4), roughness: .82, normalMap: tex('paper_n', 4), normalScale: n(1.1)}, mukaO = {map: tex('cover'), normalMap: tex('cover_n'), normalScale: n(1.25), roughnessMap: tex('cover_rm'), metalnessMap: tex('cover_rm'), roughness: 1, metalness: .6, envMapIntensity: 1.5};
  const halO = [0, 1, 2].map(i => ({map: tex('page' + i), roughness: .93, normalMap: tex('paper_n', 2.2, 3.3), normalScale: n(.85), side: 2})), endO = {map: tex('page2'), color: '#8fa0c4', roughness: .92, normalMap: tex('paper_n', 2), normalScale: n(.7)};
  const te = tex('edge').clone(); te.needsUpdate = true; const tepiO = {map: te, roughness: .95, side: 2};
  const cw = W + .055, ch = H + .1;
  function sampul(atas, U) { // papan bersudut tumpul, permukaan rapat supaya bisa menekuk
    const q = new THREE.BoxGeometry(cw, C, ch, 40, 2, 48), p = q.attributes.position, uv = q.attributes.uv, nr = q.attributes.normal, r = .075;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i) + cw / 2 - .005, z = p.getZ(i), y = p.getY(i); const dx = x - (cw - .005 - r), dz = Math.abs(z) - (ch / 2 - r); if (dx > 0 && dz > 0) { const m = Math.max(dx, dz), l = Math.hypot(dx, dz) || 1; x = cw - .005 - r + dx * m / l; z = Math.sign(z) * (ch / 2 - r + dz * m / l); }
      const e = Math.min(cw - .005 - x, ch / 2 - Math.abs(z)); if (Math.abs(y) > C * .4) y *= lerp(.72, 1, halus(e, 0, .02)); y += .004 * Math.sin(x * 4 + z * 2.6) * x; // papan tua tak pernah rata
      if (Math.abs(nr.getY(i)) > .5) uv.setXY(i, (x + .005) / cw, .5 - z / ch); p.setXYZ(i, x, y, z); }
    const k = lentur(M(kainO), U, 1), mk = lentur(M(mukaO), U, 1), en = lentur(M(endO), U, 1), b = new THREE.Mesh(q, [k, k, atas ? mk : en, atas ? en : k, k, k]); b.customDepthMaterial = k.userData.d; b.castShadow = b.receiveShadow = true; b.frustumCulled = false; return b; }
  const kanan = new THREE.Group(), kiri = new THREE.Group(); g.add(kanan, kiri); kiri.position.y = PT;
  const sb = sampul(false, UA), sd = sampul(true, UB); sb.position.y = C / 2; sd.position.y = PT - C / 2; kanan.add(sb); kiri.add(sd);
  const lp = []; for (let i = 0; i <= 28; i++) { const a = Math.PI / 2 + i / 28 * Math.PI; lp.push([Math.cos(a) * .058, Math.sin(a) * (PT - .002)]); }
  const pv = [], pu = [], px = []; lp.forEach(([x, y], i) => { for (let j = 0; j <= 8; j++) { const z = (j / 8 - .5) * ch, urat = 1 + .16 * [-.7, -.25, .25, .7].reduce((a, b) => a + Math.exp(-(((z / (ch / 2) - b) / .035) ** 2)), 0); pv.push(x * urat - .004, y, z); pu.push(j / 8 * 2, i / 28 * .5); if (i < 28 && j < 8) { const q = i * 9 + j; px.push(q, q + 1, q + 9, q + 1, q + 10, q + 9); } } });
  const pgm = new THREE.BufferGeometry(); pgm.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); pgm.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2)); pgm.setIndex(px); pgm.computeVertexNormals(); const punggung = new THREE.Mesh(pgm, M({...kainO, side: 2})); punggung.castShadow = true; const pp = new THREE.Group(); pp.add(punggung); g.add(pp);

  function blok(U, sg) { // blok kertas dan tiga lembar teratas yang sedikit terangkat
    const grp = new THREE.Group(), mm = halO.map(o => lentur(M(o), U, sg)), nx = N + 1, sv = new Float32Array((nx * 4 + 4) * 3), su = new Float32Array((nx * 4 + 4) * 2), si = []; for (let i = 0; i < N; i++) { const a = i * 4; si.push(a + 1, a + 5, a, a + 5, a + 4, a, a + 2, a + 6, a + 3, a + 6, a + 7, a + 3); } const e = nx * 4; si.push(e, e + 1, e + 2, e + 1, e + 3, e + 2);
    const sG = new THREE.BufferGeometry(); sG.setAttribute('position', new THREE.BufferAttribute(sv, 3)); sG.setAttribute('uv', new THREE.BufferAttribute(su, 2)); sG.setIndex(si); const tm = lentur(M(tepiO), U, sg), sisi = new THREE.Mesh(sG, tm); sisi.customDepthMaterial = tm.userData.d; sisi.castShadow = sisi.receiveShadow = true; sisi.frustumCulled = false; grp.add(sisi);
    const lb = [0, 1, 2, 3].map(i => { const o = new THREE.Mesh(kisi(), mm[(i + 1) % 3]); o.customDepthMaterial = mm[0].userData.d; o.receiveShadow = true; o.castShadow = i > 0; o.frustumCulled = false; grp.add(o); return o; });
    return {g: grp, lb, mm, sisi(pr) { const z = H / 2; for (let i = 0; i < nx; i++) { const [x, y] = pr[i], q = i * 12; for (let k = 0; k < 4; k++) { sv[q + k * 3] = x; sv[q + k * 3 + 1] = k % 2 ? C : y; sv[q + k * 3 + 2] = (k < 2 ? 1 : -1) * z; su[(i * 4 + k) * 2] = x; su[(i * 4 + k) * 2 + 1] = k % 2 ? 0 : (y - C) * 4; } } const [x, y] = pr[N], q = nx * 12; [[x, C, z], [x, C, -z], [x, y, z], [x, y, -z]].forEach((p, k) => { sv.set(p, q + k * 3); su[(nx * 4 + k) * 2] = k % 2; su[(nx * 4 + k) * 2 + 1] = k < 2 ? 0 : (y - C) * 4; }); sG.attributes.position.needsUpdate = sG.attributes.uv.needsUpdate = true; sG.computeVertexNormals(); },
      lembar(pr, angkat, T) { lb.forEach((o, l) => { const v = o.geometry.attributes.position.array, a = l * angkat, f = l * 1.9 + sg; for (let j = 0; j <= MZ; j++) { const z = j / MZ - .5, sud = .35 + 1.5 * Math.pow(Math.abs(z + .12 * Math.sin(f)), 1.6) * (l % 2 ? (z > 0 ? 1.5 : .5) : (z < 0 ? 1.3 : .8)); for (let i = 0; i <= N; i++) { const s = i / N, q = (j * (N + 1) + i) * 3, u = clamp((s - .5) / .5), up = a * u * u * sud; v[q] = pr[i][0] - up * u * .35 + (l ? .004 * Math.sin(j * 1.3 + f) * u : 0); v[q + 1] = pr[i][1] + l * .0016 + up + a * .12 * Math.sin(z * 9 + s * 4 + f + T * 1.1) * u; v[q + 2] = z * H; } } o.geometry.attributes.position.needsUpdate = true; o.geometry.computeVertexNormals(); }); }};
  }
  const bR = blok(UA, 1), bL = blok(UB, -1); kanan.add(bR.g); const cermin = new THREE.Group(); cermin.add(bL.g); cermin.position.y = PT; cermin.scale.y = -1; kiri.add(cermin);

  // lembar yang sedang dibalik: satu utama, dua pengiring
  const LB = [0, 1, 2].map(k => { const G = kisi(), a = M({...halO[0], side: 0}), b = M({...halO[1], side: 1}); a.shadowSide = 2; b.map = halO[(k + 1) % 3].map.clone(); b.map.wrapS = THREE.RepeatWrapping; b.map.repeat.x = -1; b.map.offset.x = 1; b.map.needsUpdate = true; for (const m of [a, b]) { m.emissive = new THREE.Color('#ffb676'); m.emissiveMap = m.map; m.emissiveIntensity = 0; }
    const o = [new THREE.Mesh(G, a), new THREE.Mesh(G, b)]; o[0].castShadow = true; for (const m of o) { m.receiveShadow = true; m.frustumCulled = false; m.visible = false; g.add(m); } return {G, a, b, o}; });
  const T3 = halO.map(o => o.map), pr = baris(), pd = baris(); let lama = -1, lamaB = 0, lamaT = 0, arahT = 1, vb = 0, bA = 0, bAv = 0, bB = 0, bBv = 0, aL = .05, aLv = 0, aR = .05, aRv = 0, tg = 0;
  function balik(L, k, t, T, i0) { const ada = t > .0008 && t < .9992; for (const o of L.o) o.visible = ada; if (!ada) return; const e = Math.sin(Math.PI * t); L.a.map = L.a.emissiveMap = T3[(i0 + k) % 3]; L.a.emissiveIntensity = L.b.emissiveIntensity = e * .1; const v = L.G.attributes.position.array;
    for (let j = 0; j <= MZ; j++) { const z = j / MZ, dep = arahT > 0 ? z : 1 - z, tz = clamp(t + e * .2 * (dep - .42)), d = .85; titik(pd, HB, s => halus(clamp(tz * (1 + d) - d * (1 - s))), 1, s => e * (.16 * Math.sin(s * 6.2 - t * 9 + z * 2.2 + k * 1.7) + .07 * Math.sin(s * 11 + z * 5 + T * 6)) * s); for (let i = 0; i <= N; i++) { const q = (j * (N + 1) + i) * 3; v[q] = pd[i][0]; v[q + 1] = Math.max(pd[i][1], pr[i][1] - .004) + .006 - k * .0016 + e * .004; v[q + 2] = (z - .5) * H + e * .035 * (i / N) * Math.sin(z * 3); } }
    L.G.attributes.position.needsUpdate = true; L.G.computeVertexNormals(); }
  return {g, kiri, set(buka, posisi, dt, T, goyang = 0) {
    const pg = (b, bv, tuju, k, c) => { bv += (k * (tuju - b) - c * bv) * dt; return [b + bv * dt, bv]; }; vb = lerp(vb, (buka - lamaB) / Math.max(dt, 1e-3), 1 - Math.exp(-dt * 14)); lamaB = buka;
    kiri.rotation.z = Math.PI * buka; pp.rotation.z = Math.PI / 2 * buka; pp.position.y = lerp(PT, .055, halus(buka)); pp.scale.y = lerp(1, .55, buka);
    const tutup = 1 - halus(buka, 0, .25), napas = tutup * (.12 * Math.sin(T * W6) + .045 * Math.sin(T * (w6 * 2 || 1.7) + 1) - .03) + goyang * tutup;
    [bA, bAv] = pg(bA, bAv, napas, 70, 7); [bB, bBv] = pg(bB, bBv, napas - vb * .42 * Math.sin(Math.PI * clamp(buka * .98)) - .02 * halus(buka, .9, 1), 62, 6.5); bB = clamp(bB, -.5, .5);
    UA.set(bA, tutup * .05 * Math.sin(T * (w6 || .7) + 2), .012 * tutup, T * (w6 || 1.2)); UB.set(bB, tutup * .05 * Math.sin(T * (w6 || .7) + 2) + vb * .1 * Math.sin(Math.PI * clamp(buka)), .012 * tutup + .02 * Math.abs(vb), T * (w6 || 1.2));
    if (Math.abs(lama - buka) > 1e-4) { const lip = halus(buka, .1, 1); titik(pr, HB, () => 0, lip); if (lip < 1) for (let i = 0; i <= N; i++) { pr[i][1] = lerp(PT, pr[i][1], lip); pr[i][0] = lerp(i / N * W, pr[i][0], lip); } bR.sisi(pr); bL.sisi(pr); lama = buka; }
    const i0 = Math.max(0, Math.floor(posisi)), t = clamp(posisi - i0); if (Math.abs(t - lamaT) > 1e-5 && Math.abs(t - lamaT) < .5) { arahT = t > lamaT ? 1 : -1; if (t > .93) aLv += dt * 2.2; if (t < .07) aRv += dt * 2.2; } lamaT = t;
    const lp = halus(buka, .5, 1); [aL, aLv] = pg(aL, aLv, .042 * lp, 90, 7); [aR, aRv] = pg(aR, aRv, .034 * lp, 90, 7); aL = Math.max(0, aL); aR = Math.max(0, aR); bL.lembar(pr, aL, T); bR.lembar(pr, aR, T);
    const ti = (t > 0 ? i0 + 1 : i0) % 3; bR.lb[3].material = bR.mm[ti]; bL.lb[3].material = bL.mm[(i0 + 2) % 3];
    if (buka > .985 && tg < 1) tg = Math.min(1, tg + dt / 1.25); if (buka < .5) tg = 0; const buru = tg > 0 && tg < 1; this.sibuk = tg < .97 && posisi < .001; // beberapa lembar menyusul saat buku baru terbuka
    LB.forEach((L, k) => buru ? balik(L, k, clamp(tg * 1.6 - k * .3), T, i0 + 1) : balik(L, k, t > 0 && buka > .99 ? clamp(t * 1.3 - k * .13 * (arahT > 0 ? 1 : .8)) : 0, T, i0)); }};
}
