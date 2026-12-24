// Scene selection follows the camera. Only intersecting boundaries can alter
// a plot, and the order in which the camera encountered them is immaterial.
export function localClaims(claims, x, z, radius) {
  const overlaps = b => b && b[0] <= x + radius && b[2] >= x - radius && b[1] <= z + radius && b[3] >= z - radius;
  const local = claims.filter(c => overlaps(c.box) || (c.isle && overlaps(c.hole)));
  const key = local.map(({box, fence, isle, hole}) =>
    JSON.stringify([box.map(Math.round), fence?.map(p => p.map(Math.round)), isle && hole?.map(Math.round)])
  ).sort().join(';');
  return {local, key};
}
