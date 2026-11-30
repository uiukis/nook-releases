// Monta public/preview/index.html: o painel do Nook como o app desenha hoje, falando o mesmo protocolo
// de mensagens que a página já usava (nook-demo-command / nook-demo-state).
// Fonte: scripts/demo/engine.html (estilos e telas) + scripts/demo/embed.js (protocolo).
import {readFile,writeFile} from 'node:fs/promises';
const engine=await readFile(new URL('./demo/engine.html',import.meta.url),'utf8');
const embed=await readFile(new URL('./demo/embed.js',import.meta.url),'utf8');
const out=engine.replace('/*EMBED*/',()=>embed);
if(out===engine)throw Error('Missing embed marker in demo engine.');
await writeFile(new URL('../public/preview/index.html',import.meta.url),out);
