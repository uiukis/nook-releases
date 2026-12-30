// Monta public/preview/index.html: o painel do Nook com as telas, medidas e ícones do app para Mac.
// Fonte: scripts/demo/ (panel.html, panel.css, views.js, panel.js) + o que a página também usa (ícones, marcas e o Nib).
// Mensagens: a página manda nook-demo-command; o painel responde nook-demo-state, com a altura da tela aberta.
import {readFile,writeFile} from 'node:fs/promises';
const read=path=>readFile(new URL(path,import.meta.url),'utf8');
const plain=code=>code.replace(/^import .*$/gm,'').replace(/^export /gm,'');
const [html,css,views,panel,icons,brands,moves,nib]=await Promise.all(['./demo/panel.html','./demo/panel.css','./demo/views.js','./demo/panel.js','../app/nook-icons.js','../app/brand-marks.js','../app/nib-moves.js','../app/nib-draw.js'].map(read));
const script=[
  plain(icons),plain(brands),
  `const {along,plan}=(()=>{${plain(moves)}\nreturn {along,plan}})();`,
  `const startNib=(()=>{${plain(nib)}\nreturn startNib})();`,
  views,panel,
].join('\n');
if(!html.includes('/*CSS*/')||!html.includes('/*SCRIPT*/'))throw Error('Missing css or script marker in the demo page.');
await writeFile(new URL('../public/preview/index.html',import.meta.url),html.replace('/*CSS*/',()=>css).replace('/*SCRIPT*/',()=>script));
