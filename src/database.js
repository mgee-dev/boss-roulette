import {hasVerifiedArtwork} from './artwork.js';
async function json(path) {
  try {
    const response = await fetch(path, {cache:'no-store'});
    if (!response.ok) throw new Error('HTTP '+response.status);
    return await response.json();
  } catch (error) { throw new Error('Could not load '+path+' ('+error.message+').'); }
}
export async function loadDatabase() {
  const games=await json('./data/games.json');
  const bosses=(await Promise.all(games.map(game=>json('./'+game.file)))).flat();
  return {games,bosses,byId:new Map(bosses.map(b=>[b.id,b]))};
}
export const labels={'main-boss':'Main boss','optional-boss':'Optional boss','secret-boss':'Secret boss','final-boss':'Final boss',miniboss:'Miniboss'};
export function eligible(bosses,prefs) {
  return bosses.filter(b=>!prefs.excluded.includes(b.gameId) && (!prefs.verifiedOnly || hasVerifiedArtwork(b)) && (prefs.dlc || !b.dlc)
    && (prefs.mini || b.category!=='miniboss')
    && (!prefs.main || ['main-boss','final-boss'].includes(b.category)));
}
