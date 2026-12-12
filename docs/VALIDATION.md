# Release validation

The release was exercised with Chromium against a local HTTP server and a nested repository-style path. The served release contains 16 games, 612 roster entries, and 194 reviewed local boss images. All 16 games have an eligible entry with default filters.

| Check | Result |
|---|---|
| Generate one through five bosses | Passed in the browser and generator suite |
| Single, multiple and all-card regeneration | Passed |
| Existing unselected card DOM and image identity | Passed for selected-position masks in the browser |
| Unique bosses and different replacements | Passed for all 31 nonempty five-card selection masks, including tight pools |
| Checkbox clearing and disabled state | Passed |
| No-repeat exhaustion across a batch boundary | Passed |
| Search, deselect all, game exclusion and main-boss filtering | Passed |
| Combined miniboss, DLC, main-boss and image eligibility rules | Passed |
| Empty pool, short draw and impossible single replacement | Passed |
| Preferences, requested count, history reset and lineup restoration | Passed |
| Desktop, tablet and mobile layouts | Checked at widths of 320, 390, 768, 1024 and 1440 pixels. Five cards fit in a desktop row |
| New game, new boss and dynamic UI discovery | Passed using a temporary repository copy and the shipped CLI |
| Relative URLs under a GitHub Pages-style subdirectory | Passed |
| Missing JSON and undecodable card image | Passed. A missing database file displayed a diagnostic. Missing or undecodable boss art displayed the mask. A newly verified fixture replaced its mask after reload |
| Local file format, pixel-duplicate and schema audits | Passed on the release files |
| Original image URLs | All recorded image originals fetched and validated during the release audit |

Artwork review compared named sources and individual images. Final checks replaced the Mantis Lords illustration with the named character asset and withheld the Judicator Argo and Black Rabbit Brotherhood images because their exact encounter match was uncertain. The technical validator checks image integrity separately.

The Pages-compatible layout was tested locally. Actual GitHub publication, Safari and Firefox remain untested. Source hosts can change after the audit. Runtime rendering uses the packaged files.

## Balanced Chance Mode

Four batches of 100,000 single-slot draws exercised the production generator. On the 194-boss roster, standard-mode boss frequencies ranged from 0.465% to 0.569% (expected 0.515%). Balanced-mode game frequencies ranged from 6.066% to 6.393% (expected 6.25%). Individual balanced boss frequencies were within 2.76 standard deviations of their game-specific targets. In a selective reroll restricted to Cuphead and Minecraft, the two games appeared 49.969% and 50.031% of the time. Re-run with `node scripts/check-probabilities.js`.

The browser suite enables the mode, reloads the saved lineup, and exercises generation, selective rerolls, completion tracking, filters and no-repeat. The generator suite also checks fresh-boss priority and pinned positions when replacement choices are limited.
