import * as esbuild from 'esbuild';
import fs from 'fs';
const parts=fs.readdirSync('src').filter(f=>/^\d\d-.*\.js$/.test(f)).sort();
let src=parts.map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n');
if(process.argv.includes('--release'))src=src.replace(/\nif\(\/\[\?&\]debug\/[\s\S]*$/m,m=>'\n'+m.slice(m.indexOf('};')+2));
const r=await esbuild.build({stdin:{contents:src,resolveDir:'.',sourcefile:'jogo.js'},bundle:true,minify:!process.argv.includes('--dev'),format:'iife',write:false,target:'es2020',legalComments:'inline',charset:'utf8'});
const font=(fam,file,w)=>`@font-face{font-family:'${fam}';font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(file).toString('base64')}) format('woff2')}`;
const F='node_modules/@fontsource/';
const css=font('Black Ops One',F+'black-ops-one/files/black-ops-one-latin-400-normal.woff2',400)+[400,600,700].map(w=>font('Chakra Petch',F+`chakra-petch/files/chakra-petch-latin-${w}-normal.woff2`,w)).join('')+fs.readFileSync('src/style.css','utf8');
const icon="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2c3330"/><path fill="#f5cf6a" d="m32 8 6 17h18l-14 11 5 18-15-11-15 11 5-18L8 25h18z"/></svg>');
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const html=`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#07090a">
<meta name="mobile-web-app-capable" content="yes">
<title>Frente de Aço</title>
<link rel="icon" href="${icon}">
<link rel="manifest" href="manifest.webmanifest">
<style>${css}</style>
</head>
<body>
${fs.readFileSync('src/body.html','utf8')}
<script>${js}</script>
</body>
</html>
`;
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',html);
console.log('index.html',(html.length/1024|0)+' KB');
