// Shared by the rotating presentation camera and the review of its stills.
// These are image coordinates only. Nothing here describes a flight path.
export function photoAngle(t, orbital, aircraft, shore, phase = .5) {
  const turn = (t % 96) * Math.PI / 48;
  const azimuth = turn - (aircraft ? .69 : 1.18) + (phase - .5) * Math.PI * 2;
  const elevation = orbital ? 76 + 3 * Math.sin(turn)
    : (aircraft ? 43 : shore ? 49 : 40) + 5 * Math.sin(turn + phase * 5);
  return {azimuth, elevation:elevation * Math.PI / 180};
}

export const frameEdges = ['Top', 'Right', 'Bottom', 'Left'];

// The mesh's nose points down local +Z in the studio. Project onto the
// camera's screen axes. Pan, crop and uniform magnification preserve the angle.
export function noseInFrame(t, orbital) {
  const {azimuth, elevation} = photoAngle(t, orbital, true);
  const right = -Math.sin(azimuth);
  const up = -Math.sin(elevation) * Math.cos(azimuth);
  const weights = [up, right, -up, -right];
  const peak = Math.max(...weights);
  // Accept both neighbours within ~7 degrees of a diagonal. A judgement
  // call about a near tie should never cost the player their photograph.
  const accepted = [0,1,2,3].filter(i=>weights[i] >= .78 * peak);
  return {featureIndex:weights.indexOf(peak), accepted};
}
