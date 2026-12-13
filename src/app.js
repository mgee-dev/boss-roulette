import {showArtwork,preloadArtwork,hasVerifiedArtwork} from './artwork.js';
import {createTracker} from './tracker.js';
import {challengeURL, readChallenge, shareLineup} from './challenge.js';
import {draw} from './generator.js';
import {loadDatabase,eligible,labels} from './database.js';
import {hydrate,icon} from './icons.js';

const $=id=>document.getElementById(id);
const key='boss-roulette-v1:'+location.pathname.replace(/index\.html$/,'');
const selected=new Set();
const defaults={count:3,excluded:[],dlc:true,mini:true,verifiedOnly:false,main:false,balanced:false,noRepeat:false,lineup:[],history:[]};
let db, names, state, tracker, busy=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,title)=>/^https?:\/\//.test(url||'')?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>':'';
function restore(){
  let saved;try{saved=JSON.parse(localStorage.getItem(key))||{};}catch{saved={};}
  const next={...defaults};
  for(const field of ['dlc','mini','verifiedOnly','main','balanced','noRepeat'])if(typeof saved[field]==='boolean')next[field]=saved[field];
  if(Number.isInteger(saved.count)&&saved.count>=1&&saved.count<=5)next.count=saved.count;
  for(const field of ['excluded','lineup','history']){
    if(Array.isArray(saved[field]))next[field]=[...new Set(saved[field].filter(id=>field==='excluded'?names.has(id):db.byId.has(id)))];
  }
  next.lineup=next.lineup.slice(0,5);
  // Older versions used editorial opening cards. Other saved bosses necessarily came from a draw.
  next.instances=next.lineup.map(id=>saved.instances?.[saved.lineup.indexOf(id)] ||
    (db.byId.get(id).openingSlot ? null : crypto.randomUUID()));
  return next;
}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{/* Storage may be disabled. */}}
const pool=()=>eligible(db.bosses,state).map(b=>b.id);
function stats(){
  const verified=db.bosses.filter(b=>b.imageVerified&&b.image).length;
  const result={Games:db.games.length,Verified:verified,Eligible:pool().length,'Awaiting image':db.bosses.length-verified};
  $('gameTotal').textContent=result.Games;$('verifiedTotal').textContent=verified;$('eligibleTotal').textContent=result.Eligible;
  $('pending').textContent=result['Awaiting image']+' awaiting image verification';return result;
}
function buttons(){
  $('generate').disabled=busy;$('regenAll').disabled=busy||!state.lineup.length;
  $('shareLineup').disabled=busy||!state.lineup.length;
  $('regenSelected').disabled=busy||!selected.size;$('generate').classList.toggle('busy',busy);
  $('cards').setAttribute('aria-busy',String(busy));$('selectionStatus').textContent=selected.size+' selected';
}
function notice(value=''){$('status').textContent=value;}
function makeCard(id,position,animated){
  const b=db.byId.get(id),card=document.createElement('article');
  card.dataset.id=id;card.className='boss-card'+(animated?' enter':'');
  card.innerHTML='<div class="cardimage"><img decoding="async" alt=""><span class="category">'+esc(labels[b.category])+'</span><button class="inspect" aria-label="View '+esc(b.name)+' details">'+icon('expand')+'</button></div><div class="cardinfo"><h3>'+esc(b.name)+'</h3><p class="cardgame">'+icon('game')+esc(names.get(b.gameId))+'</p></div><label class="select-label"><input type="checkbox" aria-label="Select '+esc(b.name)+'">Select boss</label>';
  const im=card.querySelector('img');im.alt=b.name+' from '+names.get(b.gameId);im.className=b.imageMode==='art'?'artwork':(b.imageMode||'scene');
  showArtwork(im,b);card.querySelector('.inspect').onclick=()=>detail(b);
  card.querySelector('input').onchange=e=>{
    if(e.target.checked)selected.add(position);else selected.delete(position);
    card.classList.toggle('checked',e.target.checked);buttons();
  };
  tracker.attach(card, b, state.instances[position]);
  return card;
}
function render(animate=false){
  const host=$('cards');host.querySelector('.empty')?.remove();
  state.lineup.forEach((id,i)=>{
    const old=host.children[i];
    if(old?.dataset.id===id && old.dataset.instance===(state.instances[i] || ''))return;
    const card=makeCard(id,i,animate);
    if(old)old.replaceWith(card);else host.append(card);
  });
  while(host.children.length>state.lineup.length)host.lastElementChild.remove();
  host.dataset.count=state.lineup.length;
  if(!state.lineup.length)host.innerHTML='<p class="empty">Choose your games and generate a lineup.</p>';
  for(const card of host.querySelectorAll('.boss-card')){card.classList.remove('checked');card.querySelector('input').checked=false;}
  selected.clear();buttons();
}
async function roll(slots=null){
  if(busy)return;busy=true;buttons();notice();
  const locked=['countButtons','filterPanel','cards','reset','noRepeat'];
  for(const id of locked)$(id).inert=true;
  try{
    let next;
    do {
      next=draw({pool:pool(),count:state.count,lineup:state.lineup,slots,history:state.history,noRepeat:state.noRepeat,balanced:state.balanced,gameOf:id=>db.byId.get(id).gameId});
      await Promise.all(next.lineup.filter((_,i)=>!slots || slots.includes(i)).map(id=>preloadArtwork(db.byId.get(id))));
      stats();
    } while (state.verifiedOnly && next.lineup.some((id,i)=>
      (!slots || slots.includes(i)) && !hasVerifiedArtwork(db.byId.get(id))));
    state.instances=next.lineup.map((_,i)=>slots && !slots.includes(i)?state.instances[i]:crypto.randomUUID());
    state.lineup=next.lineup;state.history=next.history;save();render(true);
    if(next.short)notice('Only '+state.lineup.length+' eligible. Showing every available boss.');
    $('announcement').textContent='Lineup updated. '+state.lineup.map(id=>db.byId.get(id).name).join(', ')+'.';
  }catch(error){notice(error.message);}finally{busy=false;for(const id of locked)$(id).inert=false;buttons();}
}
function filterPanel(open){
  $('filterPanel').hidden=!open;$('filters').setAttribute('aria-expanded',String(open));
  (open?$('searchGames'):$('filters')).focus();
}
function listGames(){
  const host=$('gameList');host.replaceChildren();const query=$('searchGames').value.trim().toLowerCase();
  for(const g of db.games.filter(g=>g.name.toLowerCase().includes(query))){
    const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=!state.excluded.includes(g.id);
    box.onchange=()=>{state.excluded=state.excluded.filter(id=>id!==g.id);if(!box.checked)state.excluded.push(g.id);save();stats();notice();};
    label.append(box,document.createTextNode(g.name));host.append(label);
  }
  if(!host.children.length)host.textContent='No matching games.';
}
function modal(title,content){
  $('modalTitle').textContent=title;$('modalBody').innerHTML=content;
  if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;
}
function detail(b,returnToDatabase){
  modal(b.name,(returnToDatabase?'<button class="textbtn" id="backDb">← Boss database</button>':'')+
    '<img class="detail-img" alt="">'+(!b.imageVerified?'<p>Awaiting image verification.</p>':'')+
    '<p><strong>'+esc(names.get(b.gameId))+'</strong> · '+esc(labels[b.category])+(b.dlc?' · DLC':'')+'</p>'+
    (b.attribution?'<p class="subtext">'+esc(b.attribution)+'</p>':'')+
    '<div class="sources">'+link(b.sourceUrl,'Encounter source')+link(b.creditPage,'Image credit')+link(b.imageSource,'Original image')+'</div>');
  showArtwork($('modalBody').querySelector('img'),b);
  if(returnToDatabase){
    const back=$('backDb');
    back.onclick=returnToDatabase;
    back.focus({preventScroll:true});
  }
}
function openDatabaseEntry(boss,button){
  const dialog=$('modal'),body=$('modalBody');
  const listView=Array.from(body.childNodes);
  const scrollTop=dialog.scrollTop;
  detail(boss,()=>{
    $('modalTitle').textContent='Boss database';
    body.replaceChildren(...listView);
    dialog.scrollTop=scrollTop;
    button.focus({preventScroll:true});
  });
}
function database(){
  modal('Boss database','<div class="stats">'+Object.entries(stats()).map(([s,v])=>'<div><b>'+v+'</b>'+s+'</div>').join('')+'</div><label class="search">'+icon('search')+'<input type="search" id="bossSearch" placeholder="Search bosses or games" aria-label="Search bosses or games"></label><div id="groups"></div><p class="subtext">Images are credited on each encounter. <a href="./docs/COVERAGE.md" target="_blank" rel="noopener">Coverage report</a></p>');
  function list(){
    const q=$('bossSearch').value.toLowerCase().trim(),host=$('groups');host.replaceChildren();
    for(const g of db.games){
      const entries=db.bosses.filter(b=>b.gameId===g.id&&(b.name+' '+g.name).toLowerCase().includes(q));if(!entries.length)continue;
      const group=document.createElement('details');group.className='dbgame';group.open=Boolean(q);
      group.innerHTML='<summary>'+esc(g.name)+'<small>'+entries.length+' bosses</small></summary><ul></ul>';
      for(const b of entries){
        const row=document.createElement('li'),button=document.createElement('button'),tag=document.createElement('span');button.textContent=b.name;button.onclick=()=>openDatabaseEntry(b,button);
        tag.textContent=b.imageVerified?'Verified':'Awaiting image';row.append(button,tag);group.lastElementChild.append(row);
      }host.append(group);
    }if(!host.children.length)host.textContent='No matching encounters.';
  }
  $('bossSearch').oninput=list;list();
}
function manualCopy(url) {
  modal('Copy challenge link', '<label class="challenge-link">Select and copy this link<input id="challengeURL" type="url" readonly></label>');
  const input = $('challengeURL');
  input.value = url;
  input.focus();
  input.select();
}

