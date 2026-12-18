// An island crossing a scenery boundary has two outlines. Only the part
// on the near side is meshed here. Both water charts read past the join,
// using the same chain of points where coast runs into the next district.
import {curved, land, reef} from './target-ground.js';
import {hash} from './target-works.js';
import {parcels} from './airfield-parcels.js';
import {housing} from './airfield-district.js';
import {avenue, strand, ward, roadside} from './airfield-villages.js';
import {publicCourts} from './airfield-courts.js';

// The northern limestone shelf opens onto the narrow part of the island.
// The long offshore slope gives way to pockets of shallower coral and sand.
export function northCoast(g) {
  const beach = strand([
    [-15340, 5570], [-15020, 5630], [-14390, 5510], [-13560, 5130], [-13180, 4520], [-12140, 3960],
    [-11270, 3330], [-10400, 3080], [-9860, 2180], [-9760, 1340], [-9510, 670], [-9490, -460],
    [-9180, -2080], [-9020, -3110], [-8990, -4600], [-8640, -5630], [-8220, -6450], [-8100, -7270],
    [-7800, -7680], [-7360, -7590], [-6670, -7200], [-5650, -6120], [-5100, -5940], [-4390, -5130],
    [-3890, -4730], [-3300, -4140], [-2300, -3650], [-900, -3240], [440, -3070], [1560, -3070],
    [2370, -2700], [3090, -1760], [3980, -1290], [4160, -1020], [3980, -400], [3880, 760],
    [3480, 1570], [3550, 2450], [3090, 3130], [2870, 4400], [2570, 5360], [2140, 5650],
    [1090, 6050], [50, 6300], [-960, 6790], [-1390, 7370], [-2350, 7810], [-2980, 8400],
    [-4060, 8620], [-4950, 9530], [-5830, 9740], [-7040, 10630], [-7940, 10710], [-9180, 11400],
    [-10140, 11980],
  ]);
  const coast = [...beach, [beach[0][0], beach.at(-1)[1]]];
  const chartPoints = [...beach,
    [-10720, 12600], [-12000, 13600], [-12290, 14300], [-13410, 15500], [-14020, 17800],
    [-14750, 23300], [-14970, 28150], [-16400, 31400], [-19000, 34000], [-22900, 34300],
    [-24900, 32200], [-26300, 29300], [-27180, 26200], [-28810, 21700], [-27390, 16600],
    [-28800, 13140], [-27810, 11900], [-25500, 11680], [-22480, 10200], [-21480, 9230],
    [-19100, 8050], [-18460, 7310], [-17830, 6670], [-16760, 6030]];
  land(g, coast, {h: 3, color: 0x5d7050, kind: 'scrub', edge: 'beach', mainland: true, chartPoints});
  function coral(points, width, depth, amount) {
    reef(g, curved(points, 136), width, {depth, coral: amount});
  }
  coral([[-13760, 4950], [-14650, 5340], [-15320, 5480], [-15620, 5590], [-15830, 5960]], 672, 3.2, .66);
  coral([[-14940, 5260], [-15430, 5290], [-15740, 5530], [-16070, 6060]], 240, 1.42, .96);
  coral([[-11080, 3230], [-12400, 3920], [-13140, 4460], [-13700, 4870]], 480, 6.8, .35);
  coral([[-10140, 2480], [-9690, 1090], [-9510, 460], [-9480, -760]], 455, 4.2, .62);
  coral([[-9030, -2540], [-9090, -3890], [-8920, -4970], [-8610, -5720]], 494, 6.4, .54);
  coral([[-8590, -6310], [-8150, -7150], [-7800, -7770], [-7200, -7610], [-6520, -7000]], 440, 2.1, .95);
  coral([[-6000, -6530], [-5080, -5900], [-4530, -5370], [-3800, -4560]], 680, 5.2, .72);
  coral([[-4290, -4850], [-3130, -4160], [-1940, -3670], [-500, -3330], [930, -3280], [2110, -3080]], 810, 4.3, .64);
  coral([[-3500, -4330], [-2220, -3940], [-770, -3520], [310, -3430]], 323, 1.4, .96);
  coral([[1490, -3050], [2430, -2810], [3160, -1930], [4010, -1280], [4120, -490]], 435, 5.1, .63);
  coral([[4000, -650], [3960, 690], [3550, 1770], [3460, 2510]], 500, 3.8, .88);
  coral([[2750, 4290], [2500, 5550], [1400, 6110], [-260, 6380]], 512, 3.4, .56);
  coral([[-1860, 7660], [-3030, 8420], [-3830, 8660], [-4450, 8990]], 362, 5.3, .9);
  coral([[-5960, 9900], [-6950, 10630], [-7990, 10770], [-8950, 11460]], 460, 4.8, .46);
  return coast;
}

