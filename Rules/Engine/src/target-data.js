// What an imagery analyst is asked to record at each target, and the recognition keys that go
// with it. Each observable names the level of imagery that can show it: an image that cannot
// resolve it has one honest answer, "Not determinable from this image".
//   truth: index of the correct option for each hidden variant of the requirement
import {COMPASS, NO_COURSE, SPEEDS} from './tracks.js';

export const UNDETERMINED = 'Not determinable from this image';

// A requirement whose subject is under way also asks its course and speed, read from the picture or made
// good between two of the analyst's fixes. These two lines are added to that requirement's worksheet; the
// answers that earn them come from the subject's true track (motionKey in tracks.js), not from a variant.
export const MOTION = {
  observables: [
    {id: 'course', level: 'identify', prompt: 'Course', options: [...COMPASS, NO_COURSE]},
    {id: 'speed', level: 'identify', prompt: 'Speed', options: SPEEDS.map(s => s[0])},
  ],
  keys: [
    ['Course from one image', 'Lay the measuring tool along a hull from stern to bow and read its bearing; the wake trails astern. A formation steers one course.'],
    ['Speed from one image', 'Behind a hull under way the transverse waves of the wake lie one wavelength apart: 2πV²/g, about 11 m at 8 kt, 38 m at 15 kt, ' +
      '106 m at 25 kt. Measure crest to crest along the track, in an image fine enough to show the crests. No wake at all: stopped or drifting.'],
    ['Course and speed made good', 'Two fixes on the subject from exposures twenty minutes to three hours apart: the bearing and the distance between them over the time between them.'],
  ],
};
// The worksheet for one requirement: its own lines and recognition keys and, when its subject is under way
// (`moving`), the course and speed lines with theirs. A requirement in two parts has its own lines, each about
// one part, and the course and speed of its moving part.
export function worksheetFor(pir, moving = false) {
  if (pir.parts) { const spec = PARTED[pir.key], id = pir.parts.moving.id;
    return {...spec, parts: partWords(pir), observables: [...spec.observables, ...MOTION.observables.map(o => ({...o, part: id}))], keys: [...spec.keys, ...MOTION.keys]}; }
  const spec = TARGETS[pir.key];
  return moving ? {...spec, observables: [...spec.observables, ...MOTION.observables], keys: [...spec.keys, ...MOTION.keys]} : spec;
}
// The words for the two parts of a requirement, by part id, in the order fixed then moving.
export const partWords = pir => pir.parts ? {[pir.parts.fixed.id]: pir.parts.fixed.name, [pir.parts.moving.id]: pir.parts.moving.name} : null;

