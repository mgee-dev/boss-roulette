import {readFileSync,writeFileSync,renameSync,unlinkSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {root,readJson,validate,categories} from './validate-database.js';

function slug(name){return name.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function atomic(path,value){
  const dest=join(root,path),temp=dest+'.'+process.pid+'.tmp';
  writeFileSync(temp,JSON.stringify(value,null,2)+'\n',{flag:'wx'});
  try{renameSync(temp,dest);}finally{if(existsSync(temp))unlinkSync(temp);}
}
function main(){
  const [cmd,a,b,c,source,flag]=process.argv.slice(2);
  if(!['game','boss','import'].includes(cmd))throw new Error('Usage:\n  node scripts/add-game.js game "Game name" [ROSTER-URL]\n  node scripts/add-game.js boss GAME-ID "Boss name" CATEGORY SOURCE-URL [--dlc]\n  node scripts/add-game.js import GAME-ID entries.json\nCategories: '+categories.join(', '));
  const games=readJson('data/games.json');
  if(cmd==='game'){
    if(!a?.trim())throw new Error('Provide a game name.');
    const id=slug(a),file='data/bosses/'+id+'.json';
    if(!id||games.some(g=>g.id===id)||existsSync(join(root,file)))throw new Error('Game ID is empty or already exists.');
    const next=[...games,{id,name:a,file,...(b?{sourceUrl:b}:{})}];
    validate(next,new Map([[id,[]]]));mkdirSync(join(root,'assets/bosses',id),{recursive:true});atomic(file,[]);
    try{atomic('data/games.json',next);}catch(e){unlinkSync(join(root,file));throw e;}
    console.log('Added game '+id);return;
  }
  const game=games.find(g=>g.id===a);if(!game)throw new Error('Unknown game ID.');
  const incoming=cmd==='import'?JSON.parse(readFileSync(b,'utf8')):[{name:b,category:c,sourceUrl:source,dlc:flag==='--dlc'}];
  if(!Array.isArray(incoming))throw new Error('Import a JSON array.');
  const additions=incoming.map(entry=>({dlc:false,image:null,imageSource:null,imageVerified:false,attribution:null,...entry,id:entry.id||a+'-'+slug(entry.name),gameId:a}));
  const next=[...readJson(game.file),...additions];validate(games,new Map([[a,next]]));
  for(const row of additions)if(row.image&&!existsSync(join(root,row.image)))throw new Error('Missing local image '+row.image);
  atomic(game.file,next);console.log('Added '+additions.length+' boss entries to '+a);
}
const lock=join(root,'data','.edit.lock');
let locked=false;
try{writeFileSync(lock,String(process.pid),{flag:'wx'});locked=true;main();}
catch(e){console.error(e.message);process.exitCode=1;}
finally{if(locked)unlinkSync(lock);}
