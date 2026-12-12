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
export function draw({pool, count, lineup = [], slots = null, history = [], noRepeat = false}) {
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
  // Uniformly condition the draw on every selected position changing.
  do {
    recycled = sample(old, refill);
    chosen = sample([...sample(fresh,take), ...recycled],size);
  } while (slots && chosen.some((id,i) => id === previous[i]));
  const next = slots ? [...lineup] : [];
  targets.forEach((slot,i) => { next[slot] = chosen[i]; });
  const nextSeen = refill ? new Set(history.filter(id => !unique.includes(id))) : seen;
  for (const id of refill ? recycled : chosen) nextSeen.add(id);
  return {lineup:next, history:[...nextSeen], short:!slots && size < count};
}
