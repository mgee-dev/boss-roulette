# Release validation

On December 12, 2026, the release was exercised with Chromium against a local HTTP server and a nested repository-style path. The served release contains 16 games, 612 roster entries, and 324 reviewed local boss images. The other 288 entries use the existing placeholder. All 16 games have an eligible entry with default filters.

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

The 14 additions were checked against named publisher galleries, downloadable promotional art, or identifiable frames in official trailers. They cover seven games. The two Cuphead frames show Wally Warbles in his birdhouse and the armored horse in the King’s Leap Knight fight. The Lies of P image shows the Eldest beside the coffin in the Malum District. The later Brotherhood encounter still awaits a match. Each new entry links to its source in the [artwork credits](ATTRIBUTION.md).

All 285 local images decoded successfully, with no identical pixel assets. All recorded source URLs passed the online check. The video check reads the original MP4 header. Visual identification of a trailer frame is a separate manual step. Earlier entries retain their documented attribution and rights notes. The [coverage report](COVERAGE.md) lists the remaining 327 encounters. Safari and Firefox were outside this Chromium test run.

## Balanced Chance Mode

Four batches of 100,000 single-slot draws exercised the production generator on the 612-boss roster. Standard boss frequencies ranged from 0.121% to 0.205% (expected 0.163%). Balanced game frequencies ranged from 6.135% to 6.410% (expected 6.25%). Individual balanced boss frequencies were within 3.39 standard deviations of their game-specific targets. In a selective reroll restricted to Cuphead and Minecraft, the two frequencies were 49.919% and 50.081%. Re-run with `node scripts/check-probabilities.js`.

The browser suite enables the mode, reloads the saved lineup, and exercises generation, selective rerolls, completion tracking, filters and no-repeat. The generator suite also checks fresh-boss priority and pinned positions when replacement choices are limited.


## Ghost of Yōtei artwork review

