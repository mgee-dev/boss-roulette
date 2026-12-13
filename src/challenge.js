// A challenge contains only ordered database IDs. Resolve against today's registry.
export function challengeURL(lineup, href) {
  const url = new URL(href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('lineup', lineup.join(','));
  return url.href;
}

export function readChallenge(search, byId) {
  const values = new URLSearchParams(search).getAll('lineup');
  if (!values.length) return null;
  const ids = values[0].split(',');
  if (values.length !== 1 || ids.length > 5 || ids.some(id => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) {
    return {error: 'This challenge link is invalid. It needs one to five boss IDs.'};
  }
  if (new Set(ids).size !== ids.length) return {error: 'This challenge lists the same boss twice.'};
  if (ids.some(id => !byId.has(id))) return {error: 'A boss in this challenge is unknown or has been removed.'};
  return {ids};
}

export async function shareLineup(url, notice, manualCopy) {
  const mobile = navigator.userAgentData?.mobile || matchMedia('(pointer: coarse)').matches;
  if (mobile && typeof navigator.share === 'function') {
    try {
      await navigator.share({title: 'Boss Roulette challenge', url});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    notice('Link copied.');
  } catch {
    manualCopy(url);
  }
}
