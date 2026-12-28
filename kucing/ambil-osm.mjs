// Jalankan sekali di komputer yang bisa membuka internet: node ambil-osm.mjs && node susun.mjs
import fs from 'fs';
const s = fs.readFileSync('src/peta.js', 'utf8'), A = { lat: -7.5617, lon: 110.7965 }, q = eval(s.match(/export const KUERI = (`[^`]+`)/)[1].replace(/ASAL/g, 'A'));
const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'amplop-game/1.0' } }); if (!r.ok) throw new Error('Overpass ' + r.status);
const d = await r.json(); fs.writeFileSync('data/purwosari.osm.json', JSON.stringify(d)); console.log(d.elements.length, 'unsur OpenStreetMap tersimpan. © kontributor OpenStreetMap, ODbL.');
