// Local roads on the west bank climb only at the loading apron. A pair
// of smaller streets follows the narrow strips below the coastal hills.
import {roadRibbons} from './sanya-quays.js';
import {P, paint} from './target-works.js';

const gate = [-1610,122], bridge = [-1830,224], round = [-1780,-334];
const fork = [-763,-427], mill = [-675,360], junction = [-1140,423];
const route = (width, ...path) => ({width, path});
export const westStreets = [
  route(11, [-2250,280], bridge, gate, [-1481,69], [-1443,69]),
  route(8, [-1620,119], round, [-1510,-528], fork, [-634,-332], [-634,-286]),
  route(8, bridge, junction, mill, [-550,321], [-550,301]),
  route(9, [-2050,253], [-2052,-27], [-1936,-251], [-1903,-517],
    [-1737,-604], [-1390,-601], [-988,-544], [-772,-544], fork),
  route(7, [-2052,-27], [-1887,-21], [-1679,-57]),
  route(7, [-1927,-319], round),
  route(7, [-1502,-604], [-1510,-528], [-1431,-442], [-1395,-352], [-1287,-345]),
  route(9, [-772,-544], [-703,-645], [-509,-691], [-308,-735],
    [-239,-880], [-149,-1095], [-99,-1228], [-72,-1411],
    [-40,-1578], [-35,-1810], [-115,-2100]),
  route(6, [-634,-332], [-550,-364], [-534,-536], [-509,-691]),
  route(9, mill, [-531,452], [-458,588], [-406,764],
    [-357,860], [-370,1073], [-261,1182], [-190,1274],
    [-239,1459], [-389,1525], [-578,1716], [-691,1912], [-864,2100]),
  route(8, [-2120,260], [-2054,456], [-1912,540], [-1565,625],
    [-1267,578], [-958,525], [-675,360]),
  route(7, junction, [-1231,573]),
  route(7, [-1830,224], [-1852,408], [-1831,561]),
  route(6, [-1903,-517], [-2057,-686], [-2250,-758]),
  // Service spurs into each workshop court.
  route(7, [-1729,-188], [-1677,-185], [-1481,-191], [-1423,-278],
    [-1395,-352]),
  route(7, [-1766,-294], [-1661,-288], [-1510,-299], [-1423,-278]),
  route(7, [-2183,-337], [-1988,-342], [-1927,-319]),
  route(8, [-2052,142], [-1843,141], [-1814,71], [-1664,79]),
  route(7, [-1838,438], [-1624,473], [-1617,613]),
  route(7, [-1621,519], [-1565,538], [-1467,558], [-1465,609]),
  route(7, [-1027,544], [-1023,501], [-926,491], [-895,488]),
  route(6, [-772,-544], [-745,-496], [-646,-504], [-536,-531], [-427,-544]),
];

const lane = paint(0xe0cc96, P.tarmac);

export function outerLinks(d) {
  for (const {width, path} of westStreets) {
    roadRibbons(d, path, width);
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1], [u, v] = path[i];
      const length = Math.hypot(x - u, z - v), angle = Math.atan2(z - v, u - x);
      d.claim((x + u) / 2, (z + v) / 2, length + width, width, 2, angle);
      if (width < 8 || length < 60) continue;
      d.in(x, z, angle, () => {
        d.plate(length / 2, 0, length - 4, width + 3.9, P.gravel, .048);
        d.line(5, 0, length - 5, 0, .34, lane, .141, 4.7, 9.2);
      });
    }
  }
}
