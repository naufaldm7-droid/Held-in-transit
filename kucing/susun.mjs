import { build } from 'esbuild'; import fs from 'fs';
const osm = fs.existsSync('data/purwosari.osm.json') ? fs.readFileSync('data/purwosari.osm.json', 'utf8') : 'null';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2021', write: false, legalComments: 'none', define: { PETA_OSM: 'globalThis.__PETA' } }); const b = f => fs.readFileSync('src/' + f).toString('base64');
const css = fs.readFileSync('src/gaya.css', 'utf8').replace('@JOST@', () => b('jost.woff2')).replace('@ROZAN@', () => b('rozan.woff2')); const js = (`globalThis.__PETA=${osm};` + r.outputFiles[0].text).replace(/<\/script/g, '<\\/script');
fs.writeFileSync('index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*GAYA*/', () => css).replace('/*SKRIP*/', () => js)); console.log((fs.statSync('index.html').size / 1024 | 0) + ' KB', osm === 'null' ? 'peta cadangan' : 'peta OpenStreetMap');
