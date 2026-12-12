const paths={
 shuffle:'M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 5-5m3-5c1-2 3-2 4-2h3m-4-4 4 4-4 4',
 library:'M3 4h4v16H3zM10 4v16m3-15 4-1 4 15-4 1z',
 game:'M6 7h12c2 0 3 2 3.5 5.5l.4 3c.4 3-1.7 4.2-3.7 2.5l-2.3-2H8l-2.3 2c-2 1.7-4.1.5-3.7-2.5l.5-3C3 9 4 7 6 7ZM6 11v4m-2-2h4m8-1h.1m2.5 2h.1',
 shield:'m12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Zm-3.5 9 2.3 2.4 4.7-5',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.5 9a2.5 2.5 0 1 1 4 2c-1 .6-1.5 1-1.5 2.4M12 17h.01',
 history:'M3 5v5h5m-5 0a8.5 8.5 0 1 1 .6 7M12 7v5l3 2',chevron:'m6 9 6 6 6-6',
 sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h3m4 0h11M7 4v4m7 2v4m-7 2v4',
 swords:'m3 3 5 1 11 11-3 3L4 7 3 3Zm14 13 4 5m-7-2 6-6M21 3l-5 1-4 4m-3 6-4 4-2-3 4-4M8 16l-5 5m1-8 6 6',
 replace:'M3 7h12l-3-3m3 3-3 3M21 17H9l3-3m-3 3 3 3M4 12v5h2m14-5V7h-2',
 refresh:'M3 10a9 9 0 0 1 15-5l3 3m0-5v5h-5M21 14a9 9 0 0 1-15 5l-3-3m0 5v-5h5',
 search:'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1 5 6 6',x:'m6 6 12 12M18 6 6 18',arrow:'M6 18 18 6M7 6h11v11',expand:'M14 4h6v6m0-6-6 6M10 20H4v-6m0 6 6-6'
};
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="'+paths[name]+'"/></svg>';
export function hydrate(){document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));}