On December 12, 2026, six campaign portraits were added from the [official PlayStation character gallery](https://www.playstation.com/en-us/games/ghost-of-yotei/characters-and-combat/). Each named section and the visible character label were checked. The combined illustration identifies the Dragon on the left with 龍 and the Spider on the right with 蜘蛛. Separate crops preserve the correct figure for each card.

The game now has seven reviewed images across its 14 entries, including the existing Snow Woman image. Takezo and all six Legends versions remain pending. The PowerPyx Takezo guide identifies the encounter, but its [reuse terms](https://www.powerpyx.com/about/) prohibit unauthorized image reuploads. The official Legends galleries and raid articles were reviewed. The class costume images do not provide confirmed matches for the six boss variants. Trailer retrieval was blocked by HTTP 403. The remaining entries retain their placeholders and unverified status.

The six new local images decoded successfully and have distinct pixels. Their original publisher URLs were checked during the release audit. These image checks establish file integrity. The named source sections and individual artwork were reviewed separately for identity.


### Follow-up on the remaining Ghost of Yōtei images

One additional image was confirmed from the [official Legends gallery](https://www.playstation.com/en-us/games/ghost-of-yotei/legends/). Screenshot 10 shows the giant Oni with his horned mask, skull necklace, flaming halo and oversized ōdachi in a multiplayer arena. This differs from the campaign illustration. Ghost of Yōtei now has eight reviewed images.

Takezo and five Legends variants remain pending. The [Gamepressure Takezo guide](https://www.gamepressure.com/ghost-of-yotei/how-to-find-takezo-the-unrivaled/z711ab2) provides an identifiable fight screenshot, but its page explicitly states that images cannot be copied. The existing PowerPyx restriction also remains relevant. GamingBolt’s Legends coverage was checked and its screenshots duplicate the publisher images already reviewed. Search, gallery, guide and trailer alternatives did not yield confirmed reusable pictures for the remaining five Legends variants. The official trailer could not be downloaded due to HTTP 403. These six entries retain their existing unverified status and placeholders.


## Hades II artwork review

Five images were added on December 12, 2026, bringing Hades II to seven reviewed pictures across eight roster entries. The Sirens image is a cropped frame at 75.3 seconds from Supergiant’s official Early Access Showcase on Steam, showing their Oceanus stage encounter. Polyphemus, Eris, Chronos and Typhon use named game codex assets hosted by the Game Vault community. The named files, file usage and corresponding guardian pages were checked. Typhon’s image depicts his head. Sources and copyright notes appear in the [attribution report](ATTRIBUTION.md). The game assets use the catalogue’s limited noncommercial reference-use rationale. The source metadata supplies no independent commercial artwork licence.

Infernal Cerberus remains unverified. The available red-dog codex portrait shows his normal form. The checked publisher press kit, screenshots and trailers did not provide a confirmed image of the transformed boss form. His card retains its placeholder.

Database schema, local formats and pixel duplication checks passed. The new original source images fetched and decoded successfully.


## Another Crab’s Treasure artwork review

Sixteen pictures were added on December 12, 2026. All 20 current encounter entries for Another Crab’s Treasure now have reviewed local artwork. Pagurus uses Screenshot_12.png from Aggro Crab’s official press kit. The other 15 additions use the publisher’s official Steam achievement illustrations. Each title and defeat description was matched to its roster entry, and each illustration was visually checked. The images for the Bleached King and Camtscha, Reborn depict different forms. The Ceviche Sisters and Consortium illustrations depict the corresponding groups.

The 15 achievement images are 256 × 256 pixels. They are saved as lossless WebP at their native dimensions and displayed with their complete composition. They preserve the original illustrated artwork. All sources, achievement titles and copyright notes are recorded in the database and the [artwork credits](ATTRIBUTION.md).

The browser loaded all 20 pictures across four five-card draws with no-repeat enabled and the verified-only filter checked. The eligible count remained 20 with that filter. The mobile layout passed the width check at 390 pixels. Schema, local decoding and duplicate-pixel validation passed.


## Lies of P artwork review

Eleven images were added on December 12, 2026, bringing Lies of P to 14 reviewed pictures across 32 roster entries. Nine additions are official Steam achievement portraits at their native 240 × 240 resolution. Each portrait, title and kill description was checked against its encounter. These cover Parade Master, King’s Flame Fuoco, Champion Victor, the Green Monster, Corrupted Parade Master, the Brotherhood rematch, Laxasia, Markiona and the Anguished Guardian. Images are locally stored as lossless WebP with the original composition.

Andreus uses a frame at 51.3 seconds from the official release date trailer. Mad Clown Puppet uses a frame at 45.3 seconds from the official launch trailer, cropped around the boss on burning Rosa Isabelle Street. Both were compared with named encounter references. Trailer manifests and timestamps are recorded alongside the original contact-sheet URLs.

Eighteen entries still await suitable verified pictures. The remaining achievement imagery includes weapons, sculptures, a different named Simon Manus phase, and a paired leader portrait whose individual mapping needs confirmation. Public wiki requests failed with HTTP 402, 403 or 502, and the publisher’s press archive returned HTTP 403. The [coverage report](COVERAGE.md) lists the pending encounters.

All 14 local images loaded through the browser’s verified-only pool. The default Lies of P pool contained 32 bosses and the verified-only pool contained 14. Three five-card draws covered all 14 verified entries while exercising no-repeat exhaustion. A 390-pixel viewport passed the page-width check. Database schema, image decoding and duplicate-pixel validation passed. All 14 recorded original artwork source URLs fetched and decoded successfully.

## Black Myth Wukong artwork batch

Ten boss images were added in this batch, bringing Wukong to 12 pictured encounters out of 96. The complete database now has 334 local pictures and 278 pending entries. Three additions use Game Science's official promotional screenshots or Final Trailer. Seven use individually named screenshots credited to Rock Paper Shotgun and Game Science. Each local WebP was visually compared with the named boss reference. The Steam achievement symbols, uncertain prerelease designs and a trailer appearance of the Shen Monkey NPC were excluded.

For this batch, image verification records the boss identity and technical integrity. Reuse permission remains unconfirmed and is explicitly recorded in each entry and the attribution report. Game Science's published terms require prior written consent for displaying game materials. These assets are included following the site owner's instruction to accept unclear permissions.

The database and image validators passed with 334 distinct decoded images and no errors. All ten recorded original image URLs were fetched and decoded. A Chromium generator check covered all twelve pictured Wukong encounters through verified-artwork filtering and no-repeat draws. The 390-pixel mobile layout passed the overflow check.

## Second Black Myth Wukong artwork batch

Twenty more boss screenshots were individually reviewed against their named headings and image captions in Rock Paper Shotgun's boss guide. These cover Chapter 1 through Chapter 3, including the distinct green and desert frog encounters, Red Loong, Black Loong, Cyan Loong, Mother of Stone, Shigandang, Fuban, Kang-Jin Star and Yin Tiger. Each entry retains its exact source URL, source credit, individual identity notes and unconfirmed permission status. Kang-Jin Star uses her human encounter form. The First Prince image shows the large First Prince beside his smaller father.

All twenty original source images were fetched and decoded at 1920 or 2048 pixels wide, then saved locally as optimized WebP assets. Schema and image validation passed with 354 distinct decoded images, 258 pending entries and zero errors. Wukong now has 32 pictured encounters out of 96, leaving 64 pending. A Chromium test covered all 32 pictured encounters through seven five-card no-repeat draws with verified-artwork filtering enabled. Every card image decoded successfully, no placeholder appeared, the pool exhausted correctly, and the 390-pixel mobile layout had no horizontal overflow.

## Tiger Vanguard image correction

The earlier trailer-frame assignment for Tiger Vanguard was incorrect and its verification claim has been withdrawn. The card now uses the screenshot explicitly identified as Tiger Vanguard under heading 17 of Rock Paper Shotgun's boss guide, showing the orange-furred, broad-hatted swordsman at the Crouching Tiger Temple stairs. This was compared separately with heading 25 for Mad Tiger and heading 27 for the Kingdom of Sahali Tiger Vanguard. The corrected entry has a new image filename to refresh cached cards, updated provenance, and no obsolete trailer-frame metadata. Local validators passed with the same 354 distinct images. A Chromium check confirmed that both a restored Tiger Vanguard card and its details view load the corrected image.

## Third Black Myth Wukong artwork batch

Twenty additional screenshots were visually reviewed against explicit boss headings and captions in Rock Paper Shotgun's boss guide. The batch covers Non-White, Lang-Li-Guhh-Lang, Old Ginseng Guai, Green-Capped Martialist, Captain Kalpa-Wave, Non-Void, Monk from the Sea, Non-Pure, Yellowbrow, Second Sister, Elder Amourworm, Centipede Guai, Buddha's Right Hand, Yellow Loong, Baw-Li-Guhh-Baw, The Scorpionlord, Duskveil, Commander Beetle, Hundred-Eyed Daoist Master and Fungiwoman. Each entry records its individual visual identification notes and the precise source heading. All additions use named screenshots. A dark Zhu Bajie candidate and a human-form Violet Spider introduction were skipped in favor of clearer encounters. Attribution and unconfirmed reuse permissions are recorded per entry.

All twenty original source images fetched and decoded at widths of 1920 or 2048 pixels. The local schema and image validators passed with 374 distinct images, 238 pending entries and zero errors. Wukong now has 52 pictured bosses out of 96, leaving 44 pending. The Chromium generator check loaded all 52 pictured encounters through eleven five-card no-repeat draws with verified-artwork filtering enabled. Every card image decoded, the pool exhausted without early repeats, and the 390-pixel mobile layout had no horizontal overflow.

## Remaining Black Myth Wukong artwork

The remaining 44 indexed Wukong encounters received locally optimized screenshots after individual visual review against explicit boss names and captions in Rock Paper Shotgun's guides. The initial Wandering Wight and Non-Able spirit-transformation candidates were replaced with actual combat screenshots from the chapter-specific guides. The Kingdom of Sahali Tiger Vanguard was compared with the separately pictured temple Tiger Vanguard and Mad Tiger. Human Erlang and his enormous beast form, Red Boy and Yaksha King, the frog variants, four cart variants, and the stone bosses retain distinct images and identity notes.

Some source images show a particular form or part of a grouped encounter. Violet Spider uses her elderly human introduction. Man-in-Stone is pictured before combat. The Keeper of Flaming Mountains and Yin-Yang Fish entry shows the Keeper phase. The Four Heavenly Kings picture shows one king, and the Top Takes Bottom / Bottom Takes Top picture shows one shield-bearing member of the duo. These depictions are explicitly documented in the affected entries and image credits. Reuse permissions remain unconfirmed, as recorded for the earlier Wukong batches. No trailer frame was used for this batch.

All 44 original source images fetched and decoded at 2048 pixels wide. Schema and image validation passed with 418 distinct decoded images, 194 pending entries across the other games, and zero errors. Wukong now has pictures for all 96 indexed encounters. This image count does not establish exhaustive roster coverage. The existing challenge-mode and encounter completeness notes remain in the coverage report.

A Chromium generator check loaded all 96 Wukong images through twenty five-card no-repeat draws with verified-artwork filtering enabled. Every card image decoded successfully, no placeholder appeared, the pool exhausted correctly, and the 390-pixel mobile layout had no horizontal overflow.

## Dr Kahl Robot correction

The previously assigned press screenshot was incorrect. It depicted a casino miniboss encounter, and the earlier claim that this file showed Dr Kahl's Robot has been withdrawn. The replacement is GamingBolt's 1280-pixel-wide screenshot explicitly labeled "Cuphead – Dr. Kahl’s Robot". It shows the large gray robot, damaged chest, head cannon and skull bomb in the junkyard while Cuphead flies his plane. These features were cross-checked with TrueAchievements' dedicated "Dr. Kahl's Robot - Junkyard Jive!" guide. The replacement is saved under a new filename and displayed with contain sizing so the robot remains visible. Source attribution and unconfirmed reuse permission are recorded in the entry.

The schema and image validators passed with 418 distinct images and zero errors. A Chromium check confirmed that a restored Dr Kahl Robot card and its detail view both load the corrected junkyard image.

## Remaining Cuphead artwork

The remaining eighteen Cuphead images were individually reviewed against GamingBolt's named sections in Ranking All 40 Cuphead Bosses. They cover Ribby and Croaks, Grim Matchstick, Rumor Honeybottoms, The Devil, the eight remaining casino miniboss entries, The Howling Aces, Angel and Demon, and the four remaining King's Leap chess encounters. Both Ribby and Croaks, all three Tipsy Troop members, Angel and Demon, and the Pawn group are visible in their respective images. Chips Bettigan is correctly identified as the casino-chip stack. Dr Kahl's Robot retains the separately corrected junkyard screenshot.

The Bishop source image has the misleading filename The-Knight.jpg. Its article heading identifies the Bishop and the image was visually checked to show the floating pink mitre-shaped head in the candle-filled altar arena. It is distinct from the armored horse Knight. Each entry records an individual visual identification note and its named source. Reuse permission remains unconfirmed and is documented per entry.

All eighteen original URLs fetched and decoded successfully. Source widths range from 686 to 1600 pixels. Mr Chimes uses the 686-pixel source at native size. The local screenshots preserve their full frame through contain display. The schema and image validators passed with 436 distinct images, 176 pending entries elsewhere and zero errors. All 40 indexed Cuphead encounters now have local pictures.

A Chromium generator check loaded all 40 Cuphead images across eight five-card no-repeat draws with verified-artwork filtering enabled. Every card image decoded, no placeholder appeared, every encounter appeared once, and the 390-pixel mobile layout had no horizontal overflow.

## Root Pack image correction

The former Root Pack asset showed a run-and-gun scene and was incorrectly assigned. Its verification claim has been withdrawn. The replacement is GamingBolt's explicitly named "The Root Pack (Botanic Panic!)" screenshot, cross-checked against TrueAchievements' dedicated Root Pack guide. It depicts Chauncey Chantenay, the carrot phase of the encounter, in the vegetable garden. The other two phases are not shown. The 1280-pixel source was saved as an optimized local WebP under a new filename and uses contain display. Attribution and unconfirmed reuse permission are recorded in the entry.

Schema and image validation passed with 436 distinct images and no errors. A Chromium check confirmed that both a restored Root Pack card and its details view load the corrected carrot-phase screenshot.

## Hades and Takezo artwork batch

Five pictures were added after individual visual review against named boss guides. PC Invasion's dedicated guides identify the Lernaean Bone Hydra, Hades and Charon encounters in Hades, and Infernal Cerberus (the Infernal Beast) in Hades II. The Hades image is a crop of his authentic dialogue portrait during the final encounter. Charon's screenshot shows his purple sweeping oar attack and the named Stygian Boatman health bar. The Hydra screenshot shows the skeletal serpent in the Asphodel lava arena. The Hades II screenshot shows the corrupted Infernal Beast with the named boss health bar, distinct from ordinary Cerberus. Gamepressure's Takezo guide supplies the duel screenshot with the visible Takezo the Unrivalled / Battle Against the Master health bar. Credits and unconfirmed reuse permissions are recorded per entry.

All five source images fetched and decoded, with original widths of 1280 or 1920 pixels. Schema and image validation passed with 441 distinct images, 171 pending entries and zero errors. Hades now has pictures for 8 of 8 indexed encounters, Hades II 8 of 8, and Ghost of Yotei 9 of 14. The five remaining Yotei Legends variants retain their pending status because exact image-to-name identification was not confirmed from the accessible sources. The official raid teaser was inspected but no unlabeled figure was assigned by guesswork.

A Chromium check loaded all 25 pictured encounters across these three games through the normal generator with verified-artwork filtering and no-repeat enabled. This covered all five additions without placeholders or repeated IDs during the cycle. The 390-pixel mobile layout passed the overflow check.

## Legends Snake follow-up

The preceding five-image upload was confirmed live by comparing the public Hades, Hades II and Ghost of Yotei JSON files and all five published image assets with the release files. A further exact Legends match was then found for The Snake. GamesRadar's coverage of the demonic Yotei Six uses the explicit image description "Ghost of Yotei snake demon". The pictured giant has snakes emerging from and wrapping around its body, matching GamingBolt's independently named Snake description. The 2560-pixel source was inspected and saved locally as an optimized WebP. The record includes both references and an unconfirmed reuse-permission note.

Schema and image validation passed with 442 distinct decoded images and zero errors. A Chromium check exercised all 26 pictured encounters across Hades, Hades II and Ghost of Yotei using game filters, verified-artwork filtering and no-repeat mode. This covered the Snake addition and the five preceding additions, with no placeholders or browser errors. The 390-pixel mobile layout passed.

Hades and Hades II each have pictures for all eight indexed encounters. Ghost of Yotei has ten pictures out of fourteen. The Spider, Kitsune, Dragon and Lord Saito Legends variants remain pending. Some official Flickr files require sign-in, the inspected YouTube embed is unavailable, and the accessible raid teaser does not label each of its figures. The unverified variants retain their placeholders.

## User-confirmed Legends references

The user supplied and explicitly identified reference images for The Spider, The Dragon and Lord Saito in Legends. The Spider reference matches the six glowing green eyes, skeletal face, long white hair and curved facial tusks in PlayStation's official Legends screenshot 11. The Dragon reference matches the red-eyed dragon mask, curled whiskers and plated armor at 00:02.5 of Sucker Punch's official raid teaser. The Lord Saito reference matches the horned three-faced figure with the blue-haired side face, long beard, skeletal torso and sword at 00:06.0. The exact variants were confirmed from the user-identified references, with the first-party gallery and teaser supplying the local image files. The teaser's unlabeled figures were not assigned before that identification. Source credits, timestamps, reference notes and unconfirmed reuse permissions are stored per entry.

Schema and image validation passed with 445 distinct decoded images and zero errors. A Chromium check covered all 29 pictured encounters across Hades, Hades II and Ghost of Yotei, including the three additions, through the normal generator with game filters, verified-artwork filtering and no-repeat enabled. The 390-pixel mobile layout passed. Ghost of Yotei now has pictures for 13 of 14 indexed encounters. Kitsune's inline reference is identified, but its image file is unavailable in the workspace and a matching downloadable original remains pending.

## Remaining Lies of P pictures

Eighteen pending entries received individually reviewed local WebP images, completing pictures for all 32 currently indexed Lies of P encounters. Thirteen base-game screenshots come from Gamepressure's dedicated boss guides. Visible boss health bars identify eleven of those encounters. The Atoned and Owl Doctor use their actual pre-fight appearances from the named guides, with Owl Doctor also identified by the dialogue speaker label. Simon Manus specifically uses the Arm of God phase. Nameless Puppet uses a combat screenshot with his named health bar and control threads, rather than the guide's Stargazer menu screenshot.

The Overture additions are Tyrannical Predator, Veronique, Two-faced Overseer, Lumacchio and Arlecchino. Tyrannical Predator and Two-faced Overseer use Steam Community combat screenshots with their exact boss names visible on the health bars. Veronique uses Crizem's explicitly named screenshot of the armored Blue Sheep Stalker in the Coolant Control Room. Lumacchio uses bubblegutsafterlunch's explicitly named screenshot of his gold snail mask and green suit during the shipwreck introduction. These two were cross-checked with GamingBolt's independent Overture boss guide, including the named arenas and mask rewards. Arlecchino uses Deltia's Gaming's explicitly captioned introduction close-up of the armored puppet with red cable-like hair. Generic mammoth and caged-humanoid search results were rejected. No trailer frames were assigned in this batch.

All eighteen original image URLs were freshly retrieved and decoded. Images are saved locally and displayed with contain sizing to preserve their full frames. Individual source pages, screenshot authors, identity references and verification notes are stored in the database. Reuse permission is unconfirmed for the new screenshots and recorded separately from identity verification. The fourteen existing pictured records were left unchanged. This completes pictures for the indexed roster, not a claim of an exhaustive game roster. The coverage report explicitly records the unindexed Premetamorphic Green Hunter and the remaining Overture completeness review.

Database and image validation passed with 16 games, 612 entries, 463 distinct decoded images, 149 pending images elsewhere and zero errors. All six generator tests passed. A dedicated Chromium check loaded all 32 Lies of P images through seven five-card no-repeat draws with game and verified-picture filters enabled, exercised pool exhaustion, and found no placeholders or browser errors. The 390-pixel mobile layout had no horizontal overflow. The full browser acceptance suite also passed generation counts, selective regeneration, unchanged unselected cards, persistence, completion statistics, database back-navigation on desktop and mobile, five viewport sizes, nested GitHub Pages paths, database expansion utilities and failure states.

## Remaining Deltarune and Dark Souls III pictures

The last three Deltarune entries and last Dark Souls III entry now have individually reviewed local pictures. Deltarune's Susie and Lancer image comes from the wiki's original Chapter 1 joint-battle screenshot, explicitly identified in its file description as Kris and Ralsei versus Susie and Lancer. Both bosses and Lancer's bicycle remain visible. Sweet Cap'n Cakes uses the original Chapter 2 Cyber Battle (Solo) screenshot, whose file description identifies the encounter and whose battle text names the band. Sweet, Cap'n and K_K are all visible. Mikes uses the original Chapter 4 multiple-Mike reveal screenshot. Small Mike, Cowboy Hat Mike and Cat Mike are all visible in their disguises, matching the named Mikes article and file description.

The three Deltarune screenshots were cropped to the complete enemy groups without resizing, and saved as lossless WebP with pixel rendering. Original URLs, file-description pages, named encounter references and exact crop coordinates are stored in the entries. These are genuine game screenshots. The source wiki marks the underlying artwork copyrighted and uses it under a fair-use rationale. Independent reuse permission is unconfirmed and is recorded separately from identity verification.

The Dark Souls III screenshot comes from GameSkinny's named arena-unlock guide. Its image alt text and instructions explicitly identify Champion's Gravetender and Gravetender Greatwolf. The giant gray wolf and the hooded, chainmail-clad swordsman with Valorheart are both visible together in the snowy arena. They were compared with their separate named Wikidot reference images. The armored player in the lower-left foreground was not mistaken for the Gravetender. The full screenshot is retained with contain display, and source attribution and unconfirmed reuse permission are recorded.

All four original URLs fetched and decoded successfully. The other 51 pictured records in these two games were left unchanged. All 25 indexed Deltarune encounters and all 30 indexed Dark Souls III encounters now have pictures. These counts describe the indexed roster and do not assert exhaustive future chapter or miniboss coverage.

Schema and image validation passed with 16 games, 612 entries, 467 distinct decoded images, 145 pending entries elsewhere and zero errors. All six generator tests passed. A Chromium check loaded all 55 encounters from these two games through eleven five-card no-repeat draws, using game and verified-picture filters. Every image decoded, every encounter appeared once, and no placeholder appeared. Each of the four additions also opened successfully in the boss details view. Selective regeneration preserved the IDs and DOM nodes of unticked cards, cleared the selected boxes, and replaced both selected bosses. Regenerate All, lineup persistence, and 390-, 768- and 1440-pixel layouts passed without browser errors.

## Twenty Sekiro pictures

Twenty pending Sekiro entries now have individually reviewed local pictures: General Naomori Kawarada, Shinobi Hunter Enshin of Misen, Blazing Bull, General Kuranosuke Matsumoto, Seven Ashina Spears – Shikibu Toshikatsu Yamauchi, Armored Warrior, Mist Noble, O’rin of the Water, Lone Shadow Longswordsman, Ashina Elite – Jinsuke Saze, Genichiro Ashina, Guardian Ape, Headless Ape, Corrupted Monk, Emma the Gentle Blade, Isshin Ashina, Great Shinobi Owl, Demon of Hatred, Isshin the Sword Saint and Divine Dragon.

Eight images come from Gamepressure's named encounter guides. Twelve come from explicitly captioned Steam Community screenshots and were compared with the corresponding named Gamepressure guides. Contributor credits and original image URLs are recorded individually. Several photographs depict introductions or finishing sequences, and the entries identify these appearances. No trailer frames were used. Reuse permission remains unconfirmed and is recorded separately from identity verification.

Variant checks distinguished the living Guardian Ape at the Sunken Valley watering hole from the Headless Ape rematch in Ashina Depths. The latter screenshot visibly awards Memory: Headless Ape. A picture of its brown companion was rejected. The purple Corrupted Monk illusion was distinguished from the existing True Monk entry. The elderly white-robed Shura Isshin was distinguished from the blue-robed Sword Saint in the silvergrass field. Great Shinobi Owl was matched to the Castle Tower Lookout confrontation, rather than Owl (Father) or Inner Father. Shikibu's Moon-view Tower encounter was distinguished from Shume's late-game encounter, and Jinsuke's dojo from Ujinari's encounter. The Divine Dragon card depicts the actual dragon's face during tear extraction. An Old Dragons of the Tree screenshot was rejected. Broad screenshot searches also returned other bosses and player portraits, which were not assigned on the basis of search terms alone.

All twenty original URLs were freshly fetched and decoded. Source widths range from 720 to 1920 pixels. The images are optimized local WebP files using contain display to retain their complete frames. The six previously pictured Sekiro records and all twenty still-pending records were preserved. The display-name typo Seven Achina Spears was corrected to Seven Ashina Spears while retaining its existing ID, preserving completion-history references.

Schema and image validation passed with 16 games, 612 entries, 487 distinct decoded images, 125 pending images elsewhere and zero errors. All six generator tests passed. A Chromium check loaded all 26 pictured Sekiro encounters through six five-card no-repeat draws with game and verified-picture filtering enabled. It exercised pool exhaustion, found no simultaneous duplicates or placeholders, and opened all twenty additions successfully in boss details. Selective regeneration replaced the selected slots, preserved unticked IDs and DOM nodes, and cleared the checkboxes. Regenerate All, lineup persistence and 390-, 768- and 1440-pixel layouts passed without browser errors. The 390-pixel screenshot was visually inspected. Sekiro now has pictures for 26 of its 46 indexed encounters, with twenty still awaiting images.

## Final twenty indexed Sekiro pictures

The remaining twenty Sekiro entries now have individually reviewed local images: the two Long-arm Centipedes, Folding Screen Monkeys, Snake Eyes Shirahagi and Shirafuji, Tokujiro, Lone Shadow Vilehand, Sakura Bull, Okami Leader Shizu, Shichimen Warrior, Lone Shadow Masanaga, terrestrial Headless, Underwater Headless, Shume Masaji Oniwa, Shigekichi, Ujinari Mizuo, Owl (Father), Inner Genichiro, Inner Father and Inner Isshin.

Long-arm Centipede Sen’un uses a Gamepressure combat screenshot with its exact English name visible. The other nineteen use named Steam Community screenshots. Named Gamepressure guides provide independent encounter and arena references for the standard minibosses, and PowerPyx describes Owl (Father) in the Hirata Audience Chamber. Original URLs, contributor credits, identity references and individual visual notes are stored in every changed entry. Reuse permission remains unconfirmed and is documented separately from identity verification. No trailer frames were used.

The Inner variants were checked against their actual in-game health-bar labels. The chosen Genichiro screenshot reads Genichiro Interior, while the other two explicitly read Inner Father and Inner Isshin in English. Owl (Father) uses a different screenshot whose health bar explicitly reads Owl (Father), in the burning Hirata temple. Rooftop Owl photographs returned by broad Father searches were rejected. Shirahagi was matched to the Poison Pool, and Shirafuji to the snowy Sunken Valley. The Centipede leaders were checked against their named temple and Gun Fort encounters. Ujinari’s glowing red eyes and lower room distinguish him from Jinsuke. Shume’s burning Reservoir arena distinguishes him from Shikibu. Underwater Headless uses the submerged Ungo encounter in the Castle pond, while the terrestrial Headless picture depicts Gachiin in the Hidden Forest. The Folding Screen Monkeys card depicts the purple See No Evil monkey; its note explicitly states that the other three members are not visible.

All twenty original URLs were freshly fetched and decoded. Source widths range from 720 to 2560 pixels. Images are optimized local WebP files with contain display preserving the complete source frames. All twenty-six previously pictured Sekiro records were preserved. The two display-name misspellings Long-arm Gentipede were corrected to Long-arm Centipede, retaining their existing IDs so completion-history references remain valid.

Schema and image validation passed with 16 games, 612 entries, 507 distinct decoded images, 105 pending images elsewhere and zero errors. All six generator tests passed. A Chromium check loaded all 46 pictured Sekiro encounters through ten five-card no-repeat draws, with game and verified-picture filters enabled. It exercised pool exhaustion, found no simultaneous duplicates or placeholders, and opened every new entry successfully in boss details. Selective regeneration replaced selected slots while preserving unticked IDs and DOM nodes, then cleared the checkboxes. Regenerate All, lineup persistence and 390-, 768- and 1440-pixel layouts passed without browser errors. The mobile screenshot was visually inspected. All 46 currently indexed Sekiro encounters now have reviewed images. This is an image-coverage statement for the indexed roster, not an assertion that every repeated encounter or location variant has a separate database entry.

## User-supplied Kitsune (Legends) capture

The user supplied IMG_9172 2.jpg as a downloadable file, stated they took the capture, identified it as The Kitsune (Legends), and explicitly requested its publication. The image was visually inspected for the fox-shaped mask, glowing blue eyes, long snout, blade held across the mouth, chains and blue clothing, matching the user's earlier named references. Identity verification relies on this user-identified capture, not an independently labeled publisher image. It is distinct from the campaign Kitsune entry.

The complete 1206 × 505 frame is retained. A metadata-free PNG archive preserves the original decoded pixels with the upload's orientation applied. EXIF metadata was not published. The card uses a 1000 × 419 optimized WebP with contain display. The archive is hosted with the project as the original-image source, and the attribution report credits mgee-dev for the user-supplied capture while retaining Sony's underlying game-art copyright. User authorization is recorded separately from any underlying game-art licence. No AI generation, reconstruction or replacement was used. All thirteen previously pictured Yotei records were preserved.

Database and image validation passed with 16 games, 612 entries, 508 distinct decoded images, 104 pending entries elsewhere and zero errors. A Chromium check loaded all fourteen Yotei encounters through verified-picture filtering and no-repeat generation without placeholders or simultaneous duplicates. The new image loaded in its card and desktop and mobile detail views. The 390-pixel layout had no horizontal overflow or browser errors, and the mobile details screenshot was visually inspected. All fourteen indexed Ghost of Yotei encounters now have reviewed pictures. The remaining 104 pending images belong to Elden Ring.

## Fifty Elden Ring pictures

Fifty previously pending Elden Ring entries now have individually reviewed local WebP images. The batch contains 43 named Gamepressure guide screenshots, six named Steam Community gameplay captures compared with the corresponding encounter guides, and the publisher's official physical Godfrey artwork. Source URLs, credit pages, identity references, rights notes and encounter-specific visual evidence are recorded individually in the database. Reuse permission remains unconfirmed; identity review is not a licence claim. No trailer frames were used.

Wrong-phase, map and reward-only candidates were rejected. Checks distinguish Margit at Stormveil from Morgott in Leyndell, physical Godfrey with Serosh from the existing Golden Shade, armored Maliketh from Beast Clergyman, Rellana from Rennala, Regal Ancestor Spirit from Ancestor Spirit, and Haligtree Loretta from the spectral Royal Knight. Dragon and wyrm health-bar names identify their exact encounters. Godskin Duo shows the Noble foregrounded and Apostle partially behind on the left. Some combat screenshots have distant subjects or spell effects; the Count Ymir frame specifically shows the named boss fight rather than the preceding Jolan fight.

All fifty original image URLs were freshly fetched and decoded. Full frames were optimized without cropping, using contain display. All 44 previously pictured Elden Ring records, every existing roster ID, application source, completion logic and generator settings were preserved. Elden Ring now has 94 reviewed pictures across 148 indexed entries; 54 remain pending. Overall coverage is 558 pictured entries across the existing 612-entry database. These counts describe the indexed roster and do not claim exhaustive encounter coverage.

Database and image validation passed with 16 games, 612 entries, 558 distinct decoded images, 54 pending images and zero errors. All six generator tests passed. A Chromium check served the release under a repository-style subdirectory and loaded all 94 pictured Elden Ring encounters through nineteen five-card draws with Balanced Chance Mode and no-repeat enabled. It exercised pool exhaustion, found no simultaneous duplicates or placeholders, and opened all fifty additions in boss details with successfully decoded images. DLC exclusion and re-inclusion updated the eligible pool correctly. Selective regeneration replaced selected slots, preserved unticked IDs and DOM nodes, and cleared checkboxes. Regenerate All and lineup persistence passed. Layouts at 390, 768 and 1440 pixels had no horizontal overflow or browser errors, and the mobile screenshot was visually inspected.

## Remaining fifty-four Elden Ring pictures

The remaining 54 Elden Ring entries now have individually reviewed local WebP images: 30 from named Gamer Guides encounter pages, 13 from named Japanese GameWith boss guides, eight from Gamepressure encounter guides, and three Steam Community captures. Each changed record stores the original image URL, credit page, identity reference, attribution, rights note and specific visual verification evidence. Reuse permission remains unconfirmed; identity review is not a licence claim. No trailer frames, generated images or search-result thumbnail assets were used.

The Japanese guides resolved sparse DLC entries including Black Knight Garrew, Lamenter and Curseblade Labirith. Garrew’s hammer, greatshield and distinctive tongue attack at Fog Rift Fort distinguish him from twinblade-wielding Edredd in Fort of Reprimand. Labirith’s masked, horned figure and paired ring blades are visible in the Bonny Gaol chamber. Red Bear is the humanoid claw fighter, distinct from the animal Rugalea. The source’s pale outline on several mausoleum opponents is retained without alteration. The Consort Radahn image depicts the encounter’s second phase with Miquella, not Starscourge Radahn.

Variant review rejected an incorrectly assigned Goldmask image on an Onyx Lord guide, a player wearing a beast head, generic DLC database skull icons, the Nokstella Dragonkin Soldier portrait for the generic Dragonkin entry, and an almost invisible Labirith frame. Onyx Lord was matched to the actual in-game health bar even though its image guide retains an older Alabaster heading. Alabaster Lord uses a separately named capture verified at the model/type level, with no claimed location-specific health-bar evidence. Stray Mimic Tear was identified by its Portuguese health bar in the Hidden Path crypt. Some group portraits foreground one participant; individual notes state which members are visible.

All 54 original image URLs were freshly fetched and decoded, then saved as local optimized WebP files with contain display and no additional cropping. All 94 previously pictured Elden Ring records and every roster ID were preserved. Application source and generation/completion logic were unchanged. Elden Ring now has 148 pictures across its 148 indexed entries. Overall image coverage is 612 of the existing 612 entries, with zero pending images. These are indexed-roster image counts, not a claim that every possible official encounter or location variant has a separate database entry.

Schema and image validation passed with 16 games, 612 entries, 612 distinct decoded images, zero pending images and zero errors. All six generator tests passed. A targeted Chromium check served the release under a repository-style subdirectory, loaded all 148 Elden Ring entries through thirty five-card draws with Balanced Chance Mode and no-repeat enabled, and opened every new entry in boss details. There were no simultaneous duplicates, placeholders, image decoding failures or browser errors. No-repeat exhaustion, DLC filtering, selective regeneration preserving unticked IDs and DOM nodes, checkbox clearing, Regenerate All, lineup persistence and 390-, 768- and 1440-pixel layouts passed. The mobile screenshot was visually inspected.

The complete shipped browser acceptance suite also passed: counts one through five, selective rerolls, saved settings and lineups, completion statistics, database navigation restoration on desktop and mobile, five responsive viewports, relative paths under a nested Pages-style directory, adding a game and boss in a temporary copy through the CLI, missing database files, and broken-image fallback/recovery.
