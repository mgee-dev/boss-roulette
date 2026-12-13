# Boss Roulette

A static, browser-based encounter generator for the 16 games in the registry. The app loads JSON on startup and downloads boss images only when displayed. All artwork, interface assets and fonts ship locally. The browser needs no API key, account, backend, or external image host.

[Database coverage](docs/COVERAGE.md) · [Artwork credits and source links](docs/ATTRIBUTION.md) · [Image quality review](docs/IMAGE-QUALITY.md)

## Run locally

Extract the archive and open a terminal in the directory containing `index.html`.

```sh
python3 -m http.server 3000
```

Open http://localhost:3000/. Serve the folder over HTTP because browsers restrict JSON and module loading from local file URLs. The website itself needs no installation or build step.

## Play

1. Pick a boss count from one to five. The first visit opens with a curated three-boss lineup.
2. Press **Generate Bosses** for a random draw. Each eligible boss has equal probability on a fresh draw. A game with more eligible entries contributes more possibilities.
3. Tick one or more cards and press **Regenerate Selected**. Unchecked cards retain their exact DOM elements, positions and image resources. Successful rerolls clear the selections.
4. **Regenerate All** replaces every displayed position. Each replacement differs from its previous occupant. With very small pools, selected bosses can swap positions.
5. Open **Filters** to search, select or exclude games and choose DLC, minibosses, or main and final bosses. Turn on **Verified artwork only** to skip bosses with placeholder images. Changes apply to the next draw. Current cards stay visible while adjusting filters.
6. Open **Boss database** to search all indexed entries and see image status. Expand any card to inspect its full image and credits.

**Share a challenge.** Choose **Share This Lineup** beside the reroll controls. A challenge URL contains the current one to five boss IDs in order. On a phone the button opens the device share sheet when available. Other browsers copy the URL or show a field for manual copying. Visitors can preview the pictures and dismiss the challenge, or choose **Use this lineup** to replace their lineup. Accepting new cards preserves their filters, roll history and completion totals. Individual completions still require **Submit Completion**.

**No-repeat mode** gives unseen eligible bosses priority. A draw that crosses a cycle boundary consumes the remaining available entries and fills the remaining positions from a new cycle. Current unticked cards and immediate self-replacements stay unavailable. Reset history starts a fresh cycle. Preferences, requested count, history and lineup are stored per site path in local storage. Private browsing or clearing site storage may erase them.

**Small pools.** Generate shows as many distinct bosses as are available and reports a short draw. Empty pools and impossible replacements display an explanation and preserve the previous lineup. Replacement images preload before a lineup is committed. Missing, unverified or unavailable artwork uses a horned-mask placeholder. Every indexed encounter can be rolled, subject to the chosen filters. Adding verified artwork automatically updates cards and completion history.

## Publish on GitHub Pages

1. Copy the contents of this folder into the root of your repository. Keep the directory structure intact.
2. In **Settings → Pages**, choose **Deploy from a branch**. Select the branch and the `/(root)` folder and save.
3. Open the Pages URL supplied by GitHub after deployment. A subdirectory such as `/my-repository/` works because the app uses relative paths.
4. After a data change, run the validators and regenerate the coverage report before committing. A browser refresh reads the new registry and rosters.

The included `.nojekyll` file allows GitHub Pages to serve the project directly. The acceptance suite exercises deployment beneath a repository-style URL prefix.

## Files

| Location | Purpose |
|---|---|
| index.html, src/styles.css | Accessible interface, responsive layouts and reduced-motion styling |
| src/generator.js | Uniform sampling, constrained rerolls and no-repeat cycles |
| src/database.js | Registry loading and eligibility rules |
| src/app.js, src/icons.js | Interaction, persistence, dialogs and interface icons |
| data/games.json | Game names, stable IDs, roster paths, sources and coverage notes |
| data/bosses/ | One JSON array per game |
| assets/bosses/ | Reviewed local boss images grouped by game |
| data/templates/ | Example game and unverified boss records |
| scripts/ | Database editing, validation and report generation |
| tests/ | Generator and end-to-end browser checks |

## Expand the database

### Manual addition

Create `data/bosses/<game-id>.json` containing a JSON array. Copy a game record from `data/templates/game.json` into `data/games.json` and supply the matching ID, name and file path. Put images in `assets/bosses/<game-id>/`. A new boss in an existing game needs just one record and its image. The UI reads the registry and recalculates the filters and statistics automatically.

IDs must be stable lowercase alphanumeric slugs separated by hyphens. Each boss ID begins with its game ID. Keep IDs unchanged when correcting display names so saved lineups can resolve them.

