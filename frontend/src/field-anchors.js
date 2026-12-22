// Where Blue's three airfields really are.
//
// The rules (game.js) keep each base at a round point on the map: that point decides ranges, times and access, and
// nothing here changes it. The field itself, its aircraft and the path flown near it are drawn on the surveyed runway,
// which lies from a few hundred metres to five kilometres from that point. This file holds that runway for each field:
// its two ends as mapped (assets/geo/areas/*.json, OpenStreetMap; OurAirports agrees to within the length of the paved
// overruns) and the height of the real ground along it (the baked 31 m heights, assets/geo/2).
//
// `ends` are [lon, lat]. The first is the end the field's own u axis starts from (blue-bases.js).
const RAD = Math.PI / 180, EARTH = 6371008.8;
export const SURVEYED = {
  // 03/21 at Floridablanca. u runs from the 21 end to the south-west. The runway lies at 46 to 47 m for all but its last 300 m.
  BASA: {area: 'basa', runway: '04/22', ends: [[120.498103, 14.997427], [120.486795, 14.975658]], ground: 46.5},
  // 09/27 at Puerto Princesa. u runs east. The runway falls from 20 m in the town to 6 m at the shore: this is its middle.
  BAUTISTA: {area: 'bautista', runway: '09/27', ends: [[118.746894, 9.742646], [118.771103, 9.741593]], ground: 13.4},
  // 06R/24L on Guam's northern plateau, the southern of two. u runs to the north-east. The runway climbs from 162 m to
  // 184 m: this is its mean. The other, 06L/24R, lies 555 m north of it; the model has it 760 m north.
  ANDERSEN: {area: 'guam', runway: '6R/24L', ends: [[144.914021, 13.574277], [144.94531, 13.587989]], ground: 168.5},
};

function distance([a, b], [c, d]) {
  const h = Math.sin((d - b) * RAD / 2) ** 2 + Math.cos(b * RAD) * Math.cos(d * RAD) * Math.sin((c - a) * RAD / 2) ** 2;
  return 2 * EARTH * Math.asin(Math.sqrt(h));
}
function course([a, b], [c, d]) {
  const y = Math.sin((c - a) * RAD) * Math.cos(d * RAD), x = Math.cos(b * RAD) * Math.sin(d * RAD) - Math.sin(b * RAD) * Math.cos(d * RAD) * Math.cos((c - a) * RAD);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}
function from([lon, lat], way, metres) {
  const d = metres / EARTH, p = lat * RAD, q = Math.asin(Math.sin(p) * Math.cos(d) + Math.cos(p) * Math.sin(d) * Math.cos(way * RAD));
  return [lon + Math.atan2(Math.sin(way * RAD) * Math.sin(d) * Math.cos(p), Math.cos(d) - Math.sin(p) * Math.sin(q)) / RAD, q / RAD];
}
// The surveyed runway as the field uses it: its length, its true bearing at the middle, and its middle.
export function surveyedRunway(id) {
  const {ends: [a, b], ground} = SURVEYED[id], length = distance(a, b), middle = from(a, course(a, b), length / 2);
  return {length, bearing: course(middle, b), middle, ground};
}
// The point on the Earth of a field's own (0, 0), given the middle of its main runway in the field's frame: the
// model's runway and the surveyed one share a centreline and a middle. Lengths are the model's own.
const anchors = new Map();
export function anchorField(id, u, v) {
  const {middle, bearing} = surveyedRunway(id), [lon, lat] = from(middle, bearing + 180 + Math.atan2(v, u) / RAD, Math.hypot(u, v));
  const anchor = Object.freeze({id, lat, lon});
  anchors.set(id, anchor);
  return anchor;
}
// The point a base's field is drawn about. `base` is the rules' base, or its id; one with no field keeps its own point.
export const drawnBase = base => anchors.get(base?.id ?? base) ?? base;
