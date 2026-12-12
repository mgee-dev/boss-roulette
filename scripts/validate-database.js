import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
export const root=fileURLToPath(new URL('../',import.meta.url));
export function readJson(path){return JSON.parse(readFileSync(join(root,path),'utf8'));}
export const categories=['main-boss','optional-boss','secret-boss','final-boss','miniboss'];
const idPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const web=value=>{try{return ['https:','http:'].includes(new URL(value).protocol);}catch{return false;}};
export function validate(games=readJson('data/games.json'),overrides=new Map()){
  const gameIds=new Set(),bossIds=new Set(),issues=[];
  if(!Array.isArray(games))throw new Error('Game registry must be an array.');
  for(const g of games){
    if(!idPattern.test(g.id)||gameIds.has(g.id)||!g.name?.trim()||g.file!=='data/bosses/'+g.id+'.json')issues.push('Invalid or repeated game '+g.id);
    gameIds.add(g.id);if(!idPattern.test(g.id))continue;
    const rows=overrides.get(g.id)??readJson(g.file),names=new Set();
    if(!Array.isArray(rows)){issues.push(g.file+' must contain an array');continue;}
    for(const b of rows){
      if(!b.name?.trim()||names.has(b.name.trim().toLowerCase()))issues.push(b.id+': missing or duplicate name');
      names.add(b.name?.trim().toLowerCase());
      if(!idPattern.test(b.id)||!b.id.startsWith(g.id+'-')||bossIds.has(b.id)||b.gameId!==g.id)issues.push(b.id+': invalid ID or game');
      bossIds.add(b.id);
      if(!categories.includes(b.category)||typeof b.dlc!=='boolean'||typeof b.imageVerified!=='boolean')issues.push(b.id+': invalid classification');
      if(!web(b.sourceUrl))issues.push(b.id+': missing encounter source');
      if(b.image&&(!b.image.startsWith('assets/bosses/'+g.id+'/')||b.image.includes('..')||b.image.includes('\\')))issues.push(b.id+': invalid local asset path');
      if(b.imageVerified&&!(b.image&&web(b.imageSource)&&web(b.creditPage)&&b.attribution?.trim()&&b.rights?.trim()))issues.push(b.id+': verified artwork requires local file, original URL, credit page, attribution and rights note');
    }
  }
  if(issues.length)throw new Error(issues.join('\n'));return {games:gameIds.size,bosses:bossIds.size};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{console.log('Database valid.',validate());}catch(e){console.error(e.message);process.exitCode=1;}
}
