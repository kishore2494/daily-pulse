# Focus space media: sources and licences

Every file in this folder comes from a source whose licence allows commercial use in an app
**without attribution**: the Unsplash License, the Pexels License, or Creative Commons 0
(public domain dedication) on Freesound. No credit is required in the app. This file is kept
for provenance only, so anyone can trace each file back to its source page and licence.

All items were retrieved on 2026-12-02. Each item's own page was read and its licence confirmed
(Unsplash items are under the free Unsplash License, not Unsplash+).

Licence links:
- Unsplash License: https://unsplash.com/license
- Pexels License: https://www.pexels.com/license/
- Creative Commons 0 (CC0 1.0): https://creativecommons.org/publicdomain/zero/1.0/

## Background photos (1200×1600 WebP, 3:4 portrait)

| File | Title on source page | Author | Source page | Licence | Retrieved | What was done |
|---|---|---|---|---|---|---|
| library.webp | Wooden chair in historic library | Cécile (@trangtrag) | https://unsplash.com/photos/STGuCAbojjQ | Unsplash License (https://unsplash.com/license) | 2026-12-02 | Full frame (already 3:4) resized to 1200×1600; a small modern white device on the right-hand shelf was cloned out with neighbouring books; WebP q82. |
| cafe.webp | Cozy Evening at a Turkish Cafe | erdem erdag | https://www.pexels.com/photo/cozy-evening-at-a-turkish-cafe-29446768/ | Pexels License (https://www.pexels.com/license/) | 2026-12-02 | Centre crop to 3:4, resized to 1200×1600; WebP q82. |
| city.webp | Blurred Skyscrapers Behind Window at Night | el jusuf (pamanjoe) | https://www.pexels.com/photo/blurred-skyscrapers-behind-window-at-night-19643698/ | Pexels License (https://www.pexels.com/license/) | 2026-12-02 | Centre crop to 3:4, resized to 1200×1600; WebP q82. |
| snow.webp | Brown Wooden House in the Middle of Forest during Night Time | Aleksey Kuprikov | https://www.pexels.com/photo/brown-wooden-house-in-the-middle-of-forest-during-night-time-3551230/ | Pexels License (https://www.pexels.com/license/) | 2026-12-02 | Full frame (already 3:4) resized to 1200×1600; a house number on the trim was cloned out; WebP q82. |
| space.webp | Orion nebula in night sky | Alexander Andrews (@alex_andrews) | https://unsplash.com/photos/fsH1KjbdjE8 | Unsplash License (https://unsplash.com/license) | 2026-12-02 | Centre crop to 3:4, resized to 1200×1600; WebP q82. |
| forest.webp | House in Deep Forest | Nadin Sh | https://www.pexels.com/photo/house-in-deep-forest-18047075/ | Pexels License (https://www.pexels.com/license/) | 2026-12-02 | 3:4 crop (slight zoom, shifted right so the cabin sits nearer the centre), resized to 1200×1600; WebP q82. |
| ocean.webp | Scenic View of a Jetty and Sea at Dusk | Ozan Tabakoğlu | https://www.pexels.com/photo/scenic-view-of-a-jetty-and-sea-at-dusk-19421249/ | Pexels License (https://www.pexels.com/license/) | 2026-12-02 | Lower 3:4 crop (horizon at ~60 % height, jetty at the bottom), resized to 1200×1600; WebP q82. |
| mountain.webp | Mountain refuge illuminated at night under starry sky | Marco Grosso (@marcozzolo90) | https://unsplash.com/photos/mountain-refuge-illuminated-at-night-under-starry-sky-m41uew-oMlU | Unsplash License (https://unsplash.com/license) | 2026-12-02 | 3:4 crop keeping the sky (hut at ~52 % height), resized to 1200×1600; WebP q82. |

`<scene>-t.webp` (150×200, WebP q58) is the scene picker's thumbnail of the same photo, made from
the file above it with `cwebp -resize 150 200`. Same source and licence.

The moving layers on top of each scene (rain on glass, snow, dust, fireflies, stars, embers, city
lights, sparkles) are drawn by Daylog's own code on a canvas: no third-party media.

## Ambient sound loops (AAC-LC .m4a, mono, 44.1 kHz, 48 kb/s, 36.000 s)

Rain, wind, ocean waves, brown noise and pink noise are not files: Daylog makes them in the
browser with Web Audio (`fsNoise` / `fsChain` in app.js). Only these three are recordings.

| File | Title on source page | Author | Source page | Licence | Retrieved | What was done |
|---|---|---|---|---|---|---|
| cafe.m4a | Dutch restaurant busy walla coffee cups indoor Singer Laren april 2026 | hz37 | https://freesound.org/people/hz37/sounds/852103/ | Creative Commons 0 (https://creativecommons.org/publicdomain/zero/1.0/) | 2026-12-02 | From the Freesound HQ preview: 40 Hz high-pass, mono; 39 s clip from 18 s; seamless 36 s loop (first 3 s replaced by an equal-power crossfade of clip[36:39] into clip[0:3]); gain to −20 LUFS integrated; AAC 48 kb/s. |
| birds.m4a | Bird ambience. Coniferous forest dawn chorus. | SamsterBirdies | https://freesound.org/people/SamsterBirdies/sounds/745273/ | Creative Commons 0 (https://creativecommons.org/publicdomain/zero/1.0/) | 2026-12-02 | From the Freesound HQ preview: 120 Hz high-pass, mono; 39 s clip from 34 s; seamless 36 s loop (same crossfade method); gain to −20 LUFS integrated; AAC 48 kb/s. |
| fire.m4a | Crackling fireplace | nielstii | https://freesound.org/people/nielstii/sounds/346321/ | Creative Commons 0 (https://creativecommons.org/publicdomain/zero/1.0/) | 2026-12-02 | From the Freesound HQ preview: 30 Hz high-pass, mono, peak limiter on the crackles (so it can reach −20 LUFS without clipping); 39 s clip from 10 s; seamless 36 s loop (same crossfade method); gain to −20 LUFS integrated (true peak −2 dBTP); AAC 48 kb/s. |
