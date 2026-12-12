const fallback = './assets/interface/boss-placeholder.svg';
const unavailable = new Set();

export function hasVerifiedArtwork(boss) {
  return Boolean(boss.imageVerified && boss.image && !unavailable.has(boss.image));
}

export function artworkUrl(boss) {
  return hasVerifiedArtwork(boss) ? boss.image : fallback;
}

export function showArtwork(img, boss) {
  function showMask() {
    img.onerror = null;
    img.classList.add('mask');
    const tone = Array.from(boss.id).reduce((n,c)=>n+c.charCodeAt(0),0) % 3;
    img.dataset.tone = tone;
    img.alt = 'Placeholder for ' + boss.name + ' artwork';
    img.src = fallback;
  }
  if (artworkUrl(boss) === fallback) return showMask();
  img.alt = boss.name;
  img.onerror = () => { unavailable.add(boss.image); showMask(); };
  img.src = boss.image;
}

export function preloadArtwork(boss) {
  if (artworkUrl(boss) === fallback) return Promise.resolve();
  return new Promise(resolve => {
    const img = new Image();
    const timer = setTimeout(resolve, 2000);
    img.onload = () => { clearTimeout(timer); resolve(); };
    img.onerror = () => { unavailable.add(boss.image); clearTimeout(timer); resolve(); };
    img.src = boss.image;
  });
}
