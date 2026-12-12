import test from 'node:test';
import assert from 'node:assert/strict';
import {draw} from '../src/generator.js';
import {eligible} from '../src/database.js';
const pool=Array.from({length:18},(_,i)=>'boss-'+i);
test('All counts produce unique eligible bosses',()=>{
  for(let n=1;n<=5;n++)for(let i=0;i<200;i++){
    const r=draw({pool,count:n});assert.equal(r.lineup.length,n);assert.equal(new Set(r.lineup).size,n);assert.ok(r.lineup.every(id=>pool.includes(id)));
  }
});
test('All 31 selection masks preserve unticked slots and replace every ticked slot',()=>{
  const lineup=pool.slice(0,5);
  for(let mask=1;mask<32;mask++){
    const slots=lineup.map((_,i)=>i).filter(i=>mask&(1<<i));
    for(const options of [pool,lineup]){
      if(options===lineup&&slots.length===1){assert.throws(()=>draw({pool:options,slots,lineup}));continue;}
      for(let i=0;i<70;i++){
        const r=draw({pool:options,slots,lineup});assert.equal(new Set(r.lineup).size,5);
        lineup.forEach((id,pos)=>assert.equal(id!==r.lineup[pos],slots.includes(pos)));
      }
    }
  }
});
test('Small pools and impossible replacements are handled explicitly',()=>{
  assert.equal(draw({pool:['a','b'],count:5}).short,true);assert.throws(()=>draw({pool:[],count:1}));
  assert.throws(()=>draw({pool:['a'],lineup:['a'],slots:[0]}));assert.deepEqual(draw({pool:['a','b'],lineup:['a','b'],slots:[0,1]}).lineup,['b','a']);
});
test('No-repeat consumes the pool before starting a new cycle',()=>{
  let history=[],all=[];
  for(let i=0;i<3;i++){
    const r=draw({pool:pool.slice(0,7),count:3,history,noRepeat:true});
    if(i<2)all.push(...r.lineup);else assert.equal(r.lineup.filter(id=>!all.includes(id)).length,1);history=r.history;
  }
  assert.equal(new Set(all).size,6);assert.equal(history.length,2);
});
test('Filters compose and quarantine broken or unverified artwork',()=>{
  const base={image:'a.webp',imageVerified:true,dlc:false,category:'main-boss',gameId:'a'};
  const rows=[{...base,id:'1'},{...base,id:'2',dlc:true},{...base,id:'3',category:'miniboss'},{...base,id:'4',gameId:'b'},{...base,id:'5',imageVerified:false},{...base,id:'6'}];
  assert.deepEqual(eligible(rows,{excluded:['b'],dlc:false,mini:false,main:true},new Set(['6'])).map(b=>b.id),['1']);
});

test('Balanced draws preserve positions, remain distinct and consume fresh bosses first',()=>{
  const gameOf=id=>id===pool[0]?'small':'large';
  for(let size=1;size<=5;size++){
    const lineup=pool.slice(0,size),options=pool.slice(0,size+1);
    for(let mask=1;mask<2**size;mask++){
      const slots=lineup.map((_,i)=>i).filter(i=>mask & (1<<i));
      for(let h=0;h<=options.length;h++){
        const history=options.slice(0,h);
        const next=draw({pool:options,lineup,slots,history,noRepeat:true,balanced:true,gameOf});
        assert.equal(new Set(next.lineup).size,size);
        lineup.forEach((id,i)=>assert.equal(next.lineup[i]!==id,slots.includes(i)));
        const fresh=options.filter(id=>!history.includes(id) && (!lineup.includes(id) || (slots.length>1 && slots.includes(lineup.indexOf(id)))));
        assert.equal(slots.filter(i=>!history.includes(next.lineup[i])).length,Math.min(slots.length,fresh.length));
      }
    }
  }
});
