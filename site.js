'use strict';
const byId=id=>document.getElementById(id);
async function read(path){
  const res=await fetch(path,{cache:'no-cache'});
  if(!res.ok)throw Error(path);
  return res;
}
for(const button of document.querySelectorAll('#choices button')){
  button.addEventListener('click',()=>{
    for(const choice of document.querySelectorAll('#choices button'))choice.setAttribute('aria-pressed',String(choice===button));
    byId('photo').src=button.dataset.photo+'.png';
    byId('photo').alt=button.querySelector('strong').textContent+' dans Vyro Launcher';
  });
}
read('latest.json').then(r=>r.json()).then(data=>{
  if(!/^\d+\.\d+\.\d+$/.test(data.version))throw Error();
  const jar=data.version+'/Sulvania-Launcher.jar';
  byId('jar').href=jar;
  byId('jar').textContent='JAR '+data.version;
  const setup=!!data.installerSha256;
  const file=setup?data.version+'/Vyro-Launcher-Setup-'+data.version+'.exe':jar;
  for(const id of ['download','setup']){
    byId(id).href=file;
    byId(id).download=setup?'Vyro-Launcher-Setup-'+data.version+'.exe':'Vyro-Launcher.jar';
  }
  byId('build').textContent='Version '+data.version+'  ·  '+(setup?'Windows x64  ·  Java inclus  ·  '+(data.installerSize/1048576).toFixed(1).replace('.',',')+' Mo':'JAR  ·  Java 25 requis');
  byId('digest').textContent=(setup?'SHA-256 · Installateur\n'+data.installerSha256+'\n\n':'')+'SHA-256 · JAR\n'+data.sha256;
}).catch(()=>{byId('build').textContent='Version indisponible. Réessaie dans quelques instants.'});
read('config.json').then(r=>r.json()).then(cfg=>{
  if(cfg.maintenance===true){
    byId('maintenance').hidden=false;
    byId('maintenance').textContent=cfg.maintenanceMessage||'Maintenance en cours';
  }
  if(cfg.discord&&new URL(cfg.discord).protocol==='https:'){
    byId('discord').href=cfg.discord;byId('discord').hidden=false;
  }
}).catch(()=>{});
read('actualites.md').then(r=>r.text()).then(md=>{
  const cards=[];
  for(const part of md.split(/^## +/m).slice(1,4)){
    const lines=part.trim().split(/\r?\n/);
    const title=lines.shift();
    const tag=lines[0]?.startsWith('**')?lines.shift().replaceAll('**',''):'Vyro';
    const article=document.createElement('article');
    for(const [type,content] of [['small',tag],['h3',title],['p',lines.join('\n').trim().replace(/^- /gm,'• ')]]){
      const el=document.createElement(type);el.textContent=content;article.append(el);
    }
    cards.push(article);
  }
  if(cards.length)byId('news').replaceChildren(...cards);
}).catch(()=>{});
