// The standalone edition carries the same recordings as the hosted game.
// Return a normal URL for the server so playback can start before later lines load.
const tracks = ['watch-director.wav','flight-lead.wav','meteorologist.wav'];
export function voiceUrl(index) {
  if (!Number.isInteger(index) || !tracks[index]) return null;
  const name = tracks[index];
  return window.CA_EMBEDDED ? window.CA_EMBEDDED[name] || null
    : new URL('./assets/'+name, document.baseURI).href;
}
