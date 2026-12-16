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
    const world = {...exercise, id:exercise.id + '.offline.' + run, meta:{...exercise.meta, ...state}};
    window.CA.views.continuous.render(root, world, {
      local:true, fixed:true, setHeight() {},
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
          case 'reset':
            state = {run:run === Number.MAX_SAFE_INTEGER ? 0 : run + 1};
            persist();
            start();
            return;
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
