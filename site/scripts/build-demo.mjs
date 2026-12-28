// Monta public/preview/index.html: o painel do Nook como o app desenha hoje, falando o mesmo protocolo
// de mensagens que a página já usava (nook-demo-command / nook-demo-state).
// Fonte: scripts/demo/engine.html (estilos e telas) + scripts/demo/news.js (telas novas) + scripts/demo/embed.js (protocolo).
import {readFile,writeFile} from 'node:fs/promises';
const engine=await readFile(new URL('./demo/engine.html',import.meta.url),'utf8');
const embed=await readFile(new URL('./demo/embed.js',import.meta.url),'utf8');
const news=await readFile(new URL('./demo/news.js',import.meta.url),'utf8');
const brands=(await readFile(new URL('../app/brand-marks.js',import.meta.url),'utf8')).replaceAll('export const','const');
if(!engine.includes('/*EMBED*/')||!engine.includes('/*BRANDS*/'))throw Error('Missing embed or brand marker in demo engine.');
const out=engine.replace('/*BRANDS*/',()=>brands).replace('/*EMBED*/',()=>news+embed);
await writeFile(new URL('../public/preview/index.html',import.meta.url),out);
