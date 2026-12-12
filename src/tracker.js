const $ = id => document.getElementById(id);
function node(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const percent = (amount, total) => total ? (100 * amount / total).toLocaleString(undefined,{maximumFractionDigits:1}) + '%' : '0%';

export function createTracker(db, baseKey, notice) {
  const key = baseKey + ':completions-v1';
  const games = new Map(db.games.map(g => [g.id,g.name]));
  const dateFormat = new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
  function decode(raw) {
    if (raw?.format !== 'boss-roulette-completions' || raw.version !== 1 || !Array.isArray(raw.events))
      throw Error('Choose a Boss Roulette completion backup (version 1).');
    const ledger = new Map();
    for (const event of raw.events) {
      if (!event || !uuid.test(event.instance) || !db.byId.has(event.boss) ||
          typeof event.date !== 'string' || !Number.isFinite(Date.parse(event.date)) || ledger.has(event.instance))
        throw Error('Invalid or duplicate completion in backup.');
      ledger.set(event.instance,{instance:event.instance,boss:event.boss,date:new Date(event.date).toISOString()});
    }
    return ledger;
  }
  const encode = ledger => JSON.stringify({format:'boss-roulette-completions',version:1,events:[...ledger.values()]});
  function read() {
    const stored = localStorage.getItem(key);
    return stored === null ? new Map() : decode(JSON.parse(stored));
  }
  let ledger = new Map();
  const report = msg => { $('trackerStatus').textContent = msg; };
  async function change(edit) {
    try {
      const write = () => {
        const next = read(), result = edit(next);
        localStorage.setItem(key,encode(next));
        ledger = next;
        refresh();
        report(result);
        return result;
      };
      return navigator.locks ? await navigator.locks.request(key,write) : write();
    } catch (e) { report('Progress could not be saved. ' + e.message); return null; }
  }
  function updateButton(card) {
    const done = ledger.has(card.dataset.instance);
    const btn = card.querySelector('.complete');
    btn.disabled = done || !card.dataset.instance;
    btn.textContent = done ? '✓ Completed' : 'Submit Completion';
    if (!card.dataset.instance) btn.title = 'Generate a new encounter to submit a completion for this card.';
    card.classList.toggle('defeated',done);
  }
  function attach(card,boss,instance) {
    card.dataset.instance = instance || '';
    const btn = node('button',undefined,'complete');
    card.append(btn);
    btn.onclick = async () => {
      if (!instance || !card.isConnected) return;
      const result = await change(next => {
        if (next.has(instance)) return 'Already completed.';
        next.set(instance,{instance,boss:boss.id,date:new Date().toISOString()});
        return boss.name + ' completion recorded.';
      });
      notice(result || $('trackerStatus').textContent);
    };
    updateButton(card);
  }
  function counts() {
    const tally = new Map();
    for (const {boss} of ledger.values()) tally.set(boss,(tally.get(boss)||0)+1);
    return tally;
  }
  function stats(tally) {
    const perGame = $('perGame'), totals = $('totals');
    perGame.replaceChildren(); totals.replaceChildren();
    let gamesWon = 0;
    for (const g of db.games) {
      const bosses = db.bosses.filter(b=>b.gameId===g.id);
      const eligible = bosses.filter(b=>b.imageVerified && b.image);
      const beaten = bosses.filter(b=>tally.has(b.id));
      const wins = beaten.reduce((n,b)=>n+tally.get(b.id),0);
      if (wins) gamesWon++;
      const progress = node('progress');
      progress.max = Math.max(eligible.length,1);
      progress.value = eligible.filter(b=>tally.has(b.id)).length;
      progress.setAttribute('aria-label',g.name+' completion progress');
      const row = node('div');
      row.append(node('strong',g.name),node('small',wins+' completions · '+beaten.length+' unique · '+eligible.length+' eligible · '+percent(progress.value,eligible.length)),progress);
      perGame.append(row);
    }
    const leaders = [...tally].sort((a,b)=>b[1]-a[1]);
    const most = leaders.length ? leaders.filter(e=>e[1]===leaders[0][1]).map(([id])=>db.byId.get(id).name).join(', ')+' ×'+leaders[0][1] : '—';
    for (const [label,value] of [['Total bosses defeated',ledger.size],['Unique bosses defeated',tally.size],['Games completed in',gamesWon],['Most defeated boss',most],['Completion progress',percent(tally.size,db.bosses.length)+' of '+db.bosses.length+' bosses']]) {
      const item = node('div');item.append(node('small',label),node('strong',value));totals.append(item);
    }
  }
  function history(tally=counts()) {
    const list = $('winList'), query = $('findWin').value.trim().toLowerCase();
    list.replaceChildren();
    const events = [...ledger.values()].sort((a,b)=>a.date.localeCompare(b.date));
    if ($('winOrder').value==='recent') events.reverse();
    for (const e of events) {
      const b = db.byId.get(e.boss);
      if (!b.name.toLowerCase().includes(query) || ($('winGame').value && b.gameId!==$('winGame').value)) continue;
      const row=node('li'), copy=node('div'), time=node('time',dateFormat.format(new Date(e.date))), undo=node('button','Undo','secondary');
      if (b.imageVerified && b.image) {
        const img=node('img');img.loading='lazy';img.alt=b.name;img.src=b.image;row.append(img);
      }
      time.dateTime=e.date;
      copy.append(node('strong',b.name),node('small',games.get(b.gameId)+' · '+tally.get(b.id)+' defeated'),time);
      undo.setAttribute('aria-label','Undo completion for '+b.name);
      undo.onclick=async()=>{await change(next=>{next.delete(e.instance);return 'Completion undone.';});$('findWin').focus();};
      row.append(copy,undo);list.append(row);
    }
    if (!list.children.length) list.append(node('li',ledger.size?'No matching completions.':'Your completed encounters will appear here.'));
  }
  function refresh() {
    $('wins').textContent=ledger.size;
    document.querySelectorAll('.boss-card').forEach(updateButton);
    if ($('progressPanel').open) stats(counts());
    if ($('historyPanel').open) history();
  }
  function reload() {
    try { ledger=read(); refresh(); }
    catch(e) { report('Saved progress could not be read. '+e.message); }
  }
  for(const g of db.games) $('winGame').add(new Option(g.name,g.id));
  $('progressPanel').ontoggle=refresh;$('historyPanel').ontoggle=refresh;
  $('findWin').oninput=()=>history();$('winGame').onchange=()=>history();$('winOrder').onchange=()=>history();
  $('exportWins').onclick=()=>{
    const url=URL.createObjectURL(new Blob([encode(ledger)],{type:'application/json'}));
    const a=node('a');a.href=url;a.download='boss-roulette-completions.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  $('importWins').onclick=()=>$('backupFile').click();
  $('backupFile').onchange=async e=>{
    const input=e.target,file=input.files[0];if(!file)return;
    try {
      const imported=decode(JSON.parse(await file.text()));
      await change(next=>{
        let added=0;
        for(const [id,event] of imported){
          if(next.has(id)){if(next.get(id).boss!==event.boss)throw Error('Conflicting boss instance in backup.');continue;}
          next.set(id,event);added++;
        }
        return added+' completions imported.';
      });
    } catch(error){report('Import failed. '+error.message);}
    input.value='';
  };
  $('resetWins').onclick=()=>{if(confirm('Delete all completion history and statistics from this browser?')) change(next=>{next.clear();return 'Completion statistics reset.';});};
  window.addEventListener('storage',e=>{if(e.key===key || e.key===null)reload();});
  reload();
  return {attach};
}
