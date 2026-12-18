// Add the review to a copy of a built Arena. No changes to the shipped game.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../../..');
const source=path.resolve(process.argv[2]||path.join(__dirname,'out/match/pieces'));
const dest=path.resolve(process.argv[3]||path.join(__dirname,'out/match/site'));
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(source,'manifest.json')));
const files=new Set();
for(const {id,clips,contact} of require('./fighters')){
  const actor=manifest[id];
  if(actor?.contact!==contact)throw Error('Missing contact for '+id);
  for(const [clip,keys] of Object.entries(clips)){
    if(actor[clip]?.length!==keys.length)throw Error('Missing poses for '+id+' '+clip);
    for(const [i,key] of keys.entries()){
      const file=id+'-'+key+'.webp';
      if(actor[clip][i]?.file!==file)throw Error('Expected '+file+' in '+clip);
      files.add(file);
    }
  }
}
const head=`<meta http-equiv="Content-Security-Policy" content="connect-src 'self' blob: data:; form-action 'none'">
<script>(function(){
  // No persistent save slots, shared game flags or cross-tab messages.
  function memory(){
    const data=Object.create(null);
    return new Proxy(data,{get:(obj,k)=>{
      if(k==='length')return Object.keys(obj).length;
      if(k==='key')return i=>Object.keys(obj)[i]??null;
      if(k==='getItem')return key=>obj[key]??null;
      if(k==='setItem')return (key,val)=>{obj[key]=String(val)};
      if(k==='removeItem')return key=>{delete obj[key]};
      if(k==='clear')return ()=>{for(const key in obj)delete obj[key]};
      return obj[k];
    }});
  }
  Object.defineProperties(window,{
    localStorage:{value:memory()},sessionStorage:{value:memory()},
    indexedDB:{value:undefined},BroadcastChannel:{value:undefined}
  });
  localStorage.setItem('flavius_firstrun','shown');
  localStorage.setItem('flavius_onlauto96','0');
})();</script>`;
const main=fs.readFileSync(path.join(root,'flavius-arena.html'),'utf8')
  .replace(/<link [^>]*https:\/\/fonts\.[^>]+>/g,'')
  .replace('<title>Flavius Rule Arena</title>','<title>Aulus &amp; Cassius · Flavius Rule Arena</title>');
if(!main.includes('<head>')||!main.includes('FLAVIUS_READY'))throw Error('Build Arena first');
const app=main.replace('<head>',()=>'<head>'+head).replace(/<\/body>\s*<\/html>\s*$/i,'');
const scripts=['fighters','match-play','match-render','match-start'].map(n=>'<script>\n'+read(n+'.js')+'\n</script>');
const pieces=path.join(dest,'pieces');
fs.mkdirSync(pieces,{recursive:true});
for(const f of files)fs.copyFileSync(path.join(source,f),path.join(pieces,f));
fs.writeFileSync(path.join(pieces,'manifest.json'),JSON.stringify(manifest));
fs.copyFileSync(path.join(root,'version.json'),path.join(dest,'version.json'));
fs.cpSync(path.join(root,'assets'),path.join(dest,'assets'),{recursive:true});
fs.writeFileSync(path.join(dest,'index.html'),[app,...scripts,'</body></html>'].join('\n'));
console.log(files.size+' strips in '+dest);
