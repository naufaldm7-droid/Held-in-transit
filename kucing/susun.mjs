import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2021', write: false, legalComments: 'none' }); const b = f => fs.readFileSync('src/' + f).toString('base64');
const css = fs.readFileSync('src/gaya.css', 'utf8').replace('@JOST@', () => b('jost.woff2')).replace('@ROZAN@', () => b('rozan.woff2')); const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
fs.writeFileSync('index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*GAYA*/', () => css).replace('/*SKRIP*/', () => js)); console.log((fs.statSync('index.html').size / 1024 | 0) + ' KB');
