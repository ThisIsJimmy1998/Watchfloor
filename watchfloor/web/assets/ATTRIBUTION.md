# Visual asset sources

The application serves every asset in this directory locally. It makes no runtime
requests to the sources below. Unless noted, the maps were retrieved on **2026-12-14**.

## Daytime Earth maps

Both maps come from NASA Earth Observatory's December 2004
[Blue Marble Next Generation base map](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/).
They show historical land and ocean colors.

- **Global** — `earth-day.jpg` is the original
  [5400 × 2700 JPEG](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/december/world.200412.3x5400x2700.jpg).
- **Western Pacific** — `earth-pacific.jpg` covers 100°E–142°E and 1°N–34°N.
  We cropped a 10080 × 7920 pixel region from
  [tile D1](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/december/world.200412.3x21600x21600.D1.jpg)
  starting 2400 pixels from the left and 13440 pixels from the top, then
  resampled it to 4032 × 3168 pixels. The original tile's SHA-256 is
  `6499c86513d02077cf309b2b65344af246bb9b2006017a3aecc3e5da4cb0f906`.

## Historical cloud texture

- Local file: `earth-clouds.png` — 4096 × 2048 PNG.
- Download: <https://raw.githubusercontent.com/turban/webgl-earth/master/images/fair_clouds_4k.png>
- Mirror project: <https://github.com/turban/webgl-earth>
- Original mirror filename: `fair_clouds_4k.png`.
- Cloud opacity is encoded in the PNG's alpha channel. The renderer multiplies
  color by alpha when deriving cloud density and shadows.
- This historical background texture is separate from the exercise's seeded,
  fictional weather systems. Neither is a current weather observation or forecast.

## Night lights on the globe

NASA Earth Observatory, [Earth at Night, 2016 Black Marble grayscale maps](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/).
Downloaded on 2026-12-15. Both JPEGs are unmodified global composites.

- `earth-lights.jpg` — [13,500 × 6,750, 3 km](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_3km_gray.jpg).
- `earth-lights-small.jpg` — [3,600 × 1,800, 0.1°](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144897/BlackMarble_2016_01deg_gray.jpg)
  for smaller texture limits or low memory.

The globe and Earth camera sample the same historical light intensities.
The renderer adds color and glow, attenuates lights over water and
blends the night layer with daylight according to the exercise clock.
The maps do not indicate present-day activity or changes in power supply.

## The region: coast, lakes, rivers, places and heights