### Command-line editor

Use Node.js 20 or newer. Replace sample values with researched names and real source URLs.

```sh
node scripts/add-game.js game "New Game" "https://example.org/roster"
node scripts/add-game.js boss new-game "Official Boss Name" optional-boss "https://example.org/encounter"
node scripts/add-game.js boss new-game "Expansion Boss Name" main-boss "https://example.org/dlc-encounter" --dlc
node scripts/add-game.js import new-game path/to/prepared-bosses.json
```

The editor generates IDs, validates the proposed database, checks referenced local files, and atomically replaces JSON files. An exclusive edit lock prevents simultaneous CLI writes. New entries start with `imageVerified: false`. The import command accepts an array and generates missing boss IDs. Duplicate names and IDs cause the operation to fail.

### Boss fields

| Field | Meaning |
|---|---|
| id, name, gameId | Stable encounter ID, official display name, registry ID |
| category | main-boss, optional-boss, secret-boss, final-boss, or miniboss |
| dlc | Boolean, including recognized free expansions where applicable |
| sourceUrl | Reference establishing the encounter identity |
| image | Relative local file, or null while awaiting artwork |
| imageVerified | True after a human checks the specific image, boss, game and variant |
| imageSource, creditPage | Original image URL and its identifying source page |
| attribution, rights | Creator or publisher credit and the applicable permission or limited-use basis |
| imageMode | scene for landscapes, art for contained character art, square for uncropped images, pixel for nearest-neighbour sprite rendering |
| originalMedia | Optional upstream video link for a credited frame |
| openingSlot | Optional initial showcase position. Random draws ignore this field. |

For a pending entry, keep the image fields null. For an accepted entry, open the original image, compare encounter-specific features with the linked source, check appropriate usage, save an optimized local copy, add the credit and source fields, and then set the verification flag. Require a named boss reference that confirms the exact encounter and variant. A trailer frame alone is insufficient for verification. Preserve exact variants and original pixel art. Named alternate phases can have separate records when the source supports them. The coverage report explains consolidation choices by game.

## Validation and tests

The website has zero runtime dependencies. Image validation uses Python 3.9+ and Pillow with WebP and AVIF support. A recent Pillow build supports the publisher’s AVIF trailer sheet. Playwright is only needed for the browser suite.

```sh
python3 -m pip install "Pillow>=11.3" playwright
python3 -m playwright install chromium
npm test
npm run validate
node scripts/validate-images.js --online
npm run coverage
python3 tests/browser.py
python3 tests/challenges.py
```

Set `PYTHON` for a different Python executable or `CHROMIUM` for a local Chromium installation.

The database validator checks schema fields, relationships, IDs, categories, duplicate records, local path constraints and source metadata. The image validator decodes all referenced files, checks their encoding against the extension and compares hashes of normalized RGBA pixels. Online mode also fetches and decodes the recorded original image URLs. Resized or substantially edited duplicates may still require visual review. Technical checks cannot establish boss identity or grant copyright permission.

The browser suite uses a temporary copy and exercises 1–5 cards, fixed positions and DOM identity, no immediate identical replacements, deselection, filters, saved state, shortage handling, corrupted artwork, missing JSON, five viewport widths and automatic discovery of newly added data. Temporary fixture games never enter the shipped registry.

## Coverage and use

This edition is a reviewed working catalogue with documented gaps. A roster entry can exist while its specific artwork is pending. The verified count describes reviewed identification images. The source and rights notes distinguish published promotional material, community contributions, publisher usage policies and contextual reference use. Game names and artwork remain the property of their respective owners.

## Completion tracking

Submit Completion records one win for a drawn card. A new draw can earn another win for the same boss. Open Completion statistics for the totals and per-game progress, or Completion history to search and undo a submission. Overall progress uses the full indexed roster. Per-game bars use the playable roster before personal filters. Tracking has no effect on random selection or no-repeat history.

Progress stays in this browser for this site address. Export JSON backs up the completion log. Import JSON merges a backup by instance ID so importing twice counts each win once. Clearing browser storage deletes local progress. Previously saved cards receive draw IDs automatically where their random origin is known. Roll an older opening card again if its completion button is disabled.

Balanced Chance Mode is off by default. Enable it beside No-repeat mode to draw a game uniformly, then a boss uniformly within that game. Each slot uses the games that still have eligible replacements. Filters, pinned cards and no-repeat history apply first. Switching modes affects subsequent draws and persists in this browser. With 16 eligible games the first draw gives each game a 6.25% chance. Run `node scripts/check-probabilities.js` to repeat the sampling checks.
