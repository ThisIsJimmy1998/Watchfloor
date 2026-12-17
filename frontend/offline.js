// Inlined after the generated exercise in the standalone HTML.
(() => {
  // Large data URLs exceed CSS variable limits. Keep the originals for the
  // texture loader and create each background URL once for the page lifetime.
  function backgroundURL(uri) {
    const header = /^data:(image\/[\w.+-]+);base64,/i.exec(uri);
    if (!header) return uri;
    try {
      const data = uri.slice(header[0].length);
      let bytes;
      if (Uint8Array.fromBase64) {
        bytes = Uint8Array.fromBase64(data);
      } else {
        const binary = atob(data);
        bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      }
      return URL.createObjectURL(new Blob([bytes], {type:header[1]}));
    } catch {
      return uri;
    }
  }
  const css = Array.from(document.querySelectorAll('style'), style => style.textContent).join('\n');
  for (const [name, uri] of Object.entries(window.CA_EMBEDDED)) {
    const property = '--file-' + name.replaceAll('.', '-');
    if (css.includes(property)) {
      document.documentElement.style.setProperty(property, 'url("' + backgroundURL(uri) + '")');
    }
  }

  // Each entry is an actual Python engine draw. Orbit tables are the largest
  // item, so all watches from the same exercise day can share one copy.
  const games = [exercise];
  if (typeof exerciseBank !== 'undefined') {
    const routes = [exercise.satellites, ...exerciseBank.routes];
    for (const {route, changes} of exerciseBank.games) {
      games.push({...exercise, ...changes, satellites: routes[route]});
    }
  }
  const loadOf = w => w.meta?.load || 'standard';
  const find = seed => games.find(w => w.seed === seed);
  const canStart = ex => games.some(w => w.seed === ex.seed && w.id === ex.id && loadOf(w) === (ex.load || 'standard'));
  const lineup = (w, opening) => w.pirs.filter(p => !opening || !p.issued).map(p => p.key).sort().join('/');
  function draw(current, recent) {
    const candidates = games.filter(w => w.seed !== current.seed &&
      w.weather.pattern !== current.weather.pattern && w.weather.noise_seed !== current.weather.noise_seed &&
      lineup(w, true) !== lineup(current, true) && lineup(w) !== lineup(current));
    // Prefer an unseen seed. Once the bank is in use, rotate out the oldest.
    const unused = candidates.filter(w => !recent.includes(w.seed));
    if (unused.length) return unused[Math.floor(Math.random() * unused.length)];
    return candidates.sort((a,b) => recent.indexOf(a.seed) - recent.indexOf(b.seed))[0];
  }
  // Keep the original file's storage key so older autosaves still open.
  const key = 'watchfloor.offline.v1.' + exercise.id;
  const root = document.getElementById('root');
  const validTime = t => Number.isFinite(t) && t >= 0 && t <= exercise.duration;
  const RATES = [1, 10, 50, 100, 1000];   // timeline.js: the playback speeds

  const committed = validTime(exercise.meta?.committed_time) ? exercise.meta.committed_time : 0;

  function checkpoint(state, t, high, rate, playing) {
    if (validTime(t)) state.playback_time = t;
    if (committed || validTime(t) || validTime(high)) {
      state.playback_high_water = Math.max(committed, state.playback_high_water ?? 0,
        state.playback_time ?? 0, validTime(high) ? high : 0);
    }
    // A speed is kept as one of the five the transport offers. One kept by an earlier build
    // (30, 120, 600 or 3600 times) is brought to the nearest of them, in its own direction.
    if (Number.isFinite(rate) && Math.abs(rate) >= 1 && Math.abs(rate) <= 3600) {
      state.playback_rate = Math.sign(rate) * RATES.reduce((best, r) =>
        Math.abs(Math.log(Math.abs(rate) / r)) < Math.abs(Math.log(Math.abs(rate) / best)) - 1e-9 ? r : best);
    }
    if (typeof playing === 'boolean') state.playback_playing = playing;
  }

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Number.isSafeInteger(saved?.run) && saved.run >= 0) {
        const state = {run:saved.run};
        if (Number.isInteger(saved.seed) && find(saved.seed)) state.seed = saved.seed;
        if (Array.isArray(saved.recent)) state.recent = saved.recent.filter(seed => find(seed)).slice(-games.length);
        if (typeof saved.briefed === 'boolean') state.briefed = saved.briefed;
        checkpoint(state, saved.playback_time, saved.playback_high_water,
          saved.playback_rate, saved.playback_playing);
        return state;
      }
    } catch { /* A blocked or damaged save should still allow a new watch. */ }
    return {run:0};
  }

  let state = restore();
  let writable = true;
  function persist() {
    if (!writable) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      writable = false; // Continue with in-memory state in a read-only browser.
    }
  }

  function start() {
    const run = state.run;
    const current = find(state.seed) || exercise;
    const world = {...current, id:current.id + '.offline.' + run, meta:{...current.meta, ...state}};
    window.CA.views.continuous.render(root, world, {
      local:true, fixed:games.length === 1, canStart, setHeight() {},
      setValue(command) {
        if (run !== state.run) return; // Ignore late callbacks from an earlier watch.
        // A different tab may have started another run. Never write over it
        // from a stale pagehide, timer or reset callback.
        if (writable) {
          const latest = restore();
          if (latest.run !== run) {
            if (command?.type === 'reset') {
              state = latest;
              start();
            }
            return;
          }
        }
        switch (command?.type) {
          case 'reset': {
            const recent = state.recent || [current.seed];
            const next = command.new_game ? draw(current, recent) : command.seed == null ? current : find(command.seed);
            if (!next || (command.load && loadOf(next) !== command.load)) return;
            state = {run:run === Number.MAX_SAFE_INTEGER ? 0 : run + 1};
            if (games.length > 1 && (next !== exercise || recent.length > 1 || command.new_game)) {
              state.seed = next.seed;
              state.recent = [...recent.filter(seed => seed !== next.seed), next.seed];
            }
            persist();
            start();
            return;
          }
          case 'continuous_briefed':
            state.briefed = true;
            break;
          case 'checkpoint':
            checkpoint(state, command.t, command.high_water, command.rate,
              'play' in command ? command.play : command.playing);
            break;
          case 'restore':
            // A loaded save puts the watch back at its own time, so here alone the
            // latest time reached may move back.
            if (!validTime(command.t)) return;
            state.briefed = true;
            state.playback_time = command.t;
            state.playback_high_water = Math.max(committed, command.t,
              validTime(command.high_water) ? command.high_water : 0);
            checkpoint(state, command.t, state.playback_high_water, command.rate, false);
            break;
          default:
            return;
        }
        persist();
      },
    });
  }
  start();
})();