The coast the sensor pictures draw outside the hand-built scenes, the lakes, the rivers, the positions and sizes of
towns, and the land's height were reduced by `scripts/build_region.py` into `frontend/src/region-data.js` from files
carried unmodified by the npm package `@sundownreel/mcp-geodata` 0.1.0 (fetched on 2026-12-16; none of that
package's code is used):

- [Natural Earth](https://www.naturalearthdata.com/) 5.1.2, 1:10m land, lakes, rivers and lake centerlines, and
  populated places. Public domain. Kept for the theatre only (99 to 146 E, 3 S to 35 N), the coast to 1/1300 of a
  degree, lakes over 8 km², rivers of rank 7 and above, places of 40,000 people and more. Made with Natural Earth.
- Terrain Tiles (Mapzen/Tilezen `joerd`, hosted as AWS Open Data), zoom 4, Terrarium encoding. In this theatre the
  tiles are built from SRTM and GMTED2010, courtesy of the U.S. Geological Survey, and ETOPO1, U.S. National Oceanic
  and Atmospheric Administration (DOC/NOAA/NESDIS/NCEI): public domain, credit asked for. Kept: the land's height on
  a lattice of 0.08 degrees (about nine kilometres, the data's own grain), in eight bits. Not for navigation.

Everything finer is from knowledge of the places and says so in `frontend/src/region.js`: the heights of named
summits, the outline and character of each metropolitan area and its high-rise cores, civil airfields and their
runways, the main expressways and bridges, and what the low country is by place. No building is a model of a real
one. The globe and the map still draw Natural Earth 1:50m (`watchfloor/web/geo.js`), which is also the coast the
exercise's rules read.

## Real terrain, land cover, colour and map features (`geo/`)

Everything under `geo/` was reduced by `scripts/geodata/run.py` and `scripts/geodata/bake.py` from the open sources below, first fetched
on 2026-12-21. `docs/GEODATA.md` says what each file holds, what the reduction changed and how accurate it is. Not for navigation.

- **OpenStreetMap**: runways, taxiways, aprons, roads, railways, piers, breakwaters, coast, water and landmarks.
  © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), Open Database License 1.0. From Geofabrik's and
  OpenStreetMap France's extracts and Overpass; where those gave none, from the base and transportation themes of Overture Maps.
  `frontend/src/yulin-coast.js` is a simplified extract of the same data (coast, piers and breakwaters at Yulin) and stays under the ODbL.
- **Overture Maps**, buildings theme, release 2026-12-16.0: building footprints.
  © OpenStreetMap contributors, [Overture Maps Foundation](https://docs.overturemaps.org/attribution/), Open Database License 1.0. It adds machine-made
  footprints from Google Open Buildings (CC BY 4.0), Microsoft ML Buildings (ODbL) and, in China, the East Asian
  building dataset at [doi:10.5281/zenodo.8174931](https://doi.org/10.5281/zenodo.8174931).
  `buildings.bin`, `roads.bin` and `areas/*.json` are a database derived from these two sources and are offered under the ODbL 1.0.
- **Copernicus DEM GLO-30**: land heights. Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018,
  provided under COPERNICUS by the European Union and ESA; all rights reserved.
- **ETOPO 2022**, 15 arc seconds: the sea floor and the theatre level's heights. NOAA National Centers for Environmental Information, 2022,
  [doi:10.25921/fd45-gt74](https://doi.org/10.25921/fd45-gt74). Public domain.
- **ESA WorldCover** 10 m 2021 v200: land cover. © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021)
  processed by the ESA WorldCover consortium. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Sentinel-2 cloudless, 2016 edition**: colour of the theatre and region levels, and the look the site level is matched to.
  [Sentinel-2 cloudless - https://s2maps.eu](https://s2maps.eu) by [EOX IT Services GmbH](https://eox.at) (Contains modified Copernicus Sentinel data 2016 & 2017).
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Later editions are non-commercial and are not used.
- **Sentinel-2 Level-2A**, clear passes of 2023 to 2026: colour of the site level, and through it the reef beds in
  `frontend/src/reef-charts.js` (traced by `scripts/geodata/reef_charts.py`). Contains modified Copernicus Sentinel data 2023-2026,
  from the [open archive on AWS](https://registry.opendata.aws/sentinel-2-l2a-cogs/).

## The night sky

The stars seen from an aircraft's camera at night, and behind the globe, are the real ones: every star to
magnitude 5.5 (2,851 of them) with its place at J2000, its magnitude and its B−V colour, and the Milky Way's band.
Both were reduced from the data files of [d3-celestial](https://github.com/ofrohn/d3-celestial) 0.7.35
(`data/stars.6.json`, `data/mw.json`; npm package `d3-celestial`, fetched on 2026-12-15) by
`scripts/build_star_catalogue.py` into `frontend/src/star-catalogue-data.js`. None of that project's code is used.

- Stars: XHIP: An Extended Hipparcos Compilation, Anderson E. & Francis C. (2012),
  [VizieR V/137D](http://cdsarc.u-strasbg.fr/viz-bin/Cat?V/137D), as packaged by d3-celestial. Kept: right ascension
  and declination to a fiftieth of a degree, magnitude to a thirty-sixth, B−V to a hundredth; stars fainter than 5.5 dropped.
- Milky Way: [Milky Way Outline Catalog](http://www.skymap.com/milkyway_cat.htm), Jose R. Vieira, as packaged by
  d3-celestial (outlines at five brightnesses). Drawn once into a 480 × 64 picture in galactic coordinates and softened.
- The planets are placed from E. M. Standish's "Keplerian Elements for Approximate Positions of the Major Planets"
  (JPL Solar System Dynamics), and the Moon from the largest terms of the lunar theory as tabulated in J. Meeus,
  *Astronomical Algorithms*. Both are computed in the game; no ephemeris file is bundled.

The stars turn with the exercise's clock (sidereal time, with precession from J2000). They are placed without
proper motion, nutation, aberration or refraction: good to a few hundredths of a degree, which is not a
navigation almanac.

d3-celestial and its data files are distributed under the BSD 3-Clause License:

> Copyright (c) 2015, Olaf Frohn
> All rights reserved.
>
> Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:
>
> 1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
>
> 2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.
>
> 3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.
>
> THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

## Briefing background

- Local file: `earth-night.jpg` — 4096 × 2048 JPEG.
- Download: <https://raw.githubusercontent.com/vasturiano/three-globe/master/example/img/earth-night.jpg>
- Mirror project: <https://github.com/vasturiano/three-globe>
- The historical color composite remains in the briefing backdrop.

## Provenance limits for the mirrored cloud and briefing textures

NASA Blue Marble and Black Marble imagery provide the scientific context for these
widely circulated Earth textures. However, the downloaded mirror files do not
carry a verified item-level attribution, original product identifier, acquisition
date, or complete editing history. The precise upstream raster versions and
per-image license terms have **not been independently verified**. This file records
the exact mirrors and byte fingerprints, rather than assigning an unsupported
NASA product date or asserting that a repository's software license covers its
image files.

NASA's original Blue Marble documentation credits Reto Stöckli and Robert Simmon,
NASA Goddard Space Flight Center, with supporting MODIS, USGS, and DMSP data:
<https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/>.
That credit describes the documented NASA product and should not be treated as a
verified author list for every mirrored raster above.

## Briefing key art

- Local file: `briefing-hero.png`.
- Generated for this project using OpenAI image generation on 2026-12-14.
- Original illustrative key art for the fictional exercise. It is not a satellite
  photograph, recorded military operation, or intelligence product.
- Both briefing interfaces identify it as generated cinematic key art.

## Original procedural artwork

Vehicle silhouettes, satellite models, atmosphere shaders, rain, lightning, wakes,
stars, markers, and collection beams are generated by this project's renderer.
Vehicle size, atmosphere depth and presentation effects are exaggerated for
readability. Satellite positions come from the separately documented SGP4 data;
model geometry is schematic and does not claim a precise spacecraft configuration.

Solar lighting uses the approximate seasonal declination and equation-of-time
method in NOAA's *General Solar Position Calculations*:
<https://gml.noaa.gov/grad/solcalc/solareqns.PDF>.
It is a lighting approximation, not the orbital propagator.

## SHA-256 fingerprints

| Local file | SHA-256 |
| --- | --- |
| `earth-day.jpg` | `3d38a8ecaceb1cdb51ced7f831e9ac18d261950049616feff6892efcae0dcc26` |
| `earth-pacific.jpg` | `f002ad8a1e65777e1bc251db385bbe7b923e13686622baefe207167d69919028` |
| `earth-clouds.png` | `35c46d8b29651a99e482401f33ed752bf4625837435fb3a89bb0032f72b88a3a` |
| `earth-night.jpg` | `355ab23dd1323315b393d7b91dd2d7ee223a1cbaaba2b48dc72ba90d371ced24` |
| `earth-lights.jpg` | `3fbc8aae3529dc1ebfcf3aa9361bd3dfc11d19950a6af6d8ed2df61bd8b0134d` |
| `earth-lights-small.jpg` | `4d2158f59123dadf0696a1cf8909c45018a1de8d0daab40da04122a5aa7f27c6` |
| `briefing-hero.png` | `ed2fb86f8e9afc1a014826610ee681b87f5983c2be8d23ee1b29b4b9c47509b7` |

## Briefing art production prompt

Built-in image generation, saved as `watchfloor/web/assets/briefing-hero.png`.

> Use case: stylized-concept. Asset type: cinematic opening briefing backdrop for the Watchfloor fictional ISR strategy simulation. Create a stunning photorealistic widescreen 16:9 image, preferably 2560x1440 or larger. A God's-eye orbital-to-atmospheric view across the South China Sea at sunrise: physically plausible curved blue Earth horizon in the upper right, immense layered storm clouds breaking above a deep ocean, golden sun rays cutting through haze, an elegantly detailed civilian Earth-observation satellite in the far right foreground, subtle distant vessel wakes in the lower right. Film-grade physically based rendering, realistic materials, immense scale, restrained blue-black and warm ivory/gold grading, crisp detail without game HUD. Composition leaves the left half mostly dark navy ocean/atmosphere negative space for white interface typography. Intense, awe inspiring and sophisticated. No text, no labels, no borders, no logos, no watermarks, no flags, no combat, no explosions. This is fictional key art, not documentary imagery. Return the generated image and its local file path.

Built-in image generation, ship.png

> Cinematic photoreal widescreen 16:9 film still, game briefing backdrop. Duskerial maritime scene. A large orange-hulled civilian container ship under way in the South China Sea, containers in aged rust, sea blue, saffron, crane and detailed bridge. Aerial three-quarter view at sunset. Churning foamy wake, rain squalls in distance. Dramatic typhoon clouds with amber openings. Extremely detailed realistic physically plausible photography. Main focal subject on RIGHT third. Left half very dark navy negative space behind text to be added separately. No text, no logos, no flags, no weapons, no overlays.

Built-in image generation, watch.png

> Cinematic photoreal widescreen 16:9 film still, game briefing backdrop. A fictional maritime operations room high above a civilian shipping port at 4am. Over the shoulder of an adult analyst in navy sweater sitting on far right looking through floor-to-ceiling glass windows streaked with rain, wall of soft out-of-focus screens, storm and orange harbor lights. Teal shadows and orange practicals. Extremely detailed realistic physically plausible photography. Main focal subject on RIGHT third. Left half very dark navy negative space behind text to be added separately. No text, no logos, no flags, no weapons, no overlays.

### Cast portraits
`cast.png` — original synthetic portrait triptych generated with OpenAI ImageGen for the live briefing. These fictional characters do not depict or endorse real agencies. Production prompt follows.

> Create a landscape 3:2 photo triptych. Three separate equal width portrait panels, edge to edge, separated at exactly 1/3 and 2/3, no gutters and NO TYPE or graphics. Each portrait fills a full third. Three different photoreal live-action fictional adults, head and upper chest close up, each face centered in its own panel, both eyes visible, facing us at eye level, intense serious direct eye contact, as if participating in a video briefing. Grounded tense near-future civilian oceanographic command thriller. Left panel: authoritative 48 year old East Asian woman operations director with dark hair pulled back, charcoal high collar technical jacket, warm side lighting, dark navy ship bridge behind her. Center panel: 38 year old Black male flight coordinator with short hair and neat beard, realistic small communications headset with microphone, olive canvas work jacket, rain and orange instrument bokeh behind. Right panel: 32 year old South Asian female weather specialist with wavy loose black hair and navy jumpsuit, rainy blue-grey port window and cyan console reflections. Visibly different, individual faces. Natural pores, true human anatomy, hair detail, thoughtful tense expressions as if about to speak, IMAX cinematography, Rembrandt key light with restrained cyan and amber rim lights, consistent scale, sharp eyes. Frame from crown of head with breathing room to upper chest. No flags, badges, text or stripes across panels. No logos. All three panels full bleed, exact thirds.

### Third speaker
`forecaster.png` — generated with OpenAI ImageGen from a user-supplied Sarah Kerrigan reference from the StarCraft II New Gettysburg cinematic. Fan tribute. The original character belongs to Blizzard Entertainment. The supplied still is not redistributed here.

> Adapt the supplied reference portrait into a new portrait for the third speaker in a cinematic strategy game briefing, as a visual Easter egg. Single subject, vertical portrait in aspect ratio 2:3. Preserve the attached woman's precise likeness as strongly as possible: brow and jaw shape, cheekbones, pale green eyes, strong nose, lips, iconic short side-swept red auburn bangs with hair tied behind the head, same stern determined expression and direct eye contact, and iconic warm honey-gold hazy backlight catching stray hairs. Transform into an extremely realistic live-action still of an adult woman, human skin with fine pores and subtle freckles, slight rain on jacket, naturalistic. Replace all the futuristic armor and equipment with present-day subdued olive-drab military field fatigues with folded cloth collar, textile canvas tactical jacket and plain olive undershirt. Contemporary realistic clothing, no armor, no markings, no glowing parts. Blurred rain-streaked windows of a coastal command room behind, strong golden hour light from behind her left, subtly cool teal fill light on right side of face. Shot from eye level, head centered looking at the camera, straight-on, head and upper chest. Keep whole head in frame. Fill about 75 percent of the frame width with her face, eyes 40 percent down from the top. Cinematic shallow depth of field, 85mm, film grain. No text, no logos, no weapons.


## Gallery artwork

The hangar, fleet gallery, and flyby contain original procedural 3D artwork.
The player supplied the aircraft and vessel references for the silhouettes,
finishes and atmosphere. The source photos and their markings are not bundled.
The models are stylized fictional props. The fleet includes two gray ship
designs and a dark blue workboat with an ivory wheelhouse.

## Daylight cloud panorama

`cloud-deck.png` is an original, AI-generated static sky background for the
hangar. Three.js renders the foreground sculptures, shadows and moving parts.
The export combines those layers in the browser.

> High-altitude daytime blue sky above sunlit cumulus tops, like real aviation photography. Soft distant cloud wall in the lower half with nearer soft clouds along the bottom edges. Keep the middle of the frame open, muted blue and distant for 3D models to be added later. Natural warm-white sunlight from the upper right, deep cool shadows and soft blue haze. Very wide landscape, level horizon. Sky and clouds only. Exclude aircraft, subjects, buildings, land, text, logos, watermarks, objects, birds, borders, sun disc and foreground elements.

## Mission dialogue

The briefing lines are original scripted dialogue for fictional characters, written with each exercise. They are spoken by the browser's own speech synthesis. The briefing uses no voice recordings.

## Airfield radio

The tower, ground and crew dialogue is original scripted game audio. The voices
were synthesized locally using [Kokoro v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
The generator in `scripts/build_radio.py` applies radio filtering and encodes
independent MP3 clips into `frontend/src/radio-bank.mp3`. The corresponding
captions and byte ranges are in `frontend/src/radio-lines.js`. The game uses
only those rendered clips and generates the channel noise during playback.
