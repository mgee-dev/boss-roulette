// Run from the repository root with node scripts/check-probabilities.js.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eligible} from '../src/database.js';
import {draw} from '../src/generator.js';

const read = file => JSON.parse(readFileSync(file));
const games = read('data/games.json');
const bosses = games.flatMap(game => read(game.file));
const rows = eligible(bosses, {excluded:[],dlc:true,mini:true});
const group = new Map(rows.map(b => [b.id,b.gameId]));
const gameOf = id => group.get(id);
const pool = rows.map(b => b.id);
const sizes = new Map();
for (const b of rows) sizes.set(b.gameId,(sizes.get(b.gameId)||0)+1);

function simulate(label, options, candidates, bucket, probability, trials) {
  const counts = new Map(candidates.map(id => [bucket(id),0]));
  for (let i=0; i<trials; i++) {
    const id = draw({...options,gameOf}).lineup[0];
    assert.ok(candidates.includes(id));
    counts.set(bucket(id), counts.get(bucket(id))+1);
  }
  let maxZ=0;
  for (const [key,n] of counts) {
    const p=probability(key);
    maxZ=Math.max(maxZ,Math.abs(n-trials*p)/Math.sqrt(trials*p*(1-p)));
  }
  assert.ok(maxZ<6,label+' exceeded six standard deviations');
  const frequencies=[...counts.values()].map(n=>100*n/trials);
  console.log(label,trials+' draws;',Math.min(...frequencies).toFixed(3)+'% to '+Math.max(...frequencies).toFixed(3)+'%; max deviation '+maxZ.toFixed(2)+' SD');
}
simulate('Standard bosses',{pool,count:1},pool,id=>id,()=>1/pool.length,100000);
simulate('Balanced games',{pool,count:1,balanced:true},pool,gameOf,()=>1/sizes.size,100000);
simulate('Balanced bosses',{pool,count:1,balanced:true},pool,id=>id,id=>1/(sizes.size*sizes.get(gameOf(id))),100000);
const filtered = pool.filter(id=>['cuphead','minecraft'].includes(gameOf(id)));
const lineup = [filtered[0],filtered[1]];
const candidates = filtered.filter(id=>!lineup.includes(id));
simulate('Filtered balanced selective reroll',{pool:filtered,slots:[0],lineup,balanced:true},candidates,gameOf,()=>0.5,100000);