function previewChallenge(challenge) {
  const dialog = $('modal');
  function clearChallengeURL() {
    const url = new URL(location.href);
    if (url.searchParams.has('lineup')) {
      url.searchParams.delete('lineup');
      history.replaceState(history.state, '', url);
    }
  }
  dialog.addEventListener('close', () => {
    clearChallengeURL();
    $('generate').focus({preventScroll: true});
  }, {once: true});
  if (challenge.error) {
    modal('Challenge unavailable', '<p>' + esc(challenge.error) + '</p>');
    return;
  }

  modal('Shared challenge', '<p>Use this lineup to play these bosses in order.</p><ol class="challenge-list"></ol><button class="primary" id="useLineup">Use this lineup</button>');
  const list = dialog.querySelector('.challenge-list');
  for (const id of challenge.ids) {
    const boss = db.byId.get(id);
    const row = document.createElement('li');
    const image = document.createElement('img');
    if (boss.imageMode === 'pixel') image.className = 'pixel';
    showArtwork(image, boss);
    const copy = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = boss.name;
    const game = document.createElement('small');
    game.textContent = names.get(boss.gameId);
    copy.append(name, game);
    row.append(image, copy);
    list.append(row);
  }

  $('useLineup').onclick = () => {
    state.lineup = [...challenge.ids];
    state.instances = state.lineup.map(() => crypto.randomUUID());
    state.count = state.lineup.length;
    for (const button of $('countButtons').children) {
      button.setAttribute('aria-pressed', String(Number(button.textContent) === state.count));
    }
    save();
    render();
    clearChallengeURL();
    dialog.close();
    notice('Challenge lineup ready.');
  };
}

