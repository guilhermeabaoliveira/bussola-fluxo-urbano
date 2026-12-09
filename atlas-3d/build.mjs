import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {dirname,extname,resolve} from 'node:path';
await build({entryPoints:['viewer.mjs'],bundle:true,format:'esm',target:['es2022'],outfile:'viewer.bundle.js',sourcemap:false,minify:true,legalComments:'eof'});
const source=await readFile('viewer.mjs','utf8');
const imports=source.match(/^import .*;$/gm).join('\n');
const body=source.replace(/^import .*;$/gm,'');
const offline=await build({stdin:{contents:imports+'\n(async()=>{\n'+body+'\n})();',resolveDir:process.cwd(),sourcefile:'atlas-offline.mjs',loader:'js'},bundle:true,format:'iife',target:['es2022'],write:false,minify:true,legalComments:'eof'});
const data={catalog:JSON.parse(await readFile('catalog.json','utf8')),manifest:JSON.parse(await readFile('scene-manifest.json','utf8')),glbBase64:(await readFile('modelos/bancada-completa.glb')).toString('base64')};
const safe=s=>s.replace(/<\/script/gi,'<\\/script');
let html=await readFile('index.html','utf8');
const brandPng=(await readFile('../colagens-personalizadas/assets/T08-G.png')).toString('base64');
html=html.replace('src="../colagens-personalizadas/assets/T08-G.png"','src="data:image/png;base64,'+brandPng+'"');
html=html.replace(/<button\b[^>]*\bdata-online-only\b[^>]*>[\s\S]*?<\/button>/g,'');
html=html.replace(/<link rel="preload" href="fonts\/[^" ]+"[^>]*>\n?/g,'');
// Keep both stylesheets and their local assets inside the single offline file.
const mime={'.woff2':'font/woff2','.ttf':'font/ttf','.webp':'image/webp'};
for(const reference of html.matchAll(/<link rel="stylesheet" href="([^"?]+)(?:\?[^" ]*)?">/g)){
  const file=reference[1];
  let css=await readFile(file,'utf8');
  const urls=new Set([...css.matchAll(/url\(([^()"'\s]+\.(?:woff2|ttf|webp))\)/g)].map(match=>match[1]));
  for(const url of urls){
    const base64=(await readFile(resolve(dirname(file),url))).toString('base64');
    css=css.replaceAll(`url(${url})`,`url(data:${mime[extname(url)]};base64,${base64})`);
  }
  html=html.replace(reference[0],()=>`<style>${css}</style>`);
}
const inlineScript='<script type="application/json" id="atlas-data">'+safe(JSON.stringify(data))+'</script><script>'+safe(offline.outputFiles[0].text)+'</script>';
html=html.replace(/<script type="module" src="viewer\.bundle\.js(?:\?[^"]*)?"><\/script>/,()=>inlineScript);
await writeFile('atlas-autonomo.html',html);
console.log('viewer.bundle.js pronto: ThreeJS, OrbitControls, GLTFLoader e modelo lógico locais.');
