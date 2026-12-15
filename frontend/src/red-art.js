// Screen-space artwork. Point up before the map rotates the marker.
// The half-pixel dark edge fits inside the viewBox even at globe scale.
export function redAirIcon(size = 24) {
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 32 32" stroke="none">
    <path d="M16 3 Q18 5 18.5 11 L29 21 29 23 19.8 22 22 28.8 16 26 10 28.8 12.2 22 3 23 3 21 13.5 11 Q14 5 16 3Z"
      fill="#ff7055" stroke="#310f1b" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke" paint-order="stroke"/>
    <path d="M16 3.5 17.6 14 27.5 21 17.4 18.2 16 25 14.6 18.2 4.5 21 14.4 14Z" fill="#ffb18c"/>
    <path d="M16 7.5 Q18.2 11.5 16 15 Q13.8 11.5 16 7.5Z M13 20 15 24 11.5 26Z M19 20 17 24 20.5 26Z" fill="#9d3540"/>
  </svg>`;
}

export function redAirPinSize(range) {
  return 26 * Math.sqrt(25 / (18 + Math.min(382, Math.max(7, range))));
}
