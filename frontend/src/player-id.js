// Local UI event and photo identifiers. Some browsers omit randomUUID for files
// or HTTP previews. Keep their event IDs distinct for the life of the page.
let count = 0;
const session = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
export const playerId = () => globalThis.crypto?.randomUUID?.() ?? session + '-' + ++count;
