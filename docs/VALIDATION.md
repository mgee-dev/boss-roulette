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
| Missing JSON and undecodable card image | Passed. A readable diagnostic appeared and the broken image was quarantined |
| Local file format, pixel-duplicate and schema audits | Passed on the release files |
| Original image URLs | All recorded image originals fetched and validated during the release audit |

Artwork review compared named sources and individual images. Final checks replaced the Mantis Lords illustration with the named character asset and withheld the Judicator Argo and Black Rabbit Brotherhood images because their exact encounter match was uncertain. The technical validator checks image integrity separately.

The Pages-compatible layout was tested locally. Actual GitHub publication, Safari and Firefox remain untested. Source hosts can change after the audit. Runtime rendering uses the packaged files.
