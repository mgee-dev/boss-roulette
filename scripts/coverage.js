import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {readJson,root} from './validate-database.js';
const games=readJson('data/games.json');
let total=0,verified=0;
const table=[],details=[],credits=[];
for(const game of games){
  const rows=readJson(game.file),ready=rows.filter(b=>b.imageVerified&&b.image),pending=rows.filter(b=>!b.imageVerified);
  total+=rows.length;verified+=ready.length;
  table.push('| '+[game.name,rows.length,ready.length,pending.length].join(' | ')+' |');
  details.push('## '+game.name+'\n\n'+(game.coverageNotes||'Completeness review pending.')+
    (game.sourceUrl?' [Roster source]('+game.sourceUrl+')':'')+'\n\n'+(pending.length?'**Awaiting an image**\n\n'+pending.map(b=>b.name).join(' · '):'All indexed encounters have local, reviewed images.'));
  credits.push('## '+game.name+'\n\n'+ready.map(b=>'- **'+b.name+'** — '+b.attribution+'. '+b.rights+' [Credit page]('+b.creditPage+') · [Original]('+b.imageSource+')'+(b.originalMedia?' · [Original trailer]('+b.originalMedia+')':'')).join('\n'));
}
writeFileSync(join(root,'docs/COVERAGE.md'),'# Database coverage\n\n'+games.length+' games, '+total+' encounter entries, '+verified+' entries with reviewed local artwork and '+(total-verified)+' awaiting images. Counts describe this edition. Main and final categories include major route bosses across branching games.\n\n| Game | Indexed | Verified image | Awaiting image |\n|---|---:|---:|---:|\n'+table.join('\n')+'\n\n'+details.join('\n\n')+'\n');
writeFileSync(join(root,'docs/ATTRIBUTION.md'),'# Artwork and attribution\n\nEach entry identifies the original publisher or contributing reference site and the source used to match the encounter. Images are locally resized or transcoded to WebP. Pixel art uses a lossless still frame. The Hecate illustration is a frame from the official reveal trailer at 01:03. Its image-source link opens the publisher’s trailer contact sheet.\n\nThe interactive catalogue uses reduced images for noncommercial identification. Copyright remains with the respective creators and publishers. Some uses rely on a limited reference-use rationale. This package grants no independent commercial artwork license.\n\n## Site artwork\n\nDark Souls III header artwork © FromSoftware and Bandai Namco. The site applies a CSS overlay and colour treatment. [Publisher page](https://en.bandainamcoent.eu/dark-souls/dark-souls-iii) · [Original banner](https://p325k7wa.twic.pics/high/dark-souls/dark-souls-3/00-page-setup/ds3_banner.jpg)\n\nBarlow Condensed and DM Sans use the SIL Open Font License. License texts accompany the font files in assets/fonts.\n\n## Community contributions\n\nDark Souls III Wikidot and Hollow Knight Wiki generally license contributor material under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Undertale Wiki and Deltarune Wiki generally use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Minecraft Wiki generally uses [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/). These terms apply to contributions covered by each wiki’s license. Underlying commercial game art retains its own rights.\n\n'+credits.join('\n\n')+'\n');
console.log('Coverage and attribution reports updated.');