/** Patches of taller woodland interrupt the horizon between the upper
 * villages. Narrow stands alternate with clearings on a much larger scale
 * than the individual crowns. Keep any mown plots, streets and houses. */
export function plateauGroves(high, keep) {
  const lots = housing(high), fallow = parcels();
  for (const [a, b, width, , kind] of lots.ways) if (kind < 0) fallow.street(a, b, width);
  function plant(a, b, r) {
    if (!keep(a, b, r) || lots.wards.some(inside => inside(a, b)) || high.taken(a, b, r)
        || !lots.plots.planting(a, b, .76 * r) || !fallow.planting(a, b, .45 * r)) return;
    lots.trees.push([a, b, r]);
  }
  for (let i = -71; i <= 22; i++) for (let j = -44; j <= 52; j++) {
    const key = i * 257 + j, h = n => hash(key, n);
    const x = 158 * (i + h(1)), z = 158 * (j + h(2));
    const shade = Math.sin(x * .009 + z * .006 + 2 * Math.sin(z * .004))
      + Math.sin(z * .022 - x * .013) * .4 + Math.cos(x * .005 - z * .008) * .7;
    if (h(3) > .53 + shade * .28 || !keep(x, z, 0)) continue;
    const bearing = .82 + 1.64 * h(4), u = Math.cos(bearing), v = Math.sin(bearing);
    const count = 3 + Math.floor(h(5) * 8), length = 32 + 51 * h(6);
    for (let n = 0; n < count; n++) {
      const along = (h(3 * n + 8) * 2 - 1) * length;
      const across = (h(3 * n + 9) - .5) * 43 + 13 * Math.sin(along / 28);
      const a = x + u * along - v * across, b = z + v * along + u * across;
      const r = 2.2 + (9.9 - 5 * Math.abs(along / length)) * h(3 * n + 10);
      plant(a, b, r);
    }
  }
  // Thicker, sinuous belts crossing the older stands. Follow the
  // contours of a broad shallow dip, with brush on its shoulders.
  const dip = (x,z) => Math.sin(x*.005-z*.002) + .73*Math.cos(x*.004+z*.009)
    + .26*Math.cos(x*.016-z*.011);
  for (let i=-117; i<=37; i++) for (let j=-71; j<=85; j++) {
    const seed = i*337 + j, pick = n => hash(seed,347+n);
    const x = 96*(i+pick(0)), z = 96*(j+pick(1));
    const level = dip(x,z);
    if (Math.abs(level) > .122 || !keep(x,z,0)) continue;
    const dx = dip(x+10,z)-level, dz = dip(x,z+10)-level;
    const slope = Math.max(.002,Math.hypot(dx,dz));
    const count = 5 + Math.floor(11*pick(2));
    for (let n=0; n<count; n++) {
      const along = 101*(pick(n*3+3)-.5), cross = 32*(pick(n*3+4)-.5);
      const r = 2.5 + (9.9-.37*Math.abs(cross))*pick(n*3+5);
      plant(x+(dz*along+dx*cross)/slope,z+(dz*cross-dx*along)/slope,r);
    }
  }
  // Leftover rows of smaller trees on old field boundaries. Set the
  // first line outside the cultivated strip and leave gaps for access.
  for (const [a,b,width,salt,kind] of lots.ways) {
    if (kind !== -5 || width < 36) continue;
    const length = Math.hypot(b[0]-a[0],b[1]-a[1]);
    const count = Math.floor(length/12);
    if (count<3 || salt<.16) continue;
    const dx = (b[0]-a[0])/length, dz = (b[1]-a[1])/length;
    for (const s of [-1,1]) for (let k=0; k<count; k++) {
      const n = 1931*salt+s*371*k;
      if (hash(n,40) < .22) continue;
      const t = length * (k+.25+.48*hash(n,41)) / count;
      const r = 1.56 + 3.72*hash(n,42);
      const offset = s * (.5*width+.51*r+.38+2.4*hash(n,43));
      plant(a[0]+dx*t-dz*offset,a[1]+dz*t+dx*offset,r);
    }
  }
}

