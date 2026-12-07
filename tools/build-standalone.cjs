#!/usr/bin/env node
'use strict';
// Reproducible, dependency-free build of the independently playable HTML.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),manifest=require('../src/manifest.cjs');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
let html=read('index.html');
const replaceExactly=(label,from,to)=>{
 const count=html.split(from).length-1;
 if(count!==1)throw Error(label+' expected exactly once, found '+count);
 html=html.replace(from,to);
};
for(const file of manifest.styles){
 const tag='<link rel="stylesheet" href="./'+file+'">';
 const source=read(file).replace(/<\/style/gi,'<\\/style');
 replaceExactly(file,tag,'<style data-version-source="'+file+'">\n'+source+'\n</style>');
}
for(const file of manifest.scripts){
 const tag='<script src="./'+file+'"></script>';
 const source=read(file).replace(/<\/script/gi,'<\\/script');
 replaceExactly(file,tag,'<script data-version-source="'+file+'">\n'+source+'\n</script>');
}
if(/<script\s+src=|<link\s+rel="stylesheet"/.test(html))throw Error('Unbundled external assets remain');
const out=path.join(root,'versions',(manifest.version||'v2.0')+'.html');
fs.mkdirSync(path.dirname(out),{recursive:true});
if(process.argv.includes('--check')){
 if(!fs.existsSync(out))throw Error('Missing committed snapshot '+out);
 if(fs.readFileSync(out,'utf8')!==html)throw Error('Snapshot outdated; regenerate with node tools/build-standalone.cjs');
 console.log('Snapshot reproducible: '+path.relative(root,out));
}else{
 fs.writeFileSync(out,html,'utf8');
 console.log('Generated '+path.relative(root,out)+' ('+Buffer.byteLength(html)+' bytes)');
}
