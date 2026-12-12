// Unbiased Fisher–Yates sampling with Web Crypto. No game-level weighting.
function sample(values, count) {
  const result = [...values];
  const word = new Uint32Array(1);
  for (let i = 0; i < count; i++) {
    const remaining = result.length - i;
    const limit = 2 ** 32 - (2 ** 32 % remaining);
    do { crypto.getRandomValues(word); } while (word[0] >= limit);
    const next = i + word[0] % remaining;
    [result[i], result[next]] = [result[next], result[i]];
  }
  return result.slice(0, count);
}
// Select a group and then one member, with unbiased integer sampling at both stages.
function pickGameThenBoss(candidates, gameOf) {
  const groups = new Map();
  for (const id of candidates) {
    const game = gameOf(id);
    if (!groups.has(game)) groups.set(game, []);
    groups.get(game).push(id);
  }
  const [group] = sample(groups.values(), 1);
  return sample(group, 1)[0];
}

function balancedDraw(fresh, old, freshNeeded, size, previous, gameOf) {
  const chosen = [], recycled = [];
  let oldNeeded = size - freshNeeded;
  for (let i = 0; i < size; i++) {
    // Each slot forbids at most its own former boss. With distinct bosses, any
    // remaining set of two or more can be assigned without a self-replacement.
    // For a single remaining slot, reserve a legal boss in the required pool.
    function legal(source, pickingFresh) {
      return source.filter(id => {
        if (id === previous[i]) return false;
        if (size - i !== 2) return true;
        const lastPool = freshNeeded - Number(pickingFresh) ? fresh : old;
        return lastPool.some(last => last !== id && last !== previous[i + 1]);
      });
    }
    let candidates = freshNeeded ? legal(fresh, true) : [];
    const pickingFresh = candidates.length > 0;
    if (!pickingFresh && oldNeeded) candidates = legal(old, false);
    if (!candidates.length) throw new Error('No valid replacement. Select more cards or broaden your filters.');
    const id = pickGameThenBoss(candidates, gameOf);
    chosen.push(id);
    if (pickingFresh) {
      fresh = fresh.filter(candidate => candidate !== id);
      freshNeeded--;
    } else {
      old = old.filter(candidate => candidate !== id);
      recycled.push(id);
      oldNeeded--;
    }
  }
  return {chosen, recycled};
}
export function draw({pool, count, lineup = [], slots = null, history = [], noRepeat = false, balanced = false, gameOf}) {
  const unique = [...new Set(pool)];
  const size = slots ? slots.length : Math.min(count, unique.length);
  if (!size) throw new Error('No eligible bosses. Enable more games or boss categories.');
  const targets = slots || Array.from({length:size}, (_,i) => i);
  const pinned = new Set(slots ? lineup.filter((_,i) => !targets.includes(i)) : []);
  let options = unique.filter(id => !pinned.has(id));
  const previous = slots ? targets.map(i => lineup[i]) : [];
  if (slots && size === 1) options = options.filter(id => id !== previous[0]);
  if (options.length < size) throw new Error('No valid replacement. Select more cards or broaden your filters.');
  const seen = new Set(history);
  const fresh = noRepeat ? options.filter(id => !seen.has(id)) : options;
  const take = Math.min(size, fresh.length);
  const refill = size - take;
  const old = refill ? options.filter(id => seen.has(id)) : [];
  let chosen, recycled;
  if (balanced) {
    ({chosen, recycled} = balancedDraw(fresh, old, take, size, previous, gameOf));
  } else {
    // Uniformly condition the draw on every selected position changing.
    do {
      recycled = sample(old, refill);
      chosen = sample([...sample(fresh,take), ...recycled],size);
    } while (slots && chosen.some((id,i) => id === previous[i]));
  }
  const next = slots ? [...lineup] : [];
  targets.forEach((slot,i) => { next[slot] = chosen[i]; });
  const nextSeen = refill ? new Set(history.filter(id => !unique.includes(id))) : seen;
  for (const id of refill ? recycled : chosen) nextSeen.add(id);
  return {lineup:next, history:[...nextSeen], short:!slots && size < count};
}