// Two loose strings of villages, one along the high road and another
// below the escarpment. Mark the through roads before dividing the land.
export function islandVillages(town, high, low, top, plain, gate, bluff) {
  const [crest, foot] = bluff.road(2), [upper, lower] = bluff.ends(2);
  housing(low).elevation = 3;
  housing(high).roads.push({bridge: true, line: bluff.track(2), width: 8.4, surface: bluff.drivingHeight});
  avenue(high, 11.5, [gate, [385, 3990], [-885, 4580], [-2350, 4690], [-3710, 5140],
    [-5080, 5360], [-6750, 5730], [-7430, 6180], [-9150, 6360], [-9940, 6200],
    [-10480, 6420], [-10759, 6550], [-10785, 6673], crest], 712, null, upper);
  avenue(high, 9, [[385, 3990], [-1450, 3840], [-3210, 4090], [-4900, 3700], [-6400, 2390], [-8000, 800]], 713);
  avenue(high, 7, [[-2350, 4690], [-3210, 4090], [-3890, 3050], [-3400, 300]], 714);
  avenue(high, 9, [[-5080, 5360], [-4900, 3700], [-5180, 2770], [-5680, 2110]], 715);
  avenue(high, 8, [[-7430, 6180], [-7470, 5250], [-7680, 4610], [-7270, 3540], [-6400, 2390]], 716);
  avenue(high, 6.4, [[-9150, 6360], [-9070, 5220], [-8120, 4320], [-7680, 4610]], 717);
  const junction = [-10580, 9030];
  avenue(low, 12, [foot, [-10346, 8820], junction, [-11240, 9040], [-12590, 8510], [-13100, 7920],
    [-14300, 7060], [-15280, 7040]], 721, lower);
  avenue(low, 9.2, [[-11240, 9040], [-11410, 10100], [-12640, 10480], [-13730, 9730],
    [-14610, 8840], [-14300, 7060], [-13400, 6480], [-12100, 6050], [-11930, 5530]], 722);
  avenue(low, 8.7, [[-13730, 9730], [-13620, 8160], [-13100, 7920], [-12100, 6050]], 723);
  avenue(low, 7, [[-12590, 8510], [-11750, 7640], [-11840, 6930], [-12100, 6050]], 724);
  // The town continues past the edge of the local ground. Follow the
  // regional roads through the gap, with several local cross streets
  // between the inland road and the shore. Leave an open belt of trees
  // and playing fields where the older neighbourhoods meet.
  avenue(low, 11.6, [[-15336, 9014], [-14640, 8670], [-14100, 8400], [-13517, 8114],
    [-13100, 7920]], 725, [[-15339.88, 9006], [-15339.88, 9022]]);
  avenue(low, 10.5, [[-15336, 9730], [-14470, 9870], [-13620, 10010], [-12869, 10116],
    [-11860, 10368], [-10814, 10673], [-10460, 9560], junction], 726, [[-15339.88, 9723], [-15339.88, 9736]]);
  avenue(low, 11, [[-10814, 10673], [-11600, 11110], [-12340, 11520], [-13163, 11979.88]], 727,
    null, [[-13176, 11979.88], [-13150, 11979.88]]);
  avenue(low, 8.4, [[-15150, 7040], [-15100, 8120], [-14640, 8670], [-14470, 9870],
    [-14600, 10840], [-14000, 11480], [-13400, 11570], [-12340, 11520]], 728);
  avenue(low, 7.9, [[-14600, 10840], [-13610, 10790], [-12869, 10116], [-12800, 9100],
    [-12590, 8510]], 729);
  avenue(low, 7.3, [[-13610, 10790], [-13400, 11570], [-13155, 11976]], 730);
  avenue(low, 8.2, [[-11860, 10368], [-11600, 11110]], 731);
  avenue(low, 7.6, [[-14470, 9870], [-13730, 9730], [-12800, 9100], [-11240, 9040]], 732);
  // Compact infill around the two older centres, larger gardens toward
  // the wooded slopes. The plateau margin remains free of buildings.
  for (const args of [
    [-2300, 4620, 24, 22, .015, 5, .76, .21], [-4900, 3700, 18, 15, .5, 6, .68, .14],
    [-3480, 4180, 12, 8, -.17, 731, .5, 0], [-855, 4560, 10, 8, .31, 732, .51, 0],
    [90, 4180, 13, 10, .37, 733, .62, .13], [-3860, 5340, 12, 10, .26, 734, .58, .1],
    [-5200, 5360, 15, 13, .08, 735, .68, .22], [-6340, 2690, 17, 11, -.57, 736, .59, .09],
    [-7680, 4610, 12, 14, .24, 737, .52, 0], [-6940, 5860, 20, 15, .43, 738, .68, .18],
    [-8490, 6280, 15, 11, .17, 739, .62, 0], [-9730, 6180, 13, 8, -.17, 740, .55, 0],
    [-5490, 2320, 8, 9, .24, 741, .45, 0], [-8850, 5080, 9, 7, .69, 742, .48, 0],
  ]) ward(town, high, top, ...args);
  // Keep the full width of new side streets inside the municipal
  // ground. Only the surveyed avenue endpoints meet the regional map.
  const lowerLot=(x,z)=>x> -15332 && z<11972 && plain(x,z);
  for (const args of [
    [-12100, 6050, 18, 13, .25, 751, .62, .12], [-13400, 6480, 13, 9, .45, 752, .54, 0],
    [-14300, 7060, 17, 12, -.04, 753, .74, .36], [-12590, 8510, 15, 13, -.58, 754, .61, .26],
    [-13730, 9730, 21, 15, -.42, 755, .68, .24], [-11410, 10100, 14, 8, .46, 756, .58, .12],
    [-11800, 7310, 9, 18, -.22, 757, .53, 0], [-14700, 8660, 9, 16, .29, 758, .72, .16],
    [-14877, 9640, 14, 13, -.13, 759, .81, .47], [-14730, 10740, 17, 15, .11, 760, .79, .42],
    [-13980, 11330, 14, 15, -.66, 761, .72, .31], [-13540, 10770, 11, 10, .52, 762, .65, .27],
    [-12770, 10110, 11, 12, -.13, 763, .72, .2], [-12610, 11590, 16, 11, .49, 764, .7, .21],
    [-11600, 11100, 14, 12, .48, 765, .75, .26], [-10760, 10740, 12, 16, -.21, 766, .68, .25],
    [-14140, 8400, 9, 12, .37, 767, .66, .15], [-15100, 7930, 7, 12, .1, 768, .67, .31],
    [-12800, 9100, 11, 8, .57, 769, .55, .09], [-12380, 10800, 7, 7, .17, 770, .45, 0],
    [-14964, 11430, 9, 14, .29, 771, .63, .27], [-15050, 9101, 7, 6, .41, 772, .65, .22],
    [-11610, 9290, 8, 7, -.46, 773, .51, 0], [-13510, 7090, 11, 10, .53, 774, .47, .14],
  ]) ward(town, low, lowerLot, ...args);
  publicCourts(high, housing(high), top, [
    [-9400, 6480, 'school', 710], [-6200, 5440, 'market', 711], [-3620, 4850, 'club', 712],
    [-1200, 3780, 'school', 713], [-7830, 5250, 'market', 714],
  ]);
  publicCourts(low, housing(low), plain, [
    [-15100, 8860, 'market', 715], [-14220, 10190, 'school', 716], [-14300, 7510, 'club', 717],
    [-13000, 11440, 'market', 718], [-12140, 10450, 'school', 719], [-11290, 9420, 'club', 720],
  ]);
  roadside(high, top);
  roadside(low, plain);
  // The southern through road meets the next district across the cut.
  // Keep its avenue trees on this side, clear of the seaward cliff too.
  const lots = housing(low);
  lots.trees = lots.trees.filter(([x, z]) => plain(x, z));
}