export const TARGETS = {
  AMPHIB: {
    place: 'East pier and hardstand, Yulin Naval Base',
    observables: [
      {id: 'count', level: 'detect', prompt: 'Large hulls alongside the east pier',
        options: ['None', 'One or two', 'Three or four', 'Five or more'], truth: {true: 2, benign: 2, different: 2}},
      {id: 'type', level: 'identify', prompt: 'Hull type, by length and deck layout',
        options: ['Amphibious assault ships', 'Roll-on/roll-off ferries and a hospital ship', 'Minelayers and ammunition auxiliaries', 'Destroyers or frigates'],
        truth: {true: 0, benign: 1, different: 2}},
      {id: 'activity', level: 'classify', prompt: 'Activity on the hardstand',
        options: ['Military vehicles staged in rows', 'Buses and crowds on foot', 'Cylindrical objects on rail cradles being craned aboard', 'Hardstand empty'],
        truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Amphibious assault ship', '230 to 250 m. Flat flight deck the full length, island to starboard, helicopter spots, square stern with a well-dock gate.'],
      ['Roll-on/roll-off ferry', '170 to 200 m. White hull, tall boxy superstructure the full length, stern ramp, funnel aft.'],
      ['Hospital ship', 'About 180 m. White hull, red crosses on the deck and sides.'],
      ['Minelayer', '100 to 130 m. Grey. Mine rails running to the stern, a crane amidships.'],
      ['Ammunition auxiliary', '110 to 130 m. Grey. Cargo kingposts and a clear working deck.'],
    ],
  },
  SORTIE: {
    place: 'East pier, basin and harbour mouth, Yulin Naval Base',
    observables: [
      {id: 'pier', level: 'detect', prompt: 'Large hulls alongside the east pier',
        options: ['None: the pier is empty', 'One or two', 'Three or four'], truth: {true: 0, benign: 0, different: 2}},
      {id: 'where', level: 'identify', prompt: 'Where the large ships are',
        options: ['At sea south of the harbour mouth, in column', 'On moorings inside the breakwater', 'Still alongside the pier'],
        truth: {true: 0, benign: 1, different: 2}},
      {id: 'sea', level: 'identify', prompt: 'Vessels under way outside the harbour mouth',
        options: ['Four large ships, long wakes, heading south', 'None', 'A column of eight small fast craft'],
        truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Large ship under way', '200 m and more. A long white wake; the bow wave shows the heading.'],
      ['Ship on a storm mooring', 'No wake. Lies to a buoy inside the breakwater, often with awnings rigged.'],
      ['Fast attack craft', 'About 43 m. A short hull with a wake several times its own length at speed.'],
    ],
  },
  SUBS: {
    place: 'Ballistic-missile submarine piers, Yulin submarine base',
    observables: [
      {id: 'berths', level: 'detect', prompt: 'Occupied berths at the four ballistic-missile submarine piers',
        options: ['Two of four', 'Three of four', 'All four', 'None'], truth: {true: 0, benign: 0, different: 2}},
      {id: 'docks', level: 'classify', prompt: 'The dry docks on the north side',
        options: ['Empty, gates open', 'Two hulls in dock, staging rigged, gates shut'], truth: {true: 0, benign: 1, different: 0}},
      {id: 'attack', level: 'classify', prompt: 'The attack-submarine piers to the south-west',
        options: ['Three hulls alongside', 'Empty; a tender is leaving its berth'], truth: {true: 0, benign: 0, different: 1}},
    ],
    keys: [
      ['Ballistic-missile submarine', 'About 135 m. A raised missile deck aft of the sail, with two rows of hatches.'],
      ['Nuclear attack submarine', 'About 110 m. Slender, no raised deck.'],
      ['Hull in dry dock', 'The dock floor is dry and grey, the gate is shut and staging surrounds the hull.'],
    ],
  },
  RADARS: {
    place: 'North spit, Fiery Cross Reef',
    observables: [
      {id: 'pads', level: 'detect', prompt: 'New construction on the north spit',
        options: ['No new construction', 'Two new cleared pads with structures', 'Four or more new pads'], truth: {true: 1, benign: 1, different: 1}},
      {id: 'revet', level: 'classify', prompt: 'The pads',
        options: ['Revetted: earth berms on three sides', 'Open, no revetment'], truth: {true: 0, benign: 1, different: 0}},
      {id: 'what', level: 'target', prompt: 'What stands on the pads',
        options: ['Shelters carrying rotating flat-array antennas, with cable trenches', 'A radome on a mast, and a plant with storage tanks',
          'Wheeled transporter-launchers with canisters elevated'], truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Air-search radar', 'A shelter of about 12 m carrying a flat rectangular array about 10 m wide; cable trenches lead to a generator hut.'],
      ['Weather radar', 'A single white radome of about 6 m on a mast or small building. No revetment.'],
      ['Desalination plant', 'A long low building with a row of cylindrical storage tanks.'],
      ['Anti-ship missile launcher', 'A wheeled vehicle of about 12 m with a canister pack raised at the rear; a reload vehicle near by.'],
    ],
  },
  FIGHTERS: {
    place: 'Airfield apron, Fiery Cross Reef',
    observables: [
      {id: 'count', level: 'detect', prompt: 'Aircraft-sized objects on the apron',
        options: ['None', 'One to four', 'Five to eight', 'More than eight'], truth: {true: 2, benign: 2, different: 2}},
      {id: 'type', level: 'classify', prompt: 'What the objects are',
        options: ['Swept-wing fighters', 'Decoys: no undercarriage shadow, some collapsed', 'Large straight-wing uncrewed aircraft'],
        truth: {true: 0, benign: 1, different: 2}},
      {id: 'support', level: 'classify', prompt: 'Ground support on the apron',
        options: ['Fuel bowsers and weapons trolleys alongside', 'None', 'Control vans with satellite dishes'], truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Fighter', 'About 22 m long, 15 m span. Swept wing, twin fins. Casts a shadow with a gap beneath: it stands on its undercarriage.'],
      ['Inflatable decoy', 'The same outline lying flat on the apron: its shadow touches it all round. Sags or collapses in wind.'],
      ['Strike drone', 'About 11 m long, 20 m span. Long straight wing, slender fuselage, V tail.'],
    ],
  },
  COMBATANTS: {
    place: 'Mid-strait, Bashi Channel',
    observables: [
      {id: 'count', level: 'detect', prompt: 'Vessels in company, southbound',
        options: ['None', 'Two', 'Three or more'], truth: {true: 1, benign: 1, different: 1}},
      {id: 'type', level: 'identify', prompt: 'What they are, by length and outline',
        options: ['Two warships of 130 to 160 m', 'A ship of about 140 m with a small vessel of under 50 m', 'An auxiliary leading a low, narrow hull of about 75 m'],
        truth: {true: 0, benign: 1, different: 2}},
      {id: 'class', level: 'classify', prompt: 'Identifying features',
        options: ['Gun forward, missile cells, mast, flight deck aft: destroyers', 'Large stern sheave and cable tanks: a cable ship, with a tug',
          'Cranes and a surfaced submarine with a sail: a tender and a submarine'], truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Destroyer', 'About 157 m, beam 17 m. Gun forward, a dark grid of missile cells, an integrated mast, a flight deck aft.'],
      ['Cable-laying ship', 'About 140 m. White and blue. A large sheave over the stern, circular cable tanks, a helideck forward.'],
      ['Tug', 'Under 40 m, broad for its length.'],
      ['Submarine tender', 'About 150 m. Grey auxiliary with heavy cranes amidships.'],
      ['Diesel submarine, surfaced', 'About 75 m, beam 8 m. Black, low in the water, a sail, a narrow wake.'],
    ],
  },
  BARRIER: {
    place: 'Northern entrance, Bashi Channel',
    observables: [
      {id: 'line', level: 'detect', prompt: 'A line of objects on the water',
        options: ['A line of small objects with two vessels at one end', 'No line: two small craft working back and forth'], truth: {true: 0, benign: 0, different: 1}},
      {id: 'what', level: 'classify', prompt: 'What the objects are',
        options: ['Rectangular pontoons, linked end to end', 'Circular pens, in a string under tow', 'No floating objects; spheres on the craft\'s stern racks'],
        truth: {true: 0, benign: 1, different: 2}},
      {id: 'across', level: 'classify', prompt: 'How it lies',
        options: ['Across the entrance, anchored at the shore', 'Along the channel, moving with its tow', 'Nothing lies across the entrance'],
        truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Barrier pontoon', 'A rectangle of about 12 by 4 m. Linked end to end in a straight line, anchored at one shore.'],
      ['Aquaculture pen', 'A ring of about 28 m. Towed in a string by small tenders; each leaves a wake.'],
      ['Minelaying craft', 'About 18 m. A rack of spheres at the stern; a slow, regular track across the channel.'],
    ],
  },
  MILITIA: {
    place: 'Lee of the bank, Scarborough Shoal',
    observables: [
      {id: 'count', level: 'detect', prompt: 'Small vessels on the lee side of the bank',
        options: ['Fewer than ten', 'About twenty', 'About forty', 'More than sixty'], truth: {true: 2, benign: 2, different: 2}},
      {id: 'pattern', level: 'identify', prompt: 'How they lie',
        options: ['Rafted hull to hull in three tight clusters', 'Anchored singly, scattered'], truth: {true: 0, benign: 1, different: 0}},
      {id: 'what', level: 'classify', prompt: 'What they are',
        options: ['Steel trawlers of one type, no nets, some with covered deck cargo', 'Mixed fishing boats with nets and floats on deck',
          'Trawlers rafted round grey craft with canister launchers'], truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Militia trawler', 'About 50 m. Steel hull, one type throughout, clean decks with no nets; rafts up in clusters.'],
      ['Fishing boat', '20 to 40 m. Wood or steel, mixed colours; nets and orange floats on deck.'],
      ['Missile boat', 'About 43 m, beam 12 m. Twin hulls, grey-blue, box launchers aft.'],
    ],
  },
  SAG: {
    place: 'East of Scarborough Shoal',
    observables: [
      {id: 'count', level: 'detect', prompt: 'Large vessels in the group',
        options: ['One or two', 'Four', 'Six or more'], truth: {true: 1, benign: 1, different: 1}},
      {id: 'move', level: 'identify', prompt: 'What they are doing',
        options: ['Under way in a loose formation, wakes', 'Drifting, no wakes, headings random', 'Stopped in pairs with small craft alongside'],
        truth: {true: 0, benign: 1, different: 2}},
      {id: 'type', level: 'identify', prompt: 'What they are, by length and outline',
        options: ['One warship of about 180 m and three of about 130 m', 'Four merchant ships of 190 to 225 m with deck cranes',
          'Replenishment ships and tankers of about 180 m'], truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Cruiser', 'About 180 m, beam 20 m. Two large fields of missile cells, an integrated mast, a hangar and flight deck aft.'],
      ['Frigate', 'About 134 m, beam 16 m. Gun, a small field of missile cells, a flight deck aft.'],
      ['Bulk carrier', '190 to 225 m, beam 32 m. A long deck of hatch covers, cranes between them, the bridge right aft.'],
      ['Replenishment ship', 'About 178 m. Grey. Kingposts with hoses amidships, a flight deck aft.'],
      ['Tanker', 'About 180 m. A deck of pipework along the centreline, the bridge aft.'],
    ],
  },
  DREDGE: {
    place: 'Lagoon entrance, Scarborough Shoal',
    observables: [
      {id: 'count', level: 'detect', prompt: 'Large vessels inside the lagoon entrance',
        options: ['None', 'Three', 'Six or more'], truth: {true: 1, benign: 1, different: 1}},
      {id: 'type', level: 'identify', prompt: 'What they are, by length and outline',
        options: ['Three of 110 to 130 m with a ladder boom forward: cutter-suction dredgers', 'A crane barge and two ships of 60 to 90 m',
          'A heavy-lift ship of about 170 m and two barges'], truth: {true: 0, benign: 1, different: 2}},
      {id: 'works', level: 'identify', prompt: 'Works on the reef',
        options: ['Floating pipelines onto the reef flat, fresh sand fill and a sediment plume', 'None: a vessel aground on the reef edge',
          'A steel platform with a mast, set on piles'], truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: [
      ['Cutter-suction dredger', '110 to 130 m, beam 22 m. A ladder boom at the bow, a spud carriage at the stern, a floating pipeline astern.'],
      ['Crane barge', 'About 80 m by 28 m. A flat barge with one large crane.'],
      ['Survey ship', '60 to 90 m. White, an A-frame aft.'],
      ['Heavy-lift ship', 'About 170 m, beam 40 m. A long open flat deck, bridge right forward.'],
    ],
  },
};

// The same two requirements when they are asked in two parts (watchfloor/tracks.py MIXED): a place, and what may
// have left it. Each line is about one part (`part`, the part's id) and is answered from an exposure that shows
// that part; from an exposure of the other part its honest answer is "not determinable". Where the moving part
// does not exist (`truth` has no entry for the variant) no exposure can show it, and the line never has another
// answer. The course and speed lines are the moving part's.
export const PARTED = {
  SORTIE: {
    place: 'East pier and moorings, Yulin Naval Base; and the sea to the south',
    observables: [
      {id: 'pier', part: 'harbour', level: 'detect', prompt: 'Large hulls alongside the east pier',
        options: ['None: the pier is empty', 'One or two', 'Three or four'], truth: {true: 0, benign: 0, different: 2}},
      {id: 'where', part: 'harbour', level: 'identify', prompt: 'Where the large ships are',
        options: ['Not in the harbour: the pier and the storm moorings are empty', 'On the storm moorings inside the breakwater', 'Still alongside the pier'],
        truth: {true: 0, benign: 1, different: 2}},
      {id: 'sea', part: 'sea', level: 'identify', prompt: 'What is under way to seaward',
        options: ['Four large ships in column, long wakes', 'A column of eight small fast craft'], truth: {true: 0, different: 1}},
    ],
    keys: TARGETS.SORTIE.keys,
  },
  BARRIER: {
    place: 'Northern entrance, Bashi Channel; and the line reported there',
    observables: [
      {id: 'across', part: 'entrance', level: 'classify', prompt: 'What lies across the entrance',
        options: ['A line of floats from the shore across the entrance, anchored', 'Nothing lies across the entrance'], truth: {true: 0, benign: 1, different: 1}},
      {id: 'line', part: 'line', level: 'detect', prompt: 'The line reported',
        options: ['A line of small objects with two vessels at one end', 'No line: two small craft working back and forth'], truth: {true: 0, benign: 0, different: 1}},
      {id: 'what', part: 'line', level: 'classify', prompt: 'What the objects are',
        options: ['Rectangular pontoons, linked end to end', 'Circular pens, in a string under tow', 'No floating objects; spheres on the craft\'s stern racks'],
        truth: {true: 0, benign: 1, different: 2}},
    ],
    keys: TARGETS.BARRIER.keys,
  },
};

const RANK = {none: 0, detect: 1, identify: 2, classify: 3, target: 4};
const UNSEEN = {level: 'none', deceived: false};

// The honest answers for one image: each observable's truth where the image can show it,
// and "not determinable" where it cannot. Radar shows size, outline and layout, never markings,
// so it stops at identify; an image deceived by camouflage shows nothing that can be relied on.
//   motion: for an exposure of a subject under way, what it and the analyst's fixes can say of course and
//           speed (motionKey); the two lines are keyed from it. Absent for a fixed site: nothing is added.
//   in two parts: each line is answered from the support the exposure gives its own part (`support.parts`,
//           sensors.js supportOf); a rating with no parts (a perfect image, for the outbrief) serves every line.
export function answerKey(pir, support, motion = null) {
  const parted = !!pir.parts, spec = parted ? PARTED[pir.key] : TARGETS[pir.key];
  const rows = spec.observables.map(o => {
    const s = parted && support.parts ? support.parts[o.part] || UNSEEN : support, there = o.truth[pir.variant] != null;
    const can = there && !s.deceived && RANK[s.level] >= RANK[o.level];
    return {id: o.id, prompt: o.prompt, determinable: can, answer: can ? o.options[o.truth[pir.variant]] : UNDETERMINED, ...(parted ? {part: o.part} : {})};
  });
  if (motion) for (const o of MOTION.observables) {
    // a course near a sector's edge, or one read from the hull while another was made good between fixes, has more than one honest answer
    const accept = motion.accept[o.id];
    rows.push({id: o.id, prompt: o.prompt, determinable: accept.length > 0, answer: accept[0] || UNDETERMINED, accept: accept.length ? accept : [UNDETERMINED],
      ...(parted ? {part: pir.parts.moving.id} : {})});
  }
  return rows;
}

// Score an analyst's worksheet against the image's answer key: full credit for the right answer,
// half for holding back when the image could have shown it, none for a guess the image cannot support.
export function gradeFinding(pir, support, finding, motion = null) {
  const key = answerKey(pir, support, motion), answers = new Map((finding?.answers || []).map(a => [a.id, a.answer]));
  const rows = key.map(k => {
    const given = answers.get(k.id) ?? null;
    const credit = (k.accept ? k.accept.includes(given) : given === k.answer) ? 1 : k.determinable && given === UNDETERMINED ? .5 : 0;
    return {...k, given, credit};
  });
  return {rows, rate: rows.length ? rows.reduce((s, r) => s + r.credit, 0) / rows.length : 0};
}