function setup(){
  for(let i=1;i<=5;i++){
    const button=document.createElement('button');button.textContent=i;button.setAttribute('aria-label',i+' '+(i===1?'boss':'bosses'));button.setAttribute('aria-pressed',String(i===state.count));
    button.onclick=()=>{state.count=i;for(const el of $('countButtons').children)el.setAttribute('aria-pressed',String(el===button));save();};$('countButtons').append(button);
  }
  for(const [prop,id] of [['balanced','balanced'],['noRepeat','noRepeat'],['dlc','includeDlc'],['mini','includeMini'],['main','mainOnly'],['verifiedOnly','verifiedOnly']]){
    $(id).checked=state[prop];$(id).onchange=()=>{state[prop]=$(id).checked;stats();save();notice();};
  }
  $('filters').onclick=()=>filterPanel($('filterPanel').hidden);$('closeFilters').onclick=()=>filterPanel(false);$('searchGames').oninput=listGames;
  for(const [id,arr] of [['selectGames',[]],['clearGames',db.games.map(g=>g.id)]])$(id).onclick=()=>{state.excluded=[...arr];listGames();save();stats();notice();};
  $('generate').onclick=()=>roll();$('regenSelected').onclick=()=>roll([...selected].sort((a,b)=>a-b));$('regenAll').onclick=()=>roll(state.lineup.map((_,i)=>i));
  $('shareLineup').onclick = () => shareLineup(challengeURL(state.lineup, location.href), notice, manualCopy);
  $('reset').onclick=()=>{state.history=[];save();notice('Generation history cleared.');};
  $('navDb').onclick=database;$('credits').onclick=database;$('navGen').onclick=()=>$('countButtons').querySelector('[aria-pressed=true]').focus();listGames();stats();
}
hydrate();$('closeModal').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('modal').close();}};
$('help').onclick=()=>modal('How to use','<ol><li>Choose one to five bosses. Open <strong>Filters</strong> to choose games, DLC, and boss categories.</li><li>Press <strong>Generate Bosses</strong> to draw a random lineup.</li><li>Tick the bosses you want to replace, then press <strong>Regenerate Selected</strong>. Your other cards stay in place.</li><li>Enable <strong>No-repeat mode</strong> to cycle through eligible bosses. Reset history to begin a fresh cycle.</li></ol><p>Filter changes apply to the next draw. This browser saves your preferences and lineup.</p>');
try{
  db=await loadDatabase();names=new Map(db.games.map(g=>[g.id,g.name]));state=restore();
  const challenge = readChallenge(location.search, db.byId);
  if(!challenge && !state.lineup.length && pool().length){
    state.lineup=draw({pool:pool(),count:state.count,history:state.history,noRepeat:state.noRepeat,balanced:state.balanced,gameOf:id=>db.byId.get(id).gameId}).lineup;
    state.instances=state.lineup.map(()=>crypto.randomUUID());
    state.history=[...new Set([...state.history,...state.lineup])];
  }
  if (!challenge) save();
  tracker=createTracker(db,key,notice);
  if(state.instances.some(id=>!id)) notice('Roll your saved opening cards to start tracking their completions.');
  setup();render();
  if (challenge) previewChallenge(challenge);
}catch(error){$('cards').setAttribute('aria-busy','false');$('generate').disabled=true;$('filters').disabled=true;notice(error.message+' Check the data files and reload the page over HTTP.');}
