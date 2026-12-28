(() => {
  // binary.js
  if (!globalThis.atob) globalThis.atob = (value) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let bits = 0, count = 0, out = "";
    for (const byte of value) {
      if (byte === "=") break;
      if (/\s/.test(byte)) continue;
      const index = chars.indexOf(byte);
      if (index < 0) throw new Error("Invalid height data.");
      bits = bits << 6 | index;
      count += 6;
      if (count >= 8) {
        count -= 8;
        out += String.fromCharCode(bits >>> count & 255);
      }
    }
    return out;
  };

  // src/geo.js
  var R_EARTH = 6371.0088;
  var RAD = Math.PI / 180;
  var unit = (v) => Math.max(0, Math.min(1, v));
  function km(a, b) {
    const h = Math.sin((b.lat - a.lat) * RAD / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((b.lon - a.lon) * RAD / 2) ** 2;
    return 2 * R_EARTH * Math.asin(Math.sqrt(unit(h)));
  }
  function bearing(a, b) {
    const dl = (b.lon - a.lon) * RAD, la = a.lat * RAD, lb = b.lat * RAD;
    const y = Math.sin(dl) * Math.cos(lb);
    const x = Math.cos(la) * Math.sin(lb) - Math.sin(la) * Math.cos(lb) * Math.cos(dl);
    return (Math.atan2(y, x) / RAD + 360) % 360;
  }
  function destination(a, bearingDeg, distanceKm) {
    const d = distanceKm / R_EARTH, b = bearingDeg * RAD, la = a.lat * RAD;
    const lat = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b));
    const lon = a.lon * RAD + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(lat));
    return { lat: lat / RAD, lon: (lon / RAD + 540) % 360 - 180 };
  }
  function toward(a, b, distanceKm) {
    const d = km(a, b);
    return d < 1e-6 ? { lat: a.lat, lon: a.lon } : destination(a, bearing(a, b), Math.min(distanceKm, d));
  }
  function lookAngles(target, collector) {
    const ground2 = km(target, collector), psi = ground2 / R_EARTH, r = R_EARTH + (collector.alt || 0);
    const slant = Math.sqrt(R_EARTH ** 2 + r ** 2 - 2 * R_EARTH * r * Math.cos(psi));
    const sin = slant < 1e-9 ? 1 : (r * Math.cos(psi) - R_EARTH) / slant;
    return {
      elevation: Math.asin(Math.max(-1, Math.min(1, sin))) / RAD,
      azimuth: bearing(target, collector),
      slantKm: slant,
      groundKm: ground2
    };
  }
  function subsolar(epochMillis) {
    const days = epochMillis / 864e5 - 10957.5;
    const mean = (280.46 + 0.9856474 * days) % 360, anomaly = (357.528 + 0.9856003 * days) * RAD;
    const ecliptic = (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD;
    const tilt = (23.439 - 4e-7 * days) * RAD;
    const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
    const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic));
    const sidereal = (280.46061837 + 360.98564736629 * days) % 360;
    return { latitude: declination, longitude: ascension - sidereal * RAD };
  }
  function sunElevation(lat, lon, epochMillis) {
    const { y } = sunLocal(lat, lon, epochMillis);
    return Math.asin(Math.max(-1, Math.min(1, y))) / RAD;
  }
  function sunLocal(lat, lon, epochMillis) {
    const { latitude: declination, longitude } = subsolar(epochMillis);
    const hour = lon * RAD - longitude, la = lat * RAD;
    const up = Math.sin(la) * Math.sin(declination) + Math.cos(la) * Math.cos(declination) * Math.cos(hour);
    const east = -Math.cos(declination) * Math.sin(hour);
    const north = Math.cos(la) * Math.sin(declination) - Math.sin(la) * Math.cos(declination) * Math.cos(hour);
    return { x: east, y: up, z: -north };
  }
  function roll(seed, label) {
    let x = (seed | 0) ^ 2654435769;
    for (let i = 0; i < label.length; i++) x = Math.imul(x ^ label.charCodeAt(i), 16777619);
    x = Math.imul(x ^ x >>> 16, 2146121005);
    x = Math.imul(x ^ x >>> 15, 2221713035);
    return ((x ^ x >>> 16) >>> 0) / 4294967296;
  }
  function dtg(t) {
    const s = Math.max(0, Math.floor(t)), day = 1 + Math.floor(s / 86400), r = s % 86400;
    return "D" + day + " " + String(Math.floor(r / 3600)).padStart(2, "0") + String(Math.floor(r / 60) % 60).padStart(2, "0") + "Z";
  }
  var hhmm = (t) => dtg(t).slice(3);
  var pct = (p) => Math.round(p * 100) + "%";

  // src/white-cases.js
  var pending = /* @__PURE__ */ new WeakMap();
  var receipts = /* @__PURE__ */ new WeakMap();
  function whiteCases(sim) {
    return (pending.get(sim) || []).slice().sort((a, b) => a.t - b.t);
  }
  var extensionId = (pir, t) => `extension-${pir}-${t}`;
  function whiteExtension(sim, pir, t) {
    return receipts.get(sim)?.get(extensionId(pir, t)) || null;
  }
  function resolve(sim, log, ticket2, basis, fallback) {
    const prior = log.agents?.find((r) => r.role === "white" && r.t === ticket2.t && r.event === ticket2.id);
    if (!prior && ticket2.options.length > 1) {
      if (!pending.has(sim)) pending.set(sim, []);
      pending.get(sim).push({ ...ticket2, fallback });
    }
    const chosen = prior && ["model", "scripted"].includes(prior.source) && ticket2.options.find((o) => o.id === prior.ruling);
    const option = chosen || ticket2.options.find((o) => o.id === fallback.ruling);
    const reason = chosen && typeof prior.message === "string" && !/[<>\x00-\x1f\x7f]/.test(prior.message) ? prior.message.trim().slice(0, 180) : "";
    return {
      option,
      ruling: option.id,
      label: option.label,
      source: chosen ? prior.source : "scripted",
      caseId: ticket2.id,
      reason: reason || (chosen ? basis : fallback.message),
      basis
    };
  }
  function localExtension(facts, due, delivery, full, half) {
    const limited = half < full ? "partial" : "grant";
    if (delivery > due && delivery <= full)
      return { ruling: delivery > half ? "grant" : limited, message: "The next delivery is after the current deadline and can still reach the watch." };
    if (facts.aircraftAssigned && facts.restrictions.length)
      return { ruling: "grant", message: "A collector is committed while service restrictions are in effect." };
    if (facts.aircraftAssigned)
      return { ruling: limited, message: "An assigned aircraft has time to return imagery for this report." };
    if (facts.priorReports)
      return { ruling: "deny", message: "The watch already has a filing and no additional collection will arrive during the extension." };
    if (facts.available || delivery <= due)
      return { ruling: limited, message: "Allow processing time for imagery available by the original deadline." };
    if (facts.restrictions.length && facts.priority === 1)
      return { ruling: limited, message: "A priority one requirement is still open during a service disruption." };
    return { ruling: "deny", message: "No aircraft is assigned and no imagery is available or expected within the extension." };
  }
  function conditions(sim, log, t, air) {
    const reported = new Set((log.reports || []).filter((r) => r.t < t && r.action !== "ESCALATE").map((r) => r.pir));
    const open2 = sim.pirs.filter((p) => !p.of && p.issued <= t && p.deadline > t && !reported.has(p.id));
    return {
      issuedOpen: open2.map((p) => ({ pir: p.id, priority: p.priority, due: dtg(p.deadline) })),
      aircraftReady: [...air.values()].filter((a) => a.phase === "parked" && a.readyAt <= t).length,
      restrictions: sim.effects.filter((e) => e.from <= t && t < e.until && ["satDown", "comms", "baseClosed", "nmc", "closeDenied", "ped"].includes(e.kind)).map((e) => ({ kind: e.kind, until: dtg(e.until) }))
    };
  }
  function ruleExtension(world2, sim, log, t, pir, air) {
    const targets = new Set(sim.pirs.filter((p) => p.id === pir.id || p.of === pir.id).map((p) => p.id));
    const shots = (log.shots || []).filter((s) => s.t <= t && targets.has(s.pir) && !s.bumped);
    const available = shots.filter((s) => s.availableAt <= t).length;
    const expected = shots.filter((s) => s.availableAt > t).map((s) => s.availableAt);
    const facts = {
      ...conditions(sim, log, t, air),
      pir: pir.id,
      priority: pir.priority,
      deadline: dtg(pir.deadline),
      available,
      pending: expected.length,
      nextDelivery: expected.length ? dtg(Math.min(...expected)) : null,
      aircraftAssigned: [...air.values()].filter((a) => targets.has(a.pir?.id) && ["queued", "transit", "station", "holding", "hold"].includes(a.phase)).length,
      priorReports: (log.reports || []).filter((r) => r.pir === pir.id && r.t < t && r.action !== "ESCALATE").length,
      standard: "Weigh priority, collection effort, service disruptions and whether more time can secure a useful report. Never award time beyond the watch."
    };
    const basis = `Priority ${pir.priority} · imagery available ${available} · awaiting delivery ${expected.length} · aircraft assigned ${facts.aircraftAssigned}`;
    const extra = world2.meta.extension_hours * 3600;
    const full = Math.min(world2.duration, pir.deadline + extra);
    const half = pir.deadline + extra / 2;
    const options = [{ id: "grant", label: "Extension granted", deadline: full }];
    if (half < full) options.push({ id: "partial", label: "Partial extension granted", deadline: half });
    options.push({ id: "deny", label: "Extension denied", deadline: pir.deadline });
    for (const o of options) o.label += " · LTIOV " + dtg(o.deadline);
    const id = extensionId(pir.id, t);
    const fallback = localExtension(facts, pir.deadline, Math.min(...expected), full, half);
    const decision = resolve(sim, log, { id, t, kind: "extension", title: pir.id + " extension request", facts, options }, basis, fallback);
    const { ruling, label, reason, source: source2 } = decision;
    if (!receipts.has(sim)) receipts.set(sim, /* @__PURE__ */ new Map());
    receipts.get(sim).set(id, { ruling, label, reason, source: source2, deadline: decision.option.deadline });
    return decision;
  }
  function localInject(ev, facts, options, deferUntil) {
    const eff = ev.effect;
    const disruption = eff.asset_down || eff.base_closed || eff.comms_down || eff.close_denied || eff.latency && !eff.latency.vendor_pick;
    if (deferUntil && disruption) {
      if (facts.restrictions.length >= 2)
        return { ruling: "defer", message: "Multiple restrictions are active. Delay this disruption to limit their overlap." };
      if ((eff.base_closed || eff.asset_down?.kind === "air") && facts.aircraftReady <= 1)
        return { ruling: "defer", message: "There is no spare aircraft ready to absorb another disruption." };
      if (eff.asset_down?.kind === "sat" && facts.restrictions.some((e) => e.kind === "satDown"))
        return { ruling: "defer", message: "Another satellite is unavailable. Stagger the loss of coverage." };
    }
    const pick2 = (cost) => options.reduce((best, o) => cost(o) < cost(best) ? o : best);
    if (eff.base_closed)
      return { ruling: pick2((o) => o.ready).id, message: "Use the eligible airfield with the fewest ready aircraft affected." };
    if (eff.asset_down?.kind === "air")
      return { ruling: pick2((o) => -o.ready).id, message: "Apply the ground abort where the most aircraft are ready." };
    if (eff.partner_report || "deadline_shift" in eff) {
      const chosen = eff.partner_report ? pick2((o) => o.priority) : pick2((o) => -o.due);
      return { ruling: chosen.id, message: eff.partner_report ? "Assign the partner report to the highest priority eligible requirement." : "Advance the brief with the most time remaining to collect." };
    }
    return { ruling: options[0].id, message: disruption ? "The scheduled disruption can proceed within the current coverage limits." : "Apply support now so the watch can use it before reporting." };
  }
  function ruleInject(world2, sim, log, t, ev, air, candidates3, eligible, deferUntil) {
    const facts = {
      ...conditions(sim, log, t, air),
      category: ev.kind,
      durationMinutes: ev.duration / 60,
      standard: "Apply exercise conditions impartially. Avoid stacking disruptions that remove all viable ways to respond. Defer only if current conditions warrant it."
    };
    if (ev.shift) facts.advanceDeadlineMinutes = ev.shift / 60;
    if (ev.delay) facts.deliveryDelayMinutes = ev.delay / 60;
    if (ev.effect.comms_down) facts.channel = ev.effect.comms_down;
    const options = [];
    candidates3.forEach((target, i) => {
      if (!eligible(target)) return;
      const label = world2.bases[target]?.name || world2.sectors[target]?.name || world2.satellites.find((s) => s.id === target)?.name || air.get(target)?.asset.name || target;
      const option = { id: "apply" + (i + 1), label: target ? "Apply to " + label : "Apply now", target };
      if (ev.effect.base_closed || ev.effect.asset_down?.kind === "air") {
        const home = air.get(target)?.asset.home.id || target;
        option.ready = [...air.values()].filter((a) => a.asset.home.id === home && a.phase === "parked" && a.readyAt <= t).length;
        option.label += " · " + option.ready + " aircraft ready at base";
      }
      if (ev.effect.partner_report || "deadline_shift" in ev.effect) {
        const pir = sim.pirs.find((p) => p.id === target);
        option.priority = pir.priority;
        option.due = pir.deadline;
        option.label += " · Priority " + pir.priority + " · LTIOV " + dtg(pir.deadline);
      }
      options.push(option);
    });
    if (!options.length) return null;
    const fallback = localInject(ev, facts, options, deferUntil);
    if (deferUntil) options.push({ id: "defer", label: "Defer once until " + dtg(deferUntil), deferUntil });
    const basis = `${facts.issuedOpen.length} open requirements · ${facts.aircraftReady} aircraft ready · ${facts.restrictions.length} active restrictions`;
    return resolve(sim, log, { id: `inject-${ev.id || ev.key}-${t}`, t, kind: "inject", title: ev.title, facts, options }, basis, fallback);
  }
  function rulingFields(decision) {
    const { source: source2, caseId, ruling, reason, basis } = decision;
    return { agent: source2, caseId, ruling, reason, basis };
  }
  function rulingText(decision) {
    const source2 = decision.source === "model" ? "White Cell · model" : "White Cell · local";
    const reason = decision.reason !== decision.basis ? decision.reason + "\n" : "";
    return "\n" + source2 + " · " + reason + decision.basis;
  }

  // src/threat.js
  var ORBIT_RADIUS_KM = 35;
  var EDGE_LOSS = 0.6;
  var ALERT_STEP = 0.08;
  var READINESS_CAP = 0.95;
  var OFF_AXIS_DEG = 25;
  var MASK_FULL_EL = 35;
  var MASK_MIN_EL = 15;
  var unit2 = (v) => Math.max(0, Math.min(1, v));
  var round = (v, n = 4) => Math.round(v * 10 ** n) / 10 ** n;
  function readinessOf(system, alerts = 0) {
    return Math.min(READINESS_CAP, (system.readiness ?? 0.7) + ALERT_STEP * alerts * (system.event ? 0 : 1));
  }
  function combine(ps) {
    let q = 1;
    for (const p of ps) q *= 1 - unit2(p);
    return 1 - q;
  }
  function engagement(systems, station, willingness2, susceptibility = 1, alerts = 0) {
    const parts = [];
    for (const s of systems) {
      const d = km(station, s), range = s.range_km;
      const geometry = unit2((range - d + ORBIT_RADIUS_KM) / (2 * ORBIT_RADIUS_KM));
      if (geometry <= 0) continue;
      const readiness = readinessOf(s, alerts);
      const rangeFactor = 1 - EDGE_LOSS * Math.min(1, d / range) ** 2, pk = s.pk ?? 0.7;
      const p = readiness * willingness2 * geometry * pk * rangeFactor * susceptibility;
      parts.push({
        id: s.id,
        name: s.name,
        kind: s.kind || "sam",
        p: round(p),
        readiness: round(readiness, 2),
        willingness: round(willingness2, 2),
        geometry: round(geometry, 2),
        pk,
        rangeFactor: round(rangeFactor, 2),
        susceptibility,
        distanceKm: Math.round(d),
        rangeKm: Math.round(range),
        event: !!s.event
      });
    }
    parts.sort((a, b) => b.p - a.p);
    return { p: round(Math.min(0.97, combine(parts.map((x) => x.p)))), parts };
  }
  function explainEngagement(e) {
    if (!e.parts.length) return "outside every air-defence envelope";
    const bits = e.parts.map((x) => `${x.name} ${pct(x.p)} (ready ${x.readiness.toFixed(2)} × fire ${x.willingness.toFixed(2)} × in-envelope ${x.geometry.toFixed(2)} × pk ${x.pk.toFixed(2)} × range ${x.rangeFactor.toFixed(2)}` + (x.susceptibility !== 1 ? ` × aircraft ${x.susceptibility.toFixed(2)}` : "") + ")");
    return bits.join("; ") + (e.parts.length > 1 ? `; combined 1 − Π(1 − p) = ${pct(e.p)}` : "");
  }
  var ingressRisk = (p) => 1 - (1 - p) ** 0.5;
  var hourlyRisk = (p) => 1 - (1 - p) ** (1 / 12);
  function dazzle(sites, target, sub) {
    const parts = [];
    for (const s of sites) {
      if (s.kind !== "asat_laser") continue;
      const elevation = lookAngles(s, sub).elevation;
      const a = lookAngles(target, sub), b = lookAngles(s, sub);
      const ground2 = km(target, s);
      const cos = (a.slantKm ** 2 + b.slantKm ** 2 - (2 * 6371.0088 * Math.sin(ground2 / 6371.0088 / 2)) ** 2) / (2 * a.slantKm * b.slantKm);
      const offAxis = Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
      const mask = unit2((elevation - MASK_MIN_EL) / (MASK_FULL_EL - MASK_MIN_EL));
      const falloff = Math.exp(-((offAxis / OFF_AXIS_DEG) ** 2));
      const p = (s.risk ?? 0.3) * mask * falloff;
      if (p >= 5e-3) parts.push({
        id: s.id,
        name: s.name,
        p: round(p),
        siteP: s.risk ?? 0.3,
        elevation: round(elevation, 1),
        mask: round(mask, 2),
        offAxis: round(offAxis, 1),
        falloff: round(falloff, 3),
        distanceKm: Math.round(ground2)
      });
    }
    parts.sort((a, b) => b.p - a.p);
    return { p: round(combine(parts.map((x) => x.p))), parts };
  }
  function jam(sites, target) {
    const parts = [];
    for (const s of sites) {
      if (s.kind !== "asat_jammer") continue;
      const d = km(s, target), reach = s.reach_km || 400;
      const falloff = Math.exp(-((d / reach) ** 2)), p = (s.risk ?? 0.2) * falloff;
      if (p >= 0.01) parts.push({
        id: s.id,
        name: s.name,
        p: round(p),
        siteP: s.risk ?? 0.2,
        distanceKm: Math.round(d),
        reachKm: Math.round(reach),
        falloff: round(falloff, 3)
      });
    }
    parts.sort((a, b) => b.p - a.p);
    return { p: round(combine(parts.map((x) => x.p))), parts };
  }
  function pctChange(before, after) {
    const b = Math.round(before * 100), a = Math.round(after * 100);
    if (b === a) return `unchanged at ${a}%`;
    if (b <= 0) return `from 0% to ${a}%`;
    return `from ${b}% to ${a}%`;
  }

  // src/timeline.js
  var RATES = [1, 10, 50, 100, 1e3];
  var MAX_RATE = RATES.at(-1);
  var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function eventIndex(stream, t, includeEqual = false) {
    let lo = 0, hi = stream.length;
    while (lo < hi) {
      const mid2 = lo + hi >>> 1;
      const at = stream[mid2].t;
      if (at < t || !includeEqual && at === t) lo = mid2 + 1;
      else hi = mid2;
    }
    return lo;
  }
  function positionAt(route2, t) {
    if (!route2?.length) return { lat: 0, lon: 0, alt: 0 };
    if (t <= route2[0].t) return { ...route2[0] };
    if (t >= route2.at(-1).t) return { ...route2.at(-1) };
    let lo = 0, hi = route2.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (route2[m].t <= t) lo = m;
      else hi = m;
    }
    const a = route2[lo], b = route2[hi], fraction = (t - a.t) / (b.t - a.t);
    let end = b, f = fraction;
    if (a.arc) {
      const { centre, radius: radius2, start: start2, sweep, entry } = a.arc;
      if (!entry || f >= entry.fraction) {
        const along2 = entry ? (f - entry.fraction) / (1 - entry.fraction) : f;
        return { t, ...destination(centre, start2 + sweep * along2, radius2), alt: a.alt + (b.alt - a.alt) * f };
      }
      end = entry;
      f /= entry.fraction;
    }
    const rad2 = Math.PI / 180;
    const v = (p2) => [Math.cos(p2.lat * rad2) * Math.cos(p2.lon * rad2), Math.cos(p2.lat * rad2) * Math.sin(p2.lon * rad2), Math.sin(p2.lat * rad2)];
    const av = v(a), bv = v(end), omega = Math.acos(clamp(av.reduce((s, x, i) => s + x * bv[i], 0), -1, 1));
    const so = Math.sin(omega);
    const p = omega < 1e-7 || Math.abs(so) < 1e-7 ? av.map((x, i) => x + (bv[i] - x) * f) : av.map((x, i) => (x * Math.sin((1 - f) * omega) + bv[i] * Math.sin(f * omega)) / so);
    return { t, lat: Math.atan2(p[2], Math.hypot(p[0], p[1])) / rad2, lon: Math.atan2(p[1], p[0]) / rad2, alt: (a.alt || 0) + ((b.alt || 0) - (a.alt || 0)) * fraction };
  }

  // src/tracks.js
  var KNOT_KMH = 1.852;
  var REPORT_SPAN = 10800;
  var FIX_KM = 1;
  var MIN_BASELINE = 1200;
  var MAX_BASELINE = 10800;
  var CMG_STALE = 21600;
  var CMG_ACCURACY = { deg: 15, kn: 2 };
  var FIX_TRUE_KM = 3;
  var FIX_NEAR = 10800;
  var COMPASS = ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"];
  var NO_COURSE = "None: stopped or drifting";
  var SPEEDS = [["Stopped or drifting", 0, 2], ["Under 8 kt", 2, 8], ["8 to 15 kt", 8, 15], ["15 to 25 kt", 15, 25], ["Over 25 kt", 25, 1e9]];
  var STOPPED_KN = 2;
  var COURSE_TOLERANCE = 10;
  var SPEED_TOLERANCE = 1;
  var RAD2 = Math.PI / 180;
  var tracksLive = (world2) => !!world2?.meta?.moving_targets;
  var isMoving = (world2, pir) => tracksLive(world2) && !!pir?.moving && (!!pir.track || !!pir.absent) && !!pir.reports?.length;
  var partTargets = /* @__PURE__ */ new WeakMap();
  var inParts = (world2, pir) => tracksLive(world2) && !!pir?.parts;
  function movingPart(world2, pir) {
    if (!inParts(world2, pir) || pir.of) return null;
    let target = partTargets.get(pir);
    if (!target) {
      const m = pir.parts.moving;
      target = {
        ...pir,
        id: m.target,
        of: pir.id,
        part: m.id,
        title: m.title,
        extent_m: m.extent_m,
        moving: true,
        motion: m.motion,
        reports: m.reports,
        track: m.track,
        axis: m.axis,
        leaves: m.leaves ?? null,
        absent: !m.track,
        deceivable: false,
        sorties: [],
        inject_text: ""
      };
      for (const k of ["deadline", "escalated"]) Object.defineProperty(target, k, { get: () => pir[k], enumerable: true });
      partTargets.set(pir, target);
    }
    return target;
  }
  var withParts = (world2, pirs) => pirs.flatMap((p) => {
    const m = movingPart(world2, p);
    return m ? [p, m] : [p];
  });
  var requirementId = (pir) => pir?.of || pir?.id;
  var afloat = (world2, pir, t) => !isMoving(world2, pir) || !!pir.track && (pir.leaves == null || t == null || t >= pir.leaves);
  function dtgOf(t) {
    const s = Math.floor(t), r = (s % 86400 + 86400) % 86400;
    return "D" + (1 + Math.floor(s / 86400)) + " " + String(Math.floor(r / 3600)).padStart(2, "0") + String(Math.floor(r / 60) % 60).padStart(2, "0") + "Z";
  }
  var diversions = /* @__PURE__ */ new WeakMap();
  var rejoinsAt = (track) => diversions.get(track)?.until ?? -Infinity;
  function divertTrack(previous, start2, turn5, end) {
    const track = [...previous.filter((p) => p.t < start2.t), start2, turn5, ...previous.filter((p) => p.t >= end.t)];
    diversions.set(track, { previous, from: start2.t, until: end.t });
    return track;
  }
  function trackAt(track, t) {
    let change;
    while ((change = diversions.get(track)) && t < change.from) track = change.previous;
    return track;
  }
  var positionAt2 = (track, t) => positionAt(trackAt(track, t), t);
  function trackState(track, t) {
    track = trackAt(track, t);
    let i = 0;
    for (let k = 0; k < track.length - 1; k++) if (track[k].t <= t) i = k;
    const a = track[i], b = track[i + 1], d = km(a, b), at = positionAt(track, t);
    return { lat: at.lat, lon: at.lon, course: d > 1e-6 ? bearing(a, b) : 0, kn: d / ((b.t - a.t) / 3600) / KNOT_KMH };
  }
  function headingAt(track, t) {
    track = trackAt(track, t + 60);
    let i = 0;
    for (let k = 0; k < track.length - 1; k++) if (track[k].t <= t) i = k;
    const leg = (k) => {
      const a = track[k], b = track[k + 1];
      return km(a, b) > 1e-6 ? bearing(a, b) : null;
    };
    const here = leg(i);
    if (here == null) return 0;
    for (const [from2, to, at] of [[i - 1, i, track[i].t], [i, i + 1, track[i + 1].t]]) {
      if (from2 < 0 || to > track.length - 2) continue;
      const a = leg(from2), b = leg(to);
      if (a == null || b == null) continue;
      const swing = (b - a + 540) % 360 - 180, seconds = Math.max(20, Math.abs(swing) / 1.5), f = (t - at + seconds / 2) / seconds;
      if (f > 0 && f < 1) return (a + swing * f * f * (3 - 2 * f) + 360) % 360;
    }
    return here;
  }
  function truthAt(world2, pir, t) {
    return isMoving(world2, pir) && pir.track ? trackState(pir.track, t) : { lat: pir.lat, lon: pir.lon, course: 0, kn: 0 };
  }
  function trafficNear(world2, t, place2, radiusKm) {
    const out = [];
    if (!tracksLive(world2)) return out;
    for (const v of world2.traffic || []) {
      const route2 = v.route;
      if (t < route2[0].t || t > route2.at(-1).t) continue;
      const s = trackState(route2, t);
      if (km(place2, s) > radiusKm) continue;
      out.push({ id: v.id, kind: v.kind, L: v.L, tint: v.tint, size: v.size, lat: s.lat, lon: s.lon, course: s.course, kn: s.kn });
    }
    return out;
  }
  function deadReckon(datum, course3, kn, t) {
    return destination(datum, course3, kn * KNOT_KMH * Math.max(0, t - datum.at) / 3600);
  }
  function fixesAt(fixes, asOf) {
    const latest = /* @__PURE__ */ new Map();
    for (const f of [...fixes].sort((a, b) => a.t - b.t)) if (f.t <= asOf) latest.set(f.shot, f);
    return [...latest.values()].filter((f) => !f.clear).sort((a, b) => a.at - b.at || a.t - b.t);
  }
  function fixPair(fixes) {
    if (fixes.length < 2) return null;
    const last = fixes.at(-1);
    for (const f of fixes.slice(0, -1).reverse()) if (last.at - f.at >= MIN_BASELINE && last.at - f.at <= MAX_BASELINE) return [f, last];
    return null;
  }
  function madeGood(a, b) {
    const d = km(a, b);
    return { course: d > 1e-6 ? bearing(a, b) : 0, kn: d / ((b.at - a.at) / 3600) / KNOT_KMH };
  }
  function contactsAt(contacts, asOf) {
    const known = [];
    for (const contact of contacts) {
      if (contact.t > asOf || contact.void != null && contact.void <= asOf) continue;
      if (contact.void == null) known.push(contact);
      else {
        const { void: laterRejection, ...then } = contact;
        known.push(then);
      }
    }
    return known.sort((a, b) => a.at - b.at || a.t - b.t);
  }
  function estimate(reports, fixes, motion, t, asOf = t, contacts = [], contactKm = FIX_KM) {
    const known = reports.filter((r) => r.received <= asOf), report = known.at(-1) || reports[0];
    const held = [...fixesAt(fixes, asOf).map((f) => ({ ...f, kind: "fix" })), ...contactsAt(contacts, asOf).map((c) => ({ ...c, kind: "contact" }))].sort((a, b) => a.at - b.at || (a.kind === "contact" ? 0 : 1) - (b.kind === "contact" ? 0 : 1) || a.t - b.t);
    const newest = held.at(-1);
    const datum = newest && newest.at >= report.t ? { kind: newest.kind, id: newest.id, at: newest.at, lat: newest.lat, lon: newest.lon, ...newest.kind === "contact" ? { asset: newest.asset } : {} } : { kind: "report", id: report.id, at: report.t, lat: report.lat, lon: report.lon };
    const pair = fixPair(held), own = pair && datum.at - pair[1].at <= CMG_STALE;
    const way2 = own ? madeGood(...pair) : { course: report.course, kn: report.kn }, acc = own ? CMG_ACCURACY : motion.accuracy;
    const hours = Math.max(0, t - datum.at) / 3600, start2 = datum.kind === "report" ? motion.accuracy.km : datum.kind === "contact" ? contactKm : FIX_KM;
    const growth = Math.hypot(way2.kn * Math.sin(acc.deg * RAD2), acc.kn) * KNOT_KMH, farthest = start2 + motion.top_kn * KNOT_KMH * hours;
    const at = deadReckon(datum, way2.course, way2.kn, t);
    return {
      lat: at.lat,
      lon: at.lon,
      course: way2.course,
      kn: way2.kn,
      by: !own ? "report" : pair.some((p) => p.kind === "fix") ? "fixes" : "contacts",
      datum,
      report,
      radiusKm: Math.min(start2 + growth * hours, farthest),
      farthestKm: farthest,
      age: Math.max(0, t - datum.at)
    };
  }
  function aimer(pir, fixes, contacts = [], contactKm = FIX_KM) {
    const mine = fixes.filter((f) => f.pir === pir.id), memo = /* @__PURE__ */ new Map();
    const aim = (t, asOf = t) => {
      const key = t === asOf ? t : t + "|" + asOf;
      let e = memo.get(key);
      if (!e) {
        if (memo.size > 6e3) memo.clear();
        memo.set(key, e = estimate(pir.reports, mine, pir.motion, t, asOf, contacts, contactKm));
      }
      return e;
    };
    aim.forget = () => memo.clear();
    return aim;
  }
  var aimPoint = (target, t) => target.aim ? target.aim(t) : target;
  function locatedShots(world2, fixes, pirs, asOf = Infinity) {
    const out = /* @__PURE__ */ new Set();
    for (const f of fixesAt(fixes || [], asOf)) {
      const pir = pirs.find((p) => p.id === f.pir);
      if (pir && isMoving(world2, pir) && afloat(world2, pir, f.at) && km(f, positionAt2(pir.track, f.at)) <= FIX_TRUE_KM) out.add(f.shot);
    }
    return out;
  }
  function courseAnswers(course3, kn) {
    if (kn < STOPPED_KN) return [NO_COURSE];
    const out = [];
    COMPASS.forEach((name, i) => {
      const off = Math.abs(((course3 - i * 45 + 180) % 360 + 360) % 360 - 180);
      if (off <= 22.5 + COURSE_TOLERANCE) out.push([off, name]);
    });
    return out.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }
  function speedAnswers(kn) {
    const out = [];
    for (const [name, lo, hi] of SPEEDS) {
      const below = lo === STOPPED_KN ? 0.5 : SPEED_TOLERANCE, above = hi === STOPPED_KN ? 0.5 : SPEED_TOLERANCE;
      if (kn >= lo - below && kn < hi + above) out.push([kn >= lo && kn < hi ? 0 : 1, name]);
    }
    return out.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }
  var RANK = { none: 0, detect: 1, identify: 2, classify: 3, target: 4 };
  function motionKey(world2, fixes, pir, shot, support, asOf = Infinity) {
    if (!isMoving(world2, pir) || !shot) return null;
    if (!afloat(world2, pir, shot.t)) return { course: null, kn: null, made: [], image: { course: false, speed: false }, accept: { course: [], speed: [] } };
    const now = trackState(pir.track, shot.t);
    const image = !!support && !support.deceived && RANK[support.level] >= RANK.identify;
    const sound = fixesAt(fixes.filter((f) => f.pir === pir.id), asOf).filter((f) => km(f, positionAt2(pir.track, f.at)) <= FIX_TRUE_KM), made = [];
    for (let i = 0; i < sound.length; i++) for (let j = i + 1; j < sound.length; j++) {
      const a = sound[i], b = sound[j], gap = b.at - a.at;
      if (gap < MIN_BASELINE || gap > MAX_BASELINE || shot.t < a.at - FIX_NEAR || shot.t > b.at + FIX_NEAR) continue;
      made.push({
        ...madeGood({ ...positionAt2(pir.track, a.at), at: a.at }, { ...positionAt2(pir.track, b.at), at: b.at }),
        fixes: [a.id, b.id],
        off: Math.max(0, a.at - shot.t, shot.t - b.at) + gap / 1e6
      });
    }
    made.sort((x, y) => x.off - y.off);
    const all = (lists) => [...new Set(lists.flat())];
    return {
      course: now.course,
      kn: now.kn,
      made,
      image: { course: image, speed: image },
      accept: {
        course: all([image ? courseAnswers(now.course, now.kn) : [], ...made.map((m) => courseAnswers(m.course, m.kn))]),
        speed: all([image ? speedAnswers(now.kn) : [], ...made.map((m) => speedAnswers(m.kn))])
      }
    };
  }
  function motionOf(world2, fixes, pir, shot, support, asOf = Infinity) {
    if (!inParts(world2, pir)) return motionKey(world2, fixes, pir, shot, support, asOf);
    const target = pir.of ? pir : movingPart(world2, pir);
    return motionKey(world2, fixes, target, shot, support?.parts ? support.parts[target.part] : support, asOf);
  }
  var SEARCH = {
    satellite: { field: 40, steer: 30 },
    radarSatellite: { field: 100, steer: 50 },
    turret: { field: 12, steer: 12 },
    maritimeRadar: { field: 200, steer: 150 },
    // AN/ZPY-3, stand-off
    standoffRadar: { field: 100, steer: 100 },
    // MP-RTIP, stand-off
    radar: { field: 60, steer: 60 },
    // an imaging radar on a close orbit
    // AN/APY-8 Lynx: a strip laid where the operator asks. Its search band is the strip map's at full performance
    // (Sandia, DTIC ADA529750, table 1: 7 to 30 km slant range, 5 to 60 degrees depression; GA-ASI's 2023 data sheet
    // gives the same -5 to -60 degree field of regard): from a Reaper's 7.6 km it reaches from 4.4 km out (60 degrees)
    // to 29 km (30 km slant), a band 25 km wide on either side. The field is one side's band and the steering the
    // same, so the crew's sweep (twice the steering) is the band on both sides, and lower down `band` narrows it.
    tacticalRadar: { field: 25, steer: 25, band: { slantKm: 30, steepest: 60, shallowest: 5 } }
  };
  function searchKind(asset, profile, mode = null) {
    if (asset.kind === "satellite") return asset.sensor === "EO" ? "satellite" : "radarSatellite";
    const p = typeof profile === "string" ? asset.profiles?.[profile] : profile, m = mode || p?.mode;
    if (m === "EO" || m === "IR") return "turret";
    const named = asset.sensors?.find((x) => x.mode === m)?.search;
    if (named && SEARCH[named]) return named;
    if (m === "ISAR") return "maritimeRadar";
    if (m === "SAR") return p?.orbit_km ? "radar" : "standoffRadar";
    return "turret";
  }
  function searchReachKm(asset, profileName, mode = null) {
    const s = SEARCH[searchKind(asset, profileName, mode)];
    return s.steer + s.field / 4;
  }
  function trackReview(world2, fixes, shots, pir, t = world2.duration) {
    if (!isMoving(world2, pir) || !pir.track) return null;
    const from2 = Math.min(pir.reports[0].t, pir.issued), points = [];
    for (let at = Math.ceil(from2 / 1800) * 1800; at <= t; at += 1800) points.push({ t: at, ...trackState(pir.track, at) });
    const legs = pir.track.slice(0, -1).filter((p, i) => pir.track[i + 1].t > from2 && p.t < t).map((p) => {
      const s = trackState(pir.track, Math.max(p.t, from2));
      return { t: Math.max(p.t, from2), course: s.course, kn: s.kn };
    });
    return {
      from: from2,
      to: t,
      points,
      legs,
      reports: pir.reports.filter((r) => r.received <= t).map((r) => {
        const truth = positionAt2(pir.track, r.t), made = madeGood({ ...positionAt2(pir.track, r.t - REPORT_SPAN), at: r.t - REPORT_SPAN }, { ...truth, at: r.t });
        return { ...r, missKm: km(r, truth), trueCourse: made.course, trueKn: made.kn, truth: { lat: truth.lat, lon: truth.lon } };
      }),
      fixes: fixesAt(fixes.filter((f) => f.pir === pir.id), t).map((f) => {
        const truth = positionAt2(pir.track, f.at), missKm = km(f, truth);
        return { ...f, missKm, sound: missKm <= FIX_TRUE_KM, truth: { lat: truth.lat, lon: truth.lon } };
      }),
      marks: fixes.filter((f) => f.pir === pir.id && f.t <= t).length,
      shots: shots.filter((s) => s.pir === pir.id && s.t <= t).map((s) => {
        const truth = trackState(pir.track, s.t);
        return { id: s.id, t: s.t, course: truth.course, kn: truth.kn, answers: { course: courseAnswers(truth.course, truth.kn)[0], speed: speedAnswers(truth.kn)[0] } };
      })
    };
  }
  function reportText(report, motion) {
    if (report.kind === "reckoned") {
      const at = `${Math.abs(report.lat).toFixed(2)}°${report.lat >= 0 ? "N" : "S"} ${Math.abs(report.lon).toFixed(2)}°${report.lon >= 0 ? "E" : "W"}`;
      return `No contact held at sea. If the ships sailed when the indications began, they cleared ${at} about ${dtgOf(report.t)}, ${String(report.course).padStart(3, "0")}° at ${report.kn} kt on the usual departure.
That is ${report.source}: reckoned, not observed. If they sailed, accuracy about ${motion.accuracy.km} km, ${motion.accuracy.deg}°, ${motion.accuracy.kn} kt. Not imagery.`;
    }
    if (report.kind === "sighting") {
      const at = `${Math.abs(report.lat).toFixed(2)}°${report.lat >= 0 ? "N" : "S"} ${Math.abs(report.lon).toFixed(2)}°${report.lon >= 0 ? "E" : "W"}`;
      return `Last reported ${at} at ${dtgOf(report.t)}, by ${report.source}; no course or speed given.
Accuracy about ${motion.accuracy.km} km. Not imagery.`;
    }
    const lat = `${Math.abs(report.lat).toFixed(2)}°${report.lat >= 0 ? "N" : "S"}`, lon = `${Math.abs(report.lon).toFixed(2)}°${report.lon >= 0 ? "E" : "W"}`;
    const way2 = report.kn < STOPPED_KN ? "no way on" : `course ${String(report.course).padStart(3, "0")}°, ${report.kn} kt`;
    return `Last reported ${lat} ${lon} at ${dtgOf(report.t)}, ${way2}, by ${report.source}.
Accuracy about ${motion.accuracy.km} km, ${motion.accuracy.deg}°, ${motion.accuracy.kn} kt. Not imagery.`;
  }

  // src/world-frame.js
  var RAD3 = Math.PI / 180;
  var LINK_KM = 70;
  var HOME_KM = 150;
  var LATTICE = 0.5;
  var HOLD = 1.15;
  var METRES_PER_DEGREE = 111194.93;
  var MAP_LAT = 15;
  function toLocal(frame, place2) {
    const d = km(frame, place2) * 1e3;
    if (d < 1e-4) return { x: 0, z: 0 };
    const b = bearing(frame, place2) * RAD3;
    return { x: d * Math.sin(b), z: -d * Math.cos(b) };
  }
  function toGeo(frame, x, z) {
    const d = Math.hypot(x, z);
    if (d < 1e-4) return { lat: frame.lat, lon: frame.lon };
    return destination(frame, Math.atan2(x, -z) / RAD3, d / 1e3);
  }
  function make(lat, lon, id) {
    const stretch = Math.cos(MAP_LAT * RAD3) / Math.cos(lat * RAD3);
    return {
      lat,
      lon,
      id,
      // frame metres to map metres, and where the frame's origin lies on the map
      mapScale: [stretch, 1],
      mapAt: [lon * METRES_PER_DEGREE * Math.cos(MAP_LAT * RAD3), -lat * METRES_PER_DEGREE]
    };
  }
  var airfields = /* @__PURE__ */ new WeakMap();
  var FIELD_KM = 22;
  function fieldFrames(world2) {
    if (!world2.bases) return [];
    let frames = airfields.get(world2.bases);
    if (!frames) {
      frames = Object.entries(world2.bases).filter(([, p]) => Number.isFinite(p?.lat) && Number.isFinite(p?.lon)).map(([id, p]) => make(p.lat, p.lon, "field:" + id));
      airfields.set(world2.bases, frames);
    }
    return frames;
  }
  var groups = /* @__PURE__ */ new WeakMap();
  function siteGroups(world2) {
    let out = groups.get(world2.pirs);
    if (out) return out;
    out = [];
    for (const pir of world2.pirs) {
      const group = out.find((g) => g.sites.some((s) => km(s, pir) <= LINK_KM));
      if (group) group.sites.push(pir);
      else out.push({ frame: make(pir.lat, pir.lon, "site:" + pir.id), sites: [pir] });
    }
    groups.set(world2.pirs, out);
    return out;
  }
  function frameFor(world2, at, previous = null, eye = null) {
    for (const field of fieldFrames(world2)) {
      const radius2 = previous?.id === field.id ? FIELD_KM * HOLD : FIELD_KM;
      if (km(at, field) < radius2 || eye?.agl < 2e3 && km(eye, field) < radius2) return field;
    }
    let best = null, nearest2 = HOME_KM, held = Infinity;
    for (const group of siteGroups(world2)) for (const site of group.sites) {
      const d = km(site, at);
      if (d < nearest2) {
        nearest2 = d;
        best = group;
      }
      if (previous && group.frame.id === previous.id) held = Math.min(held, d);
    }
    if (previous) {
      if (held < HOME_KM * HOLD) return previous;
      if (previous.id.startsWith("open:") && (!best || nearest2 > HOME_KM / HOLD) && Math.abs(at.lat - previous.lat) < LATTICE * 0.85 && Math.abs(at.lon - previous.lon) < LATTICE * 0.85) return previous;
    }
    if (best) return best.frame;
    const lat = Math.round(at.lat / LATTICE) * LATTICE, lon = Math.round(at.lon / LATTICE) * LATTICE;
    return make(lat, lon, `open:${lat}:${lon}`);
  }

  // src/sensors.js
  var TIERS = ["low", "medium", "high", "very_high"];
  var LEVELS = ["none", "detect", "identify", "classify", "target"];
  var TIER_TEXT = { low: "low", medium: "medium", high: "high", very_high: "very high" };
  var tierRank = (t) => TIERS.indexOf(t);
  var levelRank = (l) => LEVELS.indexOf(l);
  function tierOf(gsd) {
    return gsd < 0.4 ? "very_high" : gsd <= 1 ? "high" : gsd <= 2.5 ? "medium" : "low";
  }
  function niirs(gsd) {
    return Math.max(1, Math.min(8.5, 5 - 3.32 * Math.log10(gsd / 0.63)));
  }
  var MODE_TEXT = {
    EO: "Electro-optical",
    IR: "Infrared",
    SAR: "Synthetic aperture radar",
    ISAR: "Inverse synthetic aperture radar"
  };
  var isRadar = (mode) => mode === "SAR" || mode === "ISAR";
  function isSatellite(a) {
    return a?.kind === "satellite" && a.side === "blue" && !!a.route?.length;
  }
  function isAircraft(a) {
    return a?.kind === "aircraft" && a.side === "blue" && !!a.profiles;
  }
  function collectors(world2) {
    return [...world2.assets.filter(isAircraft), ...world2.satellites.filter(isSatellite)];
  }
  function findCollector(world2, id) {
    return collectors(world2).find((a) => a.id === id);
  }
  var carried = /* @__PURE__ */ new WeakMap();
  function sensorsOf(collector) {
    if (!collector) return [];
    if (collector.sensors?.length) return collector.sensors;
    let list = carried.get(collector);
    if (list) return list;
    list = [];
    if (collector.kind === "satellite") list.push({ mode: collector.sensor, gsd: collector.gsd });
    else for (const p of Object.values(collector.profiles || {})) {
      if (!list.some((x) => x.mode === p.mode)) list.push({ mode: p.mode, gsd: p.gsd, ref_km: p.ref_km, max_km: p.max_km, range_km: p.range_km, land_gsd: p.land_gsd });
      if (p.night_mode && !list.some((x) => x.mode === p.night_mode)) list.push({ mode: p.night_mode, gsd: p.night_gsd, ref_km: p.ref_km, max_km: p.max_km });
    }
    carried.set(collector, list);
    return list;
  }
  var modesOf = (collector) => sensorsOf(collector).map((s) => s.mode);
  var carries = (collector, mode) => sensorsOf(collector).some((s) => s.mode === mode);
  var sensorFor = (collector, mode) => sensorsOf(collector).find((s) => s.mode === mode) || null;
  var carriesCamera = (collector) => modesOf(collector).some((m) => !isRadar(m));
  var carriesRadar = (collector) => modesOf(collector).some(isRadar);
  var sensorReach = (sensor) => sensor.range_km || sensor.max_km || sensor.ref_km * 1.7;
  var longestReach = (asset) => Math.max(0, ...sensorsOf(asset).map(sensorReach));
  var rules = (world2) => world2.meta.rules || {};
  var minElevation = (world2, sat) => rules(world2).satellite_min_elevation?.[sat.sensor] ?? 25;
  var epochOf = (world2) => Date.parse(world2.epoch);
  function satelliteLook(world2, sat, pir, t, mode = null) {
    if (mode && mode !== sat.sensor) return { ok: false, reason: "mode" };
    const at = aimPoint(pir, t), a = lookAngles(at, positionAt(sat.route, t));
    if (a.elevation < minElevation(world2, sat)) return { ok: false, reason: "below" };
    const sun = sunElevation(at.lat, at.lon, epochOf(world2) + t * 1e3);
    mode = sat.sensor;
    const sin = Math.sin(a.elevation * Math.PI / 180);
    const gsd = mode === "EO" ? sat.gsd / sin ** 1.3 : sat.gsd;
    const dark = mode === "EO" && sun < (rules(world2).eo_min_sun_degrees ?? 10);
    return { ok: true, mode, gsd, tier: tierOf(gsd), ...a, sun, dark };
  }
  var passCache = /* @__PURE__ */ new WeakMap();
  var nodeCache = /* @__PURE__ */ new WeakMap();
  function revolution(sat, t) {
    let nodes = nodeCache.get(sat.route);
    if (!nodes) {
      nodes = [];
      for (let i = 1; i < sat.route.length; i++) if (sat.route[i - 1].lat < 0 && sat.route[i].lat >= 0) nodes.push(sat.route[i].t);
      nodeCache.set(sat.route, nodes);
    }
    let n = 0;
    while (n < nodes.length && nodes[n] <= t) n++;
    return n;
  }
  function peakBetween(elevation, lo, hi) {
    while (lo < hi) {
      const mid2 = Math.floor((lo + hi) / 2);
      if (elevation(mid2 + 1) > elevation(mid2)) lo = mid2 + 1;
      else hi = mid2;
    }
    return { t: lo, e: elevation(lo) };
  }
  function passesFor(world2, sat, target, legacy = false) {
    const min = minElevation(world2, sat);
    let routeCache = passCache.get(sat.route);
    if (!routeCache) passCache.set(sat.route, routeCache = { moving: /* @__PURE__ */ new WeakMap(), fixed: /* @__PURE__ */ new Map() });
    let entries = routeCache.fixed;
    if (target.aim) {
      entries = routeCache.moving.get(target.aim);
      if (!entries) routeCache.moving.set(target.aim, entries = /* @__PURE__ */ new Map());
    }
    const key = sat.id + "/" + min + "/" + world2.duration + "/" + legacy + "/" + target.lat + "/" + target.lon;
    if (entries.has(key)) return entries.get(key);
    const el = (t) => lookAngles(aimPoint(target, t), positionAt(sat.route, t)).elevation;
    function edge(outside, inside, rising) {
      const keepVisible = rising || !legacy;
      let drawStart;
      for (let i = 0; i < (legacy ? 8 : 18); i++) {
        const mid2 = (outside + inside) / 2;
        const visible = el(mid2) >= min;
        if (visible === keepVisible) inside = mid2;
        else outside = mid2;
        if (rising && i === 7) drawStart = Math.round(inside);
      }
      const time = legacy ? Math.round(inside) : rising ? Math.ceil(inside * 1e3) / 1e3 : Math.floor(inside * 1e3) / 1e3;
      return rising ? { start: time, ...legacy || target.aim ? {} : { drawStart } } : time;
    }
    const passes = [];
    function close(open3, end, peak) {
      if (!legacy && peak.i != null) {
        const refined = peakBetween(el, route2[Math.max(0, peak.i - 1)].t, route2[Math.min(route2.length - 1, peak.i + 1)].t);
        if (refined.e > peak.e) peak = refined;
      }
      const pass = { sat: sat.id, ...open3, end, tca: peak.t, maxElevation: peak.e };
      if (target.aim) pass.key = "rev" + revolution(sat, pass.tca);
      passes.push(pass);
    }
    function graze(start2, end) {
      const peak = peakBetween(el, start2, end);
      if (peak.e >= min) close(edge(start2, peak.t, true), edge(end, peak.t, false), peak);
    }
    let open2 = null, best = null;
    const route2 = sat.route;
    let before = -Infinity, previous = -Infinity;
    for (let i = 0; i < route2.length; i++) {
      const p = route2[i], prior = route2[i - 1];
      const e = lookAngles(aimPoint(target, p.t), p).elevation;
      if (e >= min) {
        if (!open2) open2 = prior ? edge(prior.t, p.t, true) : { start: p.t };
        if (!best || e > best.e) best = { t: p.t, e, i };
      } else if (open2) {
        close(open2, edge(p.t, prior.t, false), best);
        open2 = best = null;
      } else if (!legacy && prior && previous >= before && previous > e && previous > 0) {
        graze(route2[Math.max(0, i - 2)].t, p.t);
      }
      before = previous;
      previous = e;
    }
    if (open2) close(open2, world2.duration, best);
    else if (!legacy && route2.length > 1 && previous >= before && previous > 0)
      graze(route2.at(-2).t, route2.at(-1).t);
    entries.set(key, passes);
    return passes;
  }
  function accessList(world2, pir, from2 = 0, to = world2.duration) {
    const out = [];
    for (const sat of world2.satellites.filter(isSatellite)) {
      for (const pass of passesFor(world2, sat, pir)) {
        if (pass.end <= from2 || pass.start >= to) continue;
        const look = satelliteLook(world2, sat, pir, pass.tca);
        out.push({ ...pass, mode: sat.sensor, national: !!sat.national, dark: !!look.dark, gsd: look.gsd, tier: look.tier });
      }
    }
    return out.sort((a, b) => a.start - b.start);
  }
  var reachOf = (profile) => profile.range_km || profile.max_km || profile.ref_km * 1.7;
  function standardMode(world2, profile, point, t) {
    if (profile.mode !== "EO" || !profile.night_mode) return profile.mode;
    return sunElevation(point.lat, point.lon, epochOf(world2) + t * 1e3) < (rules(world2).eo_min_sun_degrees ?? 10) ? profile.night_mode : "EO";
  }
  var sharpnessOf = (sensor, slantKm, ship = false) => !isRadar(sensor.mode) ? sensor.gsd * Math.max(0.6, slantKm / sensor.ref_km) : sensor.mode === "ISAR" && !ship ? sensor.land_gsd : sensor.gsd;
  var belowHorizon = (a) => a.elevation < 1;
  var outOfRange = (sensor, a) => a.slantKm > (isRadar(sensor.mode) ? sensor.range_km : sensorReach(sensor));
  var tooSteep = (sensor, a) => sensor.max_el != null && a.elevation > sensor.max_el;
  function clampAircraftPan(asset, from2, mode, cue, pan) {
    if (!pan.x && !pan.z) return pan;
    const sensor = sensorFor(asset, mode);
    if (!sensor) return { x: 0, z: 0 };
    const radar2 = isRadar(mode);
    const allowed2 = (fraction) => {
      const a = lookAngles(toGeo(cue, pan.x * fraction, pan.z * fraction), from2);
      return !belowHorizon(a) && !outOfRange(sensor, a) && !(radar2 && tooSteep(sensor, a));
    };
    if (allowed2(1)) return pan;
    let lo = 0, hi = 1;
    for (let i = 0; i < 18; i++) {
      const mid2 = (lo + hi) / 2;
      if (allowed2(mid2)) lo = mid2;
      else hi = mid2;
    }
    return { x: pan.x * lo, z: pan.z * lo };
  }
  function sensorLook(world2, sensor, angles, sun, ship = false) {
    const mode = sensor.mode;
    if (!isRadar(mode)) {
      if (outOfRange(sensor, angles)) return { ok: false, reason: "range", why: `beyond the camera's ${Math.round(sensorReach(sensor))} km` };
      const gsd2 = sharpnessOf(sensor, angles.slantKm);
      return { ok: true, mode, gsd: gsd2, tier: tierOf(gsd2), dark: mode === "EO" && sun < (rules(world2).eo_min_sun_degrees ?? 10) };
    }
    if (outOfRange(sensor, angles)) return { ok: false, reason: "range", why: `beyond the radar's ${Math.round(sensor.range_km)} km` };
    if (tooSteep(sensor, angles)) return { ok: false, reason: "steep", why: `too steep for the radar (over ${sensor.max_el}°)` };
    const gsd = sharpnessOf(sensor, angles.slantKm, ship);
    return { ok: true, mode, gsd, tier: tierOf(gsd), dark: false };
  }
  function aircraftLook(world2, asset, at, profileName, pir, t, mode = null) {
    const profile = asset.profiles[profileName];
    if (!profile || !(at.alt > 0.05)) return { ok: false, reason: "ground", why: "too low to collect on the target" };
    const point = aimPoint(pir, t), a = lookAngles(point, at);
    if (belowHorizon(a)) return { ok: false, reason: "horizon" };
    const sun = sunElevation(point.lat, point.lon, epochOf(world2) + t * 1e3);
    const sensor = sensorFor(asset, mode || standardMode(world2, profile, point, t));
    if (!sensor) return { ok: false, reason: "mode", ...a };
    const look = sensorLook(world2, sensor, a, sun, !!pir.isar_target);
    return look.ok ? { ...look, ...a, sun } : { ...look, ...a };
  }
  function modeOptions(world2, asset, at, profileName, pir, t) {
    const profile = asset.profiles?.[profileName], point = pir ? aimPoint(pir, t) : null;
    const usual = profile && point ? standardMode(world2, profile, point, t) : profile?.mode;
    return sensorsOf(asset).map((sensor) => {
      const look = profile && pir && at ? aircraftLook(world2, asset, at, profileName, pir, t, sensor.mode) : null;
      return {
        mode: sensor.mode,
        label: sensor.label || MODE_TEXT[sensor.mode],
        usual: sensor.mode === usual,
        ok: !look || look.ok,
        dark: !!look?.dark,
        why: !look || look.ok ? look?.dark ? "no daylight at the target" : "" : look.why || (look.reason === "horizon" ? "target below the horizon" : "no look from here")
      };
    });
  }
  var RES_FOR_LEVEL = { identify: "medium", classify: "high", target: "very_high" };
  function resolutionLevel(pir, mode, tier) {
    const radar2 = isRadar(mode);
    let level;
    if (radar2) {
      const can = mode === "ISAR" ? pir.isar_identifies : pir.sar_identifies;
      level = tierRank(tier) >= tierRank("medium") && (can || pir.level === "identify" && mode === "SAR") ? "identify" : tierRank(tier) >= tierRank(pir.detect_res === "medium" ? "medium" : "low") ? "detect" : "none";
    } else {
      level = "none";
      if (tierRank(tier) >= tierRank(pir.detect_res)) level = "detect";
      for (const [l, res] of Object.entries(RES_FOR_LEVEL)) if (tierRank(tier) >= tierRank(res)) level = l;
      if (mode === "IR" && levelRank(level) > levelRank("identify")) level = LEVELS[levelRank(level) - 1];
    }
    return level;
  }
  function supportOf(pir, shot) {
    if (!pir?.parts || !shot) return rate(pir, shot, shot?.visible ?? 0, true);
    const moving = shot.pir ? shot.pir === pir.parts.moving.target : !!pir.of;
    const own = rate(pir, shot, shot.visible ?? 0, !moving), other = rate(pir, shot, shot.also ?? 0, moving);
    const best = levelRank(other.level) > levelRank(own.level) ? other : own;
    return { ...best, parts: { [pir.parts[moving ? "moving" : "fixed"].id]: own, [pir.parts[moving ? "fixed" : "moving"].id]: other } };
  }
  function rate(pir, shot, visible, covered) {
    const none = { level: "none", meets: false, readings: [], deceived: false, why: "" };
    if (!shot || shot.bumped) return { ...none, why: "not collected" };
    const fx = shot.fx || {};
    if (shot.dark) return { ...none, why: "no daylight at the target" };
    if ((fx.dazzle || 0) >= 0.5) return { ...none, why: "sensor dazzled" };
    if ((fx.jam || 0) >= 0.5) return { ...none, why: "radar jammed" };
    if (visible < 0.25) return { ...none, why: "target obscured or out of frame" };
    const tier = tierOf(shot.gsd), radar2 = isRadar(shot.mode);
    let level = resolutionLevel(pir, shot.mode, tier);
    if (visible < 0.6 && levelRank(level) > levelRank("detect")) level = "detect";
    const deceived = covered && !!fx.ccd && !radar2;
    if (deceived) level = levelRank(level) >= levelRank("detect") ? "detect" : "none";
    if (level === "none") return { ...none, why: "too coarse to show the activity" };
    const identified = levelRank(level) >= levelRank("identify");
    return {
      level,
      deceived,
      meets: !deceived && levelRank(level) >= levelRank(pir.level),
      // what a careful analyst can defensibly report from this image
      readings: identified ? [pir.reading, "CONSISTENT"] : ["CONSISTENT"],
      certainty: !identified ? "POSSIBLE" : radar2 || shot.mode === "IR" || levelRank(level) < levelRank(pir.level) ? "PROBABLE" : "CONFIRMED",
      why: deceived ? "camouflage, concealment and deception over the target" : ""
    };
  }

  // src/red-sky.js
  var DEG = 180 / Math.PI;
  var TWO = Math.PI * 2;
  function scoutFlight(world2, id, base, from2, until, type, ordered = from2 - 1800) {
    const medium = type === "MALE";
    const offset = roll(world2.seed, id + ":phase") * TWO;
    const hand = roll(world2.seed, id + ":hand") < 0.5 ? -1 : 1;
    const radius2 = medium ? 4.8 : 11;
    const speed = medium ? 0.059 : 0.132;
    const centre = destination(world2.bases[base], offset * DEG, radius2 * (1.12 + 0.52 * roll(world2.seed, id + ":offset")));
    const leg = Math.min(1800, from2 - ordered);
    return {
      id,
      type,
      base,
      from: from2,
      until,
      start: from2 - leg,
      end: until + leg,
      centre,
      offset: offset + Math.PI,
      radius: radius2,
      speed,
      hand,
      alt: medium ? 5.2 : 12.7
    };
  }
  function patrolFlight(world2, system, ordered = 0) {
    const from2 = system.from ?? 0, until = system.until ?? world2.duration;
    const leg = Math.min(880, Math.max(0, from2 - ordered));
    const offset = roll(world2.seed, "cap:" + system.id) * TWO;
    return {
      id: system.id,
      type: "PATROL",
      from: from2,
      until,
      start: from2 - leg,
      end: until + leg,
      centre: { lat: system.lat, lon: system.lon },
      offset,
      radius: 20,
      speed: 0.188,
      alt: 8.22,
      hand: roll(world2.seed, "left:" + system.id) < 0.5 ? -1 : 1
    };
  }
  function patrolPair(f, t) {
    const leader = scoutAt(f, t);
    if (!leader) return [];
    const wing = scoutAt(f, Math.max(f.start, t - 1.24));
    const position = destination(wing, wing.heading - 90 * f.hand, 0.276);
    return [leader, { ...wing, ...position, id: f.id + "-2", alt: wing.alt + 0.062 }];
  }
  function trace(f, t) {
    const inside = Math.max(f.from, Math.min(f.until, t)), outside = t - inside;
    const rate2 = f.hand * f.speed / f.radius;
    const turn5 = f.offset + (inside - f.from) * rate2;
    const k = Math.min(1, Math.abs(outside) / 25);
    const bend = outside * rate2 * (1 - k) ** 3;
    const a = turn5 + bend;
    const travel2 = outside * f.speed - bend * f.radius / f.hand;
    const e = f.radius * Math.sin(a) + f.hand * travel2 * Math.cos(a);
    const n = f.radius * Math.cos(a) - f.hand * travel2 * Math.sin(a);
    const tilt = (1 - k) ** 2 * (1 + 2 * k);
    return { e, n, bank: f.hand * tilt * (f.type === "PATROL" ? 10 : f.type === "MALE" ? 6 : 9) };
  }
  function placeOf(f, p) {
    return destination(f.centre, Math.atan2(p.e, p.n) * DEG, Math.hypot(p.e, p.n));
  }
  function transferAt(f, t) {
    const entry = placeOf(f, trace(f, f.from));
    return toward(f.transfer, entry, km(f.transfer, entry) * (t - f.start) / (f.from - f.start));
  }
  function scoutPosition(f, t) {
    if (t < f.start || t >= f.end) return null;
    return { ...f.transfer && t < f.from ? transferAt(f, t) : placeOf(f, trace(f, t)), alt: f.alt };
  }
  function scoutAt(f, t) {
    if (t < f.start || t >= f.end) return null;
    if (f.transfer && t < f.from) {
      const place3 = transferAt(f, t);
      return {
        ...place3,
        id: f.id,
        side: "red",
        role: "patrol",
        type: f.type,
        alt: f.alt,
        bank: 0,
        heading: bearing(place3, placeOf(f, trace(f, f.from))),
        phase: "inbound"
      };
    }
    const p = trace(f, t), a = trace(f, t - 0.25), b = trace(f, t + 0.25);
    const place2 = placeOf(f, p);
    return {
      ...place2,
      id: f.id,
      side: "red",
      role: f.type === "PATROL" ? "patrol" : "scout",
      type: f.type,
      alt: f.alt,
      bank: p.bank,
      heading: (Math.atan2(b.e - a.e, b.n - a.n) * DEG + 360) % 360,
      phase: t < f.from ? "inbound" : t < f.until ? "orbit" : "outbound"
    };
  }
  function skyWindows(seed, duration, sectors, available, blueLooks) {
    const capacity = Math.min(3, Math.max(0, available - 1), Math.floor(available * 0.45));
    if (!capacity || !sectors.length) return [];
    const count = Math.min(Math.floor(0.45 * blueLooks), Math.round(capacity * duration / 14400));
    const visits = [];
    for (let i = 0; i < count; i++) {
      const sat = "ORBIT-" + (i % capacity + 1);
      const n = Math.floor(i / sectors.length), k = i % sectors.length;
      const sector = sectors[(k + Math.floor(roll(seed, "sweep:" + n) * sectors.length)) % sectors.length];
      const t = 60 * Math.floor((i + 0.1 + 0.8 * roll(seed, sat + ":look:" + i)) * duration / (60 * count));
      visits.push({ id: sat + "-" + i, sat, sector, from: t, until: Math.min(t + 240, duration) });
    }
    return visits;
  }

  // src/red-patrols.js
  var DEG2 = 180 / Math.PI;
  var KNOT = 1.852 / 3600;
  var TAU = 2 * Math.PI;
  function patrolsFor(world2) {
    const squadron = [];
    for (const s of Object.values(world2.sectors)) {
      const anchor = s.id === "C" ? destination(s, 177, 44) : s;
      const offshore = s.id === "C" ? 32 : 38;
      for (let i = 0; i < 2; i++) {
        const id = "RED-" + s.id + "-" + (i + 1);
        const radius2 = i ? offshore : 16.5;
        const rate2 = (i ? -1 : 1) * (13 + roll(world2.seed, id + ":speed") * 4) * KNOT;
        const angle = TAU * roll(world2.seed, id + ":angle");
        squadron.push({
          id,
          sector: s.id,
          anchor: { lat: anchor.lat, lon: anchor.lon },
          reserve: !!i,
          kind: i ? "destroyer" : "frigate",
          radius: radius2,
          rate: rate2,
          changes: [{ t: 0, duration: 1, from: radius2, to: radius2, angle, reason: "patrol" }]
        });
      }
    }
    return squadron;
  }
  function course(ship, t) {
    let index = ship.changes.length - 1;
    while (index > 0 && ship.changes[index].t > t) index--;
    const change = ship.changes[index], { from: from2, to, duration, angle } = change;
    const elapsed = Math.max(0, t - change.t), u = Math.min(1, elapsed / duration);
    const blend = u * u * (3 - 2 * u), average = u * u * u * (1 - 0.5 * u);
    const w0 = change.angular ?? ship.rate / from2, w1 = ship.rate / to;
    const a = angle + duration * (u * w0 + average * (w1 - w0)) + w1 * Math.max(elapsed - duration, 0);
    const turn5 = Math.min(1, elapsed / 120), drift = change.radial ?? 0;
    const radius2 = from2 + (to - from2) * blend + drift * elapsed * (1 - turn5) ** 2;
    const radial = (to - from2) * 6 * u * (1 - u) / duration + drift * (1 - turn5) * (1 - 3 * turn5);
    const angular = w0 + (w1 - w0) * blend;
    const tangential = R_EARTH * Math.sin(radius2 / R_EARTH) * angular;
    return {
      angle: a,
      radius: radius2,
      angular,
      radial,
      offset: Math.atan2(tangential, radial),
      kn: Math.hypot(tangential, radial) / KNOT,
      reason: change.reason
    };
  }
  function patrolAt(ship, t) {
    const p = course(ship, t), point = destination(ship.anchor, p.angle * DEG2, p.radius);
    const heading = bearing(point, ship.anchor) + 180 + p.offset * DEG2;
    return {
      id: ship.id,
      kind: ship.kind,
      sector: ship.sector,
      side: "red",
      kn: p.kn,
      course: (heading + 360) % 360,
      assignment: p.reason,
      ...point
    };
  }
  function redirect(ship, t, to, duration, reason, basis) {
    const at = course(ship, t);
    if (Math.abs(at.radius - to) < 0.01 && at.reason === reason) return false;
    ship.changes.push({
      t,
      angle: at.angle,
      angular: at.angular,
      radial: at.radial,
      from: at.radius,
      to,
      duration,
      reason,
      basis
    });
    return true;
  }
  function reviewPatrols(fleet, t, forecast, plan2) {
    const moves = [];
    for (const ship of fleet) {
      const last = ship.changes.at(-1);
      if (ship.reserve || t < last.t + last.duration) continue;
      const p = forecast.find((o) => o.sector === ship.sector);
      const threshold = plan2 === "screen" || plan2 === "recon" ? 0.2 : plan2 === "deceive" ? 0.55 : 0.35;
      const suspicious = (p?.confidence || 0) >= threshold;
      const radius2 = suspicious ? 11.25 : ship.radius;
      if (!redirect(ship, t, radius2, 3600, suspicious ? "investigate" : "patrol", p?.reports || [])) continue;
      moves.push({ id: ship.id, sector: ship.sector, reason: ship.changes.at(-1).reason });
    }
    return moves;
  }
  function picketTransit(ship, t) {
    if (!ship?.reserve || t < ship.changes.at(-1).t) return null;
    const distance2 = Math.abs(course(ship, t).radius - 23);
    return Math.max(120, Math.ceil(1.5 * distance2 / (9 * KNOT)));
  }
  function deployPicket(fleet, sector, t, from2, until, basis) {
    const ship = fleet.find((v) => v.reserve && v.sector === sector);
    const transit = picketTransit(ship, t);
    if (transit == null || from2 - t < transit || until <= from2) return null;
    redirect(ship, t, 23, from2 - t, "picket", [basis]);
    redirect(ship, until, ship.radius, 8400, "return", []);
    return ship.id;
  }
  function positioned(sim, system, t) {
    if (system.sortie) {
      const flight = sim.redWatch?.fighters?.find((f) => f.id === system.sortie);
      const p = flight && scoutAt(flight, t);
      return p ? { ...system, lat: p.lat, lon: p.lon } : system;
    }
    if (!system.patrol && system.kind !== "ship_sam") return system;
    const ship = sim.redWatch?.fleet?.find((v) => system.patrol ? v.id === system.patrol : !system.event && v.sector === system.sector && !v.reserve);
    if (!ship) return system;
    const { lat, lon } = patrolAt(ship, t);
    return { ...system, lat, lon };
  }
  function nearbyRed(sim, view, t) {
    const w = sim?.redWatch;
    if (!w) return {};
    const near = (p, r) => km(view.at, p) < r || !!(view.free && km(view.free, p) < r);
    const reach = view.free ? 92 : Math.min(170, (view.extent || 0) / 1e3 * (view.orbital ? 0.88 : 2.2) + 5);
    const redShips = [], redAir = [];
    for (const ship of w.fleet || []) {
      if (!near(ship.anchor, reach + ship.radius)) continue;
      const p = patrolAt(ship, t);
      if (near(p, reach)) redShips.push(p);
    }
    if (view.free) for (const f of w.fighters || []) {
      for (const p of patrolPair(f, t)) if (near(p, 56)) redAir.push(p);
    }
    if (view.free) for (const f of w.flights || []) {
      const p = scoutAt(f, t);
      if (p && near(p, 46)) redAir.push(p);
    }
    return { ...redShips.length ? { redShips } : {}, ...redAir.length ? { redAir } : {} };
  }

  // src/weather-field.js
  var KM_PER_DEG = 111.2;
  var unit3 = (v) => Math.max(0, Math.min(1, v));
  function hash2(ix, iy, s) {
    let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 2147483647) >>> 0;
    h = Math.imul(h ^ h >>> 13, 1274126177) >>> 0;
    h = (h ^ h >>> 16) >>> 0;
    return (h & 16777215) / 16777216;
  }
  function vnoise(x, y, s) {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    let fx = x - x0, fy = y - y0;
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const a = hash2(x0, y0, s), b = hash2(x0 + 1, y0, s), c = hash2(x0, y0 + 1, s), d = hash2(x0 + 1, y0 + 1, s);
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  }
  function fbm(x, y, s, octaves = 4) {
    let out = 0, amp = 1, total = 0;
    for (let o = 0; o < octaves; o++) {
      out += amp * vnoise(x * 2 ** o, y * 2 ** o, s + 101 * o);
      total += amp;
      amp *= 0.5;
    }
    return out / total;
  }
  function life(m, t) {
    if (m.kind === "typhoon") return 1;
    const x = (t - m.t0) / (m.t1 - m.t0);
    return x <= 0 || x >= 1 ? 0 : Math.min(1, x / 0.3, (1 - x) / 0.3);
  }
  function density(wx, lat, lon, hours) {
    const s = wx.noise_seed, f = wx.flow, t = hours;
    const xa = (lon - f.u * t) / 3.2, ya = (lat - f.v * t) / 3.2;
    const xb = (lon - 1.1 * f.u * t) / 1.3 + 40, yb = (lat - 1.1 * f.v * t) / 1.3 + 40;
    const warp = vnoise(xa * 0.7 + 9, ya * 0.7 + 9, s + 7) - 0.5;
    const deck = 0.62 * fbm(xa + warp, ya - warp, s, 4) + 0.38 * fbm(xb, yb, s + 31, 3);
    const trough = 0.05 * Math.exp(-(((lat - 8) / 6) ** 2)) - 0.05 * Math.exp(-(((lat - 22) / 5) ** 2));
    const env = fbm((lon - f.u * t) / 9 + 5, (lat - f.v * t) / 9 + 5, s + 77, 2);
    let d = unit3((deck + trough + 0.55 * (env - 0.5) - (wx.base ?? 0.37)) * (wx.gain ?? 2.3)) * 0.84;
    const tex = 0.55 + 0.45 * fbm((lon - f.u * t) / 0.9 + 3, (lat - f.v * t) / 0.9, s + 55, 3);
    const cos = Math.cos(lat * Math.PI / 180);
    for (const m of wx.systems || []) {
      const k = life(m, t);
      if (k <= 0) continue;
      const dx = (lon - (m.lon0 + m.dlon * t)) * KM_PER_DEG * cos, dy = (lat - (m.lat0 + m.dlat * t)) * KM_PER_DEG;
      let v;
      if (m.kind === "typhoon") {
        const r = Math.hypot(dx, dy) + 1e-6, th = Math.atan2(dy, dx), R = m.r_km;
        const cdo = Math.exp(-((r / (0.42 * R)) ** 2)), eye = 1 - Math.exp(-((r / 26) ** 2));
        const arms = 0.5 + 0.5 * Math.cos(2 * (th + 2.3 * Math.log(r / 45 + 1) - m.spin * t - m.phase));
        v = unit3(1.05 * cdo * eye + 0.9 * Math.exp(-((r / (1.7 * R)) ** 2)) * arms ** 1.3 * (0.5 + 0.5 * tex));
      } else if (m.kind === "front") {
        const c = Math.cos(m.rot), sn = Math.sin(m.rot);
        const along2 = dx * c + dy * sn;
        const across = -dx * sn + dy * c + (m.bend || 0) * along2 * along2 / m.len_km;
        const wid = m.wid_km * (0.7 + 0.6 * vnoise(along2 / 180 + 3, m.len_km, s + 5));
        v = Math.exp(-((across / wid) ** 2)) * Math.exp(-((along2 / m.len_km) ** 4)) * (0.4 + 0.6 * tex);
      } else {
        v = Math.exp(-((Math.hypot(dx, dy) / m.r_km) ** 2)) * (0.35 + 0.65 * tex);
      }
      d = Math.max(d, unit3(v * k * m.peak));
    }
    return d;
  }
  var OFFSETS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
  function cloudFraction(wx, lat, lon, hours, radiusDeg = 0.25) {
    let sum = 0;
    for (const [ox, oy] of OFFSETS) {
      const x = unit3((density(wx, lat + oy * radiusDeg, lon + ox * radiusDeg, hours) - 0.12) / 0.68);
      sum += x * x * (3 - 2 * x);
    }
    return sum / OFFSETS.length;
  }
  function cflos(n, elevationDeg = 90, aspect = 0.5) {
    const e = Math.max(10, Math.min(90, elevationDeg));
    return (1 - Math.min(Math.max(n, 0), 0.995)) ** (1 + aspect * Math.tan((90 - e) * Math.PI / 180));
  }
  function severe(wx, lat, lon, hours) {
    return density(wx, lat, lon, hours) >= (wx.severe ?? 0.86);
  }
  var briefHour = (world2, t) => world2.meta.metoc_hours.filter((h) => h * 3600 <= t).at(-1) ?? world2.meta.metoc_hours[0];
  var nextBriefHour = (world2, t) => world2.meta.metoc_hours.find((h) => h * 3600 > t) ?? null;
  function metocBrief(world2, hour) {
    const hours = [0, 3, 5.5].map((h) => hour + h), wx = world2.weather;
    const rows = Object.values(world2.sectors).sort((a, b) => a.id < b.id ? -1 : 1).map((s) => ({
      sector: s.id,
      name: s.name,
      clear: hours.map((h) => cflos(cloudFraction(wx, s.lat, s.lon, h), 90, wx.cloud_aspect)),
      severe: hours.some((h) => severe(wx, s.lat, s.lon, h))
    }));
    return {
      hours,
      rows,
      pattern: wx.pattern_text,
      wind: String(wx.flow.from_deg).padStart(3, "0") + "° at " + wx.flow.knots + " kt (" + Math.round(wx.flow.speed_kmh) + " km/h)"
    };
  }

  // src/red-watch.js
  var HOUR = 3600;
  var MEMORY = 4 * HOUR;
  var round2 = (x) => Math.round(100 * x) / 100;
  var inArea = (p, q, extent) => Math.abs(p.lat - q.lat) * 110 < extent && km(p, q) < extent;
  function stationsOf(world2) {
    const areas = Object.values(world2.sectors).filter((s) => s.defended);
    const stations = [];
    for (const site of world2.threats || []) {
      if (site.kind === "fighters" || !Number.isFinite(site.lat + site.lon)) continue;
      const sector = areas.find((s) => s.id === site.sector) || areas.slice().sort((a, b) => km(site, a) - km(site, b))[0];
      if (!sector) continue;
      stations.push({
        id: site.id,
        sector: sector.id,
        lat: site.lat,
        lon: site.lon,
        extent: site.sector ? Math.max(100, sector.ring_km + 52) : 100
      });
    }
    return stations;
  }
  function recentReports(reports, t) {
    return reports.filter((o) => o.t <= t && o.noticed <= t && t - o.t < MEMORY);
  }
  function assessPicture(reports, t) {
    const recent = recentReports(reports, t);
    const latest = /* @__PURE__ */ new Map(), fields2 = /* @__PURE__ */ new Map(), departures = /* @__PURE__ */ new Map(), previous = /* @__PURE__ */ new Map();
    for (const r of recent) {
      if (r.base) {
        const last = fields2.get(r.base);
        if (last && last.t > r.t) continue;
        if (last && last.count > r.count) departures.set(r.base, r);
        fields2.set(r.base, r);
      } else {
        const k = r.source + "/" + r.sector;
        if (r.count && (!previous.has(k) || previous.get(k).t <= r.t)) previous.set(k, r);
        if (!latest.has(k) || latest.get(k).t <= r.t) latest.set(k, r);
      }
    }
    const plots = /* @__PURE__ */ new Map();
    function add(id, report, weight) {
      const age = (t - report.t) / MEMORY;
      const plot = plots.get(id) || { sector: id, confidence: 0, last: -1, sources: [], reports: [] };
      plot.confidence = 1 - (1 - plot.confidence) * (1 - weight * (1 - age) ** 1.65);
      plot.last = Math.max(plot.last, report.t);
      if (!plot.sources.includes(report.source)) plot.sources.push(report.source);
      plot.reports.push(report.id);
      plots.set(id, plot);
    }
    for (const [key, r] of latest) {
      if (!r.count) {
        const past = previous.get(key);
        if (past) add(r.sector, past, 0.22);
        continue;
      }
      add(r.sector, r, Math.min(0.94, (r.source === "radar" ? 0.76 : 0.53) + 0.08 * (r.count - 1)));
    }
    for (const r of departures.values()) {
      if (fields2.get(r.base).count > r.count) continue;
      for (const id of r.reach) add(id, r, 0.37 / Math.sqrt(r.reach.length));
    }
    const forecast = [...plots.values()].map((p) => ({ ...p, confidence: round2(p.confidence) })).filter((p) => p.confidence >= 0.06).sort((a, b) => b.confidence - a.confidence || b.last - a.last || a.sector.localeCompare(b.sector));
    return { forecast, fields: [...fields2.values()], plots: [...latest.values()].filter((r) => r.count) };
  }
  function createRedWatch(world2, legacyPasses = false, command = null) {
    const { duration, seed, bases } = world2;
    const sectors = Object.values(world2.sectors), ids = sectors.map((s) => s.id).sort();
    const stations = stationsOf(world2);
    const sats = world2.satellites.filter(isSatellite);
    const blueLooks = sats.reduce((n, sat) => n + sectors.reduce((m, s) => m + passesFor(world2, sat, s, legacyPasses).length, 0), 0);
    const windows = skyWindows(seed, duration, ids, sats.length, blueLooks);
    const reports = [], flights = [], reviews = [];
    const fleet = patrolsFor(world2);
    const shipRadars = /* @__PURE__ */ new Map();
    for (const site of world2.threats || []) if (site.kind === "ship_sam") {
      const ship = fleet.find((v) => v.sector === site.sector && !v.reserve);
      if (ship) shipRadars.set(site.id, ship);
    }
    const fighters = (world2.threats || []).filter((s) => s.kind === "fighters").map((s) => patrolFlight(world2, s));
    const state = { stations, windows, flights, reports, reviews, blueLooks, fleet, fighters };
    const fields2 = Object.keys(bases).sort();
    const lastSeen = /* @__PURE__ */ new Map(), entered = /* @__PURE__ */ new Map(), sampled = /* @__PURE__ */ new Set();
    let nextFlight = 0, visit = 0;
    function launch(type, base, from2, until, ordered, id) {
      if (!bases[base]) return;
      flights.push(scoutFlight(world2, id, base, from2, until, type, ordered));
    }
    function scramble(system, t, reassignment) {
      const flight = patrolFlight(world2, system, t);
      if (reassignment?.relieves) {
        const previous = fighters.find((f) => f.id === reassignment.relieves);
        previous.end = t;
        flight.start = t;
        flight.transfer = reassignment.origin;
      }
      fighters.push(flight);
      return system.id;
    }
    function dispatch2(t) {
      if (t < nextFlight || !fields2.length) return;
      const type = (visit + (seed & 1)) % 2 ? "MALE" : "HALE";
      const picture2 = command && assessPicture(reports, t);
      const option = (b) => {
        const seen = lastSeen.get(b) ?? -1;
        const away = flights.some((f) => f.base === b && t < f.end);
        const field = picture2?.fields.find((f) => f.base === b);
        const interest = command?.plan === "recon" && !field ? 1 : command?.plan === "screen" && field?.reach.some((id) => picture2.forecast.some((p) => p.sector === id)) ? 0.8 : command?.plan === "disrupt" && field?.count ? 0.6 : 0;
        return interest + (away ? -4 : 0) + (seen < 0 ? 2 : Math.min(1, (t - seen) / (6 * HOUR))) + (bases[b].hosts?.includes(type) ? 0.22 : 0) + 0.24 * roll(seed, "patrol:" + visit + ":" + b);
      };
      const base = fields2.slice().sort((a, b) => option(b) - option(a))[0];
      const from2 = visit === 0 ? 0 : t + 1200;
      launch(type, base, from2, from2 + 2 * HOUR, t - (!visit ? 1200 : 0), "PATROL-" + visit);
      nextFlight = t + 60 * (176 + Math.floor(55 * roll(seed, "patrol-interval:" + visit)));
      visit++;
    }
    function report(source2, observer, t, delay, data) {
      const row = { id: "R" + (reports.length + 1), source: source2, observer, t, noticed: t + delay, ...data };
      reports.push(row);
      return row;
    }
    const sighting = (contacts, place2, extent) => contacts.reduce((n, a) => n + Number(a.airborne && inArea(a, place2, extent)), 0);
    function scan(t, contacts) {
      dispatch2(t);
      const fresh = [];
      if (t % 300 === 0) {
        const active = /* @__PURE__ */ new Map();
        for (const station of stations) {
          const ship = shipRadars.get(station.id);
          const count = sighting(contacts, ship ? patrolAt(ship, t) : station, station.extent);
          if (count > (active.get(station.sector)?.count || 0)) active.set(station.sector, { station, count });
        }
        for (const sector of new Set(stations.map((s) => s.sector))) {
          const hit = active.get(sector), old = entered.get(sector);
          if (!hit && !old) continue;
          if (hit && old && old.count === hit.count && t - old.t < 1200) continue;
          const count = hit?.count || 0, site = hit?.station.id || old.observer;
          const r = report("radar", site, t, 300, { sector, count });
          if (count) {
            entered.set(sector, r);
            fresh.push(r);
          } else entered.delete(sector);
        }
      }
      for (const w of windows) {
        if (t < w.from || t >= w.until || sampled.has(w.id)) continue;
        const s = world2.sectors[w.sector];
        if (obscured(s, t, w.id)) continue;
        const count = sighting(contacts, s, Math.max(235, s.ring_km + 90));
        if (count || t + 60 >= w.until) {
          report("satellite", w.sat, t, 900, { sector: s.id, count });
          sampled.add(w.id);
        }
      }
      for (const f of flights) {
        if (t < f.from || t >= f.until || t >= f.end || (t - f.from) % 600 !== 0) continue;
        const base = bases[f.base];
        if (obscured(base, t, f.id)) continue;
        const count = contacts.filter((a) => !a.airborne && inArea(a, base, 4)).length;
        const reach = base.reach?.length ? base.reach.filter((id) => ids.includes(id)) : ids;
        report(f.type, f.id, t, 480, { base: f.base, count, reach });
        lastSeen.set(f.base, t);
      }
      return fresh;
    }
    function obscured(p, t, key) {
      if (!world2.weather) return false;
      const cover = cloudFraction(world2.weather, p.lat, p.lon, t / HOUR);
      return roll(seed, "mist:" + key + ":" + t) < cover * 0.91;
    }
    function observe(t, add) {
      const { forecast, plots, fields: fields3 } = assessPicture(reports, t);
      for (const r of fields3) {
        add("base_recon", {
          base: r.base,
          name: bases[r.base].name,
          seen: r.count,
          reach: r.reach,
          source: r.source,
          time: r.t,
          report: r.id
        });
      }
      for (const r of plots) add("aircraft_detection", {
        sector: r.sector,
        source: r.source,
        t_detected: r.t,
        count: r.count,
        report: r.id,
        ...command ? { repeated: reports.some((o) => o.sector === r.sector && o.source === r.source && o.count && o.noticed <= t && o.t < r.t && t - o.t < MEMORY) } : {}
      });
      for (const p of forecast) add("anticipated_activity", p);
      for (const ship of fleet) if (ship.reserve)
        add("own_picket", { sector: ship.sector, transit: picketTransit(ship, t) });
      const patrols = reviewPatrols(fleet, t, forecast, command?.plan);
      reviews.push({ t, forecast, patrols, fields: fields3.map((r) => r.id), tracks: plots.map((r) => r.id) });
    }
    return { state, launch, scramble, scan, observe };
  }

  // src/red-commander.js
  var LINE_OF = {};
  var DAZZLE_STAGE = { shape: 1, blind: 1.6, deny: 1 };
  var ESCALATION = 0.8;
  var HIDDEN = 0.25;
  var RADAR_ALSO = 0.75;
  var camera = (o) => o.camera ?? (o.sensor || "EO") === "EO";
  var radar = (o) => o.radar ?? (o.sensor || "EO") !== "EO";
  var LIMIT = { SAT_INTERRUPTION: 1, COMMS_DISRUPTION: 1 };
  var HOUR2 = 3600;
  var WORTH_ORDERING = HOUR2;
  var DISPOSITION = {
    information: "attacks the links: satellites, downlinks and reporting channels",
    protect: "hides the main effort: camouflage and closed airspace",
    counter_recon: "pushes his defences forward: patrols, batteries and reconnaissance of your airfields"
  };
  function disposition(doctrine, seed) {
    const lines2 = Object.keys(doctrine.lines).sort();
    if (seed == null || lines2.length < 2) return { favours: null, neglects: null, weight: () => 1, text: "" };
    const favours = lines2[Math.floor(roll(seed, "red:disposition") * lines2.length) % lines2.length];
    const rest = lines2.filter((l) => l !== favours);
    const neglects = rest[Math.floor(roll(seed, "red:neglect") * rest.length) % rest.length];
    return {
      favours,
      neglects,
      weight: (line) => line === favours ? 1.14 : line === neglects ? 0.9 : 1,
      text: `This commander ${DISPOSITION[favours] || "favours " + doctrine.lines[favours].name.toLowerCase()}.`
    };
  }
  function stageOf(doctrine, snap) {
    const stages = doctrine.stages, { turn: turn5, max_turn: maxTurn = 4 } = snap;
    if (snap.stage) return stages.find((s) => s.key === snap.stage) || stages[0];
    if (turn5 <= 1) return stages[0];
    return turn5 <= Math.max(2, Math.floor((maxTurn + 1) / 2)) ? stages[1] : stages[2];
  }
  var timed = (snap) => snap.t != null;
  function estimate2(doctrine, snap) {
    const obs = snap.observations, st = stageOf(doctrine, snap);
    const of = (k) => obs.filter((o) => o.kind === k);
    const acts = of("own_activity");
    const sorted = (set) => [...set].sort();
    let main = sorted(new Set(acts.filter((o) => o.sensitivity === "high").map((o) => o.sector)));
    if (!main.length) main = sorted(new Set(acts.map((o) => o.sector)));
    const other = sorted(new Set(acts.map((o) => o.sector).filter((s) => !main.includes(s))));
    const detections = {};
    for (const o of of("aircraft_detection")) detections[o.sector] = (detections[o.sector] || 0) + 1;
    const recon = of("base_recon");
    const threatened = sorted(new Set(recon.flatMap((o) => o.reach || [])));
    const lines2 = [], idle = sorted(new Set(acts.filter((o) => o.active === false).map((o) => o.sector)));
    if (main.length) lines2.push(`Main effort to protect: sector(s) ${main.join(", ")}.` + (other.length ? ` Lesser activity in ${other.join(", ")}.` : "") + (idle.length ? ` Nothing under way in ${idle.join(", ")} at present.` : ""));
    if (Object.keys(detections).length) lines2.push("Adversary ISR aircraft were detected over " + Object.entries(detections).sort().map(([s, n]) => `${s} (${n} time${n > 1 ? "s" : ""})`).join(", ") + ".");
    const forecast = of("anticipated_activity");
    for (const p of forecast.slice(0, 2)) lines2.push(`Red expects activity in sector ${p.sector} with ${Math.round(100 * p.confidence)}% confidence from ${p.sources.join(" and ")} reports.`);
    for (const o of recon) if (o.seen != null) {
      lines2.push(`${o.source} saw ${o.seen} aircraft on the ground at ${o.name}. Their tasking and readiness are unknown.`);
    } else lines2.push(`Reconnaissance of ${o.name}: ${(o.ready || []).join(", ") || "nothing"} ready to fly; within reach of sector(s) ${(o.reach || []).join(", ") || "none"}.`);
    const seen = sorted(new Set(of("comms_observed").map((o) => o.channel)));
    if (seen.length) lines2.push(`His reports have been observed moving on: ${seen.join(", ")}.`);
    const passes = of("public_pass");
    if (passes.length) lines2.push(`${passes.length} satellite pass(es) over the area in the hours ahead are predictable from public orbits.`);
    const worst = passes.filter((o) => main.includes(o.sector) && o.threat != null).sort((a, b) => b.threat - a.threat || a.start - b.start)[0];
    if (worst) lines2.push(`Greatest collection threat to the main effort: ${worst.asset} over sector ${worst.sector} at ${worst.time} (${worst.sensor === "EO" ? `optical, about ${worst.gsd} m, ${Math.round(worst.clear * 100)}% chance of a clear line of sight` : `radar, about ${worst.gsd} m, unaffected by cloud`}).`);
    const late = sorted(new Set(passes.filter((o) => o.useful != null && o.useful < 0.6).map((o) => o.asset)));
    if (late.length) lines2.push(`${late.join(", ")} pass${late.length > 1 ? "" : "es"} too late for the imagery to be read and reported before the movements complete.`);
    const covered = passes.filter((o) => camera(o) && !radar(o) && o.clear != null && o.clear < HIDDEN && main.includes(o.sector));
    if (covered.length) lines2.push(`Cloud covers the main effort from ${[...new Set(covered.map((o) => o.asset))].sort().join(", ")}; no measure is needed against those passes.`);
    const silent = sorted(new Set(of("link_silent").map((o) => o.name || o.channel)));
    if (silent.length) lines2.push(`His ${silent.join(" and ")} ${silent.length > 1 ? "are" : "is"} already silent. The other link is left up: a headquarters gone silent would be read as the opening of something larger.`);
    const spent = of("own_history").filter((o) => o.action === "SAT_INTERRUPTION").length;
    if (spent) lines2.push(`${spent} satellite${spent > 1 ? "s" : ""} already interrupted: a further interruption is a larger step, and is weighed as one.`);
    const running = of("own_measure");
    if (running.length) lines2.push(`${running.length} measure${running.length > 1 ? "s" : ""} in force or in preparation` + (snap.capacity ? ` of the ${snap.capacity} his forces can sustain at once.` : "."));
    const temper = disposition(doctrine, snap.seed);
    if (temper.text) lines2.push(temper.text);
    return {
      stage: st.key,
      stageName: st.name,
      intent: st.intent,
      mainEffort: main,
      otherActivity: other,
      detections,
      threatened,
      lines: lines2,
      disposition: temper.favours,
      ...forecast.length ? { forecast } : {}
    };
  }
  function candidates(doctrine, snap) {
    if (!Object.keys(LINE_OF).length) for (const [k, v] of Object.entries(doctrine.lines)) for (const m of v.moves) LINE_OF[m] = k;
    const { observations: obs, turn: turn5 } = snap, est = estimate2(doctrine, snap), st = stageOf(doctrine, snap);
    const now = timed(snap), tempo = snap.tempo || {}, hours = (name) => (tempo[name] ?? 0) * HOUR2;
    const main = new Set(est.mainEffort), lesser = new Set(est.otherActivity), det = est.detections;
    const likely = Object.fromEntries((est.forecast || []).map((p) => [p.sector, p.confidence]));
    const own = Object.fromEntries(obs.filter((o) => o.kind === "own_sector").map((o) => [o.sector, o]));
    const act = Object.fromEntries(obs.filter((o) => o.kind === "own_activity").map((o) => [o.sector, o]));
    const wt = (s, hi = 1, mid2 = 0.7, lo = 0.45) => (main.has(s) ? hi : lesser.has(s) ? mid2 : lo) * (act[s]?.active === false ? 0.45 : 1);
    const temper = disposition(doctrine, snap.seed);
    const spent = obs.filter((o) => o.kind === "own_history" && o.action === "SAT_INTERRUPTION").length;
    const quiet = obs.some((o) => o.kind === "link_silent");
    const hist = obs.filter((o) => o.kind === "own_history");
    const used = (type, target) => hist.filter((o) => o.action === type && o.target === target);
    const last = (type, target) => Math.max(-9, ...used(type, target).map((o) => o.turn_used));
    const final = turn5 >= (snap.max_turn ?? 4), out = [];
    const interrupted = now && hist.some((o) => o.action === "SAT_INTERRUPTION" && snap.t - o.t_used < hours("interrupt_every"));
    const resting = now && hist.some((o) => o.action === "COMMS_DISRUPTION" && snap.t < (o.until ?? o.t_used) + hours("channel_rest"));
    function add(type, target, provenance, score, why) {
      const mv = doctrine.moves[type];
      if (!mv || score <= 0) return;
      const family2 = mv.family === "posture" ? st.posture : st[mv.family];
      let repeat;
      if (now) {
        const ready = (tempo.measures?.[type]?.ready?.[1] ?? 0) * HOUR2;
        if (snap.end != null && snap.t + ready + WORTH_ORDERING > snap.end) return;
        if (type === "SURFACE_PICKET") {
          const hull = obs.find((o) => o.kind === "own_picket" && o.sector === target);
          const earliest = Math.round((tempo.measures?.[type]?.ready?.[0] ?? 0) * 60) * 60;
          if (hull && (hull.transit == null || hull.transit > earliest)) return;
        }
        if (type === "SAT_INTERRUPTION" && interrupted) return;
        if (type === "AIRBORNE_DENIAL" && obs.some((o) => o.source === "radar") && used(type, target).some((o) => snap.t - o.until < hours("again"))) return;
        repeat = used(type, target).some((o) => snap.t - (o.until ?? o.t_used) < hours("again")) ? 0.55 : 1;
      } else {
        if (doctrine.delayed.includes(type) && final) return;
        repeat = last(type, target) === turn5 - 1 ? 0.55 : 1;
      }
      const judgment = snap.seed == null ? 1 : 0.92 + 0.16 * roll(snap.seed, `red:${now ? st.key : turn5}:${type}:${target}`);
      out.push({
        type,
        target,
        provenance,
        score: Math.round(score * family2 * repeat * judgment * temper.weight(LINE_OF[type]) * 1e3) / 1e3,
        principle: mv.principle,
        rationale: doctrine.principles[mv.principle].title.split(":")[0] + ": " + why
      });
    }
    for (const o of obs) {
      if (o.kind === "public_pass") {
        const s = o.sector, eo = camera(o), sar = radar(o), also = eo && sar ? RADAR_ALSO : 1, nat = o.national ? 1.15 : 1;
        const threat = o.threat ?? 1, again = 1 + 0.08 * Math.min(3, (o.passes || 1) - 1), watched = 1 + 0.1 * Math.min(2, det[s] || 0);
        const w = wt(s) * watched * (1 + 0.58 * (likely[s] || 0)), clear = o.clear ?? 1;
        if (eo && !sar && clear < HIDDEN) continue;
        if (eo && own[s] && clear >= HIDDEN) add(
          "DECEPTION",
          s,
          (act[s] || own[s]).obs_id,
          0.95 * w * (0.55 + 0.45 * Math.min(1, threat)) * also,
          `an optical satellite (${o.asset}) passes over sector ${s} at ${o.time || "a known time"}` + (o.clear != null ? ` with a ${Math.round(clear * 100)}% chance of a clear line of sight` : "") + "; cover the activity there" + (sar ? ", though its radar will still see through the cover" : "")
        );
        if (sar) add(
          "DOWNLINK_DEGRADATION",
          o.asset,
          o.obs_id,
          0.8 * w * nat * Math.min(1.1, threat) * again,
          `radar sees through camouflage, so delay what ${o.asset} collects over sector ${s}`
        );
        const site = o.counter, can = o.threat == null || !!site;
        const sure = site ? 0.7 + 0.3 * Math.min(1, site.share ?? 1) : 1, step = ESCALATION ** spent;
        if (can && eo && clear >= HIDDEN) add(
          "SAT_INTERRUPTION",
          o.asset,
          o.obs_id,
          0.9 * w * nat * threat * again * sure * step * (DAZZLE_STAGE[st.key] ?? 1) * also,
          `${o.asset} has a sharp optical pass over sector ${s} at ${o.time || "a known time"}` + (o.clear != null ? ` with a ${Math.round(clear * 100)}% chance of a clear line of sight` : "") + (site ? `, inside the reach of the ${site.name}` : "") + "; dazzle it" + (sar ? ", which leaves it its radar" : "")
        );
        else if (can) add(
          "SAT_INTERRUPTION",
          o.asset,
          o.obs_id,
          0.85 * w * nat * threat * again * sure * step,
          `${o.asset} is a key sensor node over sector ${s}` + (site ? `, within reach of the ${site.name}` : "") + "; take it out of the system"
        );
      } else if (o.kind === "aircraft_detection") {
        const s = o.sector, w = wt(s, 1, 0.8, 0.6) * (1 + 0.2 * ((det[s] || 1) - 1)) * (o.source ? 0.42 + 0.74 * (likely[s] || 0) : 1);
        if (!o.source || own[s] && o.source === "radar") add("AIRBORNE_DENIAL", s, o.obs_id, 0.9 * w, `ISR aircraft have worked sector ${s}; close the airspace over it`);
        add("FIGHTER_CAP", s, o.obs_id, 0.75 * w, `his aircraft return to sector ${s}; have a patrol waiting`);
        if (own[s] && (!o.source || o.source === "radar") && ((det[s] || 0) >= 2 || snap.command && o.repeated)) add("SAM_REDEPLOY", s, o.obs_id, 0.95 * w, `repeated ISR flights over sector ${s}; bring a second battery forward`);
        const lens = o.camera ?? !o.source, both = lens && !!o.radar;
        if (own[s] && act[s] && lens) add(
          "DECEPTION",
          s,
          act[s].obs_id,
          0.7 * w * (both ? RADAR_ALSO : 1),
          `his aircraft have been photographing sector ${s}; cover the activity there` + (both ? ", though the radar they also carry will see through the cover" : "")
        );
      } else if (o.kind === "anticipated_activity") {
        const s = o.sector, basis = o.sources.join(" and ");
        const why = `${basis} reports suggest another flight near sector ${s} (${Math.round(100 * o.confidence)}% confidence)`;
        if (o.confidence >= 0.17) add("FIGHTER_CAP", s, o.obs_id, 1.28 * o.confidence * wt(s, 1, 0.89, 0.76), why);
        if (o.confidence >= 0.38) add(
          "SURFACE_PICKET",
          s,
          o.obs_id,
          1.55 * o.confidence * wt(s, 1, 0.97, 0.92),
          why + ". Send a patrol ship to the sector"
        );
      } else if (o.kind === "own_activity") {
        const s = o.sector;
        if (snap.command && o.active) {
          add("DECEPTION", s, o.obs_id, 0.83 * wt(s), "screen sensitive activity in sector " + s);
          if (own[s]) add("FIGHTER_CAP", s, o.obs_id, 0.6 * wt(s), "maintain an air patrol over sector " + s);
        }
        if (!own[s]) {
          const live = (o.active === false ? 0.45 : 1) * (main.has(s) ? 1 : 0.85);
          add("SURFACE_PICKET", s, o.obs_id, 0.8 * live, `the activity in sector ${s} has no air defence of its own; station a destroyer there`);
          add("FIGHTER_CAP", s, o.obs_id, 0.55 * live, `cover the undefended activity in sector ${s} with a patrol`);
        }
      } else if (o.kind === "base_recon") {
        if (o.seen != null) continue;
        for (const s of o.reach || []) if ((o.ready || []).length) add(
          "FIGHTER_CAP",
          s,
          o.obs_id,
          0.85 * (main.has(s) ? 1 : 0.5),
          `reconnaissance shows ${o.ready.length} aircraft ready at ${o.name}, within reach of sector ${s}`
        );
      } else if (o.kind === "known_airfield") {
        add(
          "UAS_RECON",
          o.base,
          o.obs_id,
          (used("UAS_RECON", o.base).length ? 0.5 : 0.9) * (o.nearness == null ? 1 : 0.82 + 0.18 * o.nearness),
          `watch the flight line at ${o.name} to learn what will fly next`
        );
      } else if (o.kind === "comms_observed") {
        if (!quiet && !resting) add("COMMS_DISRUPTION", o.channel, o.obs_id, 1, `his reports move on ${o.channel}; cut the link and the report does not arrive`);
      } else if (o.kind === "known_infrastructure") {
        if (!quiet && !resting) add("COMMS_DISRUPTION", o.channel, o.obs_id, 0.5, `${o.channel} is fixed infrastructure and his first choice for reporting`);
      }
    }
    for (const s of est.threatened.filter((s2) => own[s2] && obs.some((o) => o.kind === "base_recon" && o.seen == null && o.reach?.includes(s2))).sort()) add(
      "AIRBORNE_DENIAL",
      s,
      own[s].obs_id,
      0.5 * (main.has(s) ? 1 : 0.6),
      `aircraft seen readying within reach of sector ${s}`
    );
    return out;
  }
  function decide(doctrine, snap, select) {
    const order2 = (a, b) => b.score - a.score || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0) || (String(a.target) < String(b.target) ? -1 : String(a.target) > String(b.target) ? 1 : 0);
    const running = timed(snap) ? snap.observations.filter((o) => o.kind === "own_measure") : [];
    if (timed(snap) && running.length >= (snap.capacity ?? Infinity)) return [];
    const open2 = (c) => !running.some((r) => r.target === c.target && (r.action === c.type || r.state === "preparing"));
    const cands = candidates(doctrine, snap).filter(open2).sort(order2);
    const picked = [], kinds = {};
    for (const r of running) kinds[r.action] = (kinds[r.action] || 0) + 1;
    const room = () => picked.length < Math.min(snap.budget, (snap.capacity ?? Infinity) - running.length);
    const take = (c) => {
      if (picked.some((p) => p.target === c.target) || (kinds[c.type] || 0) >= (LIMIT[c.type] ?? 2)) return false;
      kinds[c.type] = (kinds[c.type] || 0) + 1;
      picked.push({
        type: c.type,
        target: c.target,
        provenance: c.provenance,
        rationale: c.rationale,
        principle: c.principle,
        line: LINE_OF[c.type],
        score: c.score
      });
      return true;
    };
    const served = new Set(running.map((r) => LINE_OF[r.action]));
    const fits = (c) => (kinds[c.type] || 0) < (LIMIT[c.type] ?? 2);
    const tops = Object.keys(doctrine.lines).filter((line) => !served.has(line)).map((line) => cands.find((c) => LINE_OF[c.type] === line && (!timed(snap) || fits(c)))).filter(Boolean);
    tops.sort(order2);
    if (select && timed(snap) && snap.budget === 1 && room()) {
      const seen = /* @__PURE__ */ new Set(), legal = [];
      for (const c of [...tops, ...cands]) {
        const key = c.type + "/" + c.target;
        if (!fits(c) || seen.has(key)) continue;
        seen.add(key);
        legal.push(c);
      }
      const preferred = legal.length && select(legal);
      if (preferred && legal.includes(preferred) && take(preferred)) return picked;
    }
    for (const c of tops) if (room()) take(c);
    for (const c of cands) {
      if (!room()) break;
      take(c);
    }
    return picked;
  }

  // src/maritime-routes.js
  var groups2 = {
    COMBATANTS: { name: "GROUP-TERN", radius: 300, variants: ["true", "different"] },
    SAG: { name: "GROUP-KITE", radius: 42, variants: ["true"] },
    SORTIE: { name: "GROUP-PETREL", radius: 260, variants: ["true", "different"] },
    BARRIER: { name: "GROUP-GULL", radius: 3, variants: ["different"] }
  };
  function legFor(p, t) {
    const ready = t + 120;
    const minimum = p.key === "BARRIER" ? 450 : 1200;
    for (let i = 0; i < p.track.length - 1; i++) {
      const a = p.track[i], end = p.track[i + 1];
      if (p.leaves != null && a.t <= p.leaves) continue;
      const from2 = Math.max(ready, a.t);
      if (from2 > ready + minimum || from2 >= p.deadline) return null;
      if (end.t - from2 < minimum) continue;
      const start2 = from2 === a.t ? a : positionAt(p.track, from2);
      const distance2 = km(start2, end);
      if (distance2 * 3600 / (end.t - from2) < STOPPED_KN * KNOT_KMH) return null;
      return { start: start2, end, distance: distance2 };
    }
    return null;
  }
  function choices(world2, sim, t) {
    const result = [];
    for (const p of sim.pirs) {
      const group = groups2[p.key];
      if (!group?.variants.includes(p.variant) || !isMoving(world2, p) || !afloat(world2, p, t) || t < p.issued || t >= p.deadline || t < rejoinsAt(p.track)) continue;
      const leg = legFor(p, t);
      if (!leg) continue;
      const { start: start2, end, distance: distance2 } = leg;
      const at = (start2.t + end.t) / 2;
      const middle = positionAt(p.track, at);
      const offset = Math.min(6, 0.22 * distance2);
      const reach = p.motion.top_kn * KNOT_KMH * (at - start2.t) / 3600;
      for (const [side2, angle] of [["port", -90], ["starboard", 90]]) {
        const turn5 = { t: at, ...destination(middle, bearing(middle, end) + angle, offset) };
        if (km(p, turn5) > group.radius || turn5.lat < 5 || turn5.lat > 25 || turn5.lon < 105 || turn5.lon > 127 || km(start2, turn5) > reach || km(turn5, end) > reach) continue;
        const move = {
          type: "REROUTE",
          target: group.name,
          provenance: group.name + "-" + side2.toUpperCase(),
          sector: p.sector,
          label: "Divert to " + side2,
          rationale: `Shift ${group.name} to ${side2} in sector ${p.sector} for ${Math.round((end.t - start2.t) / 60)} minutes to complicate reacquisition.`
        };
        result.push({ move, p, start: start2, turn: turn5, end });
      }
    }
    return result;
  }
  var routeOptions = (world2, sim, t) => choices(world2, sim, t).map((c) => c.move);
  function groupAt(sim, name, t) {
    const p = sim.pirs.find((q) => q.track && groups2[q.key]?.name === name);
    return p && trackState(p.track, t);
  }
  function revisedReport(r, previous, track, from2, until) {
    if (r.kind === "reckoned" || r.t <= from2 || r.t >= until) return r;
    const old = positionAt(previous, r.t);
    const at = destination(positionAt(track, r.t), bearing(old, r), km(old, r));
    return { ...r, lat: +at.lat.toFixed(4), lon: +at.lon.toFixed(4) };
  }
  function reroute(world2, sim, t, order2) {
    if (order2?.type !== "REROUTE") return null;
    const choice = choices(world2, sim, t).find(({ move: move2 }) => move2.target === order2.target && move2.provenance === order2.provenance);
    if (!choice) return null;
    const { move, p, start: start2, turn: turn5, end } = choice;
    const parent = p.of && sim.pirs.find((q) => q.id === p.of);
    if (world2.pirs.includes(parent || p) || p.of && !parent?.parts?.moving) return null;
    const previous = p.track;
    p.track = divertTrack(previous, start2, turn5, end);
    p.reports = p.reports.map((r) => revisedReport(r, previous, p.track, start2.t, end.t));
    p.aim?.forget();
    if (parent) {
      p.parts = parent.parts = { ...parent.parts, moving: { ...parent.parts.moving, track: p.track, reports: p.reports } };
    }
    const offset = km(turn5, positionAt(previous, turn5.t));
    return {
      label: move.label,
      from: start2.t,
      until: end.t,
      effect: `Changed course at ${dtg(start2.t)}, moved ${offset.toFixed(1)} km off the original line and rejoined at ${dtg(end.t)}.`
    };
  }

  // src/red-command.js
  var PLAN_KEYS = ["screen", "recon", "disrupt", "deceive", "maneuver", "balanced"];
  var emphasis = {
    screen: ["FIGHTER_CAP", "SAM_REDEPLOY", "AIRBORNE_DENIAL", "SURFACE_PICKET"],
    recon: ["UAS_RECON", "SURFACE_PICKET"],
    disrupt: ["COMMS_DISRUPTION", "DOWNLINK_DEGRADATION", "SAT_INTERRUPTION"],
    deceive: ["DECEPTION"],
    maneuver: ["REROUTE", "FIGHTER_CAP"],
    balanced: []
  };
  function family(move) {
    return { UAS_MALE: "UAS_RECON", UAS_HALE: "UAS_RECON", FIGHTER_RETASK: "FIGHTER_CAP", DECOY: "DECEPTION" }[move.type] ?? move.type;
  }
  function pairAllowed(a, b) {
    return !!a && !!b && a.type !== "HOLD" && b.type !== "HOLD" && a.target !== b.target && family(a) !== family(b);
  }
  function createRedCommand(seed) {
    const picture2 = /* @__PURE__ */ new Map(), changes = /* @__PURE__ */ new Map();
    let last = -Infinity, heard = 0, queued = 0;
    const waiting = [];
    const command = {
      seed,
      linkChanged: false,
      plan: PLAN_KEYS[Math.floor(roll(seed, "command:plan") * PLAN_KEYS.length)],
      // Only delivered reports can wake the commander. Same-count refreshes
      // and the initial flight line inventory are not changes in activity.
      next(t, reports, signals, scheduled) {
        while (queued < reports.length) waiting.push(reports[queued++]);
        for (let i = 0; i < waiting.length; ) {
          const r = waiting[i];
          if (r.noticed > t) {
            i++;
            continue;
          }
          waiting.splice(i, 1);
          const key = r.base || r.source + "/" + r.sector, prev = picture2.get(key);
          if (prev && prev.t > r.t) continue;
          picture2.set(key, r);
          if (prev?.count === r.count || !prev && (r.base || !r.count)) continue;
          const where = r.base ? "on ground at " + r.base : "in sector " + r.sector;
          changes.set(key, { t, text: r.source + " reported " + r.count + " aircraft " + where });
        }
        while (heard < signals.length && signals[heard].t <= t) {
          const { channel } = signals[heard++];
          changes.set("link/" + channel, { t, text: "Transmission on " + channel });
        }
        for (const [k, v] of changes) if (t - v.t > 3600) changes.delete(k);
        if (t - last < 720 || !changes.size && !scheduled) return;
        last = t;
        command.linkChanged = [...changes.keys()].some((k) => k.startsWith("link/"));
        const trigger = [...changes.values()].map((v) => v.text).slice(-3).join(" · ") || "Scheduled review";
        changes.clear();
        return trigger;
      }
    };
    return command;
  }
  function redirect2(world2, sim, t, active, move) {
    const old = active.find((r) => r.action === "FIGHTER_CAP" && r.sortie && r.target !== move.target && t >= r.from + 900 && t + 1800 < r.until);
    if (!old) return;
    const f = sim.redWatch.fighters.find((f2) => f2.id === old.sortie);
    const origin = f && scoutPosition(f, t);
    if (!origin) return;
    const travel2 = Math.ceil((km(origin, world2.sectors[move.target]) + f.radius) / f.speed / 60) * 60;
    if (t + travel2 + 900 > old.until) return;
    return {
      ...move,
      type: "FIGHTER_RETASK",
      label: "Redirect fighter patrol",
      relieves: f.id,
      travel: travel2,
      origin,
      rationale: "Shift the patrol from " + old.target + " to " + move.target + " until " + dtg(old.until) + ". " + move.rationale
    };
  }
  function commandOrders(command, world2, sim, log, snapshot, trigger, select) {
    const { t, observations: obs } = snapshot;
    const active = obs.filter((o) => o.kind === "own_measure");
    const free = snapshot.capacity - active.length;
    const detections = obs.filter((o) => o.kind === "aircraft_detection");
    const urgent = trigger !== "Scheduled review";
    const basis = new Map(obs.map((o) => [o.obs_id, o]));
    const canCover = new Set(world2.pirs.filter((p) => p.deceivable && p.issued <= t && p.deadline > t + snapshot.tempo.measures.DECEPTION.ready[1] * 3600).map((p) => p.sector));
    const ranked = /* @__PURE__ */ new Map();
    function offer(m) {
      const kind = family(m), area = m.sector || basis.get(m.provenance)?.sector || m.target;
      const sighted = detections.some((r) => r.sector === area);
      const seenLink = kind === "COMMS_DISRUPTION" && basis.get(m.provenance)?.kind === "comms_observed";
      const weight = (emphasis[command.plan].includes(kind) ? 1.8 : 1) * (sighted || seenLink ? 1.65 : 1);
      const id = [m.type, m.target, m.type === "REROUTE" ? m.provenance : ""].join("/");
      const score = m.score * weight * (0.84 + 0.32 * roll(command.seed, "order:" + t + ":" + id));
      if (ranked.has(id) && ranked.get(id).score >= score) return;
      const line = Object.keys(world2.doctrine.lines).find((k) => world2.doctrine.lines[k].moves.includes(kind)) || "protect";
      ranked.set(id, { ...m, line, score: Math.round(score * 1e3) / 1e3 });
    }
    for (const m of candidates(world2.doctrine, snapshot)) {
      const type = m.type;
      const kit = { FIGHTER_CAP: "CAP", SAM_REDEPLOY: "SAM_MOVE", SURFACE_PICKET: "PICKET" }[type];
      if (kit && !world2.event_systems[kit]) continue;
      if (type === "SURFACE_PICKET" && !obs.some((o) => o.kind === "own_picket" && o.sector === m.target)) continue;
      if (active.some((a) => a.target === m.target && (a.action === type || a.state === "preparing"))) continue;
      if (type === "FIGHTER_CAP" && (urgent || detections.some((d) => d.sector === m.target))) {
        const change = redirect2(world2, sim, t, active, m);
        if (change) offer(change);
      }
      const limit = type === "SAT_INTERRUPTION" || type === "COMMS_DISRUPTION" ? 1 : 2;
      if (free < 1 || active.filter((a) => a.action === type).length >= limit) continue;
      if (type === "UAS_RECON") {
        for (const scout of ["MALE", "HALE"]) {
          if (!active.some((a) => a.scoutType === scout))
            offer({
              ...m,
              type: "UAS_" + scout,
              label: scout + " reconnaissance",
              scout,
              rationale: scout + (scout === "MALE" ? " close orbit. " : " wide orbit. ") + m.rationale
            });
        }
      } else if (type === "DECEPTION") {
        if (canCover.has(m.target)) offer({
          ...m,
          type: "DECOY",
          label: "Decoys and camouflage",
          rationale: "Stage misleading visual signatures in " + m.target + ". Radar can still distinguish them. " + m.rationale
        });
      } else if (type === "SAT_INTERRUPTION") {
        const label = basis.get(m.provenance).sensor === "EO" ? "Laser dazzle" : "Radar jamming";
        offer({ ...m, label, rationale: label + ". " + m.rationale });
      } else offer(m);
    }
    if (free > 0 && active.filter((r) => r.action === "REROUTE").length < 2) {
      for (const m of routeOptions(world2, sim, t)) {
        if (!active.some((a) => a.target === m.target)) offer({ ...m, score: 0.84 });
      }
    }
    const legal = [...ranked.values()].sort((a, b) => b.score - a.score);
    if (!legal.length && !urgent) return [];
    const budget = Math.max(1, Math.min(2, free));
    const recent = sim.red.slice(-3).flatMap((r) => r.moves.map((m) => ({ type: m.type, target: m.target, t: r.t })));
    const context = {
      trigger,
      plan: command.plan,
      budget,
      recent,
      active: active.map((r) => ({ type: r.scoutType ? "UAS_" + r.scoutType : r.action, target: r.target, until: r.until })),
      observations: obs.filter((r) => r.kind === "anticipated_activity").slice(0, 4).map((o) => o.sources.join("/") + " · sector " + o.sector + " · " + Math.round(o.confidence * 100) + "%")
    };
    const hold = {
      type: "HOLD",
      target: "RESERVE",
      provenance: "COMMAND",
      score: 0,
      label: "Hold in reserve",
      rationale: "Maintain active assignments and wait for a change in the picture."
    };
    const supplied = select([...legal, hold], context);
    const orders = Array.isArray(supplied) ? supplied : supplied ? [supplied] : [];
    if (orders.length && orders.length <= budget && orders.every((m) => m === hold || legal.includes(m)) && (orders.length === 1 || pairAllowed(...orders))) {
      const plan2 = log.agents?.find((r) => r.role === "red" && r.t === t)?.plan;
      if (PLAN_KEYS.includes(plan2)) command.plan = plan2;
      return orders;
    }
    if (!legal.length) return [hold];
    if (urgent) {
      if (command.linkChanged) command.plan = "disrupt";
      else if (detections.length) command.plan = roll(command.seed, "contact:" + t) < 0.65 ? "screen" : "maneuver";
      else command.plan = "recon";
    } else if (free === 1 && !detections.length && roll(command.seed, "reserve:" + t) < 0.48) return [hold];
    const response = urgent && legal.find((m) => command.linkChanged ? m.type === "COMMS_DISRUPTION" : detections.some((d) => d.sector === (m.sector ?? m.target)) && emphasis[command.plan].includes(family(m)));
    const top = response || legal[0], support = budget > 1 && urgent && legal.find((m) => pairAllowed(top, m));
    return support ? [top, support] : [top];
  }

  // src/agent-cells.js
  var menus = /* @__PURE__ */ new WeakMap();
  var sameMove = (move, row) => move.type === row.type && move.target === row.target && move.provenance === row.provenance;
  function allowed(moves, budget) {
    return moves.length > 0 && moves.length <= Math.min(2, budget) && moves.every(Boolean) && (moves.length === 1 || pairAllowed(...moves));
  }
  function redSelection(sim, log, t, legal, context) {
    const prior = log.agents?.find((row) => row.role === "red" && row.t === t);
    if (prior) {
      if (prior.source !== "model") return;
      if (log.command !== 1) return legal.find((m) => sameMove(m, prior));
      if (!context || !PLAN_KEYS.includes(prior.plan) || !Array.isArray(prior.orders)) return;
      const moves = prior.orders.map((o) => o && legal.find((m) => sameMove(m, o)));
      return allowed(moves, context.budget) ? moves : void 0;
    }
    if (log.command === 1 && legal.every((move) => move.type === "HOLD")) return;
    if (!menus.has(sim)) menus.set(sim, /* @__PURE__ */ new Map());
    menus.get(sim).set(t, { options: legal, context });
  }
  var whiteKinds = /* @__PURE__ */ new Set(["pir_issued", "white_event", "aircraft_lost", "aircraft_damaged", "turned_away"]);
  var announce = (e) => e.t === 0 ? e.kind === "inject" : whiteKinds.has(e.kind);
  function plainMessage(value) {
    if (typeof value !== "string" || /[<>{}\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(value) || /https?:\/\/|www\.|(?:api[_ -]?key|bearer|sk-[a-z0-9]{8})/i.test(value)) return "";
    const line = value.trim().replace(/\s+/g, " ");
    return line.length >= 12 && line.length <= 180 && /[a-z]/i.test(line) ? line : "";
  }
  function applyWhiteMessages(sim, log) {
    if (log.command === 1) return;
    for (const row of log.agents || []) {
      if (row.role !== "white") continue;
      const event = sim.events.find((e) => e.t === row.t && e.id === row.event && announce(e));
      if (!event) continue;
      const line = row.source === "model" && plainMessage(row.message);
      event.agent = line ? "model" : "scripted";
      if (line) event.detail = "White Cell · " + line + "\n" + event.detail;
    }
  }
  function agentCounts(log, through) {
    const counts = { red: 0, white: 0, fallback: 0 };
    for (const row of log.agents || []) {
      if (row.t > through || row.role !== "red" && row.role !== "white") continue;
      if (row.source === "model") counts[row.role]++;
      else counts.fallback++;
    }
    return counts;
  }
  function redSource(log, t) {
    if (log?.command === 1) {
      const entry = log.agents?.find((r) => r.role === "red" && r.t === t);
      return entry?.source === "model" ? "Model" : entry ? "Local fallback" : "Local";
    }
    if (!log?.agents?.length) return "";
    const row = log.agents.find((r) => r.role === "red" && r.t === t);
    return row?.source === "model" ? "Model" : row ? "Scripted fallback" : "Scripted";
  }
  function redReason(log, order2, reason) {
    const source2 = redSource(log, order2.t);
    if (order2.trigger) return [source2, "Plan " + order2.plan, order2.trigger, reason].filter(Boolean).join(" · ");
    return source2 ? source2 + " · " + reason : reason;
  }
  function opportunity(game2, req) {
    const { t, high } = req;
    const { world: world2, log, sim } = game2;
    if (!Number.isFinite(t) || !Number.isFinite(high) || t < 0 || t > high || high > world2.duration)
      throw new Error("Invalid exercise time.");
    const red = sim.red.find((r) => r.t >= high && menus.get(sim)?.has(r.t));
    const command = log.command === 1;
    const white = command ? whiteCases(sim).find((e) => e.t >= high) : sim.events.find((e) => e.t >= high && !e.agent && announce(e));
    const next = Math.min(red?.t ?? world2.duration, white?.t ?? world2.duration);
    if (next === world2.duration) return { next: -1 };
    if (t !== next) return { next };
    if (red?.t === next && !(command && white?.t === next))
      return { next, role: "red", order: red, command, ...menus.get(sim).get(next) };
    return { next, role: "white", command, event: white };
  }
  function commandPrompt({ order: order2, options, context }) {
    const { trigger, plan: plan2, budget, active, recent, observations } = context;
    const choices2 = options.map(({ type, target, rationale }, i) => ({
      choice: "c" + (i + 1),
      type,
      target,
      rationale,
      ...budget > 1 && { pairs: options.flatMap((o, j) => pairAllowed(options[i], o) ? ["c" + (j + 1)] : []) }
    }));
    return [
      "You control Red against a human in the fictional game Watchfloor. Preserve uncertainty about your side while the player tries to collect reliable evidence.",
      "Use the new observation and results of prior orders to maintain or revise the plan. Avoid repeating ineffective actions. When uncertain, consider scouting or holding in reserve.",
      'Use only the game choices below. Return exactly one JSON object like {"plan":"recon","orders":["c1"]}. Select one plan from plans and one choice. Only add a second choice from the first choice’s pairs list.',
      JSON.stringify({
        time: dtg(order2.t),
        stage: order2.estimate.stageName,
        trigger,
        plan: plan2,
        plans: PLAN_KEYS,
        observations,
        estimate: order2.estimate.lines,
        active,
        recent,
        budget,
        options: choices2
      })
    ].join("\n");
  }
  function casePrompt({ t, title, kind, facts, options }) {
    return [
      "You are White, impartial adjudicator in the fictional Watchfloor game. Decide this case before the engine applies the outcome. Follow the standard in the facts. Neither side is your client.",
      'Choose exactly one option by id. Return just JSON {"ruling":"option id","reason":"one plain sentence of 12 to 180 characters supporting this ruling"}. Use only supplied facts. Do not invent numbers, conditions or intelligence.',
      JSON.stringify({ time: dtg(t), kind, title, facts, options: options.map(({ id, label }) => ({ id, label })) })
    ].join("\n");
  }
  function redPrompt(order2, options) {
    const { stageName, intent, lines: lines2 } = order2.estimate;
    const state = {
      time: dtg(order2.t),
      stage: stageName,
      intent,
      observations: lines2,
      options: options.map(({ type, target, rationale }, i) => ({ choice: "c" + (i + 1), type, target, rationale }))
    };
    return [
      "You play Red in Watchfloor, a fictional strategy game. Select one listed game action consistent with your stage and observations.",
      'Use only the supplied options. Return exactly one JSON object such as {"choice":"c1"} with the selected choice ID. No other text.',
      JSON.stringify(state)
    ].join("\n");
  }
  function whiteFacts(world2, event) {
    const facts = { time: dtg(event.t), title: event.title, ruling: event.detail };
    if (event.t === 0 || event.kind === "pir_issued") {
      facts.issued = world2.pirs.filter((p) => p.issued <= event.t && (!event.t || p.id === event.pir)).map(({ id, title, priority, question, deadline }) => ({ id, title, priority, question, due: dtg(deadline) }));
    }
    return facts;
  }
  function whitePrompt(facts) {
    return [
      "You are the White Cell controller in the fictional game Watchfloor. Announce this issued event to the player in plain English.",
      "Use one concise sentence of 12 to 180 characters. Cover the main change or briefing priority. Do not answer intelligence questions, predict future events, give orders or add facts.",
      'Return exactly one JSON object {"message":"your announcement"} without markup or commentary. Use only these exercise facts.',
      JSON.stringify(facts)
    ].join("\n");
  }
  function ticket(world2, slot) {
    const field = slot.command ? slot.order ? "command" : "ruling" : slot.order ? "choice" : "message";
    const prompt = slot.command ? slot.order ? commandPrompt(slot) : casePrompt(slot.event) : slot.order ? redPrompt(slot.order, slot.options) : whitePrompt(whiteFacts(world2, slot.event));
    const stamp = roll(world2.seed, prompt).toString(36).slice(2);
    return { id: [world2.id, slot.role, slot.next, slot.event?.id || "", stamp].join("/"), prompt, field };
  }
  function agentNext(game2, req) {
    const slot = opportunity(game2, req);
    const status = { next: slot.next, due: !!slot.role, counts: agentCounts(game2.log, req.t) };
    return slot.role ? { ...status, role: slot.role, ...ticket(game2.world, slot) } : status;
  }
  function announcement(value, facts) {
    const line = plainMessage(value);
    if (!line) return "";
    const known = JSON.stringify(facts).toUpperCase();
    if ((line.match(/\bPIR[- ]?\d+[a-z]?\b/gi) || []).some((id) => !known.includes(id.toUpperCase().replace(/^PIR[- ]?/, "PIR-")))) return "";
    const numbers = new Set(known.match(/\d+/g));
    if ((line.match(/\d+/g) || []).some((n) => !numbers.has(n))) return "";
    return line;
  }
  function agentCommit(game2, req) {
    const slot = opportunity(game2, req);
    if (!slot.role || req.id !== ticket(game2.world, slot).id)
      return { ok: false, why: "Agent opportunity expired." };
    const row = { role: slot.role, t: slot.next, source: "scripted" };
    if (slot.command) {
      const answer = req.fallback ? null : req.decision;
      if (slot.role === "red") {
        if (PLAN_KEYS.includes(answer?.plan) && Array.isArray(answer.orders) && answer.orders.length <= 2) {
          const selected = answer.orders.map((id) => slot.options.find((m, i) => id === "c" + (i + 1)));
          if (allowed(selected, slot.context.budget)) {
            const orders = selected.map(({ type, target, provenance }) => ({ type, target, provenance }));
            Object.assign(row, { source: "model", plan: answer.plan, orders, ...orders[0] });
          }
        }
      } else {
        row.event = slot.event.id;
        const option = slot.event.options.find((o) => o.id === answer?.ruling);
        const message = option && announcement(answer.reason, {
          time: dtg(slot.next),
          title: slot.event.title,
          facts: slot.event.facts,
          option: option.label
        });
        if (message) Object.assign(row, { source: "model", ruling: option.id, message });
        else Object.assign(row, slot.event.fallback);
      }
    } else if (slot.role === "red") {
      const move = !req.fallback && slot.options.find((m, i) => req.choice === "c" + (i + 1));
      if (move) {
        const { type, target, provenance } = move;
        Object.assign(row, { source: "model", type, target, provenance });
      }
    } else {
      row.event = slot.event.id;
      const message = !req.fallback && announcement(req.message, whiteFacts(game2.world, slot.event));
      if (message) Object.assign(row, { source: "model", message });
    }
    (game2.log.agents ??= []).push(row);
    game2.save();
    if (row.role === "red" && row.source === "model" && !game2.sim.red.some((r) => r.t === row.t && (row.orders || [row]).every((o) => r.moves.some((m) => sameMove(m, o))))) {
      game2.log.agents.pop();
      game2.log.agents.push({ role: row.role, t: row.t, source: "scripted" });
      game2.save();
      return { source: "scripted" };
    }
    return { source: row.source };
  }

  // src/intercept.js
  function challengingPatrol(sim, at, t) {
    if (!at?.order || at.lost || at.damaged || at.alt < 1 || !["station", "transit"].includes(at.phase)) return null;
    let nearest2 = null, range = 56;
    for (const f of sim.redWatch?.fighters || []) {
      if (t < f.from || t >= f.until) continue;
      const fighter = scoutAt(f, t);
      if (!fighter) continue;
      const distance2 = Math.hypot(km(fighter, at), fighter.alt - at.alt);
      if (distance2 > range) continue;
      nearest2 = f.id;
      range = distance2;
    }
    return nearest2;
  }
  function flybyPair(event, eye, heading, t) {
    const pair = [];
    for (let i = 0; i < 2; i++) {
      const s = t - event.t - i * 5;
      if (s < -5 || s > 65) continue;
      const bend = Math.max(0, s - 5), side2 = i ? -1 : 1;
      const forward = 0.125 + 0.043 * s + 18e-4 * bend * bend;
      const right = side2 * (-0.061 + 0.013 * s + 25e-4 * bend * bend);
      const angle = Math.atan2(side2 * (0.013 + 5e-3 * bend), 0.043 + 36e-4 * bend) * 180 / Math.PI;
      const p = destination(destination(eye, heading, forward), heading + 90, right);
      pair.push({
        ...p,
        id: event.patrol + (i ? "-2" : ""),
        side: "red",
        role: "patrol",
        type: "PATROL",
        phase: "intercept",
        alt: eye.alt / 1e3 + 6e-3 + i * 0.012 + 0.012 * bend,
        heading: heading + angle,
        bank: -side2 * 34 * Math.min(1, bend / 2) * Math.max(0, 1 - bend / 18),
        pitch: 3 + Math.min(6, bend)
      });
    }
    return pair;
  }

  // src/crew.js
  var NUMBER = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
  var COMPASS2 = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  var compass = (deg2) => COMPASS2[Math.round((deg2 % 360 + 360) % 360 / 45) % 8];
  var place = (p) => `${Math.abs(p.lat).toFixed(2)}°${p.lat >= 0 ? "N" : "S"} ${Math.abs(p.lon).toFixed(2)}°${p.lon >= 0 ? "E" : "W"}`;
  var turn = (a, b) => Math.abs((a - b + 540) % 360 - 180);
  var RAD4 = Math.PI / 180;
  var KNOT_MS = 1852 / 3600;
  var companyWords = (n) => `${NUMBER[n] ?? n} vessels in company`;
  var toldBy = (pir) => pir.reports?.[0]?.kind === "reckoned" ? `the reckoning for ${pir.id}` : pir.reports?.[0]?.kind === "sighting" ? `the last sighting of ${pir.id}` : `the last report of ${pir.id}`;
  var groupWords = (pir, n) => pir.motion.words || companyWords(n);
  var SENSOR_WORDS = { turret: "the turret", tacticalRadar: "the Lynx radar", maritimeRadar: "the maritime radar", standoffRadar: "the imaging radar", radar: "the imaging radar" };
  function sweeps(world2, asset, at, profileName, point, t) {
    const crew = world2.meta.crew, cloud = cloudFraction(world2.weather, point.lat, point.lon, t / 3600), own = km(at, point) < 1;
    return sensorsOf(asset).map((sensor) => {
      const kind = searchKind(asset, profileName, sensor.mode), row = SEARCH[kind], radar2 = isRadar(sensor.mode);
      const look = aircraftLook(world2, asset, at, profileName, own ? destination(at, 90, row.steer / 2) : point, t, sensor.mode);
      let width = look.ok ? own ? sweepWidthKm(row, radar2, at.alt) : 2 * row.steer : 0, why = look.ok ? width ? "" : "too low" : "out of reach";
      if (width && !radar2) {
        if (look.dark) {
          width = 0;
          why = "dark";
        } else if (cloud >= crew.camera.blind) {
          width = 0;
          why = "cloud";
        } else width *= (1 - cloud) * (sensor.mode === "IR" ? crew.camera.night : 1);
      }
      return { mode: sensor.mode, kind, radar: radar2, widthKm: width, why, cloud };
    });
  }
  function sweepWidthKm(row, radar2, altKm) {
    let width = 2 * row.steer;
    if (!radar2) return width;
    const h = Math.max(0, altKm);
    width = Math.min(width, 2 * 4.12 * Math.sqrt(h * 1e3));
    if (row.band) {
      const near = h / Math.tan(row.band.steepest * RAD4), far2 = Math.min(Math.sqrt(Math.max(0, row.band.slantKm ** 2 - h * h)), h / Math.tan(row.band.shallowest * RAD4));
      width = Math.min(width, 2 * Math.max(0, far2 - near));
    }
    return width;
  }
  function examineSeconds(world2, asset, kind, radiusKm, rangeKm) {
    const figures = world2.meta.crew.examine;
    if (kind === "turret") return 2 * Math.PI * radiusKm * figures.pass_orbits / asset.speed_kmh * 3600;
    const track = figures.track[kind] || figures.track.radar, dv = (world2.meta.crew.company[kind] || world2.meta.crew.company.radar).kn * KNOT_MS;
    const sigma = Math.hypot(track.fix_m, rangeKm * 1e3 * Math.tan(track.azimuth_deg * RAD4));
    return Math.max(2 * track.revisit_s, (sigma * Math.sqrt(12 * track.revisit_s) / dv) ** (2 / 3));
  }
  function lookSeconds(world2, asset, profileName, radiusKm) {
    return profileName === "close" ? 2 * Math.PI * radiusKm * world2.meta.crew.look_orbits / asset.speed_kmh * 3600 : 0;
  }
  function searchSensor(world2, asset, at, profileName, point, t) {
    return widest(sweeps(world2, asset, at, profileName, point, t));
  }
  function widest(all) {
    const best = all.reduce((a, b) => b.widthKm > a.widthKm + 1e-9 ? b : a);
    return best.widthKm > 0 ? best : null;
  }
  function examination(all) {
    const camera3 = all.filter((s) => !s.radar && s.widthKm > 0).sort((a, b) => b.widthKm - a.widthKm)[0];
    const radar2 = all.filter((s) => s.radar && s.widthKm > 0).sort((a, b) => b.widthKm - a.widthKm)[0];
    return camera3 || radar2 || null;
  }
  function blindReason(options, legacy) {
    if (legacy || options.some((s) => s.why === "cloud")) return "under cloud";
    return options.some((s) => s.why === "dark") ? "in darkness" : "outside sensor coverage";
  }
  var carriesCamera2 = (asset) => sensorsOf(asset).some((s) => !isRadar(s.mode));
  function searchPattern(est, spacingKm, limitKm) {
    const points = [], S = spacingKm, limit = Math.max(limitKm, S);
    if (est.kn >= STOPPED_KN) {
      const reach = Math.max(est.radiusKm, S);
      for (let n = 1; n <= 24; n++) {
        const h = (n - 0.5) * S, L = Math.min(limit, reach + (n - 1) * S);
        if (h - S / 2 >= limit) break;
        points.push({ x: 0, y: h }, { x: -L, y: h }, { x: -L, y: -h }, { x: L, y: -h }, { x: L, y: h }, { x: 0, y: h });
      }
      return { kind: "track line", axis: est.course, spacingKm: S, limitKm: limit, points };
    }
    let x = 0, y = 0;
    const step = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let leg = 0; leg < 96; leg++) {
      const length = (Math.floor(leg / 2) + 1) * S;
      if (length > 2 * limit + S) break;
      x += step[leg % 4][0] * length;
      y += step[leg % 4][1] * length;
      points.push({ x, y });
    }
    return { kind: "expanding square", axis: est.course || 0, spacingKm: S, limitKm: limit, points };
  }
  var frameAt = (frame, t) => deadReckon(frame.datum, frame.course, frame.kn, t);
  function patternPoint(frame, axis, point, t) {
    const origin = frameAt(frame, t), along2 = point.x ? destination(origin, point.x >= 0 ? axis : axis + 180, Math.abs(point.x)) : origin;
    return point.y ? destination(along2, point.y >= 0 ? axis + 90 : axis - 90, Math.abs(point.y)) : along2;
  }
  function candidates2(world2, pir, centre, radiusKm, kind, t, reach = () => true) {
    const rule = world2.meta.crew.detect[kind] || world2.meta.crew.detect.turret, n = pir.motion.company || 2, out = [];
    const alike = (v, o) => rule.deg == null || (Math.max(v.kn, o.kn) < STOPPED_KN || turn(v.course, o.course) <= rule.deg) && Math.abs(v.kn - o.kn) <= rule.kn;
    const truth = afloat(world2, pir, t) ? trackState(pir.track, t) : null;
    if (truth && km(centre, truth) <= radiusKm && reach(truth)) out.push({ key: "S", subject: true, lat: truth.lat, lon: truth.lon, course: truth.course, kn: truth.kn, spanKm: 0, count: n });
    const seen = trafficNear(world2, t, centre, radiusKm + rule.km).filter((v) => reach(v)), keys = /* @__PURE__ */ new Set();
    for (const v of seen) {
      if (km(centre, v) > radiusKm) continue;
      const mates = seen.filter((o) => o !== v && km(v, o) <= rule.km && alike(v, o)).sort((a, b) => km(v, a) - km(v, b) || (a.id < b.id ? -1 : 1)).slice(0, n - 1);
      if (mates.length < n - 1) continue;
      const group = [v, ...mates].sort((a, b) => a.id < b.id ? -1 : 1), key = group.map((g) => g.id).join("+");
      if (keys.has(key)) continue;
      keys.add(key);
      out.push({
        key,
        subject: false,
        ids: group.map((g) => g.id),
        lat: group.reduce((s, g) => s + g.lat, 0) / n,
        lon: group.reduce((s, g) => s + g.lon, 0) / n,
        course: v.course,
        kn: v.kn,
        spanKm: Math.max(...group.map((g) => km(v, g))),
        count: n
      });
    }
    return out;
  }
  function candidateAt(world2, pir, cand, kind, t) {
    if (cand.subject) {
      const s = trackState(pir.track, t);
      return { ...cand, lat: s.lat, lon: s.lon, course: s.course, kn: s.kn, together: true };
    }
    const rule = world2.meta.crew.company[kind] || world2.meta.crew.company.turret, n = cand.ids.length;
    const group = cand.ids.map((id) => world2.traffic.find((v) => v.id === id)).filter((v) => v && t >= v.route[0].t && t <= v.route.at(-1).t).map((v) => trackState(v.route, t));
    if (group.length < n) return { ...cand, together: false, spanKm: Infinity };
    const span2 = Math.max(...group.map((g) => km(group[0], g)));
    const together = group.every((g) => km(group[0], g) <= rule.km && (Math.max(group[0].kn, g.kn) < STOPPED_KN || turn(group[0].course, g.course) <= rule.deg) && Math.abs(group[0].kn - g.kn) <= rule.kn);
    return { ...cand, lat: group.reduce((s, g) => s + g.lat, 0) / n, lon: group.reduce((s, g) => s + g.lon, 0) / n, course: group[0].course, kn: group[0].kn, spanKm: span2, together };
  }
  function makeCrews(world2, sim, ctx) {
    const figures = world2.meta.crew, { say } = ctx;
    if (!figures) return { arrive() {
    }, step() {
      return false;
    }, leave() {
    }, order() {
    }, fixed() {
    }, flying: () => false };
    const note2 = (ac, t, state, words2, more = {}) => {
      const list = sim.crew.get(ac.asset.id) || sim.crew.set(ac.asset.id, []).get(ac.asset.id), last = list.at(-1);
      if (last && last.t === t) Object.assign(last, { state, words: words2, pir: ac.pir?.id || null, ...more });
      else list.push({ t, state, words: words2, pir: ac.pir?.id || null, ...more });
    };
    const close = (ac) => ac.profile === "close";
    const datumOf = (ac, t) => ac.pir.aim(t);
    const offDatum = (c, origin) => {
      const d = km(origin, c);
      return d < 1 ? "at the datum" : `${Math.round(d)} km ${compass(bearing(origin, c))} of the datum`;
    };
    function contactReport(ac, t, at, mode) {
      const hold = ac.crew.hold, c = {
        id: `CR-${String(sim.contacts.length + 1).padStart(3, "0")}`,
        pir: ac.pir.id,
        asset: ac.asset.id,
        t,
        at: t,
        lat: Math.round(at.lat * 1e5) / 1e5,
        lon: Math.round(at.lon * 1e5) / 1e5,
        hold: hold.n
      };
      if (!sim.legacyWatch) {
        hold.mode = mode;
        c.mode = mode;
      }
      sim.contacts.push(c);
      ac.pir.contacts.push(c);
      ac.pir.aim.forget();
      hold.reports++;
      hold.last = t;
      return c;
    }
    function begin(ac, t, why = "") {
      const est = datumOf(ac, t), sensor = searchSensor(world2, ac.asset, ac, ac.profile, close(ac) ? ac : est, t);
      const crew = ac.crew ||= { examined: /* @__PURE__ */ new Map() };
      Object.assign(crew, { state: "look", since: t, looked: 0, datum: est.datum.id, hold: null, target: null, search: null, stoodDown: false, following: false });
      crew.frame = { datum: { lat: est.datum.lat, lon: est.datum.lon, at: est.datum.at }, course: est.course, kn: est.kn };
      crew.limit0 = ctx.risk(ac, ac.centre, t) + figures.risk_margin;
      note2(ac, t, "look", `${ac.pir.id} · searching at datum${why ? " (" + why + ")" : ""}`);
      return sensor;
    }
    function pattern(ac, t) {
      const crew = ac.crew, est = datumOf(ac, t), point = close(ac) ? ac : est, sensor = searchSensor(world2, ac.asset, ac, ac.profile, point, t);
      if (!sensor) return suspend(ac, t);
      const plan2 = searchPattern(est, sensor.widthKm, est.farthestKm);
      crew.frame = { datum: { lat: est.datum.lat, lon: est.datum.lon, at: est.datum.at }, course: est.course, kn: est.kn };
      crew.search = {
        n: sim.searches.length + 1,
        asset: ac.asset.id,
        pir: ac.pir.id,
        from: t,
        until: null,
        frame: crew.frame,
        ...plan2,
        mode: sensor.mode,
        sensor: sensor.kind,
        sweepKm: sensor.widthKm,
        reached: [],
        skipped: 0,
        index: 0,
        point: { lat: est.lat, lon: est.lon },
        end: null
      };
      sim.searches.push(crew.search);
      crew.state = "search";
      say(
        t,
        "crew_search",
        `${ac.asset.name} · ${ac.pir.id} · negative contact at datum`,
        `Commencing ` + (plan2.kind === "track line" ? `track-line search, ${String(Math.round(est.course)).padStart(3, "0")}°.
Track line on the ${ac.pir.reports?.[0]?.kind === "reckoned" ? "reckoned" : "reported"} course, astern of the datum first` : "expanding-square search from datum.\nExpanding square about the datum") + `; ${SENSOR_WORDS[sensor.kind]}, sweep width ${Math.round(sensor.widthKm)} km` + (sensor.radar ? "" : `, ${Math.round(sensor.cloud * 100)}% cloud`) + `. Contacts are examined against ${toldBy(ac.pir)}.`,
        { side: "blue", asset: ac.asset.id, pir: ac.pir.id }
      );
      words(ac, t);
    }
    function covered(ac, t, circuits) {
      const crew = ac.crew, s = crew.search, rejected = [...crew.examined.values()].filter((e) => e.result === "rejected").length;
      say(t, "search_covered", `${ac.asset.name} · ${ac.pir.id} · negative contact so far`, `Circuit ${circuits} of ${s.kind === "track line" ? "track-line" : "expanding-square"} search flown, out to ${Math.round(Math.max(0, ...s.reached.map((r) => r.outKm)))} km from datum; search continues.
${capital2(SENSOR_WORDS[s.sensor])}, sweep width ${Math.round(s.sweepKm)} km; nothing matching ${toldBy(ac.pir)}` + (s.skipped ? `; ${s.skipped} leg${s.skipped === 1 ? "" : "s"} not flown (inside an air-defence envelope beyond the tasked risk)` : "") + `; ${rejected ? NUMBER[rejected] ?? rejected : "no"} contact${rejected === 1 ? "" : "s"} examined and rejected.`, { side: "blue", asset: ac.asset.id, pir: ac.pir.id });
    }
    function words(ac, t) {
      const s = ac.crew.search, origin = frameAt(s.frame, t), from2 = close(ac) ? ac : s.point;
      note2(ac, t, "search", `${ac.pir.id} · ${s.kind} · ${SENSOR_WORDS[s.sensor].replace("the ", "")} · leg ${s.index + 1} · ${Math.round(km(origin, from2))} km from datum`, { search: s.n, leg: s.index + 1 });
    }
    function suspend(ac, t) {
      const crew = ac.crew;
      if (crew.state === "waiting") return;
      crew.state = "waiting";
      note2(ac, t, "waiting", `${ac.pir.id} · search suspended, no usable sensor`);
      if (!crew.suspended) {
        crew.suspended = true;
        say(t, "search_suspended", `${ac.asset.name} · ${ac.pir.id} · search suspended`, `Holding: ` + (carriesCamera2(ac.asset) && !sensorsOf(ac.asset).some((x) => isRadar(x.mode)) ? "camera blind (cloud or darkness), no radar fitted" : "no sensor usable from present position") + ".\nThe search resumes when a sensor can see the surface.", { side: "blue", severity: "moderate", asset: ac.asset.id, pir: ac.pir.id });
      }
    }
    function finish(ac, t, why, stays = true) {
      const crew = ac.crew, s = crew.search;
      if (s && s.until == null) {
        s.until = t;
        s.end = why;
      }
      if (stays) {
        crew.state = "exhausted";
        crew.stoodDown = true;
      }
      const flown2 = s ? `${s.reached.length} leg${s.reached.length === 1 ? "" : "s"} of ${s.kind === "track line" ? "track-line" : "expanding-square"} search flown, out to ${Math.round(Math.max(0, ...s.reached.map((r) => r.outKm)))} km from datum` + (s.skipped ? `; ${s.skipped} leg${s.skipped === 1 ? "" : "s"} not flown (inside an air-defence envelope beyond the tasked risk)` : "") : "no pattern flown";
      const rejected = [...crew.examined.values()].filter((e) => e.result === "rejected").length;
      say(
        t,
        "search_exhausted",
        `${ac.asset.name} · ${ac.pir.id} · search ended, negative contact`,
        `${capital2(why)}. ${stays ? "Holding at datum." : "Datum unchanged."}
Nothing found matching ${toldBy(ac.pir)}. ${capital2(flown2)}; ${rejected ? NUMBER[rejected] ?? rejected : "no"} contact${rejected === 1 ? "" : "s"} examined and rejected.` + (stays ? " A new report or fix restarts the search." : ""),
        { side: "blue", severity: "moderate", asset: ac.asset.id, pir: ac.pir.id }
      );
      if (stays) note2(ac, t, "exhausted", `${ac.pir.id} · search ended, negative contact`);
    }
    const capital2 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    function unexamined(ac, t, sensor, centre) {
      const crew = ac.crew, origin = frameAt(crew.frame, t), reach = (p) => aircraftLook(world2, ac.asset, ac, ac.profile, p, t, sensor.mode).ok;
      return candidates2(world2, ac.pir, centre, sensor.widthKm / 2, sensor.kind, t, reach).filter((c) => {
        const e = crew.examined.get(c.key);
        return !e || e.result === "unseen" && t - e.t >= figures.retry;
      }).sort((a, b) => km(origin, a) - km(origin, b) || (a.key < b.key ? -1 : 1));
    }
    function examine(ac, t, cand, sensor) {
      const crew = ac.crew, origin = frameAt(crew.frame, t), shy = ctx.risk(ac, cand, t) > crew.limit0, camera3 = carriesCamera2(ac.asset) && close(ac) && !shy;
      crew.state = "examine";
      crew.target = { ...cand, foundBy: sensor.kind, since: t, dwell: 0, by: null, shy };
      const what = `${sensor.radar ? NUMBER[cand.count] + " returns" : NUMBER[cand.count] + " vessels"} close together`;
      say(t, "crew_examine", `${ac.asset.name} · ${ac.pir.id} · contact, examining`, `${capital2(SENSOR_WORDS[sensor.kind])} shows ${what}, ${offDatum(cand, origin)}. ` + (camera3 ? "Closing to examine with the turret." : "Examining by radar."), { side: "blue", asset: ac.asset.id, pir: ac.pir.id });
      note2(ac, t, "examine", `${ac.pir.id} · ${camera3 ? "closing to examine" : "examining"} contact, ${offDatum(cand, origin)}`);
    }
    function verdict(ac, t, now, kind, mode) {
      const crew = ac.crew, target = crew.target, origin = frameAt(crew.frame, t), radar2 = kind !== "turret";
      crew.target = null;
      if (now.together) {
        crew.examined.set(target.key, { t, result: "held" });
        if (crew.search && crew.search.until == null) {
          crew.search.until = t;
          crew.search.end = "contact";
        }
        crew.state = "holding";
        crew.hold = { n: sim.holds.length + 1, asset: ac.asset.id, pir: ac.pir.id, key: target.key, subject: !!target.subject, from: t, until: null, by: kind, foundBy: target.foundBy, reports: 0, last: null, unseen: 0, end: null };
        sim.holds.push(crew.hold);
        const c = contactReport(ac, t, now, mode), n = ac.pir.motion.company || 2;
        const observation = `Contact: ${groupWords(ac.pir, n)}, ${place(c)}, ${offDatum(c, origin)}. Matches ${toldBy(ac.pir)}; not identified.
Detected with ${SENSOR_WORDS[target.foundBy]}, examined ${radar2 ? "by radar alone" : "with the turret"}.`;
        say(
          t,
          "contact",
          `${ac.asset.name} · ${ac.pir.id} · holding contact`,
          observation + ` Orbiting the contact; contact reports every ${NUMBER[Math.round(figures.contact_every / 60)] ?? Math.round(figures.contact_every / 60)} minutes.`,
          { side: "blue", severity: "major", asset: ac.asset.id, pir: ac.pir.id, contact: c.id }
        );
        crew.firstNotice = { event: sim.events.at(-1), observation };
        note2(ac, t, "holding", `${ac.pir.id} · holding contact`, { hold: crew.hold.n });
        return;
      }
      crew.examined.set(target.key, { t, result: "rejected" });
      sim.rejections.push({ t, asset: ac.asset.id, pir: ac.pir.id, key: target.key, lat: now.lat, lon: now.lon, by: kind });
      const apart = Number.isFinite(now.spanKm) ? `${now.spanKm.toFixed(1)} km apart` : "no longer together";
      say(t, "crew_rejected", `${ac.asset.name} · ${ac.pir.id} · contact rejected`, `Examined ${radar2 ? "by radar" : "with the turret"}, ${offDatum(now, origin)}: ${NUMBER[target.count]} vessels ${apart}, not in company. Not the reported group; search continues.`, { side: "blue", asset: ac.asset.id, pir: ac.pir.id });
      resume(ac, t);
    }
    function resume(ac, t) {
      const crew = ac.crew;
      if (crew.search && crew.search.until == null) {
        crew.state = "search";
        words(ac, t);
      } else {
        crew.state = "look";
        crew.since = t;
        crew.looked = 0;
        note2(ac, t, "look", `${ac.pir.id} · searching at datum`);
      }
    }
    function release(ac, t, why, title, detail) {
      const crew = ac.crew, hold = crew.hold;
      hold.until = t;
      hold.end = why;
      for (const c of sim.contacts) if (c.hold === hold.n && c.void == null) c.void = t;
      ac.pir.aim.forget();
      crew.examined.set(hold.key, { t, result: "rejected" });
      crew.hold = null;
      say(t, "contact_released", title, detail, { side: "blue", severity: "moderate", asset: ac.asset.id, pir: ac.pir.id });
      begin(ac, t, "contact released");
    }
    return {
      flying: (ac) => !!ac.crew && close(ac) && (ac.crew.state === "search" || ac.crew.state === "examine" || ac.crew.state === "held"),
      arrive(ac, t) {
        ac.crew = null;
        if (!ac.pir?.aim) return;
        if (t >= ac.pir.deadline) {
          ac.crew = { state: "datum", examined: /* @__PURE__ */ new Map(), stoodDown: true };
          note2(ac, t, "datum", `${ac.pir.id} · at datum, LTIOV passed, no search`);
          return;
        }
        if (ac.order?.search === false) {
          ac.crew = { state: "datum", examined: /* @__PURE__ */ new Map(), stoodDown: true };
          note2(ac, t, "datum", `${ac.pir.id} · at datum, no search`);
          return;
        }
        begin(ac, t);
      },
      leave(ac, t, why) {
        const crew = ac.crew;
        if (!crew) return;
        if (!crew.hold && ["search", "examine", "waiting"].includes(crew.state) && (why === "out of fuel" || why === "turned away"))
          finish(ac, t, why === "out of fuel" ? "bingo fuel" : "turned away from the sector", false);
        if (crew.search && crew.search.until == null) {
          crew.search.until = t;
          crew.search.end = why;
        }
        if (crew.hold) {
          crew.hold.until = t;
          crew.hold.end = why;
          const last = `Last contact report ${dtg(crew.hold.last)}.
The estimate is dead-reckoned from that report.`;
          if (!sim.legacyWatch && crew.hold.from === t) {
            const { event, observation } = crew.firstNotice;
            Object.assign(event, {
              kind: "contact_lost",
              title: `${ac.asset.name} · ${ac.pir.id} · single contact report`,
              detail: `${observation}
Tracking ended (${why}). ${last}`
            });
          } else say(
            t,
            "contact_lost",
            `${ac.asset.name} · ${ac.pir.id} · off contact`,
            `Left the contact (${why}). ` + last,
            { side: "blue", severity: "moderate", asset: ac.asset.id, pir: ac.pir.id }
          );
        }
        note2(ac, t, "off", "");
        ac.crew = null;
      },
      order(ac, o, t) {
        const crew = ac.crew;
        if (!crew || ac.phase !== "station" || !ac.pir?.aim) return "the aircraft is not on station for a subject under way";
        if (o.crew === "reject") {
          if (!crew.hold) return "the crew holds no contact";
          release(ac, t, "overruled", `${ac.asset.name} · ${ac.pir.id} · contact released by analyst`, `Contact rejected as not the subject of ${ac.pir.id}. Contact reports withdrawn; search resumed.`);
          return null;
        }
        if (crew.hold) return "crew holding contact: reject it or retask the aircraft";
        if (crew.search && crew.search.until == null) {
          crew.search.until = t;
          crew.search.end = "stopped by the analyst";
        }
        crew.target = null;
        if (o.crew === "hold") {
          crew.state = "held";
          crew.stoodDown = true;
          crew.heldAt = { lat: ac.lat, lon: ac.lon };
          say(t, "search_stopped", `${ac.asset.name} · ${ac.pir.id} · search stopped`, `Holding on analyst's order, ${Math.round(km(datumOf(ac, t), ac))} km from datum.`, { side: "blue", asset: ac.asset.id, pir: ac.pir.id });
          note2(ac, t, "held", `${ac.pir.id} · holding on order, no search`);
        } else if (o.crew === "datum") {
          crew.state = "datum";
          crew.stoodDown = true;
          say(t, "search_stopped", `${ac.asset.name} · ${ac.pir.id} · search stopped, returning to datum`, `Search stopped on analyst's order; returning to orbit the datum.`, { side: "blue", asset: ac.asset.id, pir: ac.pir.id });
          note2(ac, t, "datum", `${ac.pir.id} · at datum, no search`);
        } else if (o.crew === "search") begin(ac, t, "on order");
        else return "unknown word to the crew";
        return null;
      },
      // A fix of the analyst's. Far from the contact a crew holds, it overrules the crew; otherwise it is a new datum,
      // and a crew that is searching or has given up starts again from it.
      fixed(f, t) {
        for (const ac of ctx.aircraft()) {
          const crew = ac.crew;
          if (!crew || ac.phase !== "station" || ac.pir?.id !== f.pir || f.clear) continue;
          if (crew.hold) {
            const held = sim.contacts.filter((c) => c.hold === crew.hold.n).reduce((a, b) => Math.abs(b.at - f.at) < Math.abs(a.at - f.at) ? b : a);
            if (km(held, f) > figures.disagree_km + Math.abs(held.at - f.at) / 3600 * ac.pir.motion.top_kn * KNOT_KMH)
              release(ac, t, "overruled", `${ac.asset.name} · ${ac.pir.id} · contact released, fix disagrees`, `Analyst's fix ${Math.round(km(held, f))} km from the held contact. Contact reports withdrawn; searching from the fix.`);
          } else if (crew.state !== "held" && crew.state !== "datum") begin(ac, t, "new fix");
        }
      },
      step(ac, t, move) {
        const crew = ac.crew, pir = ac.pir, asset = ac.asset;
        if (!crew || !pir?.aim) return false;
        if (crew.state === "held") {
          ac.centre = crew.heldAt;
          return "centre";
        }
        if (crew.state === "datum") return false;
        const est = datumOf(ac, t);
        if (!crew.hold && est.datum.id !== crew.datum) {
          if (est.datum.kind === "contact") {
            if (!crew.following) {
              if (crew.search && crew.search.until == null) {
                crew.search.until = t;
                crew.search.end = "another aircraft holds a contact";
              }
              Object.assign(crew, { state: "look", since: t, looked: 0, following: true, target: null });
              note2(ac, t, "look", `${pir.id} · joining contact held by another aircraft`);
            }
            crew.datum = est.datum.id;
            crew.frame = { datum: { lat: est.datum.lat, lon: est.datum.lon, at: est.datum.at }, course: est.course, kn: est.kn };
          } else {
            crew.following = false;
            if (crew.search && crew.search.until == null) {
              crew.search.until = t;
              crew.search.end = "new datum";
            }
            begin(ac, t, est.datum.kind === "fix" ? "new fix" : "new report");
          }
        }
        if (crew.following && est.age > 2 * figures.contact_every) {
          crew.following = false;
          crew.since = t;
          crew.looked = 0;
          if (!sim.legacyWatch && crew.state === "look") note2(ac, t, "look", pir.id + " · searching from last contact report");
        }
        if (crew.state === "exhausted") return false;
        if (t >= pir.deadline && !crew.hold) {
          finish(ac, t, `LTIOV for ${pir.id} passed`);
          return false;
        }
        if (crew.state === "holding") {
          const hold = crew.hold, kind = hold.by, now = candidateAt(world2, pir, hold.subject ? { subject: true } : { ids: hold.key.split("+"), subject: false }, kind, t);
          if (!now.together) {
            release(ac, t, "parted", `${asset.name} · ${pir.id} · contact released`, `Vessels parted company; not the reported group. Contact reports withdrawn; search resumed.`);
            return false;
          }
          const report = pir.reports.filter((r) => r.received <= t && r.received > hold.from).at(-1);
          if (report && !hold.checked?.includes(report.id)) {
            (hold.checked ||= []).push(report.id);
            const then = candidateAt(world2, pir, hold.subject ? { subject: true } : { ids: hold.key.split("+"), subject: false }, kind, report.t);
            if (km(then, report) > figures.release_km) {
              release(ac, t, "report", `${asset.name} · ${pir.id} · contact released`, `New locating report ${Math.round(km(then, report))} km from the held contact. Contact reports withdrawn; searching from the report.`);
              return false;
            }
          }
          const options = sweeps(world2, asset, ac, ac.profile, now, t);
          const eye = options.find((s2) => s2.widthKm > 0 && s2.mode === hold.mode) || options.find((s2) => s2.widthKm > 0);
          const previouslyBlind = hold.unseen > 0;
          hold.unseen = eye ? 0 : hold.unseen + 60;
          if (hold.unseen > figures.lost) {
            const reason = blindReason(options, sim.legacyWatch);
            hold.until = t;
            hold.end = "lost " + reason;
            crew.hold = null;
            say(
              t,
              "contact_lost",
              `${asset.name} · ${pir.id} · lost contact`,
              `Lost contact ${reason}. Last contact report ${dtg(hold.last)}; searching again.
The estimate is dead-reckoned from that report.`,
              { side: "blue", severity: "moderate", asset: asset.id, pir: pir.id }
            );
            crew.examined.delete(hold.key);
            begin(ac, t, "contact lost");
            return false;
          }
          if (eye && t - hold.last >= figures.contact_every) contactReport(ac, t, now, eye.mode);
          const expired = t >= pir.deadline;
          if (!sim.legacyWatch && (previouslyBlind !== !eye || expired !== !!hold.expired)) {
            hold.expired = expired;
            const status = eye ? "holding contact" : "reacquiring · last contact " + dtg(hold.last);
            note2(ac, t, "holding", pir.id + " · " + status + (expired ? " · LTIOV passed" : ""), { hold: hold.n });
          }
          return false;
        }
        if (crew.state === "examine") {
          const target = crew.target, kind = target.foundBy, now = candidateAt(world2, pir, target, kind, t), camera3 = carriesCamera2(asset) && close(ac) && !target.shy;
          target.lat = now.lat;
          target.lon = now.lon;
          let flew = false;
          if (camera3 && km(ac, now) > figures.examine_km) {
            Object.assign(ac, toward(ac, now, Math.min(move, km(ac, now) - figures.examine_km + 0.5)));
            flew = true;
          }
          if (!camera3 || km(ac, now) <= figures.examine_km + 1) {
            const options = sweeps(world2, asset, ac, ac.profile, now, t);
            const usable = target.shy ? options.filter((s2) => s2.radar) : options;
            const eye = camera3 || target.shy ? examination(usable) : widest(usable);
            target.dwell += 60;
            if (!eye) {
              if (target.dwell >= examineSeconds(world2, asset, "turret", ac.radius, 0)) {
                crew.examined.set(target.key, { t, result: "unseen" });
                crew.target = null;
                const why = sim.legacyWatch ? "Cloud obscured the contact; no other sensor fitted to examine it." : "Unable to examine the contact " + blindReason(usable, false) + ".";
                say(t, "crew_rejected", `${asset.name} · ${pir.id} · contact not examined`, why + " Search continues; contact to be re-examined.", { side: "blue", asset: asset.id, pir: pir.id });
                resume(ac, t);
              }
            } else if (target.dwell >= examineSeconds(world2, asset, eye.radar ? eye.kind : "turret", ac.radius, km(ac, now))) {
              const by = eye.radar ? eye.kind : "turret";
              verdict(ac, t, candidateAt(world2, pir, target, by, t), by, eye.mode);
            }
          }
          if (flew) return true;
          if (camera3) {
            ac.centre = { lat: now.lat, lon: now.lon };
            return "centre";
          }
          return false;
        }
        const searching = crew.state === "search", s = crew.search;
        const centre = close(ac) ? { lat: ac.lat, lon: ac.lon } : searching ? s.point : { lat: est.lat, lon: est.lon };
        const sensor = searchSensor(world2, asset, ac, ac.profile, centre, t);
        if (!sensor) {
          suspend(ac, t);
          return false;
        }
        if (crew.state === "waiting") {
          if (s && s.until == null) {
            crew.state = "search";
            words(ac, t);
          } else {
            crew.state = "look";
            crew.since = t;
            crew.looked = 0;
            if (!sim.legacyWatch) note2(ac, t, "look", pir.id + (crew.following ? " · joining contact held by another aircraft" : " · search resumed at datum"));
          }
        }
        const [found] = unexamined(ac, t, sensor, centre);
        if (found) {
          examine(ac, t, found, sensor);
          return false;
        }
        if (crew.state === "look") {
          if (!close(ac)) crew.looked = Infinity;
          else if (ac.centre && km(ac, ac.centre) <= ac.radius + move) crew.looked += 60;
          if (!crew.following && crew.looked >= lookSeconds(world2, asset, ac.profile, ac.radius)) pattern(ac, t);
          return false;
        }
        while (s.index < s.points.length) {
          const goal = patternPoint(s.frame, s.axis, s.points[s.index], t);
          if (s.checked !== s.index) {
            s.checked = s.index;
            if (ctx.risk(ac, goal, t) > crew.limit0) {
              s.skipped++;
              s.index++;
              continue;
            }
          }
          const from2 = close(ac) ? ac : s.point, d = km(from2, goal);
          if (d > move) {
            const next = toward(from2, goal, move);
            if (close(ac)) Object.assign(ac, next);
            else s.point = next;
          } else {
            if (close(ac)) Object.assign(ac, { lat: goal.lat, lon: goal.lon });
            else s.point = goal;
            s.reached.push({ t, index: s.index, outKm: km(frameAt(s.frame, t), goal) });
            s.index++;
            if (s.index < s.points.length) words(ac, t);
          }
          break;
        }
        if (s.index >= s.points.length) {
          finish(ac, t, "the pattern has covered the circle the subject could have reached");
          return false;
        }
        const circuits = Math.floor(s.index / (s.kind === "track line" ? 6 : 4));
        if (circuits > (s.told || 0)) {
          s.told = circuits;
          if (s.reached.length) covered(ac, t, circuits);
        }
        if (!close(ac)) {
          ac.centre = ctx.station(ac, pir, s.point, t).centre;
          return "centre";
        }
        return true;
      }
    };
  }
  function crewAt(sim, id, t) {
    let row = null;
    for (const r of sim.crew?.get(id) || []) {
      if (r.t > t) break;
      row = r;
    }
    return row && row.state !== "off" ? row : null;
  }
  function searchAt(sim, id, t) {
    const s = (sim.searches || []).filter((x) => x.asset === id && x.from <= t).at(-1);
    if (!s) return null;
    const at = Math.min(t, s.until ?? t), reached = s.reached.filter((r) => r.t <= t), last = reached.at(-1);
    const active = s.until == null || t < s.until;
    const { n, asset, pir, from: from2, frame, kind, axis, spacingKm, limitKm, points, mode, sensor, sweepKm } = s;
    return {
      n,
      asset,
      pir,
      from: from2,
      frame,
      kind,
      axis,
      spacingKm,
      limitKm,
      points,
      mode,
      sensor,
      sweepKm,
      reached,
      active,
      until: active ? null : s.until,
      end: active ? null : s.end,
      origin: frameAt(s.frame, at),
      done: last ? last.index + 1 : 0,
      ground: s.points.map((p) => patternPoint(s.frame, s.axis, p, at))
    };
  }
  function holdAt(sim, id, t) {
    const hold = (sim.holds || []).filter((h) => h.asset === id && h.from <= t && (h.until == null || t < h.until)).at(-1);
    if (!hold) return null;
    const latest = sim.contacts.findLast((c) => c.hold === hold.n && c.t <= t);
    const report = latest?.void > t ? { ...latest } : latest;
    if (report !== latest) delete report.void;
    return { n: hold.n, asset: hold.asset, pir: hold.pir, from: hold.from, by: hold.by, foundBy: hold.foundBy, report };
  }

  // src/climb.js
  var OLD_RAMP = 600;
  var lawOf = (asset) => asset.climb || { cruise_km: asset.cruise_alt_km, ramp: OLD_RAMP };
  function climbHeight(law, fromKm, seconds) {
    const top = law.cruise_km;
    const h0 = Math.min(Math.max(fromKm, 0), top);
    if (h0 >= top || !(seconds > 0)) return h0;
    if (law.ramp) return Math.min(top, h0 + top * seconds / law.ramp);
    const H = top * 1e3, k = law.k_per_s, end = law.top_mps / k, u0 = H - h0 * 1e3 + end, u = u0 * Math.exp(-k * seconds);
    return u <= end ? top : (H + end - u) / 1e3;
  }
  function secondsToCruise(law, fromKm = 0) {
    const top = law.cruise_km, h0 = Math.min(Math.max(fromKm, 0), top);
    if (h0 >= top) return 0;
    if (law.ramp) return (top - h0) / top * law.ramp;
    const H = top * 1e3, k = law.k_per_s, end = law.top_mps / k;
    return Math.log((H - h0 * 1e3 + end) / end) / k;
  }
  function homeHeight(law, climbing, fromKm, since, toGo) {
    if (law.ramp) return climbing;
    const steady = law.descent_mps * Math.max(0, toGo) / 1e3, steep = fromKm - law.fastest_mps * Math.max(0, since) / 1e3;
    return Math.max(0, Math.min(climbing, Math.max(steady, steep)));
  }

  // src/field-anchors.js
  var RAD5 = Math.PI / 180;
  var EARTH = 63710088e-1;
  var SURVEYED = {
    // 03/21 at Floridablanca. u runs from the 21 end to the south-west. The runway lies at 46 to 47 m for all but its last 300 m.
    BASA: { area: "basa", runway: "04/22", ends: [[120.498103, 14.997427], [120.486795, 14.975658]], ground: 46.5 },
    // 09/27 at Puerto Princesa. u runs east. The runway falls from 20 m in the town to 6 m at the shore: this is its middle.
    BAUTISTA: { area: "bautista", runway: "09/27", ends: [[118.746894, 9.742646], [118.771103, 9.741593]], ground: 13.4 },
    // 06R/24L on Guam's northern plateau, the southern of two. u runs to the north-east. The runway climbs from 162 m to
    // 184 m: this is its mean. The other, 06L/24R, lies 555 m north of it; the model has it 760 m north.
    ANDERSEN: { area: "guam", runway: "6R/24L", ends: [[144.914021, 13.574277], [144.94531, 13.587989]], ground: 168.5 }
  };
  function distance([a, b], [c, d]) {
    const h = Math.sin((d - b) * RAD5 / 2) ** 2 + Math.cos(b * RAD5) * Math.cos(d * RAD5) * Math.sin((c - a) * RAD5 / 2) ** 2;
    return 2 * EARTH * Math.asin(Math.sqrt(h));
  }
  function course2([a, b], [c, d]) {
    const y = Math.sin((c - a) * RAD5) * Math.cos(d * RAD5), x = Math.cos(b * RAD5) * Math.sin(d * RAD5) - Math.sin(b * RAD5) * Math.cos(d * RAD5) * Math.cos((c - a) * RAD5);
    return (Math.atan2(y, x) / RAD5 + 360) % 360;
  }
  function from([lon, lat], way2, metres) {
    const d = metres / EARTH, p = lat * RAD5, q = Math.asin(Math.sin(p) * Math.cos(d) + Math.cos(p) * Math.sin(d) * Math.cos(way2 * RAD5));
    return [lon + Math.atan2(Math.sin(way2 * RAD5) * Math.sin(d) * Math.cos(p), Math.cos(d) - Math.sin(p) * Math.sin(q)) / RAD5, q / RAD5];
  }
  function surveyedRunway(id) {
    const { ends: [a, b], ground: ground2 } = SURVEYED[id], length = distance(a, b), middle = from(a, course2(a, b), length / 2);
    return { length, bearing: course2(middle, b), middle, ground: ground2 };
  }
  var anchors = /* @__PURE__ */ new Map();
  function anchorField(id, u, v) {
    const { middle, bearing: bearing2 } = surveyedRunway(id), [lon, lat] = from(middle, bearing2 + 180 + Math.atan2(v, u) / RAD5, Math.hypot(u, v));
    const anchor = Object.freeze({ id, lat, lon });
    anchors.set(id, anchor);
    return anchor;
  }
  var drawnBase = (base) => anchors.get(base?.id ?? base) ?? base;

  // src/blue-bases.js
  var RAD6 = Math.PI / 180;
  var [ANDERSEN, BASA, BAUTISTA] = ["ANDERSEN", "BASA", "BAUTISTA"].map(surveyedRunway);
  var FIELDS = {
    // Andersen Air Force Base, Guam: two parallel runways, 06L/24R (3,218 m) and 06R/24L (3,409 m), on the limestone
    // plateau at the island's north end, 162 to 184 m above the sea; the long main apron and the base lie south of them.
    ANDERSEN: {
      id: "ANDERSEN",
      bearing: ANDERSEN.bearing,
      ruled: { bearing: 66, elevation: 188, surface: 188.3 },
      elevation: ANDERSEN.ground,
      surface: ANDERSEN.ground + 0.3,
      pad: { pitch: 62, bays: 4, lane: 69, first: 70 },
      runways: [{ v: 380, a: -1705, b: 1705, width: 61, low: "06R", high: "24L" }, { v: -380, a: -1609, b: 1609, width: 61, low: "06L", high: "24R" }],
      taxiway: 570,
      links: [-1665, -900, 0, 900, 1665],
      side: 1,
      apron: { a: -1500, b: 1300, near: 640, far: 930 },
      lane: 668,
      back: 880,
      throats: [-1380, -700, 0, 700, 1180],
      stands: [[-1230, 780], [-1110, 780], [-990, 780], [-870, 780]],
      spacing: 120,
      // (the north side: the cross taxiways to the far runway, its own taxiway and the north ramp)
      north: { taxiway: -570, cross: [-1560, 0, 1560], apron: { a: -700, b: 300, near: -640, far: -860 } }
    },
    // Basa Air Base, Floridablanca, Pampanga: one runway, 03/21, on the plain below Mount Arayat; the base and its
    // aprons are south-east of the strip. Local u runs towards the south-west from the 21 threshold.
    BASA: {
      id: "BASA",
      bearing: BASA.bearing,
      ruled: { bearing: 208, elevation: 3.4, surface: 3.7 },
      elevation: BASA.ground,
      surface: BASA.ground + 0.3,
      pad: { pitch: 40, bays: 4, lane: 62, first: 56 },
      runways: [{ v: 0, a: -1300, b: 1300, width: 45, low: "21", high: "03" }],
      taxiway: -170,
      links: [-1262, -500, 300, 1262],
      side: -1,
      apron: { a: -560, b: 520, near: -225, far: -430 },
      lane: -248,
      back: -402,
      throats: [-500, 300],
      stands: [[-330, -325], [-250, -325], [-170, -325], [-90, -325]],
      spacing: 80
    },
    // Antonio Bautista Air Base, Puerto Princesa, Palawan: the air force's side of Puerto Princesa's one runway,
    // 09/27, which runs from the town to the shore of the Sulu Sea; the airport terminal is on the north side.
    BAUTISTA: {
      id: "BAUTISTA",
      bearing: BAUTISTA.bearing,
      ruled: { bearing: 89, elevation: 3, surface: 3.3 },
      elevation: BAUTISTA.ground,
      surface: BAUTISTA.ground + 0.3,
      pad: { pitch: 40, bays: 3, lane: 54, first: 56 },
      runways: [{ v: 0, a: -1500, b: 1100, width: 45, low: "09", high: "27" }],
      taxiway: 150,
      links: [-1462, -400, 500, 1062],
      side: 1,
      apron: { a: -330, b: 560, near: 200, far: 395 },
      lane: 222,
      back: 372,
      throats: [-250, 500],
      stands: [[40, 297], [120, 297], [200, 297]],
      spacing: 80,
      civil: { apron: { a: -760, b: -120, near: -150, far: -330 }, links: [-640, -220] }
    }
  };
  for (const { id, runways: [rw] } of Object.values(FIELDS)) anchorField(id, (rw.a + rw.b) / 2, rw.v);
  var fieldOf = (base) => FIELDS[base?.id || base] || null;
  var ruledFields = Object.fromEntries(Object.entries(FIELDS).map(([id, f]) => [id, { ...f, ...f.ruled }]));
  var layoutOf = (home, ruled = false) => ruled ? { field: ruledFields[home?.id] || null, base: home } : { field: fieldOf(home), base: drawnBase(home) };
  function toSite(field, [u, v]) {
    const b = field.bearing * RAD6;
    return [u * Math.sin(b) + v * Math.cos(b), -u * Math.cos(b) + v * Math.sin(b)];
  }
  function toField(field, [x, z]) {
    const b = field.bearing * RAD6;
    return [x * Math.sin(b) - z * Math.cos(b), x * Math.cos(b) + z * Math.sin(b)];
  }
  function placeOf2(field, base, p) {
    const [x, z] = toSite(field, p);
    return toGeo(drawnBase(base), x, z);
  }
  function fieldPoint(field, base, place2) {
    const l = toLocal(drawnBase(base), place2);
    return toField(field, [l.x, l.z]);
  }
  var AIRFRAMES = {
    MQ9: { push: 1.45, unstick: 58, over: 56, brake: 1.5, turn: 1500, climb: 5, sink: 14, nose: 4.4, eye: 1.15, span: 20, length: 11 },
    MQ4: { push: 1.9, unstick: 70, over: 64, brake: 1.4, turn: 2600, climb: 9, sink: 19, nose: 6.2, eye: 1.3, span: 39.9, length: 14.5 },
    RQ4: { push: 2, unstick: 68, over: 62, brake: 1.4, turn: 2600, climb: 11, sink: 19, nose: 6.2, eye: 1.3, span: 39.9, length: 14.5 },
    RQ170: { push: 2.3, unstick: 72, over: 66, brake: 1.9, turn: 2400, climb: 8, sink: 18, nose: 1.9, eye: 1, span: 11.6, length: 4.5 },
    RQ180: { push: 2, unstick: 76, over: 68, brake: 1.6, turn: 3200, climb: 9, sink: 19, nose: 5.5, eye: 1.4, span: 40, length: 14 }
  };
  function typeOf(asset) {
    const tag = String(asset.roster?.id ?? asset.id ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return Object.keys(AIRFRAMES).sort((a, b) => b.length - a.length).find((k) => tag.startsWith(k)) || "MQ9";
  }
  var airframeOf = (asset) => AIRFRAMES[typeOf(asset)];
  function standOf(world2, asset) {
    const field = fieldOf(asset.home);
    if (!field) return null;
    const mates = world2.assets.filter((a) => a.home?.id === asset.home.id && a.kind !== "satellite"), i = Math.max(0, mates.findIndex((a) => a.id === asset.id));
    const stand = field.stands[i % field.stands.length];
    return { u: stand[0], v: stand[1], index: i % field.stands.length };
  }
  function runwayInUse(field, wind) {
    const w = (field.ruled ?? field).bearing * RAD6, wu = (wind?.x || 0) * Math.sin(w) - (wind?.z || 0) * Math.cos(w), dir = wu > 0 || !wu && field.bearing >= 180 ? -1 : 1, rw = field.runways[0];
    return { dir, name: dir > 0 ? rw.low : rw.high, heading: (field.bearing + (dir > 0 ? 0 : 180)) % 360, headwind: -wu * dir };
  }
  var LINE_UP = 55;
  var AIM_POINT = 320;
  function wayIn(field, stand, dir, touch, stop) {
    const rw = field.runways[0], ahead = field.links.filter((l) => (l - stop) * dir >= 30), off = ahead.length ? dir > 0 ? Math.min(...ahead) : Math.max(...ahead) : dir > 0 ? field.links.at(-1) : field.links[0];
    const throat = nearest(field.throats, stand.u + (off - stand.u) * 0.2), beside = stand.u + (throat > stand.u ? 1 : -1) * field.spacing / 2;
    return { off, points: [[touch, rw.v], [off - dir * 30, rw.v], [off, rw.v + field.side * 30], [off, field.taxiway], [throat, field.taxiway], [throat, field.lane], [beside, field.lane], [beside, field.back], [stand.u, field.back], [stand.u, stand.v]] };
  }
  function padOf(field, dir) {
    const rw = field.runways[0], s = field.side, P = field.pad, link = dir > 0 ? field.links[0] : field.links.at(-1);
    const lane = rw.v + s * (rw.width / 2 + P.lane), edge = field.taxiway - s * 11.5, bayV = (lane + edge) / 2 + s * 2;
    const bays = Array.from({ length: P.bays }, (_, i) => ({
      u: link + dir * (P.first + i * P.pitch),
      v: bayV,
      index: i,
      // (it stands facing outward and toward the runway, half-way between the two)
      heading: field.bearing + (dir > 0 ? 180 : 0) + (dir > 0 ? 1 : -1) * s * 45
    }));
    const far2 = link + dir * (P.first + (P.bays - 1) * P.pitch + P.pitch * 0.9);
    return { link, lane, bayV, bays, dir, box: [Math.min(link, far2), Math.min(lane - s * 13, edge), Math.max(link, far2), Math.max(lane - s * 13, edge)] };
  }
  function bayOf(field, dir, index) {
    const pad2 = padOf(field, dir);
    return pad2.bays[index % pad2.bays.length];
  }
  function wayOn(field, bay, dir) {
    const rw = field.runways[0], s = field.side, pad2 = padOf(field, dir), end = dir > 0 ? rw.a : rw.b, slant = Math.abs(bay.v - pad2.lane), r = 30;
    const start2 = dir > 0 ? Math.max(end + LINE_UP, pad2.link + r + 12) : Math.min(end - LINE_UP, pad2.link - r - 12);
    const round3 = Array.from({ length: 9 }, (_, i) => {
      const a = i / 8 * Math.PI / 2;
      return [pad2.link + dir * r * (1 - Math.cos(a)), rw.v + s * r * (1 - Math.sin(a))];
    });
    return { start: start2, points: [[bay.u, bay.v], [bay.u - dir * slant, pad2.lane], [pad2.link + dir * 12, pad2.lane], [pad2.link, pad2.lane - s * 12], ...round3, [start2, rw.v]] };
  }
  function wayToPad(field, stand, bay, dir) {
    const slant = Math.abs(field.taxiway - bay.v), turnIn = bay.u + dir * slant, throat = nearest(field.throats, stand.u + (turnIn - stand.u) * 0.2);
    return { points: [[stand.u, stand.v], [stand.u, field.lane], [throat, field.lane], [throat, field.taxiway], [turnIn, field.taxiway], [bay.u, bay.v]] };
  }
  function wayFromPad(field, stand, bay, dir) {
    const s = field.side, pad2 = padOf(field, dir), slant = Math.abs(bay.v - pad2.lane), throat = nearest(field.throats, stand.u + (pad2.link - stand.u) * 0.2), beside = stand.u + (throat > stand.u ? 1 : -1) * field.spacing / 2;
    return { points: [[bay.u, bay.v], [bay.u - dir * slant, pad2.lane], [pad2.link + dir * 12, pad2.lane], [pad2.link, pad2.lane + s * 12], [pad2.link, field.taxiway], [throat, field.taxiway], [throat, field.lane], [beside, field.lane], [beside, field.back], [stand.u, field.back], [stand.u, stand.v]] };
  }
  var nearest = (list, to) => list.reduce((best, x) => Math.abs(x - to) < Math.abs(best - to) ? x : best, list[0]);

  // src/night-light.js
  var twilightStart = -0.105;
  var twilightEnd = 0.24;
  function daylightAt(sunY) {
    const a = Math.min(1, Math.max(0, (sunY - twilightStart) / (twilightEnd - twilightStart)));
    return a * a * (3 - 2 * a);
  }

  // src/star-catalogue.js
  var RAD7 = Math.PI / 180;
  var TAU2 = 2 * Math.PI;
  var daysOf = (ms) => ms / 864e5 - 10957.5;
  var turn2 = (degrees2) => (degrees2 % 360 + 360) % 360 * RAD7;
  var siderealTime = (ms) => turn2(280.46061837 + 360.98564736629 * daysOf(ms));
  var apply = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  function local(lat, lon, ms) {
    const L = siderealTime(ms) + lon * RAD7, cl = Math.cos(L), sl = Math.sin(L), cp = Math.cos(lat * RAD7), sp = Math.sin(lat * RAD7);
    return [-sl, cl, 0, cp * cl, cp * sl, sp, sp * cl, sp * sl, -cp];
  }
  var horizontal = (v) => ({ x: v[0], y: v[1], z: v[2], altitude: Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD7, azimuth: (Math.atan2(v[0], -v[2]) / RAD7 + 360) % 360 });
  function moonEcliptic(ms) {
    const T = daysOf(ms) / 36525;
    const L = 218.3164477 + 481267.88123421 * T, D = turn2(297.8501921 + 445267.1114034 * T), M = turn2(357.5291092 + 35999.0502909 * T), N = turn2(134.9633964 + 477198.8675055 * T), F = turn2(93.272095 + 483202.0175233 * T);
    const longitude = L + 6.288774 * Math.sin(N) + 1.274027 * Math.sin(2 * D - N) + 0.658314 * Math.sin(2 * D) + 0.213618 * Math.sin(2 * N) - 0.185116 * Math.sin(M) - 0.114332 * Math.sin(2 * F) + 0.058793 * Math.sin(2 * D - 2 * N) + 0.057066 * Math.sin(2 * D - M - N) + 0.053322 * Math.sin(2 * D + N) + 0.045758 * Math.sin(2 * D - M) - 0.040923 * Math.sin(M - N) - 0.03472 * Math.sin(D) - 0.030383 * Math.sin(M + N);
    const latitude = 5.128122 * Math.sin(F) + 0.280602 * Math.sin(N + F) + 0.277693 * Math.sin(N - F) + 0.173237 * Math.sin(2 * D - F) + 0.055413 * Math.sin(2 * D - N + F) + 0.046271 * Math.sin(2 * D - N - F) + 0.032573 * Math.sin(2 * D + F);
    const km2 = 385000.56 - 20905.355 * Math.cos(N) - 3699.111 * Math.cos(2 * D - N) - 2955.968 * Math.cos(2 * D) - 569.925 * Math.cos(2 * N);
    return { longitude: turn2(longitude), latitude: latitude * RAD7, distance: km2 / 6378.14 };
  }
  var obliquity = (ms) => (23.439291 - 0.0130042 * daysOf(ms) / 36525) * RAD7;
  var sunLongitude = (ms) => {
    const d = daysOf(ms), g = turn2(357.528 + 0.9856003 * d);
    return turn2(280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
  };
  function moonPlace(lat, lon, ms) {
    const m = moonEcliptic(ms), e = obliquity(ms), cb = Math.cos(m.latitude), sb = Math.sin(m.latitude), cl = Math.cos(m.longitude), sl = Math.sin(m.longitude);
    const equator = [cb * cl, Math.cos(e) * cb * sl - Math.sin(e) * sb, Math.sin(e) * cb * sl + Math.cos(e) * sb];
    const v = apply(local(lat, lon, ms), equator);
    v[0] *= m.distance;
    v[1] = v[1] * m.distance - 1;
    v[2] *= m.distance;
    const far2 = Math.hypot(v[0], v[1], v[2]);
    const elongation = Math.acos(Math.max(-1, Math.min(1, cb * Math.cos(m.longitude - sunLongitude(ms)))));
    const phase = Math.atan2(Math.sin(elongation), m.distance / 23455 - Math.cos(elongation));
    return { ...horizontal([v[0] / far2, v[1] / far2, v[2] / far2]), lit: (1 + Math.cos(phase)) / 2, phase, distance: far2 };
  }

  // src/weather-visuals.js
  var unit4 = (v) => Math.max(0, Math.min(1, v));
  var smooth = (a, b, x) => {
    const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  function densityFor(cover) {
    const c = unit4(cover);
    const k = c <= 0 ? 0 : c >= 1 ? 1 : 0.5 - Math.sin(Math.asin(1 - 2 * c) / 3);
    return 0.12 + 0.68 * k;
  }
  var rainOf = (d) => smooth(0.62, 0.88, d);
  var convectionOf = (wx, d) => smooth(0.72, wx.severe ?? 0.86, d);
  function steeringWind(weather, lat) {
    const x = weather.flow.u * 111200 * Math.cos(lat * Math.PI / 180) / 3600;
    const z = -weather.flow.v * 111200 / 3600;
    return { x, z, baseSpeed: Math.hypot(x, z) };
  }
  var SLOT = 17;
  var CELL = 0.5;
  function pulse(age, strength) {
    return age >= 0 && age < 1.4 ? strength * (0.74 * Math.exp(-age * 4.4) + 0.52 * Math.exp(-(((age - 0.26) / 0.095) ** 2))) : 0;
  }
  function lightning(seed, at, t, strength) {
    const slot = Math.floor(t / SLOT), i0 = Math.floor(at.lon / CELL), j0 = Math.floor(at.lat / CELL);
    let flash = 0, strike = null, thunder = 0, distance2 = Infinity;
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
      const cell = seed ^ Math.imul(j, 73856093) ^ Math.imul(i, 19349663);
      const draw = (key) => roll(cell, "lightning/" + slot + "/" + key);
      const point = { lat: (j + draw("south")) * CELL, lon: (i + draw("east")) * CELL }, power = strength(point.lat, point.lon);
      if (!(draw("chance") < power)) continue;
      const age = t - (SLOT * slot + 2 + 9 * draw("time")), away = km(at, point), now = pulse(age, power);
      if (now > flash) {
        flash = now;
        strike = point;
        distance2 = away;
      }
      const lag = age - 1.25 - 2 * Math.min(1.5, away / 20);
      if (lag >= 0) thunder = Math.max(thunder, power * smooth(0, 0.22, lag) * (1 - smooth(0.22, 3.25, lag)) / (1 + (away / 30) ** 2));
    }
    return { flash, strike, thunder, strikeKm: distance2 };
  }
  function residualWater(wx, lat, lon, hours, rain) {
    let film = rain;
    for (const age of [1.5, 4, 8, 13, 19, 25, 32]) {
      const recent = rainOf(density(wx, lat, lon, hours - age / 60));
      const balance = age / 32;
      film = Math.max(film, recent * (1 - balance) * (1 - balance * balance));
    }
    return film;
  }
  function conditions2(world2, { lat, lon }, t, cover, fixed = false) {
    const wx = world2.weather, hours = t / 3600;
    const seed = wx.noise_seed ?? world2.seed;
    const local2 = fixed && cover != null ? densityFor(cover) : density(wx, lat, lon, hours);
    cover ??= cloudFraction(wx, lat, lon, hours);
    const sun = sunLocal(lat, lon, Date.parse(world2.epoch) + t * 1e3);
    const daylight = daylightAt(sun.y);
    const wind = steeringWind(wx, lat);
    const phase = 2 * Math.PI * roll(seed, "gust") + lat * 0.7 + lon * 0.3;
    const gust = 0.075 * Math.sin(t * 0.33 + phase) + 0.11 * Math.sin(t * 0.093 - phase);
    const rain = rainOf(local2), convection = convectionOf(wx, local2);
    wind.steady = wind.baseSpeed + rain * (4 + 10 * convection);
    wind.gust = gust;
    wind.speed = wind.baseSpeed * (1 + gust) + rain * (4 + 10 * convection);
    const seaMist = (1 - smooth(6, 12, wind.speed)) * smooth(0.12, 0.55, local2) * (1 - smooth(0.02, 0.32, sun.y)) * (0.5 + 0.5 * smooth(-0.22, 0.02, sun.y));
    const fog = Math.min(1, seaMist + 0.62 * rain + 0.13 * cover);
    const wetness = fixed ? rain : residualWater(wx, lat, lon, hours, rain);
    const deep = fixed ? () => convection : (la, lo) => convectionOf(wx, density(wx, la, lo, hours));
    return { seed, sun, wind, cover, local: local2, daylight, rain, wetness, convection, fog, ...lightning(seed, { lat, lon }, t, deep) };
  }

  // src/departure-heights.js
  var per = 400;
  var side = 192;
  var fields = {
    "BASA": {
      "west": 48100,
      "south": 5898,
      "data": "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CwsLCgkJCQkIBwcGBgUFBAQEAwMDAwICAgEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQAAAAAAAAAAAAABAQEAAQEAAAAAAAEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQAAAAAAAAAAAAABAgQFBQkIBQkLCwgICQgJDA4QERQXFRIVGR0dHRwbFxcXFhEQDA0OFRYTEBMSDBMXFhUQEhIPEBMTExEPDgwMDAoKCwsKCQkICAgHBwYGBQUEBAQEAwMCAgICAgEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAEAAAAAAAAAAAAAAAAAAQEAAAEAAQEBAQEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwMFBQIJCQsLCwgICw0LDQ0QERQVEhEVGRobHR0aGRUXFhANCw0LExUTEBQUDhEVFRMRDxIPDw8RERAPDgwLDAoKCgoJCQgICAcHBgUFBQUEBAQEAwMCAgIBAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAAEAAAAAAAAAAAAAAAAAAAEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQIDBQcICQsLCgYJDxITEBAOEBESEBETFBocHR0aGBUWFhENCg0MDxMSEBITDg8SExIQDg4ODQ4PEBAPDQwMCwkJCQkICAgHBwcGBgUFBQUEBAMDAwMCAgIBAQEBAQEBAQABAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAAEBAAEBAAAAAAAAAAAAAAAAAAABAQAAAAAAAAAAAAAAAAAAAAAAAQEBAQAAAQIDBgcHBwMECgkLERIUFRAQDxAQDxARFRscHBwaFhQVFRIOCgwMCxISDRESEA4QEhEODg4OCgwNDg4ODQwLCwkICAgIBwcHBwYGBQUFBAQEAwMDAwICAgIBAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAAAAAAABAQEAAAAAAAAAAAABAQEBAQEBAAAAAAAAAAAAAAABAQEBAQABAQEBAQEBAQIECgkOERIbGxQRERAPDhATFhkeHhwZFhMTFBMQCwkJCg8RDg8SEAkPEBAQDAgNDQkMCw4ODAwLCQkICAcHBwYGBgYFBQUEBAQDAwMCAgICAgEBAQEBAQEAAQEBAQEBAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAABAQEBAQEAAAABAQEBAAAAAAAAAAAAAQEBAQEBAAAAAAAAAAAAAQEBAQEBAAEBAQIBAQEDCQsMDAsKEhQXFhUVFhMPDhAVFR0pKiIaFhUREhQUEAsIBwsPDgwNDAkOEBAQDgcMDAgKCwwMDAsKCQgIBwcGBgYFBQUFBAQDAwMDAwICAgICAQEBAQEBAQEAAAABAQEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEAAAAAAAAAAAAAAAAAAAAAAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAEBAAAAAAAAAAEBAQEBAQEBAQEBAQEBAQEDDg4NDg0MEhQXFxQcHBMQEBIUFB8rLygfFRUUEBUWEg0JBggPDwsMDAcODQ4ODQcLDAgJCwsLCwoJCQgGBgYGBQUEBQUEBAQDAwMDAgICAgICAQEBAQEBAQEBAAABAQEAAAAAAAAAAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAQEBAAEBAQAAAAAAAAAAAAAAAAAAAAAAAQEBAAAAAAAAAAIBAQEBAQEBAQEBAQEBAQcHCw0QEA4OEhIVFRIXFxIRFBQRFx8qLisaExUUEBUWFBAKBgYNDgsMDAYNDQwNDAoHCgkHCQoKCwoICAgHBQYFBQUEBAQEBAQEAwMCAgICAQICAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAQAAAQEBAQABAQEAAAAAAAAAAAAAAAAAAAABAQEBAAAAAAAAAQYGAQEBAQEBAQEBAQEBBQkJDBARFhYVFRIQEBEQDgwQExMTFxceJSEXEBUUDhMUFBAOBwYICgcLCwcMDAoLCwkFCgkFCQkICQgIBwcHBQUEBAQEAwMDAwMDAgICAgICAQEBAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAEBAQAAAAAAAAAAAAABAQEAAAABAQEAAQEBAQEAAAAAAAAAAAAAAAABAQEBAAAAAAAABAsMBAEBAQEBAQEBAQEBBQYKDQ8TGBYXFxIQEREQDAwREhIRFBYUFhUSDxMRDRMUEhENCwcFBgULCgYLCwgJCgkECAcDCAgICAgIBgYGBQQDBAQDAwMDAwMCAgICAQIBAQEBAQEBAQEBAQEBAQEBAQABAAAAAAAAAAAAAAAAAAAAAAABAQEBAAAAAAAAAAABAQAAAAAAAAAAAAABAQAAAAEBAQEBAQEBAQEAAAAAAAAAAAAAAAAAAQEBAAAAAAAABAoMDAQBAQEBAQEBBQgKCQUKDRESEhYXExIQDw8NDA0PEhIRExUSDg8NEBAPDBITExAPDAgFAwUKCAQKCwsKCAcDCAcGBAcHBwcGBgQFBQQDAwMDAgICAgICAgIBAQECAQEBAQEBAQEBAQEBAQEBAQABAQEAAAAAAAAAAAAAAAAAAAAAAAEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQEBAQABAQABAAAAAAAAAAAAAAAAAAEBAAAAAAAAAQYMDAkBAQEBAQEBBQkMDAgLDRARExUWExISEA8NDA4REQ8PERIPDg4PEA8MDxISDw4PDAoIBAQICAQGCgoKBgYDBwcHAgYGBgYGBQQEBAQDAwMDAgICAgICAgEBAQECAQEBAQEBAQEBAQEBAQEBAQABAQEAAAAAAAAAAAAAAAEBAAAAAAABAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABAQAAAQEAAAAAAAAAAAAAAAAAAAEBAAAAAAAAAAEGCwsEAQEBAQUFCQkJCgoMDxAREhISExQUEQ8LDxAQEQ8OEBAPDQ0PEA8KDxAQDwwNDgwMBgMICQgEBwgJBgMCBwcGAwMFBQUFBQQDAwMDAwMDAgICAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAQEAAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAQEAAAAAAAAAAAAAAAAAAAABAAAAAAAABAcICg0JAwEBAgoLDA0ODAsLCwsOEBAODhkZEg4OEBAQEA8ODg4ODA0PDgwLDw8MCw0LDQwMCQQECQgHAgQGBgMCBwcFAgIFBQUFBQMDAgIDAwICAgICAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAAAAAQEAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAAEBAAAAAAAAAAAAAAAAAAABAAAAAAAABQsPDxEQCgEBAgkLDg4ODg4NDg8QEAwMDhMTDw4OEBAQDw4NDQ0MCg8PDAkKDAwKCgwLCwoKCAMCBggIBgIDBgUCBQYEAgIEBAQEAwMCAgICAgICAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAAAAAABAQABAQAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAAEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAQsPEBQUDQIBAQkNDg4MDg4MDg8PDwkKDQ8ODwsJEBAPDw8ODgoJDA8PDAkJDAsKCggICQgJBwMDAgUGBgMCBQQCBQYEAgIEBAQDAwMCAgICAgICAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAQEBAQEBAQAAAAABAAABAQAAAAAAAAAAAAEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAEBAQABAQEBAAAAAAAAAAAAAAEBAAEBAAAAAQgQFRYWEwYBAQcLDAwMDg0MDA0MCQoMEBAPDAoHDRAQEA8NDQwJCg4ODAgGCAkIBQQFAwQDAwkJBQIDAgICBAMCBAUEAgEDBAQDAgICAgICAgEBAgEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEAAQEAAQEBAAAAAAAAAAEBAAAAAAAAAAAAAAEBAQAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQAAAQEBAAAAAAAAAAAAAAEBAQEBAQEBAQMLFhcYFQ0EAQEBAwcMDQgGBgcHCQ4OEBAPDQkIDxARERAODQwKDAsMDAgGBgcGBAUDBQoKCQkJBgQCBgYEAgICAwUEAgECAgMDAgECAgICAQEBAQEBAQEBAgEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAAEAAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAABAQAAAAAAAQEBAQEBAAAAAAAAAAAAAAEBAQEDAgEBAgINFhgYFxMMAwEBAQICAgQMDA0OEREODg4NDQoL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"
    },
    "BAUTISTA": {
      "west": 47407,
      "south": 3800,
      "data": "CwoKCQgIBwYGBgUFBQUFBgYGBgUFBQQEBAQEAwMDAwMCAgICAgICAgIBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg4LCggIBwYGBgUFBgYGBgYFBQUFBQQEBAQEAwMEBAMBAgICAgIBAQEBAQEAAAEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEQ4NCgkIBwYGBQYGBgYGBgYGBQUFBQUEBAMDAwMEBAMCAQECAgICAgICAQEBAgIBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhAQDgoJCAcGBgYGBgYGBgYGBQUFBQUEBAMDAwMDAwMCAgICAgICAgICAQECAgIBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFxcTERAJCAcGBgcHBwYGBgYGBgYFBQQEBwcFBAMCAwMCAgICAgICAgICAgICAgECAgEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAXERAKCAcGBwcHBwcGBgcHBgcHBQQEBwcHBgQDAgIDAwICAgEBAgICAgICAgECAgEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJSUZEw4KCAcHBwcHBwcHBwcHBgcHBQQEBQcHBgUDAwMDAwMCAgIBAQICAgICAgIBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKiUZEw4JCQgICAgIBwcHBwYGBQUGBgUEBAQEBQUDAwMDAwMCAgIBAgICAgICAgICAgEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKiAZDQ0ODg0KCAgICAgHBwYGBQYICAYGBgYEBAQEAwMDAwMCAgIBAgICAgICAgICAgEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIhsREBQUEg0LCAgICAgHBwcHBggICAYHBwYGBAQEBAMDAwMDAgIBAQECAgICAgICAgICAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExIVFxgYExENCQgICAgJCQgHBwgIBwcJCQkHBQQEBAQEBAMDAwMCAgEBAgICAQEBAQICAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHh4eHRgYExEQCQwMCgwODggHBwcHBwcJCQkHBQQEBQUEBAMDAwMCAgIBAgIBAQEBAQICAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKiMeHRcXERAQDRERDA0PDwoJCQgIBwcHBgYFBQQEBQUEBAMDAwMDAwIBAQEBAQEBAgICAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKiMVFhYQEBANDxERDRAQDwoLDAwJCAgGBgUFBQQFBQUEAwMDAwMDAwICAgEBAQEBAgICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGxkaGxsZERISEQ8MEBISDw8PDwwLCwgHBgUFBQUFBQUEAwMDAwMDAwMCAgICAgEBAQICAgICAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHR0gIiIcGBkZGA8OEBISDQ8RFBQODgsJBwYGBgYHBwYEBAMDAwMDAwMDAwMCAgIBAQICAgICAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALCwrIyIcHR4eGBQSEhISEQ0RFBQVFRQPCggGBgYHBwYEBAMDAwMDAgMDAwMCAgIBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALCwrIxkfJiYfFRQVFRIREQ0SFhYVFRQRDwgGBgUHBwUFBAQDAwMDAwMDAwMCAgEBAQECAgIBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMikkHyYrKycfFRwcGhIRERESFhYTExMRDwkJCQkHBQUFBAQDAwMDAwMDAwMCAgIBAQECAgIBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQYNEhIODBISDREWGBgXFxYQBwUFBQUGBgQEBAQCAwMEBAMDBwcEBAMEBgcHBgUEBAQEAgEAAQEBAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUFBQcHCA4OCgoSGBgVEg8LCAcHBwcFBQUEBAQDAwYGBAMDBwcEBAMEBQYGBQMDAwICAgEAAQEBAAAAAAAAAAAAAgIBAAAAAAAAAAAAAAAAAAAAAAAAAAEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQIECAoKBQgRFxcVEgwLCwcHCAkJCQUEBAQEBQYGBAMDBQUFBAQEBAQEBAQEAgICAgEBAQEBAQEBAQAAAAAAAgIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAgIBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGBgYEBQ0QEhIPDwkLCwcICQwMCQgJCgoFBwcGBAMEBQYGBAQEBAQEBAUFAwUFAgEBAQEBAQICAgAAAAAAAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAgICAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGBgIBBQ0QEhIKCQgICAgJCxAQEBQVFQsHDQ0KBgQEBQYGBQUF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"
    },
    "ANDERSEN": {
      "west": 57875,
      "south": 5336,
      "data": "EREPDAoJDQ4ODQwLCQgIBgYHBgQDAgIEAwgICAoLDQ0LBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw0MCgkIDQ4ODQwLCQgIBwYFBgYDAgUFCAgICwsNDQ0IBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw8MCgcKCw0NDQwLCQkHBgYDBgYCAwYHCAgLCwwMDQ0GAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw8MCgkJCgoLCwoJCQkHBQQGBgMDBggICAgMCwsMDAYEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgwLCQcICQkKCgoIBwYGBgUGBgMFBwgICQoKCgsLCQQDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgoKCQgICQkJCQkIBgUFBQQDBQQFBwcLCwoKCgsLCAQEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgsKCQgFCAgICAcFBQQEBQQDBQcJCgsLCwoKCwwMCQQEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw0LCggHBwcFBQUFBAUGBQQDBwkMDAwMCwoKCwwMCwYEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw0LCggIBQQFBgYFBwcGBQQFCwkNDQwLCgoKCwsMCwgFAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwwLCAgIBgYGBgYFBwcFBAoKDAoLDAwLCQoLCwwMCwYFAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAsJCAcHBgUGBgYFBgYFBQoKCgoKDAwLCQoLCwwMBgMCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQkICAgHBQUFBQUGBgUFBQkKCgoLDAwLCgoLCwsIBAMDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgkJCAcHBwcGBQUGBgUFBQcLCgsMCwsLCgoICwoFBAMDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQkICAgGBwcGBgYGBgYGBggLDAsMDAsLCgkKCgkHBAQDAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACggHBwgGBQYGBwYHBgcHCAsMDAwMCwsLCwoLCwwMCQgFAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwgICAcGBQYGBQYHBwsKCAsLCwwMCwsLCwoLCwwMDAwHBAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwkJCAgGBgYHBwgICQ0NCwwMDAsLCwsHCQoKCwwMDAsIBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwoKCAcGBQYICwwKDBERDgwMDAoKCgkHCQoKCwsLCgoHBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADgsKCgkJBwcIDA4ODRISDw8ODgsJCAUFBgkJCQkKCgkIBAMCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEREQDwwKCwsMDQ8QEBISEQ8PDQkHBwcGBgcHBwgICAgJCAMCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAERMUFBEPDwwODxAQEBISEA4ODAYHCAgICAUGBwcHCAgJCAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADxIUFhUSDxISEA8PDxAODgwJCQUICAgICAYICAcGBgYGAwEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADhIUFhcWFBUTDw4ODQsKCgoIBgcJCAcHBwYHBwYHCAgHBwQEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBAQFhcWFRQSDxERDwwLCQcGBggJCAcHBwYFCAgICAgICAgJCQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACwsNDhQWExMRDxISEQ4MCggGBQkJCQcHBwYGCAkICAcICAkJCgoBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgsNDhEREBAPERMTExAQDAkJCgoKCQcGBgQHCAgICAgICQkJCgoBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgsMCQ4QERERFBYWExAQDAkNDQsKCQcGBwgICQkICAgJCQkJCQUEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAoJCAoPERMUFBUVExEMCgsNDQwLCggGCAgJCQkJCAgICgkKCgcFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQHCQ0QEBQVFRMQEA8MDg4MDQwLCwgICAkJCQkJCAgICgoKCQkHBwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgYJCwwREA8PDxAQCw0REA8PDg4ODQsKCwsKCgoJCQkICQoKCgoKCgUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgcIEBATExEODAwQEBEREBAQDw8PDwwNDQwLCgoJCQkJCQkJCgoIBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAYIEB0cHBQODgwRExISERAQDw8PDw4ODg4MCgkJCQkJCQoJCQUCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAYIEh4dHBcODgsWFhMTERAPDw4PDw4PDg4MCgoKCAkJCQkJBQUCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQYKEB0dGhgWFxQWFhQTEhALCwsODQoODg0NDAwLCQgIAwQGBAMCAgEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQgMEB0eHBwYGBYTExMSEA4MDQ0NBwgMDQ0NDQ0LCQUFBQYGBgUFBQQEBAMCBQUFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwgKEx0dHR0ZGBgTDw4PDw4QEA4NDQsGCgsLCwsKBgcHBgUGBgYFBQYGBwcHBwgIBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgMExUZHR0aHx8cGRYPDg4QEA8NCwkIBgkJCQcGBggHBgUFBgYFBQUGBwcICAkKBgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAoMDw8UGh0dHx8eGxgXEhEPDg0KCwoJBgUICAYHBwcGBgYGBgYGBgUGBwcICAgKCgYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAoLCw8TGh4fHx0eGxkXFBEODAoICQkGCAgHBAQHBwcHBgYGBgYGBgYHBwcICAgKCwYBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAkKCw4QExwdHxwXFxYUEhANCgoKCwoICgoJBgYHBwcHBQUGBgYGBgYHBwcICAkKCwsEAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgYJCg0PEhkZGhoXExASEgwKDA0MCwsLCgoJBwcHBwYGBQUFBQYFBgYFBgcICAkKCwsGAgICAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwgJCgwMDhQVFhgYExEOCwwMDA0MDAsLCgoIBgcGBgYGBgUFBQUFBgYGBgcICAkKCwsHBAkJCQcBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwgJCgsLDA4QExgYEA8PDQ4NDg4ODQ0JBwYHBgYFBgYFBgYFBQQEBAYGBgcHCAkKCgoJCgoJCgkEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwgJBwoLDA8TFhcVExISEhAQEREPDg4KBwcHBwYGBgYGBwcGBQQFBQYGBwcHBwgICQkJCgoJCgoFAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAYGCQkMDQ8TFhYUExISExMSExQTEg0HBwcHBwYGBgYGBgUEBQUFBgYGBwcHBwgJCQkJCgoJCgsLAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwYICAgMDA0OERMTExISExQUFRUVEwsHBgYGBgUGBwcGBgMEBQYGBgYHBwcHCAgJCQkJCQkKCgsLCwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAUHBwgKDA0NERETExMRERMTFRUVEgkHBgYGBgYFBwcEBAQFBQYFBgUGBgYHCAgICQkICQkKCgsLCwcFAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgIHCgoLCw0NDBIUFBIQERISDQkPDwkGBQUFBgYHBgUEBAMFBQUFBQUGBwcHBwgICAgICQkKCgoLCwsLBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgIHCQoKCgoJChITExISFBQVFBAKCwcGBQYGBgYGBAQEBAQEBAQEBAUGBwcHBwcHCAgICQkKCgoLDAwMCwYGBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQICBAkKCQgHCAcOEhISFBQVFRALCAYGBQYHBgUDAwMDBAQEBAUFBgcHBwcHBwcICAgJCAkKCgoLDAwNDAwLCAcEAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAgcJCAcGBgcKDhITExMUEgsJCAYGBgYHBgICAgICAwQEBAUGBggICAcHCAgICAkJCQkKCgsLDAwMDAwNDQ0MCQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAECAgUFBgYICxITExAPDAYGBgYGBgYGAQICAgIDBAQFBQYGBwgICAcICAgICAoKCgoKCgsLDAwNDQ0NDQ0NDQIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQQEAgIHCg4REQ8NBwYGBgYGBgYEAQICAwQFBQUGBgcHCAcICAgJCQkICQkKCwsKCgsLDA0NDQ0NDQ0ODAYCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAQEBAggMDAoJBgYGBgYGBgUBAQMDBAUFBgYHBwcICAgICAkJCQkJCQoKCwsLCwsLDA0NDQ0NDQ0ODAYDAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAAAAAQMGCQkFBQYGBgYFAQEBAQMEBQUGBgcHBwcICAgICAkJCQkJCgoKCwwMDA0MDAwMDQ0NDg4OCAYEAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBQICAQEBAQEBAQEBAQEBBQUGBgYHBwgICAgICAgJCQkJCgsLDAwMDQ0NDQwMDQ0ODg8PDwcFAwICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBAAAAAAABAQEBAQAAAAEFBgYGBwcICAgICQkJCQkKCwsMDA0PDw8PDg0NDQ0ODw8QEAcFBQUEAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgMDAwcICAgICQkJCQkKCwwMDA0RExMTEQ4NDQ4ODw8PDwcGBgYGAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQECAgIDBwgICAkJCQkKCwwNDQ0RExQUFBMPDg0ODw8PDw8IBwYGBgYCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQECAgMDAwQHCAgJCQkJCgsMDA0QExQVFRQQDg0ODg4PEBAPCQcGDg4JAwIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgECAwMEBAQEBggICQkJCgoLDA0OERMVFRQQDw4NDg4PDw8QEA4KDg8ODAgHBwUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgECAwMEBAQEBQUGCAkJCQoLDAwNDhATFBQQEA4NDg4ODw8PDw8QEA8PDw8PCAgFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAgICAwMEBAQEBAUFBgcJCQsLDAwNDQ4PEBAQEA4PDw8PDw8PDw8QEBAQEBAPDwcGBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAwMEBAQEBQUFBQUFBQkLDAwMDA0ODw8QEA4PDw8PDw8ODw4PDxAQEREREREIBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBAMEBAMDBAQEBQUFBQUFBQYHCgsMDAwLCwwLCwsKCw0PDw4NDg4PDxAQEREREhMRCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBAUFBQUFBAEDAwMFBQYGBgYGBggJCAkJCQkKCgoKCgkKCgsLDA4ODg8QERISEhMSDQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQUFBQYGAwEBAQIBAwQFBgYGBgYHCAkJCQoKCwsLCgoLCwoKCwwMDQ4OEBISEhEREQkDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgUFAQAAAAABAQIDBwcHBwcHCAkJCQoLCwsMDAsLCwsLCwsMDQ0OEBASEhEREREKAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQIDBwcHBwcICAkJCQoLCwsLCwsLCwsMDAwMDQ0NDxAQERERERERBwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEDBggICAgICAkJCQoKCgsLDAwMDAwMDAwNDQ0NDg8PEBAREREREQ0LCwQBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDCAgICAgICQkJCgoKCwsLDAwMDQ0NDQwNDQ0NDQ4ODxAQERISEhIRERERCwMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDCAkICAgJCQkKCgoLCwsLDAwMDQ4ODQ0NDQ0NDQ4ODw8QERISEhMTExMSEgsEAwMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIDBgkJCQkJCQkKCgsLCwwMDA0NDQ4PDg4NDg4ODQ4ODg8PEBISExMTExMTExIKCAQDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIECAkJCQkJCgoKCgsLDAwMDA0NDg4PDg4ODg4ODw8ODg4PDxESEhMUFBMTExIUFA0EAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkJCAkJCQkJCgoKCwwMDAwMDA0ODg4ODQ4ODg4ODw8ODg4PDhESEhMUFBMTFBUVFBMHAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgJCQkJCQkJCgoLCwwLCwwMDA0ODg4NDg4ODg8PDw8ODg4ODg8SExMTExMTFRYWFRQNBAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoKCQkJCQkJCgoKCwsMDA0NDQ0NDg4ODg4PDw8PDw8ODg0NDg8QEhMTExITFhgYGBcWEwUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgwLCgoKCQkKCgoLCwsMDA0NDQ0ODg4PDw8PDw8PDw8ODg4ODg4OEBITExMVGRkZGhkXFQwBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwwMCwoKCQkJCgoLCwwMDAwNDQ0ODg4PDw8PDw8PDw8PEBAPDw4PEBAREhIWGRkZGhkWFAwBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsMDAsKCgkJCgsLCwwMDQwNDQ0ODg8PDw8PDxAQEBAQERAQEBAQEBESExQWGBgZGRgVFA4BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHCwsKCgoKCgsLDAwNDQ0NDQ0NDg4ODw8QERISEhITEhEREBERERESExUWFxcXFxUVExEDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQgLCwsKCgwMCw0NDQ0NDQ0ODg8PDw8REhMTExMTExERERERERESExMUFRUVFRUUEhEJAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgsLCwsLDAwMCw0NDQ0NDQ4ODg8PERESEhMTExMUFBERERERERESExMTExMUFBMTExQQBwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMCwwMCwwMDAwNDQ0NDQ4ODg8PERISExMUExISEhERERERERESExMTExMTEhETFBQTEgQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAwMCwwMDAwNDQ0MDA0ODg8PERISExMUExIREhERERESEhESExMTExISEhERExMTEhABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDAwMCwsLCwwNDQ0MDA0ODg8PEBESExMTExISEhISEhMTExITFBQTEhISERERERISERABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICBwwMDAwMDA0MDQ0MDQ0ODg8QEBESExMSERISEhISExQUFBMTFBQTExERERAQEBAPDw8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgwMDAwMDQ0NDAwMDg4ODg8QERESEhISERESEhITFBQVFBQUFBMSEhEREREQEBAPDg4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsMDAwMDA0NDQ0MDQ4ODg8QEBERERESEhISEhMUFBQVFBQUFBMSEREREREREBAPDgsBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkLCwwMDA0NDQ0MDQ8PDg8PEBEQEREREhISExQTFBQUFBQUExIRERERERERERAPDgwBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJDAwMDQ0NDQ0MDg8PDg8PEBEQERERERESExQUFBQUFBQUExIREREREREREREQDg0CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICwwNDQ0NDQ0NDg8PDw8PDxAQERERERISExITFBQUFBMTExIREREREREREREQDw4NBQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBwwNDAwNDQ0NDg8PDw8PDw8QEREREhISExMTExQUExISEhEREhEREBEREREREBAPDgYBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQwMDAwMDA0NDg8PDw8PEA8PEBEREhISEhMTExQUExISEREREhIRERAREREREREQEA4EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMLCwwMDA0ODw8PDxAQDw8PEREREhISExMTFBQTEREREBAREhIRERERERISEhISEBAJAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQsMDQ4PDw8PEBAQEBAQERIREhISEhMTExMREBAQEBARERERERERERISExMTExEQAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDg8PDw8PDxAQEBAQEREREhISExMTExIQEBAQEBERERERERERERESEhMTExMRBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACg0NDg4PDw8QEBAQEBAPERERERESExMSEQ8PEBAQERERERERERERERESEhMTExMSCQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQ0NDQ4PDw8PEBAPEBAPEBAQERERERERDxAQEBAQERERERAQERERERESEhITExMTEQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIHDQ4ODxAQEBAQEBAPEBAQEBAQEBEPDxAQEBAQEBAQEBAQEBERERESEhITExMTEQQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEHDQ4ODxAQEBAQEBAQEBAQDxAQEA8PDw8QEBAQEBARERERERERERISEhMTExMTEQ0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDQ4PDxAQEBAQEBAQEBAQEBAQEA4PDw8PDxAQEBARERISEhISExISExMTFBQTEhIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACDg4PEBAQEBAQEBAQEBAQEBAPDw4PDw8PDxAREhISEhISEhITExITExMUFBQTEhIFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDhAQEBAQEBAREBAQEBAQEBAPDw8PEBAQEA8REgoJCAgNDQ8PCQsMCwkJCwkICQkCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDhAQERERERAREBAQEBAQEBAPDw8QEBAQDwoJBwMDAgICAwMBAgYGAwIBAQECAgIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACDxAQEREREBAQEBAQEBAQEBAPDxAQEBAQCwgEAgICAgEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIDxAQEREREREQEBAQEBAQEA8PEBAQEBAQBwQDAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEHEBARERERERAQEBAQEBAQDw8PEBAQEBAKBwQCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDEBAREREREBAQEBAREREQDg8PEBAQEA4HBgMDAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDDRARERAQEBAQEBAQEREQDw8QEBAQEA4HBAMCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDRARERAQEBAQEREQEBAQDxAQEBAQEREHBAMCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDw8QERAQDw8QEBEREBAPEBAQEBAQEREIAwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDxARERAQEBAQEBEREBAPEBAQEBEREhEHAwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADCBEREREREBAQEBAQEA8QEBEREREREg8FAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAxERERESEhEQEBAQEA8QEREREREREg0CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgURERESEhERERAQEBAQERISEREREQkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMPEhIRERISEhERERERERIREQcDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEDhERERISEhISERIREREREQMCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAwSEhISEhISEhISERAQDgIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgsSERMTExMSEhISEhAGAgEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcRERMTExMSEhISERADAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMICxITExMTEhEREQ8DAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBwsPExMSEREOBwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAwcLEREREQwDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgMFEBAQBQMBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAwMCAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"
    }
  };

  // src/blue-flight.js
  var FLIGHT = {
    startUp: 50,
    hold: 2,
    taxi: 8.5,
    taxiPush: 0.55,
    // seconds of engine start; seconds lined up before the run; taxi speed and its acceleration
    enter: 11,
    enterPush: 1,
    // the speed and acceleration of an aircraft cleared onto the runway from the pad
    climbOut: 2200,
    // metres flown straight ahead after leaving the ground before the turn on course
    fastest: 1.3,
    // times the rules' speed that the drawn aircraft may fly to make its join
    joinFrom: 180,
    joinBy: 1200,
    leaveFrom: 300,
    leaveBy: 2100,
    step: 30,
    // seconds: the search for the join after the run starts and the leaving before touchdown
    glideFrom: 9e3,
    glide: Math.tan(3 * Math.PI / 180),
    flare: 9,
    // the final approach: three degrees for the last nine kilometres, rounded out over the last metres of height
    shutDown: 45,
    // seconds to shut down
    initialClimb: 120,
    // climb clear of the field before changing the drawn departure
    abortBefore: 40,
    // before braking for the first exit must begin on any field
    circuit: 600,
    // minimum runway release to recovery for a committed takeoff
    abandon: 420,
    // a sortie shorter than this never leaves the ground
    radarOn: 600
    // metres above the field below which an imaging radar is not transmitting
  };
  var RAD8 = Math.PI / 180;
  var G = 9.81;
  var KT = 1.9438;
  var AIR = /* @__PURE__ */ new Set(["transit", "station", "hold", "holding", "rtb"]);
  var unit5 = (v) => Math.max(0, Math.min(1, v));
  var turn3 = (a) => (a % 360 + 540) % 360 - 180;
  function pathOf(points) {
    const run = [0];
    for (let i = 1; i < points.length; i++) run.push(run[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const length = run.at(-1);
    const at = (d) => {
      const s = Math.max(0, Math.min(length, d));
      let lo = 0, hi = run.length - 1;
      while (hi - lo > 1) {
        const m = lo + hi >> 1;
        if (run[m] <= s) lo = m;
        else hi = m;
      }
      const f = run[hi] > run[lo] ? (s - run[lo]) / (run[hi] - run[lo]) : 0;
      return [points[lo][0] + (points[hi][0] - points[lo][0]) * f, points[lo][1] + (points[hi][1] - points[lo][1]) * f];
    };
    const pose2 = (d, span2 = 20) => {
      const here = at(d), lo = Math.max(0, d - span2 / 2), hi = Math.min(length, d + span2 / 2), a = at(lo), b = at(hi);
      return { x: here[0], z: here[1], way: Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : null };
    };
    return { length, at, pose: pose2, points };
  }
  function turnOnto([x0, z0], way0, [x1, z1], way1, r) {
    const dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz) / r, phi = Math.atan2(dz, dx), mod = (a2) => (a2 % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const a = mod(way0 - phi), b = mod(way1 - phi), sa = Math.sin(a), sb = Math.sin(b), ca = Math.cos(a), cb = Math.cos(b), cab = Math.cos(a - b);
    const kinds = [];
    {
      const q2 = 2 + d * d - 2 * cab + 2 * d * (sa - sb);
      if (q2 >= 0) {
        const m = Math.atan2(cb - ca, d + sa - sb);
        kinds.push([1, mod(-a + m), Math.sqrt(q2), 1, mod(b - m)]);
      }
    }
    {
      const q2 = 2 + d * d - 2 * cab + 2 * d * (sb - sa);
      if (q2 >= 0) {
        const m = Math.atan2(ca - cb, d - sa + sb);
        kinds.push([-1, mod(a - m), Math.sqrt(q2), -1, mod(-b + m)]);
      }
    }
    {
      const q2 = -2 + d * d + 2 * cab + 2 * d * (sa + sb);
      if (q2 >= 0) {
        const p2 = Math.sqrt(q2), m = Math.atan2(-ca - cb, d + sa + sb) - Math.atan2(-2, p2);
        kinds.push([1, mod(-a + m), p2, -1, mod(-mod(b) + m)]);
      }
    }
    {
      const q2 = d * d - 2 + 2 * cab - 2 * d * (sa + sb);
      if (q2 >= 0) {
        const p2 = Math.sqrt(q2), m = Math.atan2(ca + cb, d - sa - sb) - Math.atan2(2, p2);
        kinds.push([-1, mod(a - m), p2, 1, mod(b - m)]);
      }
    }
    if (!kinds.length) return [[x0, z0], [x1, z1]];
    const [s0, t, p, s1, q] = kinds.reduce((best, k) => k[1] + k[2] + k[4] < best[1] + best[2] + best[4] ? k : best);
    const out = [[x0, z0]];
    let x = x0, z = z0, way2 = way0;
    const arc = (side2, angle) => {
      const cx = x - r * Math.sin(way2) * side2, cz = z + r * Math.cos(way2) * side2, n = Math.max(1, Math.ceil(angle / (2 * RAD8)));
      for (let i = 1; i <= n; i++) {
        const w = way2 + side2 * angle * i / n;
        out.push([cx + r * Math.sin(w) * side2, cz - r * Math.cos(w) * side2]);
      }
      way2 += side2 * angle;
      [x, z] = out.at(-1);
    };
    arc(s0, t);
    x += Math.cos(way2) * p * r;
    z += Math.sin(way2) * p * r;
    out.push([x, z]);
    arc(s1, q);
    out[out.length - 1] = [x1, z1];
    return out;
  }
  function travel(length, v, a) {
    const short = length < v * v / a, top = short ? Math.sqrt(length * a) : v, ramp = top / a, total = short ? 2 * ramp : length / v + ramp;
    const at = (s) => {
      const t = Math.max(0, Math.min(total, s));
      return t < ramp ? 0.5 * a * t * t : t > total - ramp ? length - 0.5 * a * (total - t) ** 2 : 0.5 * a * ramp * ramp + top * (t - ramp);
    };
    return { total, at };
  }
  function flown(length, total, v0, v1, r0, r1) {
    r0 = Math.min(r0, total * 0.4);
    r1 = Math.min(r1, total * 0.4);
    const steady = (length - v0 * r0 / 2 - v1 * r1 / 2) / (total - r0 / 2 - r1 / 2);
    const at = (s) => {
      const t = Math.max(0, Math.min(total, s));
      if (t < r0) return v0 * t + (steady - v0) * t * t / (2 * r0);
      const first2 = (v0 + steady) / 2 * r0;
      if (t <= total - r1) return first2 + steady * (t - r0);
      const u = t - (total - r1);
      return first2 + steady * (total - r0 - r1) + steady * u + (v1 - steady) * u * u / (2 * r1);
    };
    const speed = (s) => {
      const t = Math.max(0, Math.min(total, s));
      return t < r0 ? v0 + (steady - v0) * t / r0 : t <= total - r1 ? steady : steady + (v1 - steady) * (t - (total - r1)) / r1;
    };
    return { steady, at, speed };
  }
  var hermite = (x, y0, y1, m0, m1) => {
    const t = unit5(x), t2 = t * t, t3 = t2 * t;
    return y0 * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + m1 * (t3 - t2);
  };
  function clearRidges(base, leg) {
    const field = fields[base.id];
    if (!field) return;
    const { lift, join, height, path: path2, fly } = leg, duration = join - lift;
    const peak = Math.min(85, duration * 0.42);
    const shape = (s) => s <= peak ? hermite(s / peak, 0, 1, 0, 0) : hermite((s - peak) / (duration - peak), 1, 0, 0, 0);
    const grid = field.grid ??= atob(field.data);
    let gain = 0;
    for (let s = 10; s <= duration * 0.75; s += 0.5) {
      const [x, z] = path2.at(fly.at(s));
      const { lat, lon } = toGeo(base, x, z);
      const i = Math.floor(lon * per) - field.west, j = Math.floor(lat * per) - field.south;
      if (i < 0 || i >= side || j < 0 || j >= side) break;
      const required = grid.charCodeAt(j * side + i) * 10 + hermite(s / 65, 0, 150, 0, 0);
      const deficit = required - height(lift + s);
      if (deficit > 0) gain = Math.max(gain, deficit / shape(s));
    }
    if (gain > 0) leg.height = (t) => height(t) + gain * shape(t - lift);
  }
  function climbPitch(o, t) {
    const leg = o.branch && t >= o.branch.turn ? o.branch : o;
    const start2 = leg.turn ?? o.lift, end = leg === o ? o.originalJoin ?? o.join : o.join;
    const back = Math.max(start2, t - 1), ahead = Math.min(end, t + 1);
    const rise = (leg.height(ahead) - leg.height(back)) / (ahead - back);
    const climbing = Math.max(4, Math.atan2(rise, leg.fly.speed(t - start2)) / RAD8 + 3);
    return hermite((t - o.lift) / 3, 9, climbing, 0, 0);
  }
  function sortiesOf(record) {
    const out = [];
    let prev = null, cur = null;
    for (const row of record.timeline) {
      const flying = AIR.has(row.phase);
      if (flying && !(prev && AIR.has(prev.phase))) out.push(cur = { off: prev ? row.t : row.launchedAt ?? null, on: null, lost: null });
      if (!flying && prev && AIR.has(prev.phase) && cur) {
        if (row.phase === "lost") cur.lost = row.t;
        else cur.on = row.t;
      }
      prev = row;
    }
    return out;
  }
  var projectedDeparture = (...about2) => {
    const drawn = forecastOf(...about2);
    return drawn && { ...drawn, views: { ruled: { ...drawn, ruled: true }, drawn } };
  };
  function forecastOf(asset, record, off, t, pir = null, pirs = null) {
    const route2 = record.route.filter((p) => p.t >= off && p.t <= t);
    if (route2.length < 2) return null;
    const prev = route2.at(-2), now = route2.at(-1), step = now.t - prev.t;
    const course3 = bearing(now, prev) + 180, law = lawOf(asset);
    const row = record.timeline.findLast((r) => r.t <= t);
    const moving = pir?.aim && row?.profile === "close";
    if (step <= 0) return null;
    for (let when = now.t + step; when <= off + FLIGHT.joinBy + 3 * step; when += step) {
      const last = route2.at(-1);
      const centre = moving && pir.aim(when, t);
      const point = centre ? toward(last, destination(centre, bearing(centre, last), asset.profiles.close.orbit_km), step * asset.speed_kmh / 3600) : destination(now, course3, (when - now.t) * asset.speed_kmh / 3600);
      route2.push({ ...point, t: when, alt: climbHeight(law, 0, when - off) });
    }
    const history = pirs && record.timeline.filter((r) => r.t >= off && r.t <= t && r.phase === "transit");
    const timeline = history?.length ? history : [{ t: off, launchedAt: off, phase: "transit" }];
    return { pirs, aircraft: /* @__PURE__ */ new Map([[asset.id, { route: route2, timeline }]]) };
  }
  function approachPath(field, dir, air, state) {
    const rw = field.runways[0], touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT;
    const fix = toSite(field, [touch - dir * FLIGHT.glideFrom, rw.v]);
    const heading = dir > 0 ? field.bearing : field.bearing + 180;
    const along2 = Math.atan2(-Math.cos(heading * RAD8), Math.sin(heading * RAD8));
    const way2 = state.way ?? Math.atan2(fix[1] - state.at[1], fix[0] - state.at[0]);
    return pathOf([...turnOnto(state.at, way2, fix, along2, air.turn), toSite(field, [touch, rw.v])]);
  }
  var earlyCircuit = (...about2) => circuitOf(true, ...about2);
  function circuitOf(ruled, world2, asset, record, off, t, pir, pirs) {
    const drawn = forecastOf(asset, record, off, t, pir, pirs), forecast = drawn && ruled ? { ...drawn, ruled } : drawn;
    const prior = forecast && plansOf(world2, forecast, asset)[0];
    if (!prior?.out) return null;
    const out = prior.out, turn5 = Math.max(t, out.lift + FLIGHT.initialClimb);
    let state, departure = out;
    if (turn5 < out.join) {
      const leg = out.branch && turn5 >= out.branch.turn ? out.branch : out;
      const elapsed = turn5 - (leg.turn ?? out.lift), point = leg.path.pose(leg.fly.at(elapsed));
      departure = { ...out, join: turn5, originalJoin: out.originalJoin ?? out.join };
      state = {
        at: [point.x, point.z],
        way: point.way,
        speed: leg.fly.speed(elapsed),
        alt: leg.height(turn5),
        rate: (leg.height(turn5 + 1) - leg.height(turn5 - 1)) / 2
      };
    } else {
      const route2 = forecast.aircraft.get(asset.id).route;
      const index = route2.findIndex((p2) => p2.t === t);
      if (index < 1) return null;
      const here = route2[index], before = route2[index - 1];
      const { base: home } = layoutOf(asset.home, ruled), p = toLocal(home, here), q = toLocal(home, before);
      state = {
        at: [p.x, p.z],
        way: Math.atan2(p.z - q.z, p.x - q.x),
        speed: asset.speed_kmh / 3.6,
        alt: here.alt * 1e3,
        rate: (here.alt - before.alt) * 1e3 / (here.t - before.t)
      };
    }
    const air = airframeOf(asset), { field } = layoutOf(asset.home, ruled);
    const path2 = approachPath(field, prior.dir, air, state);
    const v = FLIGHT.fastest * asset.speed_kmh / 3.6;
    const minimum = (path2.length - state.speed * 15 - air.over * 75) / v + 90;
    const earliest = turn5 + Math.max(FLIGHT.leaveFrom, minimum, (state.alt - field.surface) / air.sink + 90);
    return { earliest, out: departure, leave: { t: turn5, r: state, path: path2 }, asked: { t, pir, pirs } };
  }
  var laid = /* @__PURE__ */ new WeakMap();
  function plansOf(world2, sim, asset) {
    let byAsset = laid.get(sim);
    if (!byAsset) laid.set(sim, byAsset = /* @__PURE__ */ new Map());
    if (byAsset.has(asset.id)) return byAsset.get(asset.id);
    const record = sim.aircraft.get(asset.id), { field, base } = layoutOf(asset.home, sim.ruled), plans = [];
    byAsset.set(asset.id, plans);
    if (!record || !field) return plans;
    const air = airframeOf(asset), stand = standOf(world2, asset), route2 = record.route, v = asset.speed_kmh / 3.6;
    const wind = world2.weather?.flow ? steeringWind(world2.weather, asset.home.lat) : { x: 0, z: 0 }, use = runwayInUse(field, wind), dir = use.dir, rw = field.runways[0], ground2 = field.surface;
    const bay = bayOf(field, dir, stand.index);
    const site = (p) => toSite(field, p), heading = dir > 0 ? field.bearing : field.bearing + 180, along2 = Math.atan2(-Math.cos(heading * RAD8), Math.sin(heading * RAD8));
    const ruled = (t) => {
      const p = positionAt(route2, t), a = toLocal(base, positionAt(route2, t - 2)), b = toLocal(base, positionAt(route2, t + 2)), here = toLocal(base, p);
      return { at: [here.x, here.z], alt: p.alt * 1e3, way: Math.hypot(b.x - a.x, b.z - a.z) > 0.5 ? Math.atan2(b.z - a.z, b.x - a.x) : null, rate: (positionAt(route2, t + 2).alt - positionAt(route2, t - 2).alt) * 250 };
    };
    const stagger = (key, t, gap) => {
      if (t == null || !sim.legacyTraffic) return t;
      const index = world2.assets.indexOf(asset);
      const before = world2.assets.slice(0, index).filter((a) => a.home?.id === base.id && sim.aircraft.has(a.id) && sortiesOf(sim.aircraft.get(a.id)).some((s) => s[key] === t));
      return t + before.length * gap;
    };
    for (const sortie of sortiesOf(record)) {
      const plan2 = { sortie, runway: use.name, dir, heading: (heading + 360) % 360, out: null, home: null };
      plans.push(plan2);
      const span2 = sortie.off != null && sortie.on != null ? sortie.on - sortie.off : Infinity;
      const way2 = sortie.off != null ? wayOn(field, bay, dir) : null, taxiOut = way2 && pathOf(way2.points), go = way2 && travel(taxiOut.length, FLIGHT.enter, FLIGHT.enterPush);
      const move0 = stagger("off", sortie.off, 35), roll0 = move0 != null ? move0 + go.total + FLIGHT.hold : null, end = sortie.on ?? sortie.lost ?? world2.duration;
      const down = stagger("on", sortie.on, 60);
      const rollTime = air.unstick / air.push, rollLength = air.unstick ** 2 / (2 * air.push), touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT;
      if (span2 < FLIGHT.abandon) {
        const run = Math.min(...field.links.map((u) => (u - way2.start) * dir).filter((d) => d > 0)) - 65;
        const top = Math.sqrt((2 * run + FLIGHT.taxi ** 2 / air.brake) / (1 / air.push + 1 / air.brake)), up = top / air.push, slow = (top - FLIGHT.taxi) / air.brake, d1 = 0.5 * air.push * up * up, d2 = top * slow - 0.5 * air.brake * slow * slow;
        const back = pathOf(wayIn(field, stand, dir, way2.start, way2.start + dir * run).points);
        const ramp = FLIGHT.taxi / FLIGHT.taxiPush, total = (back.length - run) / FLIGHT.taxi + ramp / 2;
        const rest = { ...flown(back.length - run, total, FLIGHT.taxi, 0, 0, ramp), total };
        plan2.out = { taxi: taxiOut, go, roll0, start: way2.start, from: move0, abandoned: { top, up, slow, d1, d2, back, rest, until: Math.max(roll0 + up + slow + rest.total + FLIGHT.shutDown, sortie.on ?? -Infinity) } };
        continue;
      }
      const lift = roll0 != null ? roll0 + rollTime : null, liftAt = way2 && site([way2.start + dir * rollLength, rw.v]), ahead = way2 && site([way2.start + dir * (rollLength + FLIGHT.climbOut), rw.v]);
      const outTo = (t) => {
        const r = ruled(t), bend = turnOnto(ahead, along2, r.at, r.way ?? Math.atan2(r.at[1] - ahead[1], r.at[0] - ahead[0]), air.turn);
        return { t, r, path: pathOf([liftAt, ...bend]) };
      };
      const homeFrom = (t) => {
        const r = ruled(t);
        return { t, r, path: approachPath(field, dir, air, r) };
      };
      const steadyOut = (c) => flown(c.path.length, c.t - lift, air.unstick, v, 35, 30).steady, steadyHome = (c) => flown(c.path.length, down - c.t, v, air.over, 30, 150).steady;
      let join = null, leave = null;
      if (roll0 != null) {
        const last = Math.min(roll0 + FLIGHT.joinBy, end - 60);
        for (let t = roll0 + FLIGHT.joinFrom; t <= last && !join; t += FLIGHT.step) {
          const c = outTo(t);
          if (steadyOut(c) <= FLIGHT.fastest * v) join = c;
        }
        join ??= last > lift + 60 ? outTo(last) : null;
      }
      if (down != null) {
        const need = (h) => Math.max(FLIGHT.leaveFrom, (h - ground2) / air.sink + 90);
        const returning = !sim.legacyWatch && record.timeline.findLast((row) => row.t < down && row.phase === "rtb");
        const first2 = Math.max(sortie.off != null ? sortie.off + 90 : route2[0].t + 60, returning?.t ?? 0, down - FLIGHT.leaveBy);
        let fallback;
        for (let t = down - need(ruled(down - FLIGHT.leaveFrom).alt); t >= first2 && !leave; t -= FLIGHT.step) {
          const c = homeFrom(t), steady = steadyHome(c);
          if (steady > FLIGHT.fastest * v || t > down - need(c.r.alt)) continue;
          if (sim.legacyWatch || steady >= air.over) leave = c;
          else fallback ??= c;
        }
        leave ??= fallback || homeFrom(first2);
      }
      const booked = record.circuits?.get(sortie.off);
      const circuit = booked && !sim.ruled ? circuitOf(false, world2, asset, record, sortie.off, booked.asked.t, booked.asked.pir, booked.asked.pirs) : booked;
      if (circuit) {
        plan2.out = circuit.out;
        join = null;
        leave = circuit.leave;
      }
      if (join && leave && join.t > leave.t - (sim.legacyWatch ? 30 : 0)) {
        const middle = Math.round((lift + down) / 2);
        join = outTo(middle);
        leave = homeFrom(middle);
      }
      if (way2 && join) {
        const fly = flown(join.path.length, join.t - lift, air.unstick, v, 35, 30), first2 = air.unstick * Math.tan(air.climb * RAD8) * (join.t - lift);
        plan2.out = {
          taxi: taxiOut,
          go,
          roll0,
          start: way2.start,
          lift,
          join: join.t,
          path: join.path,
          fly,
          from: move0,
          // its height: off the runway at its own first rate of climb, and into the rules' height at the rules' rate
          height: (t) => hermite((t - lift) / (join.t - lift), ground2, Math.max(ground2 + 30, join.r.alt), Math.min(first2, 2.2 * (join.r.alt - ground2)), Math.max(0, join.r.rate * (join.t - lift)))
        };
        if (!sim.ruled) clearRidges(base, plan2.out);
      }
      if (!sim.legacyWatch && !circuit && plan2.out) {
        const launch = record.timeline.find((row) => row.t === sortie.off && row.phase === "transit");
        const change = launch && record.timeline.find((row) => row.t > sortie.off && row.t < Math.min(end, roll0 + FLIGHT.joinBy) && row.phase === "transit" && row.order !== launch.order);
        if (change) {
          const target = sim.pirs?.find((p) => p.id === launch.pir);
          const forecast = forecastOf(asset, record, sortie.off, change.t, target);
          if (forecast && sim.ruled) forecast.ruled = true;
          const prior = forecast && plansOf(world2, forecast, asset)[0]?.out;
          const turn5 = Math.max(change.t, lift + FLIGHT.initialClimb);
          if (prior && change.t >= prior.join && change.t - prior.join <= 2) plan2.out = prior;
          if (prior && turn5 < prior.join) {
            const point = prior.path.pose(prior.fly.at(turn5 - lift));
            const speed = prior.fly.speed(turn5 - lift), alt = prior.height(turn5);
            const rate2 = (prior.height(turn5 + 1) - prior.height(turn5 - 1)) / 2;
            const limit = Math.min(leave?.t ?? end, turn5 + FLIGHT.joinBy);
            for (let t = turn5 + FLIGHT.joinFrom; t <= limit; t += FLIGHT.step) {
              const r = ruled(t), duration = t - turn5;
              const path2 = pathOf(turnOnto([point.x, point.z], point.way, r.at, r.way ?? point.way, air.turn));
              const fly = flown(path2.length, duration, speed, v, 30, 30);
              if (fly.steady < air.over || fly.steady > FLIGHT.fastest * v) continue;
              const height = (when) => hermite((when - turn5) / duration, alt, r.alt, rate2 * duration, r.rate * duration);
              plan2.out = { ...prior, join: t, originalJoin: prior.join, branch: { turn: turn5, path: path2, fly, height } };
              break;
            }
          }
        }
      }
      if (down != null && leave) {
        const fly = flown(leave.path.length, down - leave.t, leave.r.speed ?? v, air.over, 30, 150), toFix = leave.path.length - FLIGHT.glideFrom, high = Math.max(ground2 + FLIGHT.glideFrom * FLIGHT.glide, leave.r.alt);
        const stopTime = (air.over - FLIGHT.taxi) / air.brake, runOut = air.over * stopTime - 0.5 * air.brake * stopTime ** 2;
        const back = pathOf(wayIn(field, stand, dir, touch, touch + dir * runOut).points), rest = Math.max(1, back.length - runOut), taxiTime = rest / FLIGHT.taxi + FLIGHT.taxi / (2 * FLIGHT.taxiPush);
        plan2.home = {
          leave: leave.t,
          down,
          path: leave.path,
          fly,
          stopTime,
          runOut,
          back,
          taxiTime,
          until: down + stopTime + taxiTime + FLIGHT.shutDown,
          // its height: down from the rules' height to the final approach, then three degrees to the runway, rounded out at the last
          height: (d) => {
            const left = leave.path.length - d;
            if (left <= FLIGHT.glideFrom) {
              const h = left * FLIGHT.glide;
              return ground2 + (h > FLIGHT.flare ? h : (h + h * h / FLIGHT.flare) / 2);
            }
            return hermite(d / toFix, high, ground2 + FLIGHT.glideFrom * FLIGHT.glide, Math.min(0, leave.r.rate / Math.max(30, v) * toFix), -FLIGHT.glide * toFix);
          }
        };
      }
    }
    plans.ground = groundOf(world2, record, field, stand, bay, dir, plans);
    plans.bay = bay;
    plans.runway = use.name;
    return plans;
  }
  function groundOf(world2, record, field, stand, bay, dir, plans) {
    const out = pathOf(wayToPad(field, stand, bay, dir).points), back = pathOf(wayFromPad(field, stand, bay, dir).points);
    const goOut = travel(out.length, FLIGHT.taxi, FLIGHT.taxiPush), goBack = travel(back.length, FLIGHT.taxi, FLIGHT.taxiPush), lead = FLIGHT.startUp + goOut.total;
    const rows = record.timeline, moves = [];
    let where = null, free = -Infinity;
    const be = (t, to) => {
      moves.push({ t0: t, t1: t, to });
      where = to;
      free = t;
    };
    const go = (t, to) => {
      if (where === to) return;
      if (where == null) return be(t, to);
      const t0 = Math.max(t, free), wait = to === "pad" ? FLIGHT.startUp : 0, path2 = to === "pad" ? out : back, travelling = to === "pad" ? goOut : goBack;
      moves.push({ t0, t1: t0 + wait + travelling.total + (to === "stand" ? FLIGHT.shutDown : 0), to, path: path2, go: travelling, wait });
      where = to;
      free = moves.at(-1).t1;
    };
    const events = [];
    rows.forEach((r, i) => {
      const prev = rows[i - 1], next = rows[i + 1]?.t ?? Infinity;
      if (AIR.has(r.phase) || r.phase === "lost") return;
      if (prev && AIR.has(prev.phase)) {
        const plan2 = plans.find((p) => p.sortie.on === r.t);
        events.push({ t: r.t, land: plan2?.home?.until ?? plan2?.out?.abandoned?.until ?? r.t });
      }
      const ready = Math.max(r.t, (r.readyAt ?? 0) - lead);
      if (ready > r.t) events.push({ t: r.t, to: "stand" });
      if (ready < next) events.push({ t: ready, to: "pad" });
    });
    for (const e of events.sort((a, b) => a.t - b.t)) {
      if (e.land != null) be(e.land, "stand");
      else go(e.t, e.to);
    }
    return moves;
  }
  function onField(field, base, phase, words, u, v, heading, speed, more = {}) {
    const [x, z] = toSite(field, [u, v]), g = toGeo(base, x, z);
    return { phase, words, lat: g.lat, lon: g.lon, alt: field.surface / 1e3, agl: 0, heading: (heading % 360 + 360) % 360, pitch: 0, bank: 0, speed, ground: true, drawn: true, gear: 1, u, v, ...more };
  }
  var HEADING_SPAN = 36;
  var fieldPose = (field, path2, d, fallback) => {
    const p = path2.pose(d, HEADING_SPAN);
    return { u: p.x, v: p.z, heading: p.way == null ? fallback : field.bearing + p.way / RAD8 };
  };
  function flightAt(world2, sim, asset, t) {
    if (sim.views) {
      const rules3 = flightAt(world2, sim.views.ruled, asset, t);
      return !rules3 || rules3.ground ? rules3 : flightAt(world2, sim.views.drawn, asset, t);
    }
    const record = sim.aircraft.get(asset.id), { field, base } = layoutOf(asset.home, sim.ruled);
    if (!record) return null;
    let row = record.timeline[0];
    for (const r of record.timeline) {
      if (r.t > t) break;
      row = r;
    }
    const lost = record.lostAt != null && t >= record.lostAt, rules2 = positionAt(record.route, t), id = asset.id, type = typeOf(asset), home = asset.home?.id;
    const asRules = (phase) => {
      const a = positionAt(record.route, t - 20), b = positionAt(record.route, t + 20), l = toLocal(a, b), moving = Math.hypot(l.x, l.z) > 5;
      const v = asset.speed_kmh / 3.6, rate2 = (b.alt - a.alt) * 1e3 / 40, pitch = Math.atan2(rate2, v) / RAD8 + (rate2 >= 0 ? 3 * unit5(rate2 / 2) : 1.5 * unit5(-rate2 / 2));
      return {
        id,
        type,
        base: home,
        phase,
        words: null,
        lat: rules2.lat,
        lon: rules2.lon,
        alt: rules2.alt,
        agl: field ? rules2.alt * 1e3 - field.surface : rules2.alt * 1e3,
        heading: moving ? (Math.atan2(l.x, -l.z) / RAD8 + 360) % 360 : 0,
        pitch: phase === "lost" ? 0 : pitch,
        bank: 0,
        speed: v,
        ground: false,
        drawn: false,
        gear: 0,
        state: null,
        rules: row.phase,
        profile: row.profile
      };
    };
    if (lost) return { ...asRules("lost"), speed: 0 };
    if (!field) return asRules(AIR.has(row.phase) ? "enroute" : "parked");
    const stand = standOf(world2, asset), plans = plansOf(world2, sim, asset), air = airframeOf(asset), name = asset.home.name, rw = field.runways[0];
    const tag = { id, type, t, base: home, rules: row.phase, profile: row.profile }, facing = field.bearing + (field.side > 0 ? -90 : 90);
    const rn0 = plans.runway, bay = plans.bay;
    if (row.phase === "queued") tag.movement = { queued: row.t, release: row.launchAt };
    const parked = () => {
      let move = null;
      for (const m of plans.ground || []) {
        if (m.t0 > t) break;
        move = m;
      }
      const serviced = row.phase === "repair" || t < (row.readyAt ?? 0) && row.phase !== "turnaround" ? "repair" : row.phase === "turnaround" ? "turnaround" : "parked";
      const onStand = () => ({ ...tag, ...onField(field, base, "parked", null, stand.u, stand.v, facing, 0), state: serviced, readyAt: row.readyAt });
      const status = row.phase === "queued" ? `Queued for runway ${rn0} · behind ${row.queueFor} · release in ${Math.ceil(row.launchAt - t)} s` : `Holding short of runway ${rn0} · ready`;
      const onPad = () => ({ ...tag, ...onField(field, base, "hold", status, bay.u, bay.v, bay.heading, 0), state: "ready", runway: rn0, readyAt: row.readyAt });
      if (!move || !bay) return onStand();
      if (t >= move.t1 || !move.path) return move.to === "pad" ? onPad() : onStand();
      const s = t - move.t0;
      if (move.to === "pad") {
        if (s < move.wait) return { ...tag, ...onField(field, base, "start", `Engine start · taxi to the holding pad in ${Math.ceil(move.wait - s)} s`, stand.u, stand.v, facing, 0), state: "start", runway: rn0 };
        const d2 = move.go.at(s - move.wait), p2 = fieldPose(field, move.path, d2, facing);
        return { ...tag, ...onField(field, base, "taxi", `Taxiing to the holding pad, runway ${rn0}`, p2.u, p2.v, p2.heading, move.go.at(s - move.wait + 0.5) - move.go.at(s - move.wait - 0.5)), runway: rn0 };
      }
      if (s >= move.go.total) return { ...tag, ...onField(field, base, "shutdown", "Shutting down", stand.u, stand.v, facing, 0), state: "start" };
      const d = move.go.at(s), p = fieldPose(field, move.path, d, bay.heading);
      return { ...tag, ...onField(field, base, "taxi-in", "Returning to parking · not available", p.u, p.v, p.heading, move.go.at(s + 0.5) - move.go.at(s - 0.5)) };
    };
    let plan2 = null;
    for (const p of plans) {
      const from2 = Math.min(p.out?.from ?? Infinity, p.sortie.off ?? -Infinity), until = p.home?.until ?? p.out?.abandoned?.until ?? p.sortie.on ?? p.sortie.lost ?? Infinity;
      if (t >= from2 && t < until) plan2 = p;
    }
    if (!plan2) return AIR.has(row.phase) ? asRules("enroute") : parked();
    const o = plan2.out, h = plan2.home, rn = plan2.runway, runwayWay = plan2.dir > 0 ? field.bearing : field.bearing + 180;
    const flying = (phase, words, path2, d, alt, speed) => {
      const across = Math.max(4, Math.min(Math.max(60, speed * 3), 2 * d, 2 * (path2.length - d)));
      const p = path2.pose(d, across), g = toGeo(base, p.x, p.z), a = path2.pose(d - speed * 1.5, 60), b = path2.pose(d + speed * 1.5, 60);
      const way2 = p.way ?? 0, swing = a.way != null && b.way != null ? Math.atan2(Math.sin(b.way - a.way), Math.cos(b.way - a.way)) / 3 : 0;
      return {
        ...tag,
        phase,
        words,
        lat: g.lat,
        lon: g.lon,
        alt: alt / 1e3,
        agl: alt - field.surface,
        heading: (Math.atan2(Math.cos(way2), -Math.sin(way2)) / RAD8 + 360) % 360,
        bank: Math.max(-35, Math.min(35, Math.atan(speed * swing / G) / RAD8)),
        speed,
        ground: false,
        drawn: true,
        gear: unit5(1 - (alt - field.surface - 150) / 250),
        state: null,
        runway: rn
      };
    };
    if (o && t < (o.abandoned ? o.abandoned.until : o.join ?? -Infinity)) {
      const begin = o.from;
      tag.movement = { taxi: begin, roll: o.roll0, lift: o.lift };
      if (o.abandoned) {
        const down = o.roll0 + o.abandoned.up;
        if (t >= down) tag.movement = { down, exit: down + o.abandoned.slow };
      }
      if (t < begin) return { ...tag, ...onField(field, base, "hold", `Cleared for take-off · runway ${rn} in ${Math.ceil(begin - t)} s`, bay.u, bay.v, bay.heading, 0), state: "ready", runway: rn };
      if (t < o.roll0 - FLIGHT.hold) {
        const d2 = o.go.at(t - begin), p = fieldPose(field, o.taxi, d2, bay.heading);
        return { ...tag, ...onField(field, base, "taxi", `Cleared for take-off · entering runway ${rn}`, p.u, p.v, p.heading, o.go.at(t - begin + 0.5) - o.go.at(t - begin - 0.5)), runway: rn };
      }
      if (t < o.roll0) return { ...tag, ...onField(field, base, "lineup", `Lined up on runway ${rn} · rolling`, o.start, rw.v, runwayWay, 0), runway: rn };
      if (o.abandoned) {
        const x = o.abandoned, s2 = t - o.roll0, words = "Take-off abandoned · returning to parking";
        if (s2 < x.up) return { ...tag, ...onField(field, base, "roll", `Take-off roll, runway ${rn} · ${Math.round(air.push * s2 * KT)} kt`, o.start + plan2.dir * 0.5 * air.push * s2 * s2, rw.v, runwayWay, air.push * s2), runway: rn };
        if (s2 < x.up + x.slow) {
          const b2 = s2 - x.up;
          return { ...tag, ...onField(field, base, "rollout", words, o.start + plan2.dir * (x.d1 + x.top * b2 - 0.5 * air.brake * b2 * b2), rw.v, runwayWay, x.top - air.brake * b2), runway: rn };
        }
        const b = s2 - x.up - x.slow;
        if (b < x.rest.total) {
          const p = fieldPose(field, x.back, x.d1 + x.d2 + x.rest.at(b), runwayWay);
          return { ...tag, ...onField(field, base, "taxi-in", words, p.u, p.v, p.heading, x.rest.speed(b)), runway: rn };
        }
        return { ...tag, ...onField(field, base, "shutdown", "Shutting down", stand.u, stand.v, facing, 0), state: "start" };
      }
      const s = t - o.roll0, rollTime = air.unstick / air.push;
      if (t < o.lift) return { ...tag, ...onField(
        field,
        base,
        "roll",
        `Take-off roll, runway ${rn} · ${Math.round(air.push * s * KT)} kt`,
        o.start + plan2.dir * 0.5 * air.push * s * s,
        rw.v,
        runwayWay,
        air.push * s,
        { pitch: hermite((s - rollTime + 3.5) / 3.5, 0, 9, 0, 0) }
      ), runway: rn };
      const leg = o.branch && t >= o.branch.turn ? o.branch : o;
      const elapsed = t - (leg.turn ?? o.lift), join = leg === o ? o.originalJoin ?? o.join : o.join;
      const alt = leg.height(t), speed = leg.fly.speed(elapsed), d = leg.fly.at(elapsed);
      const agl = alt - field.surface, state = flying("climb", null, leg.path, d, alt, speed);
      state.words = agl < 150 ? `Airborne · climbing out on runway heading · ${Math.round(agl)} m` : `Climbing · ${Math.abs(state.bank) > 3 ? "turning on course" : "on course"} · ${(alt / 1e3).toFixed(1)} km`;
      return { ...state, pitch: climbPitch(o, t), blend: unit5((join - t) / 60) };
    }
    if (h && t >= h.leave) {
      tag.movement = { approach: h.leave, down: h.down, exit: h.down + h.stopTime };
      if (t < h.down) {
        const d = h.fly.at(t - h.leave), alt = h.height(d), speed = h.fly.speed(t - h.leave), left2 = h.path.length - d, back = Math.max(t - 1, h.leave);
        const ahead = Math.min(t + 1, h.down);
        const sink = (h.height(h.fly.at(ahead - h.leave)) - h.height(h.fly.at(back - h.leave))) / (ahead - back);
        const approach = Math.atan2(sink, speed) / RAD8 + hermite((FLIGHT.glideFrom - left2) / 500, 1.5, 3, 0, 0);
        const flare = hermite(1 - left2 * FLIGHT.glide / (FLIGHT.flare + 4), 0, 4, 0, 0);
        let pitch = hermite((500 - left2) / 200, approach, flare, 0, 0);
        if (o?.join === h.leave && t < h.leave + 4) pitch = hermite((t - h.leave) / 4, climbPitch(o, h.leave), pitch, 0, 0);
        const final = left2 <= FLIGHT.glideFrom, words = final ? `On final, runway ${rn} · ${(left2 / 1e3).toFixed(1)} km to run` : `Descending for ${name} · runway ${rn} · ${(alt / 1e3).toFixed(1)} km`;
        return {
          ...flying(final ? "final" : "descent", words, h.path, d, alt, speed),
          pitch,
          gear: unit5((6e3 - left2) / 2500 + 1),
          blend: unit5((t - h.leave) / 60)
        };
      }
      const s = t - h.down, touch = h.back.points[0][0];
      if (s < h.stopTime) return { ...tag, ...onField(field, base, "rollout", `Touchdown · rolling out on runway ${rn}`, touch + plan2.dir * (air.over * s - 0.5 * air.brake * s * s), rw.v, runwayWay, air.over - air.brake * s, { pitch: hermite(s / 4, 4, 0, 0, 0) }), runway: rn };
      const b = s - h.stopTime, rest = h.back.length - h.runOut, cruise = h.taxiTime - FLIGHT.taxi / FLIGHT.taxiPush, left = h.taxiTime - b;
      if (b < h.taxiTime) {
        const d = b <= cruise ? FLIGHT.taxi * b : rest - 0.5 * FLIGHT.taxiPush * left * left;
        const p = fieldPose(field, h.back, h.runOut + d, facing);
        const heading = runwayWay + turn3(p.heading - runwayWay) * hermite(2 * d / HEADING_SPAN, 0, 1, 0, 0);
        return { ...tag, ...onField(field, base, "taxi-in", "Taxiing in to parking", p.u, p.v, heading, b <= cruise ? FLIGHT.taxi : FLIGHT.taxiPush * left), runway: rn };
      }
      return { ...tag, ...onField(field, base, "shutdown", "Shutting down", stand.u, stand.v, facing, 0), state: "start" };
    }
    return AIR.has(row.phase) ? asRules("enroute") : parked();
  }
  function drawnRoute(world2, sim, asset) {
    const record = sim.aircraft.get(asset.id), plans = record ? plansOf(world2, sim, asset) : [];
    if (!plans.some((p) => p.out || p.home) && !(plans.ground || []).some((m) => m.path)) return record?.route || [];
    const spans = [];
    for (const p of plans) {
      if (p.out) spans.push([Math.max(0, p.out.from), p.out.abandoned ? p.out.abandoned.until : p.out.join]);
      if (p.home) spans.push([p.home.leave, Math.min(world2.duration, p.home.until)]);
    }
    for (const m of plans.ground || []) if (m.path) spans.push([Math.max(0, m.t0), Math.min(world2.duration, m.t1)]);
    const inSpan = (t) => spans.some(([a, b]) => t > a - 1e-6 && t < b + 1e-6), out = record.route.filter((p) => !inSpan(p.t)).map((p) => ({ ...p }));
    for (const [a, b] of spans) for (let t = a; ; t += 5) {
      const at = Math.min(t, b), f = flightAt(world2, sim, asset, at);
      out.push({ t: at, lat: f.lat, lon: f.lon, alt: f.ground ? 0 : f.alt });
      if (at >= b) break;
    }
    return out.sort((p, q) => p.t - q.t);
  }
  function blueNear(world2, sim, t, bases, withinKm = 40) {
    const out = [];
    for (const asset of world2.assets) {
      if (asset.kind === "satellite" || !asset.home || !bases.has(asset.home.id) || !fieldOf(asset.home)) continue;
      const f = flightAt(world2, sim, asset, t);
      if (!f || f.phase === "lost") continue;
      if (!f.ground) {
        const l = toLocal(layoutOf(asset.home).base, f);
        if (Math.hypot(l.x, l.z) > withinKm * 1e3) continue;
      }
      out.push(f);
    }
    return out;
  }

  // src/blue-traffic.js
  var TYPES = {
    F35: { callsign: "Lightning 31", over: 68, lift: 75, run: 810, climb: 14 },
    F16: { callsign: "Viper 21", over: 65, lift: 71, run: 730, climb: 13 },
    F22: { callsign: "Raptor 11", over: 67, lift: 74, run: 760, climb: 15 },
    KC130: { callsign: "Raider 62", over: 57, lift: 61, run: 990, climb: 7 },
    E3: { callsign: "Magic 51", over: 68, lift: 79, run: 1500, climb: 6 },
    C17: { callsign: "Reach 41", over: 62, lift: 70, run: 1250, climb: 8 }
  };
  var LOCAL = { BASA: "F35", BAUTISTA: "F16", ANDERSEN: "F22" };
  var RAD9 = Math.PI / 180;
  var TAXI = 11;
  var RAMP = 12;
  var unit6 = (x) => Math.max(0, Math.min(1, x));
  var smooth2 = (x) => {
    const a = unit6(x);
    return a * a * (3 - 2 * a);
  };
  function taxiPath(points) {
    const curve = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const [u, v] = points[i];
      const tangent = ([x, y]) => {
        const k = Math.min(0.46, 30 / Math.hypot(x - u, y - v));
        return [(x - u) * k, (y - v) * k];
      };
      const [a, b] = tangent(points[i - 1]), [c, d] = tangent(points[i + 1]);
      for (let j = 0; j <= 12; j++) {
        const p = (1 - j / 12) ** 2, q = (j / 12) ** 2;
        curve.push([u + p * a + q * c, v + p * b + q * d]);
      }
    }
    return pathOf([...curve, points.at(-1)]);
  }
  var schedules = /* @__PURE__ */ new WeakMap();
  function timetable(world2, id) {
    const field = fieldOf(id), base = world2.bases?.[id];
    if (!field || !base) return null;
    if (!schedules.has(world2)) schedules.set(world2, /* @__PURE__ */ new Map());
    const cache = schedules.get(world2);
    if (cache.has(id)) return cache.get(id);
    const wind = world2.weather?.flow && steeringWind(world2.weather, base.lat);
    const { dir, name, heading } = runwayInUse(field, wind), rw = field.runways[0];
    const link = dir > 0 ? field.links[0] : field.links.at(-1);
    const exit = dir > 0 ? field.links.at(-1) : field.links[0];
    const touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT, line = link + dir * 75;
    const throat = dir > 0 ? field.throats[0] : field.throats.at(-1);
    const far2 = dir > 0 ? field.throats.at(-1) : field.throats[0];
    const stand = [(throat + far2) / 2, field.lane], tw = field.taxiway;
    const inbound = taxiPath([[exit - dir * 125, rw.v], [exit, rw.v], [exit, tw], [far2, tw], [far2, field.lane], stand]);
    const outbound = taxiPath([stand, [throat, field.lane], [throat, tw], [link, tw], [link, rw.v], [line, rw.v]]);
    const runOut = Math.abs(exit - touch) - 125;
    const visits = [], slots = [], random2 = (label) => roll(world2.seed, "visitors:" + id + ":" + label);
    const types = Object.keys(TYPES).sort((a, b) => random2(a) - random2(b));
    const first2 = LOCAL[id];
    types.splice(types.indexOf(first2), 1);
    types.unshift(first2);
    const entry = outbound.length / TAXI + RAMP, back = inbound.length / TAXI + RAMP / 2;
    let rollAt = (75 + field.pad.first + (id === "ANDERSEN" ? 15 : 0) - 12) / TAXI + RAMP / 2 + 2;
    for (let i = 0; ; i++) {
      const type = types[i % types.length], spec = TYPES[type], visit = Math.floor(i / types.length);
      const [stem, number] = spec.callsign.split(" ");
      const callsign = stem + " " + (Number(number) + visit);
      const radioId = visit ? type + "." + visit : type;
      const braking = 2 * runOut / (spec.over + TAXI);
      const down = i ? rollAt + (i === 1 ? 225 : 340) + Math.round(205 * random2("approach" + i)) : rollAt - 780;
      const from2 = down - 240;
      if (from2 > (world2.duration ?? 86400)) break;
      const clear = down + braking, parked = clear + back;
      if (i) rollAt = parked + (i === 1 ? 205 : 45) + Math.round(135 * random2("stop" + i)) + entry + 2;
      const lift = rollAt + 2 * spec.run / spec.lift;
      visits.push({ id: "VISIT-" + id + "-" + i, type, callsign, radioId, sequence: i, from: from2, down, clear, parked, taxi: rollAt - 2 - entry, rollAt, lift, until: lift + 170 });
      slots.push({ arrival: from2, from: down - 35, until: clear + 20, callsign }, { arrival: from2, from: rollAt - 28, until: lift + 15, callsign });
    }
    const alert = {
      outbound: taxiPath([[throat, field.lane], [throat, tw], [link, tw], [link, rw.v], [line, rw.v]]),
      inbound: taxiPath([[exit - dir * 125, rw.v], [exit, rw.v], [exit, tw], [far2, tw], [far2, field.lane]])
    };
    const table = { alert, runOut, field, base: drawnBase({ ...base, id }), dir, runway: name, heading, touch, line, inbound, outbound, visits, slots };
    cache.set(id, table);
    return table;
  }
  function diverted(sim, base, from2, now = Infinity) {
    return sim?.diversions?.some((d) => d.base === base && d.from === from2) || from2 <= now && sim?.effects?.some((e) => e.kind === "baseClosed" && e.target === base && e.from <= from2 && from2 < e.until);
  }
  function occupied(table, sim, base, now) {
    const booked = sim.runwaySlots.filter((s) => s.base === base && s.booked <= now && !(s.cancelled <= now));
    return [...table.slots, ...booked].sort((a, b) => a.from - b.from);
  }
  function bookInvestigation(world2, sim, base, t, contactId, awaySeconds) {
    const table = timetable(world2, base), type = LOCAL[base], spec = TYPES[type];
    if (!table || !spec || !Number.isFinite(awaySeconds) || awaySeconds <= 0 || sim.effects?.some((e) => e.kind === "baseClosed" && e.target === base && e.from <= t && t < e.until)) return null;
    const slots = occupied(table, sim, base, t).filter((s) => s.arrival == null || !diverted(sim, base, s.arrival, t));
    function available(at, lead, tail) {
      for (const slot of slots) {
        if (slot.from >= at + tail) break;
        if (slot.until > at - lead) at = Math.ceil(slot.until + lead);
      }
      return at;
    }
    const entry = table.alert.outbound.length / TAXI + RAMP + 2;
    const run = 2 * spec.run / spec.lift;
    const rollAt = available(Math.ceil(t + entry), 28, run + 15), lift = rollAt + run;
    const braking = 2 * table.runOut / (spec.over + TAXI);
    const down = available(lift + Math.max(50, awaySeconds), 35, braking + 20);
    const clear = down + braking, until = clear + table.alert.inbound.length / TAXI + RAMP / 2;
    const flights = sim.investigations ?? [];
    const traffic = [...table.visits, ...flights];
    const numbers = Array.from({ length: 23 }, (_, i) => 23 - i);
    const unused = (others) => numbers.find((n) => !others.some((v) => v.radioId === type + "." + n));
    const sequence = unused(traffic) ?? unused(traffic.filter((v) => v.until > t && v.from < until));
    if (!sequence) return null;
    const [stem, number] = spec.callsign.split(" "), callsign = stem + " " + (Number(number) + sequence);
    const flight = {
      id: "RESPONSE-" + base + "-" + contactId + "-" + t,
      contactId,
      base,
      type,
      callsign,
      radioId: type + "." + sequence,
      sequence,
      from: t,
      taxi: rollAt - entry,
      rollAt,
      lift,
      approach: down - Math.min(240, (down - lift) / 2),
      down,
      clear,
      until
    };
    const booking = { base, runway: table.runway, booked: t, callsign };
    sim.runwaySlots.push(
      { ...booking, at: rollAt, from: rollAt - 28, until: lift + 15 },
      { ...booking, at: down, from: down - 35, until: clear + 20 }
    );
    (sim.investigations ??= []).push(flight);
    return flight;
  }
  function runwaySlot(world2, sim, asset, now, requested, step, landing = false, legacy = false) {
    const base = asset.home.id, table = timetable(world2, base);
    let at = requested, queueFor = null;
    const lead = landing ? 30 : -12, tail = landing ? base === "ANDERSEN" ? 155 : 120 : 100;
    if (table) {
      for (const s of occupied(table, sim, base, now)) {
        if (s.from >= at + tail) break;
        if (s.until <= at - lead || s.arrival != null && diverted(sim, base, s.arrival, now)) continue;
        if (legacy) {
          if (s.arrival != null) sim.diversions.push({ base, from: s.arrival });
          continue;
        }
        at = Math.ceil((s.until + lead) / step) * step;
        queueFor = s.callsign;
      }
    }
    return { base, runway: table?.runway, at, from: at - lead, until: at + tail, booked: now, callsign: asset.name, queueFor };
  }
  var taxi = (s) => TAXI * (s < RAMP ? s * s / (2 * RAMP) : s - RAMP / 2);
  function pose(table, visit, t) {
    const { field, dir, touch, line, inbound, outbound } = table, v = field.runways[0].v;
    const { down, clear, parked, rollAt, lift } = visit, spec = TYPES[visit.type];
    const straight = (phase, u2, speed2, pitch = 0) => ({ phase, u: u2, v, speed: speed2, pitch });
    const along2 = (phase, path2, d, speed2) => {
      const p = path2.pose(d, 12);
      return { phase, u: p.x, v: p.z, heading: field.bearing + p.way / RAD9, speed: speed2 };
    };
    if (t < down) {
      const left = (down - t) * spec.over, h = left * FLIGHT.glide;
      return {
        ...straight("final", touch - dir * left, spec.over, 1 + 3 * smooth2(1 - h / 12)),
        agl: h < 12 ? h * (0.5 + h / 24) : h,
        gear: smooth2((8500 - left) / 2500)
      };
    }
    if (t < clear) {
      const s2 = t - down, speed2 = spec.over + (TAXI - spec.over) * s2 / (clear - down);
      return straight("rollout", touch + dir * (spec.over + speed2) * s2 / 2, speed2, 4 * smooth2(1 - s2 / 5));
    }
    if (t < parked) return along2("taxi-in", inbound, inbound.length - taxi(parked - t), TAXI * unit6((parked - t) / RAMP));
    if (t < visit.taxi) return along2("parked", outbound, 0, 0);
    if (t < rollAt - 2) {
      const elapsed = t - visit.taxi, left = rollAt - 2 - t;
      return along2("taxi", outbound, left < RAMP ? outbound.length - taxi(left) : taxi(elapsed), TAXI * unit6(Math.min(elapsed, left) / RAMP));
    }
    if (t < rollAt) return straight("lineup", line, 0);
    if (t < lift) {
      const speed2 = spec.lift * (t - rollAt) / (lift - rollAt);
      return straight("roll", line + dir * speed2 * (t - rollAt) / 2, speed2, 8 * smooth2(1 - (lift - t) / 4));
    }
    const s = t - lift, gain = spec.lift * 0.85, speed = spec.lift + gain * unit6(s / 50);
    const distance2 = spec.lift * s + gain * (s < 50 ? s * s / 100 : s - 25);
    const bend = unit6((s - 50) / 35), side2 = -field.side * dir, angle = side2 * 42 * RAD9, radius2 = speed * 35 / angle;
    const straightRun = distance2 - Math.max(0, s - 50) * speed, after = Math.max(0, s - 85) * speed;
    const u = line + dir * (spec.run + straightRun + radius2 * Math.sin(angle * bend) + after * Math.cos(angle));
    const slope = Math.tan(spec.climb * RAD9);
    return {
      phase: "climb",
      u,
      v: v + dir * (radius2 * (1 - Math.cos(angle * bend)) + after * Math.sin(angle)),
      agl: slope * (distance2 - 75 * (1 - Math.exp(-distance2 / 75))),
      speed,
      gear: 1 - smooth2((s - 2) / 9),
      heading: table.heading + angle * bend / RAD9,
      pitch: 8 + (spec.climb - 5) * smooth2(s / 4),
      bank: side2 * 17 * smooth2(Math.min(s - 48, 87 - s) / 4)
    };
  }
  function visitorActivity(a, t) {
    if (a.phase === "parked") return 0;
    if (a.phase === "taxi-in" || a.phase === "taxi" && t < a.movement.roll - 2 - RAMP)
      return smooth2(a.speed / TAXI);
    return 1;
  }
  function standBrakingAt(a, t) {
    return a.phase === "taxi-in" && a.speed < TAXI ? t - RAMP * (1 - a.speed / TAXI) : null;
  }
  function trafficAt(world2, sim, t, baseId) {
    const table = timetable(world2, baseId), out = [];
    if (!table) return out;
    function draw(track, visit) {
      const p = pose(track, visit, t), { id, type, callsign } = visit, agl = p.agl ?? 0;
      const movement = t < visit.parked ? { approach: visit.from, down: visit.down, exit: visit.clear } : { taxi: Math.max(0, visit.taxi), roll: visit.rollAt, lift: visit.lift };
      out.push({
        id,
        type,
        callsign,
        radioId: visit.radioId,
        sequence: visit.sequence,
        movement,
        base: baseId,
        runway: table.runway,
        bank: 0,
        pitch: 0,
        gear: 1,
        ...p,
        ...placeOf2(table.field, table.base, [p.u, p.v]),
        heading: ((p.heading ?? table.heading) + 360) % 360,
        alt: (table.field.surface + agl) / 1e3,
        agl,
        ground: agl === 0,
        drawn: true
      });
    }
    for (const visit of table.visits) {
      if (visit.from > t) break;
      if (visit.until > t && !diverted(sim, baseId, visit.from)) draw(table, visit);
    }
    for (const flight of sim?.investigations ?? []) {
      if (flight.base !== baseId || t < flight.taxi || t >= flight.until) continue;
      if (t >= flight.approach) {
        draw({ ...table, ...table.alert }, { ...flight, from: flight.approach, parked: flight.until });
      } else if (t < flight.lift + Math.min(170, (flight.down - flight.lift) / 3)) {
        draw({ ...table, ...table.alert }, { ...flight, down: 0, clear: 0, parked: 0 });
      }
    }
    return out;
  }

  // src/air-reports.js
  function dispatchInvestigation(world2, sim, sighting, scout, t, { say, at, removeScout }) {
    const { contact, asset } = sighting;
    const finish = (when, outcome, title, detail) => say(
      when,
      "air_result",
      "J2 · " + contact + " · " + title,
      detail,
      { contact, asset, outcome, severity: "moderate", side: "blue" }
    );
    let fighter, travel2;
    for (const [base2, field] of Object.entries(world2.bases).sort((a, b) => km(a[1], sighting) - km(b[1], sighting))) {
      travel2 = 240 + Math.ceil(km(field, sighting) * 4);
      fighter = bookInvestigation(world2, sim, base2, t, contact, 2 * travel2 + 600);
      if (fighter) break;
    }
    if (!fighter) {
      finish(t, "unavailable", "No fighter available", "J2 received the report. No Blue field could launch an investigation. No engagement.");
      return;
    }
    const name = fighter.callsign, base = world2.bases[fighter.base].name;
    say(
      t,
      "air_dispatch",
      "J2 · " + contact + " · Fighter tasked",
      `${name} from ${base} will investigate. Takeoff expected at ${dtg(fighter.lift)}.`,
      { contact, asset, side: "blue" }
    );
    const check2 = Math.ceil((fighter.lift + travel2) / 60) * 60;
    if (check2 >= world2.duration) {
      finish(world2.duration, "pending", "Investigation incomplete", name + " had no identification before the end of the watch.");
      return;
    }
    at(check2, (now) => {
      const here = scoutAt(scout, now);
      if (!here || km(here, sighting) > 45) {
        finish(now, "lost", "Contact not found", `${name} searched the reported area. Contact lost. No engagement.`);
        return;
      }
      const clouds2 = world2.weather ? cloudFraction(world2.weather, here.lat, here.lon, now / 3600) : 0;
      const identified = roll(world2.seed, "identify:" + contact + ":" + now) < 0.95 - 0.45 * clouds2;
      if (!identified) {
        finish(now, "unconfirmed", "Identification inconclusive", `${name} located an aircraft but could not confirm its identity. No engagement.`);
        return;
      }
      removeScout(scout, now);
      finish(now, "engaged", "OPFOR drone down", `${name} positively identified an OPFOR reconnaissance drone and shot it down. Earlier sightings may still reach OPFOR. ${name} is returning to ${base}.`);
    });
  }

  // src/target-data.js
  var UNDETERMINED = "Not determinable from this image";
  var MOTION = {
    observables: [
      { id: "course", level: "identify", prompt: "Course", options: [...COMPASS, NO_COURSE] },
      { id: "speed", level: "identify", prompt: "Speed", options: SPEEDS.map((s) => s[0]) }
    ],
    keys: [
      ["Course from one image", "Lay the measuring tool along a hull from stern to bow and read its bearing; the wake trails astern. A formation steers one course."],
      ["Speed from one image", "Behind a hull under way the transverse waves of the wake lie one wavelength apart: 2πV²/g, about 11 m at 8 kt, 38 m at 15 kt, 106 m at 25 kt. Measure crest to crest along the track, in an image fine enough to show the crests. No wake at all: stopped or drifting."],
      ["Course and speed made good", "Two fixes on the subject from exposures twenty minutes to three hours apart: the bearing and the distance between them over the time between them."]
    ]
  };
  function worksheetFor(pir, moving = false) {
    if (pir.parts) {
      const spec2 = PARTED[pir.key], id = pir.parts.moving.id;
      return { ...spec2, parts: partWords(pir), observables: [...spec2.observables, ...MOTION.observables.map((o) => ({ ...o, part: id }))], keys: [...spec2.keys, ...MOTION.keys] };
    }
    const spec = TARGETS[pir.key];
    return moving ? { ...spec, observables: [...spec.observables, ...MOTION.observables], keys: [...spec.keys, ...MOTION.keys] } : spec;
  }
  var partWords = (pir) => pir.parts ? { [pir.parts.fixed.id]: pir.parts.fixed.name, [pir.parts.moving.id]: pir.parts.moving.name } : null;
  var TARGETS = {
    AMPHIB: {
      place: "East pier and hardstand, Yulin Naval Base",
      observables: [
        {
          id: "count",
          level: "detect",
          prompt: "Large hulls alongside the east pier",
          options: ["None", "One or two", "Three or four", "Five or more"],
          truth: { true: 2, benign: 2, different: 2 }
        },
        {
          id: "type",
          level: "identify",
          prompt: "Hull type, by length and deck layout",
          options: ["Amphibious assault ships", "Roll-on/roll-off ferries and a hospital ship", "Minelayers and ammunition auxiliaries", "Destroyers or frigates"],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "activity",
          level: "classify",
          prompt: "Activity on the hardstand",
          options: ["Military vehicles staged in rows", "Buses and crowds on foot", "Cylindrical objects on rail cradles being craned aboard", "Hardstand empty"],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Amphibious assault ship", "230 to 250 m. Flat flight deck the full length, island to starboard, helicopter spots, square stern with a well-dock gate."],
        ["Roll-on/roll-off ferry", "170 to 200 m. White hull, tall boxy superstructure the full length, stern ramp, funnel aft."],
        ["Hospital ship", "About 180 m. White hull, red crosses on the deck and sides."],
        ["Minelayer", "100 to 130 m. Grey. Mine rails running to the stern, a crane amidships."],
        ["Ammunition auxiliary", "110 to 130 m. Grey. Cargo kingposts and a clear working deck."]
      ]
    },
    SORTIE: {
      place: "East pier, basin and harbour mouth, Yulin Naval Base",
      observables: [
        {
          id: "pier",
          level: "detect",
          prompt: "Large hulls alongside the east pier",
          options: ["None: the pier is empty", "One or two", "Three or four"],
          truth: { true: 0, benign: 0, different: 2 }
        },
        {
          id: "where",
          level: "identify",
          prompt: "Where the large ships are",
          options: ["At sea south of the harbour mouth, in column", "On moorings inside the breakwater", "Still alongside the pier"],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "sea",
          level: "identify",
          prompt: "Vessels under way outside the harbour mouth",
          options: ["Four large ships, long wakes, heading south", "None", "A column of eight small fast craft"],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Large ship under way", "200 m and more. A long white wake; the bow wave shows the heading."],
        ["Ship on a storm mooring", "No wake. Lies to a buoy inside the breakwater, often with awnings rigged."],
        ["Fast attack craft", "About 43 m. A short hull with a wake several times its own length at speed."]
      ]
    },
    SUBS: {
      place: "Ballistic-missile submarine piers, Yulin submarine base",
      observables: [
        {
          id: "berths",
          level: "detect",
          prompt: "Occupied berths at the four ballistic-missile submarine piers",
          options: ["Two of four", "Three of four", "All four", "None"],
          truth: { true: 0, benign: 0, different: 2 }
        },
        {
          id: "docks",
          level: "classify",
          prompt: "The dry docks on the north side",
          options: ["Empty, gates open", "Two hulls in dock, staging rigged, gates shut"],
          truth: { true: 0, benign: 1, different: 0 }
        },
        {
          id: "attack",
          level: "classify",
          prompt: "The attack-submarine piers to the south-west",
          options: ["Three hulls alongside", "Empty; a tender is leaving its berth"],
          truth: { true: 0, benign: 0, different: 1 }
        }
      ],
      keys: [
        ["Ballistic-missile submarine", "About 135 m. A raised missile deck aft of the sail, with two rows of hatches."],
        ["Nuclear attack submarine", "About 110 m. Slender, no raised deck."],
        ["Hull in dry dock", "The dock floor is dry and grey, the gate is shut and staging surrounds the hull."]
      ]
    },
    RADARS: {
      place: "North spit, Fiery Cross Reef",
      observables: [
        {
          id: "pads",
          level: "detect",
          prompt: "New construction on the north spit",
          options: ["No new construction", "Two new cleared pads with structures", "Four or more new pads"],
          truth: { true: 1, benign: 1, different: 1 }
        },
        {
          id: "revet",
          level: "classify",
          prompt: "The pads",
          options: ["Revetted: earth berms on three sides", "Open, no revetment"],
          truth: { true: 0, benign: 1, different: 0 }
        },
        {
          id: "what",
          level: "target",
          prompt: "What stands on the pads",
          options: [
            "Shelters carrying rotating flat-array antennas, with cable trenches",
            "A radome on a mast, and a plant with storage tanks",
            "Wheeled transporter-launchers with canisters elevated"
          ],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Air-search radar", "A shelter of about 12 m carrying a flat rectangular array about 10 m wide; cable trenches lead to a generator hut."],
        ["Weather radar", "A single white radome of about 6 m on a mast or small building. No revetment."],
        ["Desalination plant", "A long low building with a row of cylindrical storage tanks."],
        ["Anti-ship missile launcher", "A wheeled vehicle of about 12 m with a canister pack raised at the rear; a reload vehicle near by."]
      ]
    },
    FIGHTERS: {
      place: "Airfield apron, Fiery Cross Reef",
      observables: [
        {
          id: "count",
          level: "detect",
          prompt: "Aircraft-sized objects on the apron",
          options: ["None", "One to four", "Five to eight", "More than eight"],
          truth: { true: 2, benign: 2, different: 2 }
        },
        {
          id: "type",
          level: "classify",
          prompt: "What the objects are",
          options: ["Swept-wing fighters", "Decoys: no undercarriage shadow, some collapsed", "Large straight-wing uncrewed aircraft"],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "support",
          level: "classify",
          prompt: "Ground support on the apron",
          options: ["Fuel bowsers and weapons trolleys alongside", "None", "Control vans with satellite dishes"],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Fighter", "About 22 m long, 15 m span. Swept wing, twin fins. Casts a shadow with a gap beneath: it stands on its undercarriage."],
        ["Inflatable decoy", "The same outline lying flat on the apron: its shadow touches it all round. Sags or collapses in wind."],
        ["Strike drone", "About 11 m long, 20 m span. Long straight wing, slender fuselage, V tail."]
      ]
    },
    COMBATANTS: {
      place: "Mid-strait, Bashi Channel",
      observables: [
        {
          id: "count",
          level: "detect",
          prompt: "Vessels in company, southbound",
          options: ["None", "Two", "Three or more"],
          truth: { true: 1, benign: 1, different: 1 }
        },
        {
          id: "type",
          level: "identify",
          prompt: "What they are, by length and outline",
          options: ["Two warships of 130 to 160 m", "A ship of about 140 m with a small vessel of under 50 m", "An auxiliary leading a low, narrow hull of about 75 m"],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "class",
          level: "classify",
          prompt: "Identifying features",
          options: [
            "Gun forward, missile cells, mast, flight deck aft: destroyers",
            "Large stern sheave and cable tanks: a cable ship, with a tug",
            "Cranes and a surfaced submarine with a sail: a tender and a submarine"
          ],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Destroyer", "About 157 m, beam 17 m. Gun forward, a dark grid of missile cells, an integrated mast, a flight deck aft."],
        ["Cable-laying ship", "About 140 m. White and blue. A large sheave over the stern, circular cable tanks, a helideck forward."],
        ["Tug", "Under 40 m, broad for its length."],
        ["Submarine tender", "About 150 m. Grey auxiliary with heavy cranes amidships."],
        ["Diesel submarine, surfaced", "About 75 m, beam 8 m. Black, low in the water, a sail, a narrow wake."]
      ]
    },
    BARRIER: {
      place: "Northern entrance, Bashi Channel",
      observables: [
        {
          id: "line",
          level: "detect",
          prompt: "A line of objects on the water",
          options: ["A line of small objects with two vessels at one end", "No line: two small craft working back and forth"],
          truth: { true: 0, benign: 0, different: 1 }
        },
        {
          id: "what",
          level: "classify",
          prompt: "What the objects are",
          options: ["Rectangular pontoons, linked end to end", "Circular pens, in a string under tow", "No floating objects; spheres on the craft's stern racks"],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "across",
          level: "classify",
          prompt: "How it lies",
          options: ["Across the entrance, anchored at the shore", "Along the channel, moving with its tow", "Nothing lies across the entrance"],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Barrier pontoon", "A rectangle of about 12 by 4 m. Linked end to end in a straight line, anchored at one shore."],
        ["Aquaculture pen", "A ring of about 28 m. Towed in a string by small tenders; each leaves a wake."],
        ["Minelaying craft", "About 18 m. A rack of spheres at the stern; a slow, regular track across the channel."]
      ]
    },
    MILITIA: {
      place: "Lee of the bank, Scarborough Shoal",
      observables: [
        {
          id: "count",
          level: "detect",
          prompt: "Small vessels on the lee side of the bank",
          options: ["Fewer than ten", "About twenty", "About forty", "More than sixty"],
          truth: { true: 2, benign: 2, different: 2 }
        },
        {
          id: "pattern",
          level: "identify",
          prompt: "How they lie",
          options: ["Rafted hull to hull in three tight clusters", "Anchored singly, scattered"],
          truth: { true: 0, benign: 1, different: 0 }
        },
        {
          id: "what",
          level: "classify",
          prompt: "What they are",
          options: [
            "Steel trawlers of one type, no nets, some with covered deck cargo",
            "Mixed fishing boats with nets and floats on deck",
            "Trawlers rafted round grey craft with canister launchers"
          ],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Militia trawler", "About 50 m. Steel hull, one type throughout, clean decks with no nets; rafts up in clusters."],
        ["Fishing boat", "20 to 40 m. Wood or steel, mixed colours; nets and orange floats on deck."],
        ["Missile boat", "About 43 m, beam 12 m. Twin hulls, grey-blue, box launchers aft."]
      ]
    },
    SAG: {
      place: "East of Scarborough Shoal",
      observables: [
        {
          id: "count",
          level: "detect",
          prompt: "Large vessels in the group",
          options: ["One or two", "Four", "Six or more"],
          truth: { true: 1, benign: 1, different: 1 }
        },
        {
          id: "move",
          level: "identify",
          prompt: "What they are doing",
          options: ["Under way in a loose formation, wakes", "Drifting, no wakes, headings random", "Stopped in pairs with small craft alongside"],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "type",
          level: "identify",
          prompt: "What they are, by length and outline",
          options: [
            "One warship of about 180 m and three of about 130 m",
            "Four merchant ships of 190 to 225 m with deck cranes",
            "Replenishment ships and tankers of about 180 m"
          ],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Cruiser", "About 180 m, beam 20 m. Two large fields of missile cells, an integrated mast, a hangar and flight deck aft."],
        ["Frigate", "About 134 m, beam 16 m. Gun, a small field of missile cells, a flight deck aft."],
        ["Bulk carrier", "190 to 225 m, beam 32 m. A long deck of hatch covers, cranes between them, the bridge right aft."],
        ["Replenishment ship", "About 178 m. Grey. Kingposts with hoses amidships, a flight deck aft."],
        ["Tanker", "About 180 m. A deck of pipework along the centreline, the bridge aft."]
      ]
    },
    DREDGE: {
      place: "Lagoon entrance, Scarborough Shoal",
      observables: [
        {
          id: "count",
          level: "detect",
          prompt: "Large vessels inside the lagoon entrance",
          options: ["None", "Three", "Six or more"],
          truth: { true: 1, benign: 1, different: 1 }
        },
        {
          id: "type",
          level: "identify",
          prompt: "What they are, by length and outline",
          options: [
            "Three of 110 to 130 m with a ladder boom forward: cutter-suction dredgers",
            "A crane barge and two ships of 60 to 90 m",
            "A heavy-lift ship of about 170 m and two barges"
          ],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "works",
          level: "identify",
          prompt: "Works on the reef",
          options: [
            "Floating pipelines onto the reef flat, fresh sand fill and a sediment plume",
            "None: a vessel aground on the reef edge",
            "A steel platform with a mast, set on piles"
          ],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: [
        ["Cutter-suction dredger", "110 to 130 m, beam 22 m. A ladder boom at the bow, a spud carriage at the stern, a floating pipeline astern."],
        ["Crane barge", "About 80 m by 28 m. A flat barge with one large crane."],
        ["Survey ship", "60 to 90 m. White, an A-frame aft."],
        ["Heavy-lift ship", "About 170 m, beam 40 m. A long open flat deck, bridge right forward."]
      ]
    }
  };
  var PARTED = {
    SORTIE: {
      place: "East pier and moorings, Yulin Naval Base; and the sea to the south",
      observables: [
        {
          id: "pier",
          part: "harbour",
          level: "detect",
          prompt: "Large hulls alongside the east pier",
          options: ["None: the pier is empty", "One or two", "Three or four"],
          truth: { true: 0, benign: 0, different: 2 }
        },
        {
          id: "where",
          part: "harbour",
          level: "identify",
          prompt: "Where the large ships are",
          options: ["Not in the harbour: the pier and the storm moorings are empty", "On the storm moorings inside the breakwater", "Still alongside the pier"],
          truth: { true: 0, benign: 1, different: 2 }
        },
        {
          id: "sea",
          part: "sea",
          level: "identify",
          prompt: "What is under way to seaward",
          options: ["Four large ships in column, long wakes", "A column of eight small fast craft"],
          truth: { true: 0, different: 1 }
        }
      ],
      keys: TARGETS.SORTIE.keys
    },
    BARRIER: {
      place: "Northern entrance, Bashi Channel; and the line reported there",
      observables: [
        {
          id: "across",
          part: "entrance",
          level: "classify",
          prompt: "What lies across the entrance",
          options: ["A line of floats from the shore across the entrance, anchored", "Nothing lies across the entrance"],
          truth: { true: 0, benign: 1, different: 1 }
        },
        {
          id: "line",
          part: "line",
          level: "detect",
          prompt: "The line reported",
          options: ["A line of small objects with two vessels at one end", "No line: two small craft working back and forth"],
          truth: { true: 0, benign: 0, different: 1 }
        },
        {
          id: "what",
          part: "line",
          level: "classify",
          prompt: "What the objects are",
          options: ["Rectangular pontoons, linked end to end", "Circular pens, in a string under tow", "No floating objects; spheres on the craft's stern racks"],
          truth: { true: 0, benign: 1, different: 2 }
        }
      ],
      keys: TARGETS.BARRIER.keys
    }
  };
  var RANK2 = { none: 0, detect: 1, identify: 2, classify: 3, target: 4 };
  var UNSEEN = { level: "none", deceived: false };
  function answerKey(pir, support, motion = null) {
    const parted = !!pir.parts, spec = parted ? PARTED[pir.key] : TARGETS[pir.key];
    const rows = spec.observables.map((o) => {
      const s = parted && support.parts ? support.parts[o.part] || UNSEEN : support, there = o.truth[pir.variant] != null;
      const can = there && !s.deceived && RANK2[s.level] >= RANK2[o.level];
      return { id: o.id, prompt: o.prompt, determinable: can, answer: can ? o.options[o.truth[pir.variant]] : UNDETERMINED, ...parted ? { part: o.part } : {} };
    });
    if (motion) for (const o of MOTION.observables) {
      const accept = motion.accept[o.id];
      rows.push({
        id: o.id,
        prompt: o.prompt,
        determinable: accept.length > 0,
        answer: accept[0] || UNDETERMINED,
        accept: accept.length ? accept : [UNDETERMINED],
        ...parted ? { part: pir.parts.moving.id } : {}
      });
    }
    return rows;
  }
  function gradeFinding(pir, support, finding, motion = null) {
    const key = answerKey(pir, support, motion), answers = new Map((finding?.answers || []).map((a) => [a.id, a.answer]));
    const rows = key.map((k) => {
      const given = answers.get(k.id) ?? null;
      const credit = (k.accept ? k.accept.includes(given) : given === k.answer) ? 1 : k.determinable && given === UNDETERMINED ? 0.5 : 0;
      return { ...k, given, credit };
    });
    return { rows, rate: rows.length ? rows.reduce((s, r) => s + r.credit, 0) / rows.length : 0 };
  }

  // src/worksheets.js
  var sequenceOf = (id) => Number(id?.match?.(/-(\d+)$/)?.[1] ?? Infinity);
  function recordFinding(log, shot, finding) {
    if (!Number.isFinite(finding?.t) || finding.t < shot.t || finding.t < shot.availableAt || shot.bumped)
      throw new Error("Exposure has not been delivered.");
    if (finding.t < shot.finding?.t) throw new Error("Return to the latest worksheet before recording findings.");
    const history = (log.worksheets ??= {})[shot.id] ??= { prior: [] };
    if (shot.finding) history.prior.push({ after: history.after, finding: shot.finding });
    history.after = log.seq;
    return { ...finding, answers: finding.answers.map((a) => ({ ...a })) };
  }
  function archivedFinding(world2, report, id) {
    const pir = world2.pirs.find((p) => p.id === report.pir);
    if (!pir || !report.text) return;
    const sources = report.text.split("\n2. IMAGERY AND SOURCES.\n")[1];
    if (!sources) return;
    const [list, observations] = sources.split("\n3. OBSERVATION (what the imagery shows).\n");
    const labels = list.split("\n").filter((line) => line.slice(6).startsWith(id + " // "));
    if (!observations || labels.length !== 1) return;
    const prefix = labels[0].slice(0, 6);
    const matching = observations.split("\n4. ANALYST COMMENT")[0].split("\n").filter((line) => line.startsWith(prefix));
    if (matching.length !== 1) return;
    let text = matching[0].slice(prefix.length);
    const answers = [];
    const spec = worksheetFor(pir, isMoving(world2, pir));
    if (!spec) return;
    for (const { id: id2, prompt, options } of spec.observables) {
      const label = prompt + ": ";
      if (!text.startsWith(label)) return;
      text = text.slice(label.length);
      const answer = [...options, UNDETERMINED].find((value) => text === value || text.startsWith(value + ". "));
      if (!answer) return;
      answers.push({ id: id2, prompt, answer });
      text = text.slice(answer.length + 2);
    }
    return { answers, note: text, t: report.t, recoveredFrom: report.id };
  }
  function shotAt(game2, shot, t, cutoff) {
    const { finding } = shot, history = game2.log.worksheets?.[shot.id];
    if (!finding || (finding.t ?? shot.availableAt) <= t && (history?.after ?? -1) < cutoff) return shot;
    const prior = history?.prior.findLast((v) => v.finding.t <= t && (v.after ?? -1) < cutoff);
    if (prior) return { ...shot, finding: prior.finding };
    const { finding: omitted, ...original } = shot;
    if (!history || history.prior[0]?.after === void 0 && history.prior.length) {
      const report = game2.log.reports.findLast((r) => r.t <= t && sequenceOf(r.id) <= cutoff && r.cites?.includes(shot.id));
      const archived = report && archivedFinding(game2.world, report, shot.id);
      if (archived) return { ...original, finding: archived };
    }
    return original;
  }
  function fixesAtFinding(game2, shot) {
    const { finding } = shot, history = game2.log.worksheets?.[shot.id];
    const prior = history?.prior.find((v) => v.finding === finding);
    const through = finding?.recoveredFrom ? sequenceOf(finding.recoveredFrom) : prior ? prior.after : history?.after;
    return (game2.log.fixes || []).filter((f) => f.t <= (finding?.t ?? Infinity) && (through == null || sequenceOf(f.id) <= through));
  }

  // src/game.js
  var STEP = 60;
  var AIRBORNE = /* @__PURE__ */ new Set(["transit", "station", "hold", "holding", "rtb"]);
  var HOLD_RADIUS_KM = 18;
  var COUNTER_MIN = 0.2;
  var first = (items, test) => (items || []).find(test);
  var fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");
  var HOUR3 = 3600;
  var between = (band, u) => band[0] + (band[1] - band[0]) * u;
  var minutes = (seconds) => 60 * Math.round(seconds / 60);
  var span = (seconds) => {
    const m = Math.round(seconds / 60), h = Math.floor(m / 60);
    return h && m % 60 ? `${h} h ${m % 60} min` : h ? `${h} h` : `${m} min`;
  };
  var KINDS = ["ccd", "denied", "closeDenied", "satDown", "downlink", "comms", "baseClosed", "nmc", "surge", "recon"];
  function inForce(list, t) {
    const fx = Object.fromEntries(KINDS.map((k) => [k, /* @__PURE__ */ new Map()]));
    fx.systems = [];
    fx.ped = null;
    for (const e of list) {
      if (e.from > t || e.until <= t) continue;
      if (e.kind === "system") fx.systems.push(e.system);
      else if (e.kind === "ped") {
        if (!fx.ped || e.until > fx.ped.until) fx.ped = e;
      } else {
        const held = fx[e.kind].get(e.target);
        if (!held || e.until > held.until) fx[e.kind].set(e.target, e);
      }
    }
    return fx;
  }
  function effectsAt(sim, t) {
    if (!sim.done) return inForce(sim.effects, t);
    if (!sim.cuts) {
      sim.cuts = [.../* @__PURE__ */ new Set([-Infinity, ...sim.effects.flatMap((e) => [e.from, e.until])])].sort((a, b) => a - b);
      sim.pieces = new Array(sim.cuts.length);
    }
    let lo = 0, hi = sim.cuts.length - 1;
    while (lo < hi) {
      const mid2 = lo + hi + 1 >> 1;
      if (sim.cuts[mid2] <= t) lo = mid2;
      else hi = mid2 - 1;
    }
    return sim.pieces[lo] ||= inForce(sim.effects, sim.cuts[lo] === -Infinity ? Math.min(t, (sim.cuts[1] ?? t + 1) - 1) : sim.cuts[lo]);
  }
  function redStages(world2) {
    const bands = world2.meta.red.stages;
    return { blind: minutes(between(bands.blind, roll(world2.seed, "red:stage:blind")) * HOUR3), deny: minutes(between(bands.deny, roll(world2.seed, "red:stage:deny")) * HOUR3) };
  }
  function redStageAt(world2, t) {
    const at = redStages(world2), stages = world2.doctrine.stages;
    return t < at.blind ? stages[0] : t < at.deny ? stages[1] : stages[2];
  }
  function alertsAt(world2, sim, sector, t, times = null) {
    const tempo = world2.meta.red;
    let last = -Infinity, n = 0;
    for (const d of sim.detections) {
      if (d.sector !== sector || d.t < last + tempo.alert_every * HOUR3) continue;
      last = d.t;
      const raised = d.t + tempo.alert_after * HOUR3;
      if (raised <= t) {
        n++;
        if (times) times[n - 1] = Math.min(times[n - 1] ?? Infinity, raised);
      }
    }
    return n;
  }
  function stationFor(world2, asset, from2, pir, profileName, t = 0) {
    const profile = asset.profiles[profileName], target = aimPoint(pir, t);
    if (profileName === "close") return { centre: { lat: target.lat, lon: target.lon }, radius: profile.orbit_km, profile: profileName };
    const sector = world2.sectors[pir.sector], side2 = asset.holding || asset.home;
    const out = sector.ring_km ? Math.min(sector.ring_km + 40, Math.max(0, km(sector, side2) - 20)) : 70;
    let centre = toward(sector, side2, out);
    if (km(centre, target) > profile.range_km * 0.9) centre = toward(target, side2, profile.range_km * 0.88);
    return { centre, radius: HOLD_RADIUS_KM, profile: profileName };
  }
  function orbitEntry(from2, station = from2) {
    return destination(station.centre, bearing(station.centre, from2), station.radius);
  }
  function approachPlan(world2, asset, from2, pir, profile, t, start2, project = true) {
    let aimed = pir, station = stationFor(world2, asset, from2, pir, profile, t);
    const distanceTo = (orbit) => {
      const offset = km(from2, orbit.centre) - orbit.radius;
      return project ? Math.abs(offset) : Math.max(0, offset);
    };
    if (project && pir.aim) {
      const arrival2 = start2 + distanceTo(station) / asset.speed_kmh * HOUR3;
      const ahead = pir.aim(Math.min(arrival2, world2.duration), t);
      aimed = { ...pir, aim: () => ahead };
      station = stationFor(world2, asset, from2, aimed, profile, t);
    }
    const distance2 = distanceTo(station);
    return { aimed, station, distance: distance2, eta: start2 + distance2 / asset.speed_kmh * HOUR3 };
  }
  var RESERVE = 600;
  var APPROACH = 300;
  var homeSeconds = (asset, from2) => km(from2, asset.home) / asset.speed_kmh * 3600;
  function fuelLimit(asset, launchedAt, from2) {
    const start2 = launchedAt ?? (asset.holding ? -homeSeconds(asset, asset.holding) : null);
    if (start2 == null || !asset.endurance_hours) return null;
    const descent = (from2.alt ?? 0) * 1e3 / (asset.climb?.fastest_mps || Infinity);
    return start2 + asset.endurance_hours * HOUR3 - Math.max(homeSeconds(asset, from2), descent) - RESERVE - APPROACH;
  }
  function orbitFuel(asset, launchedAt, station, eta) {
    const limit = fuelLimit(asset, launchedAt, station.centre);
    if (limit == null) return null;
    const leave = limit - station.radius / asset.speed_kmh * HOUR3;
    return { leave, seconds: leave - eta >= STEP ? leave - eta : 0, hours: asset.endurance_hours };
  }
  function systemsFor(world2, fx, sim, t) {
    const all = [...world2.threats, ...fx?.systems || []];
    return sim?.redWatch ? all.map((s) => positioned(sim, s, t)) : all;
  }
  function postureAt(world2, t) {
    const posture = world2.meta.posture, x = Math.max(0, t / ((world2.meta.posture_hours || 6) * HOUR3)), i = Math.min(posture.length - 1, Math.floor(x));
    const next = posture[Math.min(posture.length - 1, i + 1)];
    return posture[i] + (next - posture[i]) * Math.min(1, x - i);
  }
  function willingness(world2, pir, t) {
    return Math.min(0.95, world2.sectors[pir.sector].willingness * postureAt(world2, t));
  }
  function stationRisk(world2, sim, asset, pir, station, t, profileName = station.profile, fx = effectsAt(sim, t)) {
    const warned = fx.recon.has(asset.home.id);
    const alerts = alertsAt(world2, sim, pir.sector, t) + (warned ? 1 : 0);
    const e = engagement(systemsFor(world2, fx, sim, t), station.centre, willingness(world2, pir, t), asset.susceptibility, alerts);
    return {
      ...e,
      alerts,
      warned,
      why: explainEngagement(e),
      ingress: ingressRisk(e.p),
      hourly: hourlyRisk(e.p),
      killShare: profileName === "close" ? asset.close_kill_share ?? asset.kill_share : asset.kill_share
    };
  }
  var passThreats = /* @__PURE__ */ new WeakMap();
  function threatsOf(world2, sat, s, legacy) {
    let all = passThreats.get(world2);
    if (!all) passThreats.set(world2, all = /* @__PURE__ */ new Map());
    const key = sat.id + ":" + s.id + ":" + legacy;
    if (all.has(key)) return all.get(key);
    const optical = sat.sensor === "EO", rows = [];
    for (const x of passesFor(world2, sat, s, legacy)) {
      const look = satelliteLook(world2, sat, s, x.tca);
      if (!look.ok || look.dark) continue;
      const clear = optical ? cflos(cloudFraction(world2.weather, s.lat, s.lon, x.tca / 3600), look.elevation, world2.weather.cloud_aspect) : 1;
      const tier = tierOf(look.gsd), sharp = (optical ? { very_high: 1.1, high: 1, medium: 0.85 } : { very_high: 1, high: 1, medium: 0.95 })[tier] || 0.6;
      const delivery = sat.national ? 0 : world2.meta.commercial_latency_hours * 3600;
      const useful = Math.max(0.25, Math.min(1, (world2.duration - x.end - delivery) / (3 * 3600)));
      const threat = sharp * (optical ? 0.3 + 0.7 * clear : 1) * useful;
      const reach = optical ? dazzle(world2.asat, s, positionAt(sat.route, x.tca)) : jam(world2.asat, s), site = reach.parts[0];
      const share = site ? site.p / site.siteP : 0;
      const counter = share >= COUNTER_MIN ? { site: site.id, name: site.name, p: site.p, share: Math.round(share * 100) / 100 } : null;
      rows.push({ x, look, clear, threat, counter, useful });
    }
    all.set(key, rows);
    return rows;
  }
  function redReviews(world2) {
    const tempo = world2.meta.red, out = [];
    let when = minutes(between(tempo.first_review, roll(world2.seed, "red:review:0")) * 60);
    for (let k = 1; when < world2.duration; k++) {
      out.push(when);
      when += minutes(between(tempo.review, roll(world2.seed, `red:review:${k}`)) * 60);
    }
    return out;
  }
  var NUMBER2 = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  var hoursText = (h) => `${NUMBER2[h] ?? h} hour${h === 1 ? "" : "s"}`;
  function simulate(world2, log = {}) {
    const seed = world2.seed, duration = world2.duration, tempo = world2.meta.red;
    const orders = [...log.orders || []].sort((a, b) => a.t - b.t);
    const reports = [...log.reports || []].sort((a, b) => a.t - b.t);
    const escalations = [...log.escalations || []].sort((a, b) => a.t - b.t);
    const asked = world2.pirs.map((p) => ({ ...p, baseDeadline: p.deadline, changes: [] }));
    const pirs = withParts(world2, asked);
    const pirById = new Map(pirs.map((p) => [p.id, p]));
    const fixes = tracksLive(world2) ? [...log.fixes || []].sort((a, b) => a.t - b.t) : [];
    for (const p of pirs) if (isMoving(world2, p)) {
      p.contacts = [];
      p.aim = aimer(p, fixes, p.contacts, world2.meta.crew?.contact_km);
    }
    const sim = {
      effects: [],
      events: [],
      red: [],
      reviews: 0,
      white: [],
      detections: [],
      satOutages: [],
      runwaySlots: [],
      diversions: [],
      aircraft: /* @__PURE__ */ new Map(),
      pirs,
      tips: [],
      rejected: [],
      fixes,
      crew: /* @__PURE__ */ new Map(),
      searches: [],
      holds: [],
      contacts: [],
      rejections: []
    };
    const say = (t, kind, title, detail, more = {}) => sim.events.push({ id: kind + "-" + sim.events.length, t, side: "white", kind, title, detail, severity: "info", ...more });
    const air = /* @__PURE__ */ new Map();
    for (const asset of world2.assets.filter(isAircraft)) {
      const start2 = asset.route[0], airborne = start2.alt > 0;
      air.set(asset.id, {
        asset,
        phase: airborne ? "holding" : "parked",
        lat: start2.lat,
        lon: start2.lon,
        alt: start2.alt,
        climb: airborne ? { t: 0, km: start2.alt } : null,
        homing: null,
        centre: airborne ? { lat: start2.lat, lon: start2.lon } : null,
        radius: HOLD_RADIUS_KM,
        angle: 0,
        profile: airborne ? "standoff" : "close",
        readyAt: 0,
        order: null,
        pir: null,
        route: [],
        timeline: [],
        checks: 0,
        nextCheck: Infinity,
        sorties: 0,
        detected: /* @__PURE__ */ new Map()
      });
    }
    const legacyWatch = log.v === 1 && !(log.redWatch >= 2);
    if (legacyWatch) sim.legacyWatch = true;
    const command = log.command === 1 ? createRedCommand(log.commandSeed ?? seed) : null;
    const watch = !command && log.v === 1 && !log.redWatch ? null : createRedWatch(world2, legacyWatch, command);
    if (watch) sim.redWatch = watch.state;
    sim.intercepts = log.intercepts || [];
    const signals = watch && reports.filter((r) => r.channel && r.channel !== "COURIER" && r.action !== "WITHHOLD").map((r) => ({ channel: r.channel, t: r.t + 300 }));
    const redHistory = [];
    let orderIndex = 0, escalationIndex = 0, fixIndex = 0;
    let fx = inForce([], 0), stale = false, nextEdge = Infinity;
    const effect = (kind, target, from2, until, more = {}) => {
      const e = { kind, target, from: from2, until, ...more };
      sim.effects.push(e);
      stale = true;
      return e;
    };
    const refresh = (t) => {
      fx = inForce(sim.effects, t);
      nextEdge = Infinity;
      stale = false;
      for (const e of sim.effects) {
        const edge = e.from > t ? e.from : e.until > t ? e.until : Infinity;
        if (edge < nextEdge) nextEdge = edge;
      }
    };
    const agenda = [];
    const at = (time, run) => agenda.push({ t: time, run });
    const mark = (ac, t) => {
      const last = ac.timeline.at(-1), pir = ac.pir?.id || null, order2 = ac.order?.id || null;
      if (last && last.phase === ac.phase && last.pir === pir && last.profile === ac.profile && last.order === order2 && last.readyAt === ac.readyAt && last.damaged === !!ac.damaged && !!last.fuelReturn === !!ac.fuelReturn) return;
      const row = {
        t,
        phase: ac.phase,
        pir,
        profile: ac.profile,
        order: order2,
        readyAt: ac.readyAt,
        eta: ac.eta ?? null,
        damaged: !!ac.damaged,
        launchedAt: ac.launchedAt ?? null,
        ...ac.fuelReturn && { fuelReturn: true },
        ...!legacyWatch && ac.phase === "rtb" && ac.abort && { aborted: true },
        ...ac.phase === "queued" && { launchAt: ac.slot.at, runway: ac.slot.runway, queueFor: ac.slot.queueFor }
      };
      ac.timeline.push(row);
    };
    const sample = (ac, t) => {
      const last = ac.route.at(-1);
      if (last && last.t === t) Object.assign(last, { lat: ac.lat, lon: ac.lon, alt: ac.alt });
      else ac.route.push({ t, lat: ac.lat, lon: ac.lon, alt: ac.alt });
    };
    const riskText = (sector, system, t) => {
      const probe = world2.pirs.find((p) => p.sector === sector) || { sector, ...world2.sectors[sector] };
      const reaper = world2.assets.find((a) => a.profiles.close && !a.profiles.standoff), hale = world2.assets.find((a) => a.profiles.standoff);
      const will = willingness(world2, probe, t);
      const where = (asset, profile) => stationFor(world2, asset, asset.holding || asset.home, { ...probe, lat: world2.sectors[sector].lat, lon: world2.sectors[sector].lon }, profile).centre;
      const before = systemsFor(world2, { systems: fx.systems.filter((s) => s !== system) }, sim, t), after = [...before, positioned(sim, system, t)];
      const change = (asset, profile) => asset ? pctChange(
        engagement(before, where(asset, profile), will, asset.susceptibility).p,
        engagement(after, where(asset, profile), will, asset.susceptibility).p
      ) : "not applicable";
      return { risk_change: change(reaper, "close"), standoff_change: change(hale, "standoff") };
    };
    function redSnapshot(t) {
      const obs = [], stamp = dtg(t).replace(/\D/g, "");
      const add = (kind, row) => obs.push({ obs_id: `OBS-${stamp}-${String(obs.length + 1).padStart(2, "0")}`, kind, ...row });
      const sectors = Object.values(world2.sectors).sort((a, b) => a.id < b.id ? -1 : 1);
      for (const s of sectors) if (s.defended) add("own_sector", { sector: s.id, name: s.name });
      const mine = {}, now = {};
      for (const q of world2.pirs) {
        mine[q.sector] = Math.min(mine[q.sector] ?? 9, q.priority);
        if (t >= q.issued - tempo.lead * HOUR3 && q.deadline > t) now[q.sector] = Math.min(now[q.sector] ?? 9, q.priority);
      }
      for (const id of Object.keys(mine).sort()) add("own_activity", {
        sector: id,
        name: world2.sectors[id].name,
        active: id in now,
        sensitivity: (id in now ? now[id] : mine[id]) === 1 && (id in now || !Object.keys(now).length) ? "high" : "routine",
        note: "own force activity that higher command wants concealed"
      });
      const bases = [...new Set(world2.assets.filter(isAircraft).map((a) => a.home.id))].sort();
      const live = Object.keys(now).length ? Object.keys(now) : Object.keys(mine);
      for (const b of bases) add("known_airfield", {
        base: b,
        name: world2.bases[b].name,
        nearness: Math.round(Math.max(0, ...live.map((id) => 1 - km(world2.bases[b], world2.sectors[id]) / 3500)) * 100) / 100
      });
      if (watch) watch.observe(t, add);
      else for (const b of [...fx.recon.keys()].sort()) {
        const ready = [...air.values()].filter((ac) => ac.asset.home.id === b && ac.phase === "parked" && ac.readyAt <= t);
        const reach = sectors.filter((s) => ready.some((ac) => km(ac.asset.home, s) <= ac.asset.speed_kmh * 5)).map((s) => s.id);
        add("base_recon", { base: b, name: world2.bases[b].name, ready: ready.map((ac) => ac.asset.roster.type.split(" (")[0]).sort(), reach });
      }
      const passes = [], soonest = t + tempo.warning * 60, latest = t + tempo.horizon * HOUR3;
      for (const sat of world2.satellites.filter(isSatellite)) for (const s of sectors) {
        let best = null, count = 0;
        for (const row of threatsOf(world2, sat, s, legacyWatch)) {
          const x = row.x;
          if (x.start < soonest || x.start >= latest) continue;
          if (sim.satOutages.some((o) => o.sat === sat.id && x.start > o.passEnd && x.start < o.until)) continue;
          count++;
          if (!best || row.threat > best.threat + 1e-9) best = row;
        }
        if (best) passes.push({
          asset: sat.id,
          asset_type: sat.type,
          sector: s.id,
          time: dtg(best.x.start),
          sensor: sat.sensor,
          camera: carriesCamera(sat),
          radar: carriesRadar(sat),
          national: !!sat.national,
          start: best.x.start,
          end: best.x.end,
          elevation: Math.round(best.look.elevation),
          gsd: Math.round(best.look.gsd * 100) / 100,
          clear: Math.round(best.clear * 100) / 100,
          threat: Math.round(best.threat * 1e3) / 1e3,
          useful: Math.round(best.useful * 100) / 100,
          passes: count,
          counter: best.counter,
          note: "public orbital geometry; tasking unknown"
        });
      }
      for (const row of passes.sort((a, b) => a.start - b.start || (a.asset < b.asset ? -1 : 1))) add("public_pass", row);
      if (!watch) {
        for (const d of sim.detections) if (d.noticed <= t && world2.sectors[d.sector].defended)
          add("aircraft_detection", { asset_type: d.type, sector: d.sector, t_detected: d.t, time: dtg(d.t), camera: d.camera, radar: d.radar });
      }
      add("known_infrastructure", { channel: "PRIMARY" });
      const heard = watch ? signals.filter((r) => r.t <= t) : reports.filter((r) => r.t < t && r.channel && r.action !== "WITHHOLD");
      for (const ch of [...new Set(heard.map((r) => r.channel))].sort())
        add("comms_observed", { channel: ch });
      for (const id of [...fx.comms.keys()].sort()) add("link_silent", { channel: id, name: world2.comms.channels[id]?.name || id });
      for (const h of redHistory) {
        add("own_history", { action: h.action, target: h.target, t_used: h.t_used, until: h.until });
        if (t < h.until) add("own_measure", {
          action: h.action,
          target: h.target,
          state: t < h.from ? "preparing" : "in force",
          from: h.from,
          until: h.until,
          ...command ? { sortie: h.sortie, scoutType: h.scoutType } : {}
        });
      }
      return { t, stage: redStageAt(world2, t).key, end: duration, tempo, capacity: world2.meta.red_capacity, budget: 1, seed: command?.seed ?? seed, observations: obs, command: !!command };
    }
    function applyRed(t, snapshot, m) {
      if (command && m.type === "HOLD")
        return { ...m, ordered: t, from: t, until: t, effect: "No new commitment." };
      if (command && m.type === "REROUTE") {
        const result = reroute(world2, sim, t, m);
        if (!result) return;
        redHistory.push({ action: m.type, target: m.target, t_used: t, from: result.from, until: result.until });
        return { ...m, ...result, ordered: t };
      }
      const action2 = command ? family(m) : m.type;
      const n = redHistory.length + 1, source2 = snapshot.observations.find((o) => o.obs_id === m.provenance), spec = tempo.measures[action2];
      const draw = (name) => minutes(between(spec[name], roll(seed, `red:${n}:${action2}:${m.target}:${name}`)) * HOUR3);
      let from2 = spec ? t + draw("ready") : source2.start, until = spec ? from2 + draw("hours") : source2.end;
      if (command && m.type === "FIGHTER_RETASK") {
        const prior = redHistory.find((h) => h.sortie === m.relieves && h.until > t);
        const old = sim.effects.find((e) => e.system?.sortie === m.relieves);
        if (!prior || !old) return;
        from2 = t + m.travel;
        until = prior.until;
        old.system.until = old.until = prior.until = t;
        stale = true;
      }
      const row = { ...m, label: m.label ?? world2.doctrine.moves[action2].label, effect: "", ordered: t, from: from2, until };
      const past = { action: action2, target: m.target, t_used: t, from: from2, until };
      const window = `from ${dtg(from2)} until ${dtg(until)}`;
      if (action2 === "DECEPTION") {
        effect("ccd", m.target, from2, until);
        row.effect = `${command ? "Decoys and camouflage" : "Camouflage, concealment and deception"} over ${world2.sectors[m.target].name} ${window}.`;
      } else if (action2 === "DOWNLINK_DEGRADATION") {
        effect("downlink", m.target, from2, until);
        row.effect = `${m.target} downlink jammed ${window}.`;
      } else if (action2 === "SAT_INTERRUPTION") {
        const sat = world2.satellites.find((s) => s.id === m.target);
        const back = Math.min(duration, source2.start + world2.meta.sat_disable_hours * 3600);
        const by = source2.counter;
        sim.satOutages.push({
          sat: m.target,
          kind: sat.sensor === "EO" ? "dazzle" : "jam",
          from: source2.start,
          passEnd: source2.end,
          until: back,
          sector: source2.sector,
          site: by?.site || null,
          siteName: by?.name || null
        });
        row.effect = `${m.target} ${sat.sensor === "EO" ? "dazzled" : "jammed"} on its ${dtg(source2.start)} pass${by ? " by the " + by.name : ""}; payload offline until ${dtg(back)}.`;
        const story = first(world2.narratives.SAT_INTERRUPTION?.[sat.sensor], (x) => x.fx === (sat.sensor === "EO" ? "dazzle" : "jam"));
        say(
          source2.end,
          "sat_interrupted",
          `${sat.name} · payload offline`,
          `Unavailable until ${dtg(back)}.
${story?.text || ""}`.trim(),
          { severity: "major", asset: sat.id, end: back, site: by?.site || null }
        );
      } else if (action2 === "COMMS_DISRUPTION") {
        const ch = world2.comms.channels[m.target], stories = ch.disruptions || [];
        const story = stories[Math.floor(roll(seed, `comms:${n}:${m.target}`) * stories.length)] || { title: "Channel disrupted", how: "", effect: "", restore: "" };
        row.effect = `${ch.name} down ${window}: ${story.title}.`;
        at(from2, (now) => {
          if (fx.comms.size) {
            past.until = row.until = now;
            row.calledOff = true;
            row.effect = `Called off at ${dtg(now)}: another of the adversary's links had already fallen silent.`;
            return;
          }
          effect("comms", m.target, from2, until, { ...story, source: "red" });
          say(
            now,
            "comms_down",
            `J6: ${ch.name} down`,
            `${story.title}. Down until ${dtg(until)}.
${story.how} ${story.effect}`,
            { severity: "major", channel: m.target, end: until }
          );
        });
      } else if (action2 === "AIRBORNE_DENIAL") {
        effect("denied", m.target, from2, until);
        const stories = world2.narratives.AIRBORNE_DENIAL || [], story = stories[Math.floor(roll(seed, `deny:${n}:${m.target}`) * stories.length)];
        row.effect = `Airspace over ${world2.sectors[m.target].name} closed to ISR aircraft ${window}.`;
        say(
          from2,
          "airspace_closed",
          `J2: air-defence closure over ${world2.sectors[m.target].name}`,
          `Aircraft orbits for ${world2.sectors[m.target].name} denied until ${dtg(until)}. Satellites unaffected.
${story?.text || ""}`.trim(),
          { severity: "major", sector: m.target, end: until }
        );
      } else if (action2 === "UAS_RECON") {
        effect("recon", m.target, from2, until, { scout: "SCOUT-" + n });
        const type = m.scout ?? (world2.bases[m.target].hosts?.includes("MALE") && n % 2 ? "MALE" : "HALE");
        if (watch) {
          past.scout = "SCOUT-" + n;
          if (command) past.scoutType = type;
          watch.launch(type, m.target, from2, until, t, past.scout);
          row.scout = type;
        }
        row.effect = `Reconnaissance aircraft on station off ${world2.bases[m.target].name} ${window}.`;
        say(
          from2,
          "counter_recon",
          `J2: OPFOR reconnaissance UAS off ${world2.bases[m.target].name}`,
          watch ? `A ${type} scout is circling near the field. Flight line activity may be visible through gaps in the clouds until about ${dtg(until)}.` : `PLA WZ-7 on orbit until about ${dtg(until)}. Air defences at raised alert against sorties from this base.
The WZ-7, a high-altitude, long-endurance (HALE) reconnaissance UAS, has line of sight to the flight line. Assess OPFOR is observing aircraft readiness at that base.`,
          { severity: "moderate", base: m.target, end: until, scout: "SCOUT-" + n }
        );
      } else {
        const key = { FIGHTER_CAP: "CAP", SAM_REDEPLOY: "SAM_MOVE", SURFACE_PICKET: "PICKET" }[action2], kit = world2.event_systems[key];
        if (!kit) return;
        const sector = world2.sectors[m.target];
        const system = {
          id: `${key}-${m.target}-${n}`,
          name: kit.name,
          kind: kit.kind,
          range_km: kit.range_km,
          pk: kit.pk,
          readiness: kit.readiness,
          lat: sector.lat + (kit.dlat || 0),
          lon: sector.lon + (kit.dlon || 0),
          event: true,
          sector: m.target,
          from: from2,
          until
        };
        if (watch && key === "CAP") {
          system.sortie = watch.scramble(system, t, m);
          if (command) past.sortie = system.sortie;
          row.sortie = system.sortie;
        }
        if (watch && key === "PICKET") {
          system.patrol = deployPicket(watch.state.fleet, m.target, t, from2, until, m.provenance);
          if (!system.patrol) return;
          row.patrol = system.patrol;
        }
        row.effect = `${kit.name} at ${sector.name} ${window}.`;
        at(from2, (now) => {
          const change = riskText(m.target, system, now);
          effect("system", m.target, from2, until, { system });
          say(now, "threat", kit.title, `${kit.name} at ${sector.name} until about ${dtg(until)}. Engagement risk: close orbit ${change.risk_change}; stand-off ${change.standoff_change}.
` + capital(fill(kit.text, { sector: sector.name, until: dtg(until), ...change })), { severity: "major", sector: m.target, end: until });
        });
      }
      redHistory.push(past);
      return row;
    }
    function review(t, trigger) {
      sim.reviews++;
      const snapshot = redSnapshot(t);
      const choices2 = command ? commandOrders(command, world2, sim, log, snapshot, trigger, (legal, context) => redSelection(sim, log, t, legal, context)) : decide(world2.doctrine, snapshot, (legal) => redSelection(sim, log, t, legal));
      const moves = choices2.map((m) => applyRed(t, snapshot, m)).filter(Boolean);
      if (moves.length) sim.red.push({
        t,
        n: sim.red.length + 1,
        stage: snapshot.stage,
        estimate: estimate2(world2.doctrine, snapshot),
        moves,
        observations: snapshot.observations.length,
        ...command ? { trigger, plan: command.plan } : {}
      });
    }
    function white(ev, t, delayed = null) {
      const eff = ev.effect, c = ev.candidates, until = t + ev.duration, values = { until: dtg(until) };
      let ok = true, decision = delayed;
      const select = (items = [""], eligible = () => true) => {
        if (log.command !== 1 || delayed) return first(items, eligible);
        const later = t + 1800;
        decision = ruleInject(world2, sim, log, t, ev, air, items, eligible, later + LATE_EVENT <= duration ? later : null);
        if (!decision) return null;
        if (decision.ruling === "defer") {
          at(later, (now) => white(ev, now, decision));
          say(t, "white_event", ev.title, decision.label + rulingText(decision), rulingFields(decision));
          return null;
        }
        return decision.option.target;
      };
      if (eff.comms_down) {
        if (fx.comms.size) {
          const back = Math.max(...[...fx.comms.values()].map((e) => e.until));
          if (back + LATE_EVENT <= duration) at(back, (now) => white(ev, now, delayed));
          return;
        }
        if (select() === null) return;
        const ch = world2.comms.channels[eff.comms_down];
        effect("comms", eff.comms_down, t, until, { title: ev.title, how: "", effect: "", restore: "", source: "white", cause: eff.cause });
        values.channel = ch.name.toLowerCase();
      } else if (eff.asset_down?.kind === "sat") {
        const id = select(c.assets, (a) => !fx.satDown.has(a) && !sim.satOutages.some((o) => o.sat === a && o.until > t));
        const sat = world2.satellites.find((s) => s.id === id);
        if (sat) {
          effect("satDown", id, t, until, { why: eff.asset_down.why });
          Object.assign(values, { asset: sat.name, asset_type: sat.type });
        }
        ok = !!sat;
      } else if (eff.asset_down?.kind === "air") {
        const id = select(c.assets, (a) => air.get(a)?.phase === "parked" && air.get(a).readyAt <= t);
        if (id) {
          const ac = air.get(id);
          effect("nmc", id, t, until);
          ac.readyAt = until;
          Object.assign(values, { asset: ac.asset.name, asset_type: ac.asset.roster.type });
        }
        ok = !!id;
      } else if (eff.base_closed) {
        const id = select(c.bases, (b) => !fx.baseClosed.has(b) && [...air.values()].some((ac) => ac.asset.home.id === b && ac.phase !== "lost"));
        if (id) {
          effect("baseClosed", id, t, until);
          values.base = world2.bases[id].name;
        }
        ok = !!id;
      } else if (eff.latency?.vendor_pick) {
        const id = select(c.assets, (a) => world2.satellites.some((s) => s.id === a));
        const sat = world2.satellites.find((s) => s.id === id);
        if (sat) {
          effect("surge", sat.id, t, until);
          Object.assign(values, { asset: sat.name, asset_type: sat.type, latency: hoursText(world2.meta.surge_latency_hours) });
        }
        ok = !!sat;
      } else if (eff.latency) {
        if (select() === null) return;
        effect("ped", "SAR", t, until, { delay: ev.delay });
        values.delay = span(ev.delay);
      } else if ("deadline_shift" in eff) {
        const left = world2.meta.brief_leaves_hours * HOUR3;
        const pir = pirById.get(select(c.pirs, (id) => {
          const q = pirById.get(id);
          return q.issued <= t && q.deadline - ev.shift >= t + left && !reports.some((r) => r.pir === id && r.t < t && r.action !== "ESCALATE");
        }));
        if (pir) {
          pir.deadline -= ev.shift;
          pir.changes.push({ t, deadline: pir.deadline, why: "brief" });
          Object.assign(values, { pir: pir.id, deadline: dtg(pir.deadline) });
        }
        ok = !!pir;
      } else if (eff.close_denied) {
        const id = select(c.sectors, (s) => world2.sectors[s]);
        if (!id) return;
        effect("closeDenied", id, t, until);
        values.sector = world2.sectors[id].name;
      } else if (eff.partner_report) {
        const pir = pirById.get(select(c.pirs, (id) => pirById.get(id).issued <= t && pirById.get(id).deadline > t));
        if (pir) {
          sim.tips.push({ t, pir: pir.id, text: eff.partner_report });
          Object.assign(values, { pir: pir.id, sector: world2.sectors[pir.sector].name });
        }
        ok = !!pir;
      }
      if (!ok) {
        if (delayed) say(t, "white_event", ev.title, "Deferred event cancelled. No eligible recipient remains.", rulingFields(delayed));
        return;
      }
      sim.white.push({ ...ev, at: t, until: ev.duration ? until : null, values });
      say(
        t,
        "white_event",
        ev.title,
        capital(fill(ev.text, values)) + (decision && !delayed ? rulingText(decision) : ""),
        {
          severity: ev.kind === "support" ? "info" : "moderate",
          key: ev.key,
          end: ev.duration ? until : null,
          tag: ev.tag,
          ...decision && rulingFields(decision)
        }
      );
    }
    const crews = makeCrews(world2, sim, {
      say,
      aircraft: () => air.values(),
      risk: (ac, centre, t) => stationRisk(world2, sim, ac.asset, ac.pir, { centre, profile: ac.profile }, t, ac.profile, fx).p,
      station: (ac, pir, point, t) => stationFor(world2, ac.asset, ac, { ...pir, aim: () => point }, ac.profile, t)
    });
    const legacy = (o) => log.v === 1 && !o.crew && !o.runway;
    sim.legacyTraffic = orders.some(legacy);
    function returnForFuel(ac, t, request) {
      const asset = ac.asset;
      crews.leave(ac, t, "returning for fuel");
      Object.assign(ac, { phase: "rtb", fuelReturn: true, nextCheck: Infinity, eta: null });
      const reason = request ? `${request.pir} is beyond remaining round-trip range.` : "Fuel reserved for the flight home.";
      say(
        t,
        "fuel",
        `${asset.name} · RTB for fuel`,
        `${reason} Returning to ${asset.home.name} for ${asset.turnaround_hours} h of refueling and maintenance.`,
        { severity: "moderate", side: "blue", asset: asset.id, pir: request?.pir ?? ac.pir?.id, ...request && { request: request.id } }
      );
    }
    function announceStation(ac, t) {
      const asset = ac.asset;
      say(
        t,
        "on_station",
        `${asset.name} on station · ${ac.pir.id}`,
        `${ac.profile === "close" ? "Close" : "Stand-off"} orbit, ${ac.pir.title}.` + (ac.pir.aim ? ac.order.search === false ? " Holding at datum, no search." : ac.pir.reports?.[0]?.kind === "reckoned" ? " Searching at reckoned datum." : " Searching at datum." : ""),
        { side: "blue", asset: asset.id, pir: ac.pir.id }
      );
      crews.arrive(ac, t);
    }
    function launchOrRetask(ac, o, t) {
      const pir = pirById.get(o.pir), asset = ac.asset;
      if (!pir || !asset.profiles[o.profile] || pir.issued > o.t) return "unknown requirement";
      if (fx.closeDenied.has(pir.sector) && o.profile === "close") return "stand-off restriction";
      if (ac.fuelReturn) return "returning for fuel";
      if (!legacyWatch && ac.phase === "rtb" && ac.abort) return TAKEOFF_CANCELLED;
      const parked = ac.phase === "parked" || ac.phase === "queued";
      if (parked) {
        if (t < ac.readyAt) return "not ready";
        if (fx.baseClosed.has(asset.home.id)) return "airfield closed";
      } else if (!["transit", "station", "hold", "holding", "rtb"].includes(ac.phase) || ac.damaged) return "unavailable";
      const reserve = () => ac.slot || runwaySlot(world2, sim, asset, t, t, STEP, false, legacy(o));
      const slot = parked && !legacyWatch ? reserve() : ac.slot;
      const start2 = slot?.at ?? t;
      const plan2 = approachPlan(world2, asset, ac, pir, o.profile, t, start2, !legacyWatch);
      const fuel = orbitFuel(asset, parked ? start2 : ac.launchedAt, plan2.station, plan2.eta);
      if (fuel && !fuel.seconds) {
        if (parked) return "not enough fuel";
        returnForFuel(ac, t, o);
        return null;
      }
      const station = plan2.aimed === pir ? plan2.station : stationFor(world2, asset, ac, pir, o.profile, t);
      const release = parked ? slot || reserve() : null;
      if (release && !ac.slot) {
        sim.runwaySlots.push(release);
        if (release.at > t) say(
          t,
          "queued",
          `${asset.name} queued · runway ${release.runway}`,
          `Holding for ${release.queueFor} at ${asset.home.name}. Expected release ${dtg(release.at)}.`,
          { side: "blue", asset: asset.id }
        );
      }
      if (release && release.at > t) {
        Object.assign(ac, { phase: "queued", slot: release, order: o, pir, profile: o.profile, eta: legacyWatch ? release.at + km(ac, toward(station.centre, ac, station.radius)) / asset.speed_kmh * 3600 : plan2.eta });
        return null;
      }
      if (ac.landing) ac.landing.cancelled = t;
      ac.landing = ac.slot = null;
      ac.legacy = legacy(o);
      ac.abort = false;
      ac.circuits?.delete(ac.launchedAt);
      if (parked) ac.climb = { t, km: 0 };
      else if (ac.phase === "rtb") ac.climb = { t, km: ac.alt };
      ac.homing = null;
      if (parked) {
        ac.sorties++;
        ac.launchedAt = t;
        say(t, "launch", `${asset.name} airborne · ${pir.id}`, `Launched from ${asset.home.name} for ${pir.id}, ${pir.title}.`, { side: "blue", asset: asset.id, pir: pir.id });
      }
      if (!legacyWatch && ac.phase === "station" && ac.profile === o.profile && ac.radius === station.radius && km(ac.centre, station.centre) < 1e-3 && Math.abs(km(station.centre, ac) - station.radius) < 1e-3) {
        if (ac.pir === pir && (!pir.aim || ac.order.search !== false === (o.search !== false))) return null;
        crews.leave(ac, t, "sent elsewhere");
        Object.assign(ac, { order: o, pir });
        announceStation(ac, t);
        return null;
      }
      crews.leave(ac, t, "sent elsewhere");
      Object.assign(ac, {
        phase: "transit",
        order: o,
        pir,
        profile: o.profile,
        centre: station.centre,
        radius: station.radius,
        entry: legacyWatch ? toward(station.centre, ac, station.radius) : orbitEntry(ac, station),
        checks: 0,
        nextCheck: Infinity
      });
      ac.eta = legacyWatch ? t + km(ac, ac.entry) / asset.speed_kmh * 3600 : plan2.eta;
      return null;
    }
    function cancelQueue(ac, t, why) {
      ac.slot.cancelled = t;
      Object.assign(ac, { phase: "parked", slot: null, order: null, pir: null, eta: null });
      say(t, "cancelled", `${ac.asset.name} launch cancelled`, `${why}. Remaining at ${ac.asset.home.name}.`, { side: "blue", asset: ac.asset.id });
    }
    function hit(ac, t, risk, k) {
      const asset = ac.asset, kill = roll(seed, `kill:${ac.exposureOrder}:${k}`) < risk.killShare;
      const sector = world2.sectors[ac.pir.sector].name, top = risk.parts[0];
      if (kill) {
        const story = world2.narratives.ENGAGED?.[0]?.text || "";
        crews.leave(ac, t, "shot down");
        Object.assign(ac, { phase: "lost", lostAt: t, nextCheck: Infinity });
        say(t, "aircraft_lost", `${asset.name} shot down`, `Shot down over ${sector} by ${top.name} (six-hour risk ${pct(risk.p)}). Airframe lost for the rest of the exercise.
${story}`, { severity: "critical", side: "blue", asset: asset.id, pir: ac.pir.id, risk });
      } else {
        const story = world2.narratives.DAMAGED?.[0]?.text || "";
        crews.leave(ac, t, "damaged");
        Object.assign(ac, { phase: "rtb", damaged: true, nextCheck: Infinity });
        say(t, "aircraft_damaged", `${asset.name} mission-killed`, `Damaged over ${sector} by ${top.name} (six-hour risk ${pct(risk.p)}). RTB; ${world2.meta.repair_hours} h in repair after landing.
${story}`, { severity: "critical", side: "blue", asset: asset.id, pir: ac.pir.id, risk });
      }
    }
    function heightOf(ac, t) {
      const law = lawOf(ac.asset), climbing = ac.climb ? climbHeight(law, ac.climb.km, t - ac.climb.t) : ac.alt;
      if (ac.phase !== "rtb") return climbing;
      ac.homing ||= { t, km: climbing };
      const timed2 = ac.landing?.queueFor || ac.landing?.circuit;
      const toGo = timed2 ? ac.landing.at - t : homeSeconds(ac.asset, ac);
      const ceiling = timed2 ? Math.min(ac.homing.km, climbing) : climbing;
      return homeHeight(law, ceiling, ac.homing.km, t - ac.homing.t, toGo);
    }
    function stepAircraft(ac, t) {
      const asset = ac.asset;
      let move = asset.speed_kmh * STEP / 3600;
      if (ac.phase === "lost") return;
      if (ac.phase === "queued" && t >= ac.slot.at) {
        const refused = launchOrRetask(ac, ac.order, t);
        if (refused) cancelQueue(ac, t, capital(refused));
      }
      if (!AIRBORNE.has(ac.phase)) return;
      const sector = ac.pir && world2.sectors[ac.pir.sector];
      const limit = ac.phase === "rtb" ? null : fuelLimit(asset, ac.launchedAt, ac);
      if (limit != null && t + 2 * STEP >= limit) returnForFuel(ac, t);
      if (!legacyWatch && ac.phase === "transit" && ac.pir?.aim) {
        ac.centre = stationFor(world2, asset, ac, ac.pir, ac.profile, t).centre;
        ac.entry = orbitEntry(ac);
      }
      const closure = ac.pir && fx.denied.get(ac.pir.sector), restriction = ac.pir && ac.profile === "close" && fx.closeDenied.get(ac.pir.sector);
      const barred = !!(closure || restriction);
      const until = Math.max(closure?.until || 0, restriction?.until || 0);
      const holdRange = sector && sector.ring_km + 90;
      const divert = !legacyWatch && barred && ac.phase === "transit" && (km(ac, ac.entry) <= move || km(ac, sector) <= holdRange && t + km(ac, ac.entry) / move * STEP < until);
      if (ac.phase === "station" && barred || divert) {
        crews.leave(ac, t, "turned away");
        ac.phase = "hold";
        ac.nextCheck = Infinity;
        ac.holdAt = toward(sector, asset.holding || asset.home, holdRange);
        if (!legacyWatch) {
          ac.centre = ac.holdAt;
          ac.radius = HOLD_RADIUS_KM;
          ac.holdAt = destination(ac.centre, bearing(ac.centre, ac), ac.radius);
          ac.eta = null;
        }
        say(
          t,
          "turned_away",
          `${asset.name} turned away`,
          closure ? `Orbit for ${ac.pir.id} denied by air-defence closure over ${sector.name}. Holding outside the ring until ${dtg(until)}.` : `${divert ? "Diverted before" : "Withdrew from"} close orbit over ${sector.name} under the J3 stand-off restriction. Holding until ${dtg(until)}.`,
          { severity: "major", side: "blue", asset: asset.id, pir: ac.pir.id }
        );
        if (!watch && sector.defended) detect(ac, t);
      } else if (ac.phase === "hold" && !barred) {
        ac.phase = "transit";
        if (!legacyWatch) {
          const station = stationFor(world2, asset, ac, ac.pir, ac.profile, t);
          ac.centre = station.centre;
          ac.radius = station.radius;
          ac.entry = orbitEntry(ac);
          ac.eta = t + km(ac, ac.entry) / move * STEP;
          say(
            t,
            "resumed",
            `${asset.name} · hold released`,
            `Resuming ${ac.pir.id}. Estimated arrival ${dtg(ac.eta)}.`,
            { side: "blue", asset: asset.id, pir: ac.pir.id }
          );
        }
      }
      const crewed = ac.phase === "station" && ac.pir?.aim ? crews.step(ac, t, move) : false;
      if (ac.pir?.aim && !crewed && (legacyWatch && ac.phase === "transit" || ac.phase === "station")) {
        const station = stationFor(world2, asset, ac, ac.pir, ac.profile, t);
        ac.centre = station.centre;
        if (ac.phase === "transit") ac.entry = toward(station.centre, ac, station.radius);
      }
      const circling = ac.phase === "hold" && !ac.holdAt;
      if (ac.phase === "transit" || ac.phase === "hold" && !circling || ac.phase === "rtb") {
        const goal = ac.phase === "rtb" ? asset.home : ac.phase === "hold" ? ac.holdAt : ac.entry, d = km(ac, goal);
        if (ac.phase === "rtb") {
          if (!ac.landing) {
            const law = lawOf(asset), h = heightOf(ac, t);
            const descent = h > 0 && law.fastest_mps ? h * 1e3 / law.fastest_mps : 0;
            const arrival2 = t + STEP * Math.max(0, Math.ceil(d / move - 1e-8) - 1, Math.ceil(descent / STEP));
            let earliest = arrival2;
            if (!legacyWatch && ac.launchedAt != null && !ac.abort && t - ac.launchedAt <= FLIGHT.joinBy + 2 * STEP) {
              const circuit = earlyCircuit(world2, asset, ac, ac.launchedAt, t - STEP, ac.pir, sim.pirs);
              if (circuit) {
                (ac.circuits ??= /* @__PURE__ */ new Map()).set(ac.launchedAt, circuit);
                earliest = Math.max(arrival2, ac.launchedAt + FLIGHT.circuit, Math.ceil(circuit.earliest / STEP) * STEP);
              }
            }
            if (ac.launchedAt == null || earliest - ac.launchedAt >= FLIGHT.abandon) {
              ac.landing = runwaySlot(world2, sim, asset, t, earliest, STEP, true, ac.legacy);
              if (earliest > arrival2) ac.landing.circuit = true;
              sim.runwaySlots.push(ac.landing);
            }
          }
          if (ac.landing?.queueFor && ac.landing.at - ac.landing.booked > FLIGHT.joinBy && t < ac.landing.at) {
            move = Math.min(move, d * STEP / (ac.landing.at + STEP - t));
          }
        }
        if (d > move + (ac.landing && !ac.legacy ? 1e-8 : 0)) Object.assign(ac, toward(ac, goal, move));
        else {
          Object.assign(ac, { lat: goal.lat, lon: goal.lon });
          if (ac.phase === "rtb" && heightOf(ac, t) > 0) {
          } else if (ac.phase === "rtb") {
            const repair = ac.damaged;
            Object.assign(ac, {
              phase: repair ? "repair" : "turnaround",
              landing: null,
              alt: 0,
              climb: null,
              homing: null,
              pir: null,
              order: null,
              launchedAt: null,
              fuelReturn: false,
              eta: null,
              readyAt: t + Math.max(repair ? world2.meta.repair_hours : 0, asset.turnaround_hours) * HOUR3
            });
            say(
              t,
              "landed",
              `${asset.name} recovered`,
              `Landed at ${asset.home.name}; ${repair ? "repair and refueling" : "refueling and maintenance"} until ${dtg(ac.readyAt)}.`,
              { side: "blue", asset: asset.id }
            );
          } else if (ac.phase === "hold" && !legacyWatch) {
            ac.holdAt = null;
            ac.angle = bearing(ac.centre, ac);
          } else if (ac.phase === "transit") {
            if (barred) {
              ac.phase = "station";
              return stepAircraft(ac, t);
            }
            ac.phase = "station";
            ac.exposureOrder = ac.order.id;
            ac.arrivedAt = t;
            ac.angle = bearing(ac.centre, ac);
            ac.eta = null;
            ac.ingress = true;
            const last = ac.route.at(-1);
            if (!legacyWatch && last?.t === t - STEP && d < move - 1e-6) {
              const f = d / move, sweep = (move - d) / ac.radius * 180 / Math.PI;
              last.arc = {
                centre: ac.centre,
                radius: ac.radius,
                start: ac.angle,
                sweep,
                entry: { lat: ac.lat, lon: ac.lon, fraction: f }
              };
              ac.angle = (ac.angle + sweep) % 360;
              Object.assign(ac, destination(ac.centre, ac.angle, ac.radius));
            }
            ac.nextCheck = t + 120 + Math.floor(600 * roll(seed, `delay:${ac.order.id}:${ac.checks}`));
            announceStation(ac, t);
          }
        }
      } else if (crewed === true) ac.angle = bearing(ac.centre, ac);
      else {
        const angle = (ac.angle + move / ac.radius * 180 / Math.PI) % 360, next = destination(ac.centre, angle, ac.radius);
        if (!circling && ac.pir?.aim && km(ac, next) > move * 1.02) {
          Object.assign(ac, toward(ac, next, move));
          ac.angle = bearing(ac.centre, ac);
        } else {
          const last = ac.route.at(-1);
          const onArc = circling || !ac.pir?.aim || !legacyWatch && last && km(last, destination(ac.centre, ac.angle, ac.radius)) < 1e-3;
          if (onArc && last?.t === t - STEP && Math.abs(km(last, ac.centre) - ac.radius) < 1e-3) {
            last.arc = { centre: ac.centre, radius: ac.radius, start: ac.angle, sweep: move / ac.radius * 180 / Math.PI };
          }
          ac.angle = angle;
          Object.assign(ac, next);
        }
      }
      if (AIRBORNE.has(ac.phase)) ac.alt = heightOf(ac, t);
      if (ac.phase === "station") {
        if (!watch && sector.defended) detect(ac, t);
        if (t >= ac.nextCheck) {
          const station = { centre: crews.flying(ac) ? { lat: ac.lat, lon: ac.lon } : ac.centre, profile: ac.profile }, risk = stationRisk(world2, sim, asset, ac.pir, station, t, ac.profile, fx);
          const k = ac.checks++, threshold = ac.ingress ? risk.ingress : risk.hourly;
          ac.nextCheck = (ac.ingress ? ac.arrivedAt : ac.nextCheck) + 3600;
          ac.ingress = false;
          const challenged = sim.intercepts.some((c) => c.asset === asset.id && c.t <= t && t <= (c.choice === "retask" ? c.responded : c.lossAt));
          if (!challenged && risk.p > 0 && roll(seed, `engage:${ac.exposureOrder}:${k}`) < threshold) hit(ac, t, risk, k);
        }
      }
    }
    function detect(ac, t) {
      const sector = ac.pir.sector, last = ac.detected.get(sector);
      if (last != null && t < last + tempo.alert_every * HOUR3) return;
      ac.detected.set(sector, t);
      sim.detections.push({
        sector,
        t,
        noticed: t + minutes(between(tempo.notice, roll(seed, `red:notice:${ac.asset.id}:${sector}:${t}`)) * HOUR3),
        asset: ac.asset.id,
        type: ac.asset.roster.type,
        camera: carriesCamera(ac.asset),
        radar: carriesRadar(ac.asset)
      });
    }
    const lastAlert = /* @__PURE__ */ new Map(), seenScouts = /* @__PURE__ */ new Set(), scoutPositions = /* @__PURE__ */ new Map();
    function removeScout(scout, now) {
      scout.end = now;
      if (!legacyWatch) {
        const order2 = redHistory.find((h) => h.scout === scout.id);
        if (order2 && order2.until > now) order2.until = now;
      }
      for (const e of sim.effects) if (e.kind === "recon" && e.scout === scout.id && e.until > now) {
        e.until = Math.max(e.from, now);
        stale = true;
      }
      for (let i = sim.events.length - 1; i >= 0; i--) {
        const e = sim.events[i];
        if (e.kind === "counter_recon" && e.scout === scout.id && e.t >= now) sim.events.splice(i, 1);
      }
    }
    function departureView(ac, t) {
      const { asset, launchedAt, order: order2 } = ac;
      if (legacyWatch || launchedAt == null || ac.phase !== "transit" && t >= launchedAt + 2 * STEP || t > launchedAt + FLIGHT.joinBy + 2 * STEP) return ac;
      if (ac.departure?.order !== order2) {
        const forecast = projectedDeparture(asset, ac, launchedAt, t, ac.pir, sim.pirs);
        if (!forecast) return ac;
        ac.departure = { order: order2, ...forecast };
      }
      return flightAt(world2, ac.departure, asset, t);
    }
    function encounter(ac, t, observer) {
      if (observer?.ground || ac.alt < 0.28 || !AIRBORNE.has(ac.phase)) return;
      for (const flight of watch.state.flights) {
        if (t < flight.start || t >= flight.end || seenScouts.has(flight.id)) continue;
        let p = scoutPositions.get(flight);
        if (p?.t !== t) {
          p = { ...scoutPosition(flight, t), t };
          scoutPositions.set(flight, p);
        }
        if (Math.abs(p.lat - ac.lat) > 1 || Math.abs(p.lon - ac.lon) > 1.5) continue;
        observer ??= departureView(ac, t);
        if (observer.ground) return;
        if (Math.abs(observer.alt - flight.alt) > 12.6 || Math.abs(p.lat - observer.lat) > 0.12) continue;
        const range = Math.hypot(km(p, observer), observer.alt - p.alt);
        if (range > 15) continue;
        const clouds2 = world2.weather ? cloudFraction(world2.weather, p.lat, p.lon, t / HOUR3) : 0;
        const probability = (1 - range / 17) * (0.54 - 0.48 * clouds2);
        if (roll(seed, "encounter:" + flight.id + ":" + ac.asset.id + ":" + t) > probability) continue;
        seenScouts.add(flight.id);
        const direction = Math.round(bearing(observer, p)) % 360;
        const altitude = observer.alt > p.alt + 0.3 ? "below" : observer.alt < p.alt - 0.3 ? "above" : "near level";
        const stage = observer.phase === "climb" ? "During climb, the crew" : "Crew";
        const contact = "AIR-" + String(seenScouts.size).padStart(2, "0");
        const reportBy = Math.min(duration, t + 1800);
        const rangeKm = Math.max(1, Math.round(range));
        const sighting = {
          side: "blue",
          asset: ac.asset.id,
          lat: p.lat,
          lon: p.lon,
          end: t + 300,
          severity: "moderate",
          contact,
          reportBy,
          bearing: direction,
          rangeKm,
          relativeAltitude: altitude
        };
        say(
          t,
          "air_contact",
          ac.asset.name + " · unidentified aircraft",
          stage + " reports a possible reconnaissance drone " + altitude + " on bearing " + String(direction).padStart(3, "0") + "°, about " + rangeKm + " km away. Last sighting marked for five minutes. No positive identification.",
          sighting
        );
        const report = log.airReports?.find((r) => r.contact === contact && r.seen === t && r.asset === ac.asset.id && r.t >= t && r.t < reportBy);
        if (report) {
          say(
            report.t,
            "air_report",
            "J2 · " + contact + " · Report received",
            ac.asset.name + " sighting forwarded for investigation.",
            { side: "blue", contact, asset: ac.asset.id }
          );
          const dispatch2 = Math.max(t + STEP, Math.ceil(report.t / STEP) * STEP);
          if (dispatch2 < duration) at(dispatch2, (now) => dispatchInvestigation(world2, sim, sighting, flight, now, { say, at, removeScout }));
          else say(
            duration,
            "air_result",
            "J2 · " + contact + " · Watch ended",
            "Report received too late for a launch.",
            { side: "blue", contact, asset: ac.asset.id, outcome: "pending" }
          );
        }
      }
    }
    const light = [];
    function observe(t) {
      light.length = 0;
      for (const ac of air.values()) if (ac.phase !== "lost") {
        let view;
        if (!legacyWatch && ac.launchedAt != null) {
          if (t === ac.launchedAt || ac.abort) view = { ...ac.asset.home, ground: true };
          else if (t - ac.launchedAt < 2 * STEP) view = departureView(ac, t);
        }
        const position = view || ac;
        light.push({ lat: position.lat, lon: position.lon, airborne: !position.ground && AIRBORNE.has(ac.phase) && ac.alt > 0 });
        encounter(ac, t, view);
      }
      for (const r of watch.scan(t, light)) {
        if (t < (lastAlert.get(r.sector) ?? -Infinity) + tempo.alert_every * HOUR3) continue;
        lastAlert.set(r.sector, t);
        sim.detections.push({ sector: r.sector, t, noticed: r.noticed, source: r.observer });
      }
    }
    function executeOrder(ac, o, t) {
      if (o.crew) {
        const refused2 = crews.order(ac, o, t);
        if (refused2) sim.rejected.push({ order: o.id, why: refused2 });
        return;
      }
      if (o.rtb) {
        if (o.fuel && ["transit", "station", "hold", "holding"].includes(ac.phase)) {
          returnForFuel(ac, t);
          return;
        }
        if (ac.phase === "queued") cancelQueue(ac, t, "Recalled before departure");
        if (["transit", "station", "hold", "holding"].includes(ac.phase)) {
          ac.abort = ac.launchedAt != null && o.t - ac.launchedAt <= FLIGHT.abortBefore;
          ac.legacy = legacy(o);
          crews.leave(ac, t, "recalled");
          ac.phase = "rtb";
          ac.nextCheck = Infinity;
          say(t, "rtb", `${ac.asset.name} RTB`, `Returning to ${ac.asset.home.name}.`, { side: "blue", asset: ac.asset.id });
        }
        return;
      }
      const refused = launchOrRetask(ac, o, t);
      if (refused === "unavailable" && ac.damaged && !legacyWatch && o.t < t) {
        const hit2 = sim.events.findLast((e) => e.kind === "aircraft_damaged" && e.asset === o.asset);
        if (hit2?.t === t) {
          hit2.detail += "\nUnable to carry out the new tasking for " + o.pir + ".";
          return;
        }
      }
      if (refused) sim.rejected.push({ order: o.id, why: refused });
    }
    for (const call of sim.intercepts) {
      const ac = air.get(call.asset);
      if (!ac) continue;
      const info = { asset: call.asset, pir: call.pir, side: "red", severity: "critical" };
      say(call.t, "intercept", ac.asset.name + " · J-20 warning", "Restricted airspace. Turn away or risk losing the feed.", info);
      if (call.choice === "retask") continue;
      at(call.lossAt, () => {
        if (!AIRBORNE.has(ac.phase)) return;
        if (!call.choice && (ac.phase === "rtb" || ac.order?.id !== call.order)) return;
        ac.engaged = { info, call };
      });
    }
    function extend(e) {
      const pir = pirById.get(e.pir);
      if (!pir || pir.deadline >= duration) return;
      const decision = log.command === 1 ? ruleExtension(world2, sim, log, e.t, pir, air) : null;
      if (decision) {
        say(
          e.t,
          "white_event",
          `White Cell · ${pir.id} extension`,
          decision.label + rulingText(decision),
          { pir: pir.id, severity: "moderate", ...rulingFields(decision) }
        );
        if (decision.ruling === "deny") return;
      }
      pir.deadline = decision ? decision.option.deadline : Math.min(duration, pir.deadline + world2.meta.extension_hours * HOUR3);
      pir.escalated = e.t;
      pir.changes.push({ t: e.t, deadline: pir.deadline, why: "escalated" });
    }
    for (const ev of world2.white_events) at(ev.t, (now) => white(ev, now));
    const scheduled = new Set(redReviews(world2));
    if (!command) for (const when of scheduled) at(when, review);
    for (let t = 0; t <= duration; t += STEP) {
      if (stale || t >= nextEdge) refresh(t);
      if (log.command === 1)
        while (escalationIndex < escalations.length && escalations[escalationIndex].t < t) extend(escalations[escalationIndex++]);
      for (let i = 0; i < agenda.length; ) {
        if (agenda[i].t > t || t >= duration) {
          i++;
          continue;
        }
        const [item] = agenda.splice(i, 1);
        item.run(t);
        if (stale) refresh(t);
      }
      if (command && t < duration) {
        const trigger = command.next(t, watch.state.reports, signals, scheduled.has(t));
        if (trigger) {
          review(t, trigger);
          if (stale) refresh(t);
        }
      }
      while (escalationIndex < escalations.length && escalations[escalationIndex].t <= t) extend(escalations[escalationIndex++]);
      for (const ac of air.values()) {
        if ((ac.phase === "turnaround" || ac.phase === "repair") && t >= ac.readyAt) {
          ac.phase = "parked";
          ac.damaged = false;
        }
      }
      while (orderIndex < orders.length && orders[orderIndex].t <= t) {
        const o = orders[orderIndex++], ac = air.get(o.asset);
        if (!ac || ac.phase === "lost") continue;
        if (!legacyWatch && t > 0 && AIRBORNE.has(ac.phase)) (ac.pending ??= []).push(o);
        else executeOrder(ac, o, t);
      }
      while (fixIndex < fixes.length && fixes[fixIndex].t <= t) crews.fixed(fixes[fixIndex++], t);
      for (const ac of air.values()) {
        stepAircraft(ac, t);
        if (ac.engaged && !legacyWatch && !ac.engaged.call.choice) {
          const { call } = ac.engaged;
          while (ac.pending?.length && ac.pending[0].t < call.lossAt) executeOrder(ac, ac.pending.shift(), t);
          if (ac.phase === "rtb" || ac.order?.id !== call.order) ac.engaged = null;
        }
        if (ac.engaged) {
          crews.leave(ac, t, "shot down");
          Object.assign(ac, { phase: "lost", lostAt: t, nextCheck: Infinity });
          say(
            t,
            "aircraft_lost",
            ac.asset.name + " shot down",
            "J-20 fighters engaged after the airspace warning. Feed lost for the rest of the watch.",
            { ...ac.engaged.info, side: "blue" }
          );
          ac.engaged = null;
        }
        if (ac.pending && ac.phase !== "lost") {
          for (const o of ac.pending) executeOrder(ac, o, t);
          ac.pending = null;
        }
        mark(ac, t);
        sample(ac, t);
        if (ac.phase === "lost") ac.alt = 0;
      }
      if (watch && t < duration) observe(t);
    }
    say(0, "inject", "J2: Operation CORAL SENTRY", `OPFOR has announced 'sea control drills' across the theater. J2 issues ${asked.filter((q) => q.issued === 0).map((q) => q.id).join(", ")}. Report by each LTIOV.`, { severity: "major" });
    for (const hour of world2.meta.metoc_hours) {
      const brief = metocBrief(world2, hour);
      say(hour * HOUR3, "metoc", `METOC: ${dtg(hour * HOUR3).slice(-5)} forecast`, `${brief.pattern}. Winds aloft ${brief.wind}.`, { brief, hour });
    }
    const notice = duration - world2.meta.decision_notice_hours * HOUR3;
    say(notice, "inject", `J2: ${hoursText(world2.meta.decision_notice_hours)} to the decision`, `Commander decides at ${dtg(duration)} whether to move U.S. forces. Confirm reporting-path status before choosing each dissemination channel.`, { severity: "major" });
    for (const pir of asked) {
      const subject = pir.aim ? pir : pirs.find((p) => p.of === pir.id), reports2 = subject ? subject.reports : [];
      say(pir.issued, "pir_issued", `New requirement · ${pir.id}`, (pir.inject_text || `${pir.id}: ${pir.question} LTIOV: ${dtg(pir.baseDeadline)}.`) + (reports2.length ? (subject === pir ? "\n" : `
${subject.id}, ${subject.title}: `) + reportText(reports2[0], subject.motion) : ""), { pir: pir.id, severity: pir.priority === 1 ? "major" : "info" });
      for (const r of reports2.slice(1)) if (r.received < pir.deadline) say(
        r.received,
        "locating",
        `J2: locating report · ${subject.id}`,
        `${subject.title}. ${reportText(r, subject.motion)}`,
        { pir: subject.id, report: r.id }
      );
      say(pir.deadline, "pir_deadline", `LTIOV · ${pir.id}`, `${pir.id} LTIOV passed.`, { pir: pir.id, severity: "moderate" });
    }
    for (const tip of sim.tips) say(tip.t, "tip", `Tipper · ${tip.pir}`, `${tip.text}. Single-source tipper, low confidence; not imagery.`, { pir: tip.pir });
    sim.events.sort((a, b) => a.t - b.t);
    if (watch) {
      const ids = /* @__PURE__ */ new Map();
      for (const event of sim.events) {
        const prefix = event.kind + "-" + event.t;
        const n = ids.get(prefix) || 0;
        ids.set(prefix, n + 1);
        event.id = prefix + "-" + n;
      }
    }
    for (const ac of air.values()) sim.aircraft.set(ac.asset.id, { asset: ac.asset, route: ac.route, timeline: ac.timeline, lostAt: ac.lostAt ?? null, sorties: ac.sorties, ...ac.circuits && { circuits: ac.circuits } });
    applyWhiteMessages(sim, log);
    sim.done = true;
    return sim;
  }
  var capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  var LATE_EVENT = 1800;
  function aircraftAt(sim, id, t) {
    const ac = sim.aircraft.get(id);
    if (!ac) return null;
    let row = ac.timeline[0];
    for (const r of ac.timeline) {
      if (r.t > t) break;
      row = r;
    }
    const lost = ac.lostAt != null && t >= ac.lostAt;
    const position = positionAt(ac.route, AIRBORNE.has(row.phase) || lost ? t : row.t);
    if (lost) return { ...row, ...position, alt: 0, t, lost, airborne: false };
    return { ...row, ...position, t, lost, airborne: AIRBORNE.has(row.phase) };
  }
  function pirAt(sim, id, t) {
    const pir = sim.pirs.find((p) => p.id === id);
    if (!pir) return null;
    let deadline = pir.baseDeadline;
    for (const c of pir.changes) if (c.t <= t) deadline = c.deadline;
    return { ...pir, deadline, escalated: pir.escalated != null && pir.escalated <= t };
  }
  function pirsAt(sim, t) {
    return sim.pirs.filter((p) => p.issued <= t && !p.of).map((p) => pirAt(sim, p.id, t));
  }
  function targetsAt(sim, t) {
    return sim.pirs.filter((p) => p.issued <= t).map((p) => pirAt(sim, p.id, t));
  }
  function satelliteStatus(world2, sim, sat, t) {
    const fx = effectsAt(sim, t);
    const out = sim.satOutages.find((o) => o.sat === sat.id && t > o.passEnd && t < o.until);
    if (out) return { down: true, why: out.kind === "dazzle" ? "Focal plane safed after laser dazzle" : "Radar payload offline after jamming", until: out.until, code: "offline" };
    const event = fx.satDown.get(sat.id);
    if (event) return { down: true, why: event.why === "manoeuvre" ? "Collision-avoidance manoeuvre" : "Retasked to a national requirement outside the theater", until: event.until, code: event.why };
    const jammed = fx.downlink.get(sat.id);
    if (jammed) return { down: true, why: "Downlink jammed", until: jammed.until, code: "downlink" };
    return { down: false };
  }
  function passEffects(world2, sim, sat, pir, pass) {
    const red = sim.satOutages.find((o) => o.sat === sat.id && pass.end >= o.from && pass.start <= o.passEnd && (!o.sector || o.sector === pir.sector));
    if (red) return { [red.kind]: 1, source: red.siteName || "OPFOR counter-space action", site: red.site, ordered: true };
    const key = `asat:${sat.id}:${pir.key}:${pass.key ?? pass.drawStart ?? pass.start}`, at = aimPoint(pir, pass.tca);
    if (sat.sensor === "EO") {
      const d = dazzle(world2.asat, at, positionAt(sat.route, pass.tca));
      if (d.p > 0 && roll(world2.seed, key) < d.p) return { dazzle: 0.55 + 0.45 * Math.max(...d.parts.map((x) => x.falloff)), source: d.parts[0].name, site: d.parts[0].id, risk: d };
      return { risk: d };
    }
    const j = jam(world2.asat, at);
    if (j.p > 0 && roll(world2.seed, key) < j.p) return { jam: 0.6 + 0.4 * Math.max(...j.parts.map((x) => x.falloff)), source: j.parts[0].name, site: j.parts[0].id, risk: j };
    return { risk: j };
  }
  var launchersUp = (readiness) => readiness >= 0.93 ? 4 : readiness >= 0.85 ? 3 : readiness >= 0.7 ? 2 : 1;
  var COMPASS3 = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  var compass2 = (deg2) => COMPASS3[Math.round((deg2 % 360 + 360) % 360 / 45) % 8];
  function siteState(world2, sim, site, t) {
    t = Math.max(0, Math.min(world2.duration, t));
    const fx = effectsAt(sim, t);
    if (site.kind === "asat_laser") {
      let track2 = null, firing = null;
      const open2 = targetsAt(sim, t);
      for (const sat of world2.satellites) {
        if (sat.sensor !== "EO" || !isSatellite(sat)) continue;
        const a = lookAngles(site, positionAt(sat.route, t));
        if (a.elevation < MASK_MIN_EL) continue;
        if (!track2 || a.elevation > track2.elevation) track2 = { sat: sat.id, name: sat.name, elevation: a.elevation, bearing: a.azimuth };
        if (satelliteStatus(world2, sim, sat, t).down) continue;
        for (const pir of open2) {
          const pass = passesFor(world2, sat, pir).find((p) => t >= p.start && t <= p.end);
          const e = pass && passEffects(world2, sim, sat, pir, pass);
          if (e?.dazzle && e.site === site.id && (!firing || e.dazzle > firing.strength)) firing = {
            sat: sat.id,
            name: sat.name,
            pir: pir.id,
            strength: e.dazzle,
            ordered: !!e.ordered,
            until: pass.end,
            elevation: a.elevation,
            bearing: a.azimuth
          };
        }
      }
      if (firing) track2 = { sat: firing.sat, name: firing.name, elevation: firing.elevation, bearing: firing.bearing };
      const text2 = firing ? `Beam on: dazzling ${firing.name} on its pass over ${firing.pir} until ${dtg(firing.until).slice(3)}` + (firing.ordered ? ", on the commander's order." : ".") : track2 ? `Tracking ${track2.name}, ${Math.round(track2.elevation)}° up to the ${compass2(track2.bearing)}. Beam off.` : "No optical satellite above its horizon mask. Domes parked.";
      return { kind: "laser", tracking: track2, firing, text: text2, alert: !!firing };
    }
    if (site.kind === "asat_jammer") {
      let jamming = null;
      for (const sat of world2.satellites) {
        if (sat.sensor === "EO" || !isSatellite(sat) || satelliteStatus(world2, sim, sat, t).down) continue;
        for (const pir of targetsAt(sim, t)) {
          const pass = passesFor(world2, sat, pir).find((p) => t >= p.start && t <= p.end);
          const e = pass && passEffects(world2, sim, sat, pir, pass);
          if (e?.jam && e.site === site.id) jamming = { sat: sat.id, name: sat.name, pir: pir.id, until: pass.end, ordered: !!e.ordered };
        }
      }
      return { kind: "jammer", jamming, alert: !!jamming, text: jamming ? `Jamming ${jamming.name} on its pass over ${jamming.pir} until ${dtg(jamming.until).slice(3)}.` : "Not radiating against a pass." };
    }
    const sectors = site.sector ? [site.sector] : Object.values(world2.sectors).filter((s) => s.defended && km(site, s) <= site.range_km).map((s) => s.id);
    const times = [];
    const flights = Math.max(0, ...sectors.map((id) => alertsAt(world2, sim, id, t, times)));
    const raisedAt = Array(launchersUp(readinessOf(site, 0))).fill(null);
    times.forEach((when, i) => {
      const number = launchersUp(readinessOf(site, i + 1));
      while (raisedAt.length < number) raisedAt.push(when);
    });
    const watched = [...fx.recon.keys()].sort();
    const readiness = readinessOf(site, flights), erected = launchersUp(readiness), forewarned = watched.length ? readinessOf(site, flights + 1) : null;
    let track = null;
    for (const asset of world2.assets) {
      if (!isAircraft(asset)) continue;
      const at = aircraftAt(sim, asset.id, t);
      if (!at?.airborne) continue;
      const d = km(site, at);
      if (d <= site.range_km && (!track || d < track.distanceKm)) track = { asset: asset.id, name: asset.name, distanceKm: d, bearing: bearing(site, at) };
    }
    const text = `Readiness ${readiness.toFixed(2)}: ${erected} of 4 launchers erected` + (flights ? `, alerted ${flights > 1 ? NUMBER2[flights] + " times" : "once"} by ISR flights over its sector.` : ", its standing state.") + (forewarned != null && forewarned > readiness ? ` Forewarned by reconnaissance of ${watched.map((b) => world2.bases[b].name).join(" and ")}: ${forewarned.toFixed(2)} against sorties from there.` : "") + (track ? ` Engagement radar on ${track.name}, ${Math.round(track.distanceKm)} km to the ${compass2(track.bearing)}.` : " No aircraft in its envelope.");
    return { kind: "sam", readiness, erected, raisedAt, flights, warned: watched, forewarned, tracking: track, text, alert: flights > 0 || !!track };
  }
  function satelliteLatency(world2, fx, asset, t) {
    const active = (effect) => effect && (effect.until == null || t < effect.until);
    if (asset.national) return asset.sensor === "SAR" && active(fx.ped) ? fx.ped.delay : 0;
    return (active(fx.surge?.get(asset.id)) ? world2.meta.surge_latency_hours : world2.meta.commercial_latency_hours) * HOUR3;
  }
  function lookAt(world2, sim, asset, pir, t, mode = null) {
    const fx = effectsAt(sim, t), hours = t / 3600;
    let look, extra = {};
    if (isSatellite(asset)) {
      const status = satelliteStatus(world2, sim, asset, t);
      if (status.down) return { ok: false, reason: status.code, detail: status.why, until: status.until };
      look = satelliteLook(world2, asset, pir, t, mode);
      if (!look.ok) return look;
      const pass = passesFor(world2, asset, pir).find((p) => t >= p.start && t <= p.end);
      const effects = pass ? passEffects(world2, sim, asset, pir, pass) : {};
      extra = {
        pass,
        dazzle: effects.dazzle || 0,
        jam: effects.jam || 0,
        source: effects.source,
        commercial: !asset.national,
        latency: satelliteLatency(world2, fx, asset, t)
      };
    } else {
      const at = aircraftAt(sim, asset.id, t);
      if (!at || at.lost) return { ok: false, reason: "lost" };
      if (!at.airborne) return { ok: false, reason: "ground" };
      if (at.damaged) return { ok: false, reason: "damaged", detail: "Collection sensors offline after battle damage" };
      if (severe(world2.weather, at.lat, at.lon, hours)) return { ok: false, reason: "weather", detail: "Severe convection: no stable orbit" };
      look = aircraftLook(world2, asset, at, at.profile, { ...pir, isar_target: pir.isar_identifies }, t, mode);
      if (!look.ok) return look;
      extra = { dazzle: 0, jam: 0, latency: 0, phase: at.phase };
    }
    const point = aimPoint(pir, t), cloud = cloudFraction(world2.weather, point.lat, point.lon, hours);
    const radar2 = isRadar(look.mode);
    return {
      ...look,
      ...extra,
      niirs: niirs(look.gsd),
      cloud: radar2 ? 0 : cloud,
      cloudField: cloud,
      cflos: radar2 ? 1 : cflos(cloud, look.elevation, world2.weather.cloud_aspect),
      ccd: !radar2 && fx.ccd.has(pir.sector) && pir.deceivable
    };
  }
  function targetsFor(world2, sim, asset, t, mode = null) {
    const out = [];
    for (const pir of targetsAt(sim, t)) {
      const look = lookAt(world2, sim, asset, pir, t, mode);
      if (look.ok) out.push({ pir, look });
    }
    return out;
  }
  var CHANNEL_ORDER = ["PRIMARY", "ALTERNATE", "COURIER"];
  function channelsAt(world2, sim, t) {
    const fx = effectsAt(sim, t);
    const rank = (id) => {
      const i = CHANNEL_ORDER.indexOf(id);
      return i < 0 ? CHANNEL_ORDER.length : i;
    };
    return Object.entries(world2.comms.channels).sort(([a], [b]) => rank(a) - rank(b) || (a < b ? -1 : 1)).map(([id, ch]) => {
      const down = fx.comms.get(id);
      return {
        id,
        name: ch.name,
        bearer: ch.bearer,
        desc: ch.desc,
        delay: (ch.delay_hours || 0) * 3600,
        up: !down,
        until: down ? down.until : null,
        cause: down?.title || ""
      };
    });
  }
  function landingBeforeOrder(sim, asset, at, t) {
    const next = Math.ceil(t / STEP) * STEP;
    return !sim.legacyWatch && at?.phase === "rtb" && next > t && sim.runwaySlots.some((s) => s.callsign === asset.name && s.booked <= t && s.at === next && (s.cancelled == null || s.cancelled > t));
  }
  var LANDING_BEFORE_ORDER = "Landing before the order takes effect";
  var TAKEOFF_CANCELLED = "Takeoff cancelled – taxiing back";
  function taskingBlock(sim, asset, at, t, fx = effectsAt(sim, t)) {
    if (at.lost) return "Aircraft lost";
    if (at.phase === "turnaround" || at.phase === "repair" || at.phase === "parked" && at.readyAt > t) return `Not ready until ${dtg(at.readyAt)}`;
    if (at.damaged) return "Mission-killed: recovering for repair";
    if (at.fuelReturn) return "Returning for fuel";
    if (at.aborted) return TAKEOFF_CANCELLED;
    if (landingBeforeOrder(sim, asset, at, t)) return LANDING_BEFORE_ORDER;
    if ((at.phase === "parked" || at.phase === "queued") && fx.baseClosed.has(asset.home.id)) return `${asset.home.name} is closed until ${dtg(fx.baseClosed.get(asset.home.id).until)}`;
    return null;
  }
  function taskingOptions(world2, sim, asset, pir, t) {
    const at = aircraftAt(sim, asset.id, t), fx = effectsAt(sim, t);
    const next = Math.ceil(t / STEP) * STEP;
    const unavailable = taskingBlock(sim, asset, at, t, fx);
    const slot = at.phase === "parked" ? runwaySlot(world2, sim, asset, t, next, STEP) : null;
    const finishLeg = !sim.legacyWatch && at.airborne && next > t;
    const start2 = at.launchAt ?? slot?.at ?? (finishLeg ? next : t);
    const departure = finishLeg ? positionAt(sim.aircraft.get(asset.id).route, next) : at;
    const queue = at.phase === "queued" || slot?.queueFor ? { launchAt: start2, runway: at.runway ?? slot?.runway, queueFor: at.queueFor ?? slot?.queueFor } : null;
    return Object.entries(asset.profiles).sort(([a], [b]) => a < b ? 1 : -1).map(([name, profile]) => {
      const { aimed, station, distance: distance2, eta } = approachPlan(world2, asset, departure, pir, name, t, start2);
      const target = aimPoint(aimed, t);
      const risk = stationRisk(world2, sim, asset, pir, station, t, name);
      const closure = fx.denied.get(pir.sector);
      const onStation = name === "close" ? destination(station.centre, 0, station.radius) : station.centre;
      const law = lawOf(asset), now = at.airborne ? departure.alt : 0, arrival2 = climbHeight(law, now, Math.max(0, eta - start2));
      const height = { km: arrival2, cruiseKm: law.cruise_km, cruiseAt: start2 + secondsToCruise(law, now), climbing: arrival2 < law.cruise_km - 1e-6 };
      const from2 = { ...onStation, alt: arrival2 }, seen = { ...aimed, isar_target: pir.isar_identifies }, when = Math.min(eta, world2.duration);
      const look = aircraftLook(world2, asset, from2, name, seen, when);
      const others = sensorsOf(asset).filter((x) => x.mode !== look.mode).map((x) => ({ mode: x.mode, label: x.label || MODE_TEXT[x.mode], look: aircraftLook(world2, asset, from2, name, seen, when, x.mode) }));
      const fuel = orbitFuel(asset, at.airborne ? at.launchedAt : start2, station, eta);
      let blocked = unavailable, returnOnly = false;
      if (!blocked) {
        if (fx.closeDenied.has(pir.sector) && name === "close") blocked = `J3 stand-off restriction over ${world2.sectors[pir.sector].name} until ${dtg(fx.closeDenied.get(pir.sector).until)}`;
        else if (!look.ok) blocked = look.reason === "horizon" ? "Target below the horizon from this orbit" : "Target out of sensor range from this orbit";
        else if (fuel && !fuel.seconds) {
          blocked = "Not enough fuel to hold this orbit and return";
          returnOnly = at.airborne && at.phase !== "rtb";
        }
      }
      let cloud = null;
      if (look.ok && !isRadar(look.mode)) {
        let miss = 1;
        for (let h = 0; h < 4; h++) miss *= 1 - cflos(cloudFraction(world2.weather, target.lat, target.lon, Math.min(24, eta / 3600 + h)), look.elevation, world2.weather.cloud_aspect);
        cloud = { first: cflos(cloudFraction(world2.weather, target.lat, target.lon, eta / 3600), look.elevation, world2.weather.cloud_aspect), fourHours: 1 - miss };
      }
      const wide = pir.aim ? [look.ok ? { mode: look.mode, km: searchReachKm(asset, name, look.mode) } : null, ...others.filter((x) => x.look.ok && !x.look.dark).map((x) => ({ mode: x.mode, km: searchReachKm(asset, name, x.mode) }))].filter(Boolean).sort((a, b) => b.km - a.km)[0] : null;
      const sweep = pir.aim && world2.meta.crew ? searchSensor(world2, asset, from2, name, name === "close" ? from2 : target, when) : null;
      const search = pir.aim ? {
        reachKm: searchReachKm(asset, name),
        radiusKm: pir.aim(Math.min(eta, world2.duration), t).radiusKm,
        widestKm: wide?.km ?? searchReachKm(asset, name),
        widestMode: wide?.mode ?? null,
        crew: sweep ? { mode: sweep.mode, words: SENSOR_WORDS[sweep.kind], sweepKm: sweep.widthKm, radar: sweep.radar } : null
      } : null;
      return {
        profile: name,
        label: profile.label,
        station,
        distanceKm: distance2,
        eta,
        queue,
        late: eta >= pir.deadline,
        risk,
        look,
        others,
        blocked,
        returnOnly,
        fuel,
        search,
        height,
        denied: !!closure && eta < closure.until,
        deniedUntil: closure?.until ?? null,
        cloud,
        severe: severe(world2.weather, onStation.lat, onStation.lon, eta / 3600)
      };
    });
  }
  var EMPTY = () => ({ v: 1, redWatch: 2, orders: [], shots: [], reports: [], escalations: [], fixes: [], seq: 0 });
  var keyFor = (world2) => "watchfloor.sentry.v1." + JSON.stringify([world2.id, world2.seed, world2.epoch]);
  var games = /* @__PURE__ */ new Map();
  function issueOrder(game2, order2) {
    const trial = simulate(game2.world, { ...game2.log, orders: [...game2.log.orders, order2] });
    const lostAt = trial.aircraft.get(order2.asset)?.lostAt;
    const why = lostAt != null && lostAt <= order2.t ? "Aircraft lost" : trial.rejected.find((r) => r.order === order2.id)?.why;
    if (why) {
      game2.save(false);
      if (why === "unavailable" && landingBeforeOrder(
        trial,
        trial.aircraft.get(order2.asset).asset,
        aircraftAt(trial, order2.asset, order2.t),
        order2.t
      )) return { ok: false, why: LANDING_BEFORE_ORDER };
      return { ok: false, why };
    }
    game2.log.orders.push(order2);
    game2.save();
    game2._sim = trial;
    game2._simRevision = game2.revision;
    if (!order2.crew && trial.events.some((e) => e.kind === "fuel" && e.request === order2.id)) return { ok: true, order: order2, rtb: true };
    return { ok: true, order: order2 };
  }
  function openGame(world2, storage = globalThis.localStorage) {
    const key = keyFor(world2);
    if (games.has(key)) {
      const g = games.get(key);
      g.world = world2;
      return g;
    }
    let log = EMPTY();
    try {
      const saved = JSON.parse(storage?.getItem(key));
      if (saved?.v === 1 && Array.isArray(saved.orders)) log = { ...EMPTY(), redWatch: 0, ...saved };
    } catch {
    }
    const game2 = {
      world: world2,
      log,
      revision: 0,
      persistent: true,
      _sim: null,
      _simRevision: -1,
      get sim() {
        if (this._simRevision !== this.revision) {
          this._sim = simulate(this.world, this.log);
          this._simRevision = this.revision;
        }
        return this._sim;
      },
      save(replay = true) {
        if (replay) this.revision++;
        try {
          storage?.setItem(key, JSON.stringify(this.log));
          this.persistent = !!storage;
        } catch {
          this.persistent = false;
        }
      },
      nextId(prefix) {
        return prefix + "-" + String(++this.log.seq).padStart(3, "0");
      },
      reportAirContact(contact, t) {
        const sighting = this.sim.events.find((e) => e.kind === "air_contact" && e.contact === contact);
        if (!sighting || !Number.isFinite(t) || t < sighting.t || t >= sighting.reportBy || this.log.airReports?.some((r) => r.contact === contact)) return false;
        (this.log.airReports ??= []).push({ contact, t, seen: sighting.t, asset: sighting.asset });
        this.save();
        return true;
      },
      intercept(asset, t) {
        const at = aircraftAt(this.sim, asset, t);
        if (!at || at.lost) return null;
        const previous = this.log.intercepts?.findLast((c) => c.asset === asset && c.t <= t);
        if (previous && (previous.order === at.order || previous.lossAt > t)) {
          if (previous.choice === "retask" || previous.lossAt <= t) return null;
          if (!previous.choice && (previous.order !== at.order || at.phase === "rtb")) return null;
          return previous;
        }
        const patrol = challengingPatrol(this.sim, at, t);
        if (!patrol || this.log.intercepts?.some((c) => c.patrol === patrol && t >= c.t && t < c.lossAt)) return null;
        const call = { asset, patrol, order: at.order, pir: at.pir, t, lossAt: Math.ceil((t + 180) / STEP) * STEP };
        (this.log.intercepts ??= []).push(call);
        this.save();
        return call;
      },
      respond(call, choice, t) {
        if (!this.log.intercepts?.includes(call) || call.choice || t < call.t || t >= call.lossAt || !["proceed", "retask"].includes(choice)) return false;
        const at = aircraftAt(this.sim, call.asset, t);
        if (!at?.airborne || at.phase === "rtb" || at.order !== call.order) return false;
        call.choice = choice;
        call.responded = t;
        if (choice === "retask") this.recall(call.asset, t);
        else {
          call.lossAt = Math.ceil((t + 180) / STEP) * STEP;
          this.save();
        }
        return true;
      },
      // (`search: false` sends an aircraft to the estimate of a subject under way to hold there: its crew does not search)
      order(asset, pir, profile, t, more = {}) {
        return issueOrder(this, { id: this.nextId("ORD"), t, asset, pir, profile, runway: true, ...more.search === false ? { search: false } : {} });
      },
      recall(asset, t, fuel = false) {
        this.log.orders.push({ id: this.nextId("ORD"), t, asset, rtb: true, runway: true, ...fuel && { fuel: true } });
        this.save();
      },
      // A word to the crew of an aircraft on station for a subject under way: 'hold' (stop searching and hold where it
      // is), 'datum' (stop searching and orbit the estimate), 'search' (search from the estimate as it stands), or
      // 'reject' (the contact it holds is not the subject).
      crew(asset, what, t) {
        return issueOrder(this, { id: this.nextId("ORD"), t, asset, crew: what });
      },
      escalate(pir, t) {
        const check2 = canEscalate(this.world, this, pir, t);
        if (!check2.ok) return check2;
        if (this.log.escalations.some((e) => e.t > t)) return { ok: false, why: "Return to the latest time to request an extension." };
        this.log.escalations.push({ pir, t });
        this.save();
        return { ok: true };
      },
      // An exposure is taken through a sensor the collector carries, and through no other.
      addShot(shot) {
        const collector = [...this.world.assets, ...this.world.satellites].find((a) => a.id === shot.asset);
        if (!collector || !carries(collector, shot.mode)) throw new Error(`${shot.asset} carries no ${MODE_TEXT[shot.mode] || shot.mode} sensor`);
        this.log.shots.push(shot);
        this.save(false);
        return shot;
      },
      updateShot(id, patch) {
        const i = this.log.shots.findIndex((x) => x.id === id);
        if (i < 0) return;
        const shot = this.log.shots[i], next = { ...shot, ...patch };
        if ("finding" in patch) next.finding = recordFinding(this.log, shot, patch.finding);
        this.log.shots[i] = next;
        this.save(false);
        return next;
      },
      fileReport(report) {
        this.log.reports.push(report);
        this.save();
        return report;
      },
      // A fix: the analyst marks, on one delivered exposure of a requirement whose subject is under way, where
      // the subject is. Nothing confirms it. It is the subject's position at the exposure's time, known from the
      // moment it is marked; marking the same exposure again replaces the mark from then on.
      markFix(shotId, place2, t) {
        const shot = this.log.shots.find((s) => s.id === shotId), pir = shot && withParts(this.world, this.world.pirs).find((p) => p.id === shot.pir);
        if (!shot || !isMoving(this.world, pir)) return { ok: false, why: "A fix applies only to a subject under way" };
        if (shot.bumped || t < shot.availableAt) return { ok: false, why: "That exposure has not been delivered" };
        if (!Number.isFinite(place2?.lat) || !Number.isFinite(place2?.lon)) return { ok: false, why: "A fix needs a position" };
        const fix = { id: this.nextId("FIX"), pir: pir.id, shot: shot.id, t, at: shot.t, lat: place2.lat, lon: place2.lon };
        this.log.fixes.push(fix);
        this.save();
        return { ok: true, fix };
      },
      clearFix(shotId, t) {
        const shot = this.log.shots.find((s) => s.id === shotId);
        if (!shot || !fixesAt(this.log.fixes, t).some((f) => f.shot === shotId)) return { ok: false, why: "No fix stands on that exposure" };
        this.log.fixes.push({ id: this.nextId("FIX"), pir: shot.pir, shot: shotId, t, at: shot.t, clear: true });
        this.save();
        return { ok: true };
      },
      reset() {
        const { command, commandSeed } = this.log;
        this.log = EMPTY();
        if (command === 1) Object.assign(this.log, { command, commandSeed });
        this.save();
      }
    };
    games.set(key, game2);
    return game2;
  }
  function forgetGames() {
    games.clear();
  }
  function shotsAt(game2, t, pirId, cutoff = Infinity) {
    const part = pirId && movingPart(game2.world, game2.world.pirs.find((p) => p.id === pirId))?.id;
    return game2.log.shots.filter((s) => s.t <= t && (!pirId || s.pir === pirId || s.pir === part) && (cutoff === Infinity || sequenceOf(s.id) < cutoff)).map((s) => shotAt(game2, s, t, cutoff));
  }
  var delivered = (shot, t) => !shot.bumped && shot.availableAt <= t;
  function shotsAtFiling(game2, report) {
    return shotsAt(game2, report.t, report.pir, sequenceOf(report.id));
  }
  function citedShots(game2, report, ordered = shotsAtFiling(game2, report)) {
    return ordered.filter((s) => report.cites?.includes(s.id) && delivered(s, report.t));
  }
  function reportsAt(game2, t, pirId) {
    return game2.log.reports.map((r, i) => [r, i]).filter(([r]) => r.t <= t && (!pirId || r.pir === pirId)).sort((a, b) => b[0].t - a[0].t || b[1] - a[1]).map(([r]) => r);
  }
  function canEscalate(world2, game2, pirId, t) {
    const pir = pirAt(game2.sim, pirId, t), window = world2.meta.extension_window_hours;
    const requests = game2.log.escalations.filter((e) => e.t <= t), used = requests.length;
    if (!pir) return { ok: false, why: "Unknown requirement" };
    if (game2.log.command === 1 && (pir.of || pir.issued > t || !Number.isFinite(t))) return { ok: false, why: "Select an issued requirement." };
    if (used >= world2.meta.escalations) return { ok: false, why: "No escalations left this exercise" };
    if (requests.some((e) => e.pir === pirId)) return { ok: false, why: `${pirId} has already been escalated once` };
    if (t >= pir.deadline) return { ok: false, why: "LTIOV passed" };
    if (pir.deadline >= world2.duration) return { ok: false, why: "LTIOV already at the Commander's decision; no extension possible" };
    if (t < pir.deadline - window * HOUR3) return { ok: false, why: `Escalation opens ${hoursText(window)} before the LTIOV, at ${dtg(pir.deadline - window * HOUR3)}` };
    return { ok: true, left: world2.meta.escalations - used, hours: world2.meta.extension_hours, deadline: Math.min(world2.duration, pir.deadline + world2.meta.extension_hours * HOUR3) };
  }
  function requirementState(world2, game2, pirId, t) {
    const pir = pirAt(game2.sim, pirId, t);
    const shots = shotsAt(game2, t, pirId), reports = reportsAt(game2, t, pirId).filter((r) => r.action !== "ESCALATE");
    const latest = reports[0];
    const status = latest ? latest.action === "WITHHOLD" ? "withheld" : latest.delivery.status === "delivered" && latest.delivery.at <= t ? "reported" : latest.delivery.status === "delivered" ? "in transit" : "not delivered" : t >= pir.deadline ? "expired" : "open";
    return { pir, shots, held: shots.filter((s) => delivered(s, t)), pending: shots.filter((s) => !s.bumped && s.availableAt > t), reports, latest, status };
  }
  function estimateAt(sim, pirId, t, asOf = t) {
    const pir = sim.pirs.find((p) => p.id === pirId);
    return pir?.aim ? pir.aim(t, asOf) : null;
  }
  function fixesOn(game2, pirId, t) {
    return tracksLive(game2.world) ? fixesAt(game2.log.fixes.filter((f) => f.pir === pirId), t) : [];
  }

  // pass-plan.js
  function fit(pir, mode, tier, dark) {
    if (mode === "EO" && dark) return { tone: "red", text: "No daylight at the target" };
    const level = resolutionLevel(pir, mode, tier);
    if (level === "none") return { tone: "red", text: "Too coarse to detect the activity" };
    if (level === "detect") return { tone: "grey", text: "Detect only" };
    if (levelRank(level) < levelRank(pir.level)) return { tone: "yellow", text: `Can ${level} · needs ${pir.level}` };
    return { tone: "green", text: isRadar(mode) ? "Identify · probable at best" : `Can ${pir.level}` };
  }
  function passWindow(world2, sim, sat, t, pass) {
    const current = satelliteStatus(world2, sim, sat, t);
    const recovery = current.down && current.until > Math.max(t, pass.start);
    if (recovery && current.until >= pass.end) return { start: pass.start, status: current };
    return { start: recovery ? current.until : pass.start, status: { down: false } };
  }
  function passForecast(world2, sim, pir, t) {
    const known = effectsAt(sim, t), rows = {};
    for (const pass of accessList(world2, pir, t, world2.duration)) {
      const sat = world2.satellites.find((s) => s.id === pass.sat);
      const { start: start2, status } = passWindow(world2, sim, sat, t, pass);
      const first2 = Math.max(t, start2);
      const delay = satelliteLatency(world2, known, sat, first2), receipt = first2 + delay;
      const best = Math.max(first2, Math.min(pass.tca, pir.deadline - 0.01));
      const look = best !== pass.tca && !status.down && first2 < pir.deadline && satelliteLook(world2, sat, pir, best);
      const view = look?.ok ? { ...pass, tca: best, gsd: look.gsd, tier: look.tier, dark: look.dark, maxElevation: look.elevation } : pass;
      const at = aimPoint(pir, view.tca);
      const cloud = isRadar(view.mode) ? null : cflos(cloudFraction(world2.weather, at.lat, at.lon, view.tca / 3600), view.maxElevation, world2.weather.cloud_aspect);
      const risk = passEffects(world2, { satOutages: [] }, sat, pir, pass).risk;
      const provisional = !!pir.aim && pir.reports.some((r) => r.received > t && r.received <= pass.start);
      const usable = !status.down && first2 < pir.deadline && first2 < pass.end;
      (rows[sat.id] ??= []).push({
        id: pir.id + "/" + sat.id + "/" + pass.start,
        asset: sat.id,
        pir: pir.id,
        mode: view.mode,
        start: start2,
        end: pass.end,
        peak: view.tca,
        gsd: view.gsd,
        elevation: view.maxElevation,
        dark: view.dark,
        recovered: start2 > pass.start,
        status,
        cloud,
        provisional,
        receipt,
        delay,
        risk: risk?.p ? { p: risk.p, site: risk.parts[0].name } : null,
        late: start2 >= pir.deadline,
        deliveryLate: receipt > pir.deadline,
        fit: status.down ? { tone: "red", text: "No access" } : fit(pir, view.mode, view.tier, view.dark),
        // These two optional jumps only move the clock and open the sensor.
        // No image is ordered, no future status sampled or decision entered.
        first: usable ? first2 : null,
        best: usable ? best : null
      });
    }
    return rows;
  }

  // src/feed-access.js
  var INITIAL_CLIMB_SECONDS = 60;
  function localFlight(flight, t) {
    if (!flight?.drawn) return false;
    if (flight.ground || flight.phase === "final") return true;
    if (flight.phase === "climb") return t < flight.movement?.lift + INITIAL_CLIMB_SECONDS;
    return flight.phase === "descent" && flight.movement?.down - t <= FLIGHT.initialClimb;
  }
  function aircraftAccess(world2, source2, at, pir, t, reach) {
    if (!at?.airborne || at.damaged || at.lost || t < pir.issued || t >= pir.deadline || km(at, aimPoint(pir, t)) > reach) return null;
    const target = { ...pir, isar_target: pir.isar_identifies };
    const through = (mode) => aircraftLook(world2, source2, at, at.profile, target, t, mode);
    const usual = through(null);
    let best = usual.ok ? usual : null;
    if (!best || best.dark || best.mode === "ISAR" && !target.isar_target) {
      for (const sensor of sensorsOf(source2)) {
        if (sensor.mode === usual.mode) continue;
        const other = through(sensor.mode);
        if (other.ok && !other.dark && (!best || best.dark || other.gsd < best.gsd)) best = other;
      }
    }
    if (best && severe(world2.weather, at.lat, at.lon, t / 3600)) return { ok: false, reason: "weather" };
    return best;
  }
  function feedAccess(world2, sim, source2, t, preferred = null, candidates3 = null) {
    const at = isSatellite(source2) ? null : aircraftAt(sim, source2.id, t);
    const result = (state, live, pir = null, mode = null) => ({ state, live, pir, mode, at });
    if (isSatellite(source2)) return result("satellite", true);
    if (!at || at.lost) return result("lost", false);
    if (at.damaged) return result("damaged", false);
    if (localFlight(flightAt(world2, sim, source2, t), t)) return result("airfield", true);
    if (at.airborne && at.alt > 0.05) {
      const reach = longestReach(source2);
      const rank = (p) => p.id === preferred ? 0 : p.id === at.pir ? 1 : 2;
      const targets = candidates3 ? candidates3.slice() : targetsAt(sim, t);
      for (const p of targets.sort((a, b) => rank(a) - rank(b))) {
        const access = aircraftAccess(world2, source2, at, p, t, reach);
        if (access?.reason === "weather") return { ...result("transit", false), weather: true };
        if (access?.ok) return { ...result("range", true, p.id, access.mode), dark: !!access.dark };
      }
    }
    return result("transit", false);
  }

  // workflow.js
  function deadlineUpdate(pir, t) {
    let from2 = pir.baseDeadline, update = "";
    for (const change of pir.changes) {
      if (change.t > t) break;
      if (change.deadline !== from2) {
        update = (change.deadline < from2 ? "Moved up from " : "Extended from ") + dtg(from2);
        from2 = change.deadline;
      }
    }
    return update;
  }
  function reportLate({ latest, pir }) {
    if (!latest) return false;
    if (latest.action === "WITHHOLD") return latest.t > pir.deadline;
    return latest.delivery.status === "delivered" && latest.delivery.at > pir.deadline;
  }
  function needsReport(state) {
    return state.status === "open" || state.status === "not delivered" || state.status === "in transit" && reportLate(state);
  }
  function reportLabel(state) {
    if (!reportLate(state)) return state.status.toUpperCase();
    return state.status === "in transit" ? "WILL ARRIVE LATE" : state.status.toUpperCase() + " LATE";
  }
  var STEPS = [
    { id: "requirements", n: 1, name: "Requirements", short: "PIRs", does: "Read the requirements" },
    { id: "tasking", n: 2, name: "Tasking & Sensors", short: "Collect", does: "Task aircraft and operate sensors" },
    { id: "imagery", n: 3, name: "Imagery", short: "Imagery", does: "Exploit the imagery" },
    { id: "report", n: 4, name: "Report", short: "Report", does: "Report before the LTIOV" }
  ];
  function availableLook(world2, sim, asset, pir, t) {
    if (t < pir.issued || t >= pir.deadline) return false;
    if (isAircraft(asset)) {
      const access = feedAccess(world2, sim, asset, t, pir.id, [pir]);
      return access.state === "range" && access.pir === pir.id && !access.dark;
    }
    const look = lookAt(world2, sim, asset, pir, t);
    return !!look.ok && !look.dark;
  }
  var hhmm2 = (t) => dtg(t).slice(3);
  function workflow(world2, game2, t, { read: read2 = null, feeds = null } = {}) {
    const sim = game2.sim, states = pirsAt(sim, t).map((p) => requirementState(world2, game2, p.id, t));
    const live = states.filter((s) => t < s.pir.deadline), open2 = live.filter(needsReport);
    const soonest = (list) => list.reduce((best, s) => !best || s.pir.deadline < best.pir.deadline ? s : best, null);
    const unread = read2 ? live.filter((s) => !read2.has(s.pir.id)) : [];
    const requirements = {
      status: open2.length ? `${open2.length} open` : live.length ? "all answered" : "none open",
      detail: `${open2.length} of ${states.length} requirements issued ${open2.length === 1 ? "is" : "are"} open${unread.length ? `; ${unread.length} not yet read` : ""}.`,
      waiting: open2.length
    };
    const fleet = world2.assets.filter(isAircraft).map((a) => [a, feeds?.get(a.id)?.at ?? aircraftAt(sim, a.id, t)]);
    const onTask = fleet.filter(([a, at]) => collectorTask(world2, game2, a, t, at)?.pir).length;
    const ready = fleet.filter(([, at]) => !at.lost && !at.damaged && (at.phase === "parked" && at.readyAt <= t || at.phase === "holding")).length;
    const fleetDetail = `${onTask} of ${fleet.length} aircraft on task. ${ready} ready for assignment.`;
    const targets = targetsAt(sim, t).filter((p) => open2.some((s) => s.pir.id === (p.of || p.id)));
    const inReach = [];
    for (const [a, at] of fleet) {
      if (!at.airborne || at.damaged || !targets.length) continue;
      let access = feeds?.get(a.id);
      if (!access || access.state === "range" && !targets.some((p) => p.id === access.pir)) {
        access = feedAccess(world2, sim, a, t, at.pir, targets);
      }
      if (access.state === "range" && !access.dark) inReach.push({ asset: a, pir: targets.find((p) => p.id === access.pir) });
    }
    for (const a of world2.satellites.filter(isSatellite)) {
      if (satelliteStatus(world2, sim, a, t).down) continue;
      const hit = targets.find((p) => availableLook(world2, sim, a, p, t));
      if (hit) inReach.push({ asset: a, pir: hit });
    }
    let upcoming = null;
    if (!inReach.length) {
      for (const p of targets) for (const pass of accessList(world2, p, t, p.deadline)) {
        if (pass.dark) continue;
        const sat = world2.satellites.find((x) => x.id === pass.sat);
        if (!sat || !isSatellite(sat)) continue;
        const { start: start2, status } = passWindow(world2, sim, sat, t, pass);
        if (start2 <= t || start2 >= p.deadline || status.down) continue;
        if (!upcoming || start2 < upcoming.t) upcoming = { t: start2, name: sat.name, pir: p.id };
        if (start2 === pass.start) break;
      }
      for (const [a, at] of fleet) if (["queued", "transit"].includes(at.phase) && at.eta > t && targets.some((p) => p.id === at.pir && at.eta < p.deadline) && (!upcoming || at.eta < upcoming.t)) upcoming = { t: at.eta, name: a.name, pir: at.pir };
    }
    const holding = inReach.filter((x) => isAircraft(x.asset) && holdAt(sim, x.asset.id, t)?.pir === x.pir.id);
    const sensors = holding.length ? {
      status: holding.length === 1 ? `${holding[0].asset.name} holding contact` : `${holding.length} holding contacts`,
      detail: holding.map((x) => `${x.asset.name} holding contact, ${x.pir.id}`).join("; ") + "." + (inReach.length > holding.length ? " " + inReach.filter((x) => !holding.includes(x)).map((x) => `${x.asset.name} has ${x.pir.id} in reach now`).join("; ") + "." : "")
    } : inReach.length ? {
      status: inReach.length === 1 ? `${inReach[0].asset.name} in reach` : `${inReach.length} in reach`,
      detail: inReach.map((x) => `${x.asset.name} has ${x.pir.id} in reach now`).join("; ") + "."
    } : upcoming ? { status: `next ${hhmm2(upcoming.t)}`, detail: `Nothing is in reach now. Next: ${upcoming.name} on ${upcoming.pir} at ${dtg(upcoming.t)}.` } : { status: "no access", detail: "No collector has an open requirement in reach or is en route to one." };
    const shots = shotsAt(game2, t).filter((s) => !s.bumped), fresh = shots.filter((s) => delivered(s, t) && !s.finding), onOrder = shots.filter((s) => !delivered(s, t)).length;
    const freshLive = live.filter((s) => fresh.some((x) => s.shots.some((y) => y.id === x.id)));
    const imagery = {
      status: fresh.length ? `${fresh.length} to exploit` : onOrder ? `${onOrder} on order` : "none waiting",
      waiting: fresh.length,
      detail: `${fresh.length} ${fresh.length === 1 ? "exposure is" : "exposures are"} delivered and not yet exploited${onOrder ? `; ${onOrder} on order` : ""}.`
    };
    const toReport = open2.filter((s) => s.held.some((x) => x.finding)), due = soonest(open2);
    const retry = open2.filter((s) => s.latest), nextRetry = soonest(retry);
    const report = {
      status: nextRetry ? `${retry.length} to resend · ${hhmm2(nextRetry.pir.deadline)}` : toReport.length ? `${toReport.length} to report · ${hhmm2(soonest(toReport).pir.deadline)}` : due ? `due ${hhmm2(due.pir.deadline)}` : live.length ? "all answered" : "none due",
      detail: (nextRetry ? retry.map((s) => s.pir.id + (reportLate(s) ? " will arrive after its deadline." : " did not reach the Commander.")).join(" ") + " Review the channel in Report. " : toReport.length ? `${toReport.map((s) => s.pir.id).join(", ")} ${toReport.length === 1 ? "has" : "have"} findings not yet reported. ` : "No finding is waiting to be reported. ") + (due ? `The nearest LTIOV is ${due.pir.id} at ${dtg(due.pir.deadline)}.` : "No requirement is open."),
      waiting: toReport.length
    };
    let next = null;
    if (nextRetry) next = "report";
    else if (inReach.length) next = "tasking";
    else {
      const a = soonest(freshLive), b = soonest(toReport);
      if (a || b) next = b && (!a || b.pir.deadline <= a.pir.deadline) ? "report" : "imagery";
      else if (unread.length) next = "requirements";
      else if (open2.length && !onTask && ready) next = "tasking";
    }
    const collection = {
      status: inReach.length || !onTask ? sensors.status : `${onTask} on task`,
      detail: fleetDetail + " " + sensors.detail,
      waiting: onTask,
      inReach: inReach.map(({ asset, pir }) => ({ asset: asset.id, pir: pir.id }))
    };
    const found = { requirements, tasking: collection, imagery, report };
    return STEPS.map((s) => ({ ...s, ...found[s.id], next: s.id === next }));
  }
  function passRows(world2, game2, pir, t, limit = 6) {
    const known = effectsAt(game2.sim, t);
    return accessList(world2, pir, t, world2.duration).slice(0, Math.min(14, limit)).map((pass) => {
      const sat = world2.satellites.find((s) => s.id === pass.sat);
      const { start: start2, status } = passWindow(world2, game2.sim, sat, t, pass);
      const first2 = Math.max(t, start2);
      const delay = satelliteLatency(world2, known, sat, first2), receipt = first2 + delay;
      const best = Math.max(first2, Math.min(pass.tca, pir.deadline - 0.01));
      const look = best !== pass.tca && !status.down && first2 < pir.deadline && satelliteLook(world2, sat, pir, best);
      const view = look?.ok ? { ...pass, tca: best, gsd: look.gsd, tier: look.tier, dark: look.dark, maxElevation: look.elevation } : pass;
      const at = aimPoint(pir, view.tca);
      const cloud = isRadar(view.mode) ? null : cflos(cloudFraction(world2.weather, at.lat, at.lon, view.tca / 3600), view.maxElevation, world2.weather.cloud_aspect);
      const risk = passEffects(world2, { satOutages: [] }, sat, pir, pass).risk;
      const provisional = !!pir.aim && pir.reports.some((r) => r.received > t && r.received <= pass.start);
      return {
        pass: view,
        start: start2,
        sat,
        status,
        cloud,
        risk,
        provisional,
        receipt,
        delay,
        late: start2 >= pir.deadline,
        deliveryLate: receipt > pir.deadline,
        fit: status.down ? { tone: "red", text: "No access" } : fit(pir, view.mode, view.tier, view.dark)
      };
    });
  }
  function collectorTask(world2, game2, asset, t, at = aircraftAt(game2.sim, asset.id, t)) {
    if (!at || at.lost) return null;
    const tick = Math.floor(t / STEP) * STEP;
    const pending2 = game2.log.orders.findLast((o) => o.asset === asset.id && !o.crew && o.t > tick && o.t <= t);
    if (pending2) {
      if (game2.sim.events.some((e) => e.kind === "fuel" && e.request === pending2.id)) return { stage: "recall", detail: "Returning for fuel" };
      if (pending2.rtb) return { stage: "recall", detail: at.phase === "queued" ? "Launch cancellation requested" : "Recall requested" };
      return { pir: pending2.pir, profile: pending2.profile, stage: "pending", detail: "Order accepted · starts " + hhmm2(tick + STEP) };
    }
    const pir = at.pir;
    if (!pir || !["queued", "transit", "station", "hold"].includes(at.phase)) return null;
    if (at.phase === "queued") return { pir, stage: "queued", detail: `Queued · RWY ${at.runway} · release ${hhmm2(at.launchAt)}` };
    if (at.phase === "transit") {
      const f = flightAt(world2, game2.sim, asset, t);
      const ground2 = { hold: "Cleared", start: "Starting", taxi: "Taxiing", lineup: "Lined up", roll: "Takeoff roll" }[f?.phase];
      if (ground2) return { pir, stage: f.phase, detail: ground2 + (f.runway ? " · RWY " + f.runway : "") };
      const climbing = f?.phase === "climb";
      return { pir, stage: climbing ? "climb" : "transit", detail: (climbing ? "Climbing" : "En route") + (at.eta ? " · ETA " + hhmm2(at.eta) : "") };
    }
    return { pir, stage: at.phase };
  }
  var hm = (seconds) => `${Math.floor(seconds / 3600)} h ${String(Math.floor(seconds % 3600 / 60)).padStart(2, "0")} min`;
  function planSummary(pir, o, same) {
    const { look, fuel } = o;
    const f = look.ok ? fit(pir, look.mode, look.tier, look.dark) : { tone: "red", text: "Out of sensor range" };
    const alternatives = o.others.filter((a) => a.look.ok && !a.look.dark && fit(pir, a.mode, a.look.tier).tone === "green").map((a) => a.mode);
    const clouds2 = o.cloud && o.cloud.first < 0.5 && !look.dark;
    const fallback = clouds2 ? alternatives.filter(isRadar) : alternatives;
    const note2 = !o.late && !o.denied && (clouds2 || f.tone !== "green") && fallback.length ? " · Also available " + fallback.join(" / ") : "";
    const status = same ? "Current order" : o.late ? "After deadline" : o.denied ? "Airspace closed" : f.tone === "green" && clouds2 ? f.text + " if clear" : f.text;
    const tone = same ? "current" : o.late || o.denied ? "red" : clouds2 && f.tone === "green" ? "yellow" : f.tone;
    const window = o.denied ? 0 : Math.max(0, Math.min(fuel?.seconds ?? Infinity, pir.deadline - o.eta));
    const cutoff = fuel && fuel.leave < pir.deadline ? "RTB " + dtg(fuel.leave) : "Due " + dtg(pir.deadline);
    const duration = window > 0 ? window < 60 ? "< 1 min" : hm(window) : "None";
    return { tone, status: status + (same ? "" : note2), duration, cutoff };
  }

  // board.js
  var shortType = (a) => (a.roster?.type || a.type || "").split(" (")[0];
  var partName = (p) => p.parts ? p.of ? p.parts.moving.name : p.parts.fixed.name : "";
  var order = (a, b) => a.deadline - b.deadline || a.priority - b.priority;
  function boardAt(w, game2, t, req) {
    const world2 = () => w, sim = () => game2.sim, S = { game: game2 };
    const openTargets = (t2) => targetsAt(game2.sim, t2).filter((p2) => t2 < p2.deadline);
    function assetStatus(asset, t2, { targets: targets2, at: sampled } = {}) {
      if (isSatellite(asset)) {
        const s = satelliteStatus(world2(), sim(), asset, t2);
        if (s.down) return `${s.why} · until ${dtg(s.until).slice(3)}`;
        const live2 = targets2 ?? targetsFor(world2(), sim(), asset, t2);
        if (live2.length) return `In access · ${live2.map((x) => x.pir.id + (x.look.dark ? " (no daylight)" : "")).join(", ")}`;
        const next = nextAccess(asset, t2);
        return next ? `Next access ${next.pir.id} at ${dtg(next.pass.start).slice(3)}` : "No further access to an open PIR";
      }
      const at = sampled ?? aircraftAt(sim(), asset.id, t2), pir = at.pir ? " · " + at.pir : "";
      if (at.lost) return "Shot down";
      const leave = at.phase === "station" ? fuelLimit(asset, at.launchedAt, at) : null;
      const crew = at.phase === "station" ? crewAt(sim(), asset.id, t2) : null;
      if (crew?.words) return crew.words + (leave != null ? ` · fuel until ${dtg(leave).slice(3)}` : "");
      if (leave != null) return `On station${pir} · fuel until ${dtg(leave).slice(3)}`;
      if (at.phase === "queued") return `Runway ${at.runway} · queued until ${dtg(at.launchAt)}${pir}`;
      return {
        parked: at.readyAt > t2 ? `Not ready until ${dtg(at.readyAt).slice(3)}` : `Ready · ${asset.home.name}`,
        turnaround: `Refueling and maintenance until ${dtg(at.readyAt).slice(3)}`,
        repair: `In repair until ${dtg(at.readyAt).slice(3)}`,
        transit: `En route${pir}${at.eta ? " · ETA " + dtg(at.eta).slice(3) : ""}`,
        station: `On station${pir} · ${at.profile === "close" ? "close orbit" : "stand-off"}`,
        hold: `Turned away${pir} · holding`,
        holding: `Holding · ${asset.holding?.name || "on patrol"}`,
        rtb: at.damaged ? "Mission-killed · RTB" : at.fuelReturn ? "RTB for fuel" : "RTB"
      }[at.phase] || "";
    }
    function taskControl(a, at, task, t2) {
      const reason = taskingBlock(sim(), a, at, t2);
      const word = at.lost ? "Lost" : reason ? "Review" : task || at.airborne ? "Retask" : "Task";
      const detail = reason && !["repair", "turnaround"].includes(at.phase) ? reason : task?.detail || assetStatus(a, t2, { at });
      return { word, reason, detail };
    }
    function nextAccess(sat, t2) {
      let best = null;
      for (const pir of openTargets(t2)) for (const pass of passesFor(world2(), sat, pir)) if (pass.end > t2 && pass.start < pir.deadline && (!best || pass.start < best.pass.start)) {
        best = { pass, pir };
        break;
      }
      return best;
    }
    function left(seconds) {
      return seconds <= 0 ? "LTIOV PASSED" : seconds < 3600 ? `${Math.ceil(seconds / 60)} MIN LEFT` : `${(seconds / 3600).toFixed(1)} H LEFT`;
    }
    function aheadText(w2, t2, duration) {
      const open2 = pirsAt(sim(), t2).filter((p2) => p2.deadline > t2 && needsReport(requirementState(w2, S.game, p2.id, t2))).sort((a, b) => a.deadline - b.deadline)[0];
      const next = nextBriefHour(w2, t2);
      return [
        open2 ? `Next due ${open2.id} ${dtg(open2.deadline).slice(3)}, in ${span(open2.deadline - t2)}` : "Nothing due",
        next == null ? null : `METOC ${dtg(next * 3600).slice(3)}`,
        `${span(Math.max(0, duration - t2))} left`
      ].filter(Boolean).join(" · ");
    }
    const steps = workflow(w, game2, t, { read: new Set(req.read || []) });
    const pirs = pirsAt(sim(), t), targets = targetsAt(sim(), t), live = openTargets(t).sort(order);
    const marks = [
      ...w.meta.metoc_hours.filter((h) => h > 0).map((h) => ({ t: h * 3600, label: "WX" })),
      ...pirs.filter((p2) => p2.deadline <= w.duration).map((p2) => ({ t: p2.deadline, label: p2.id, due: true }))
    ].sort((a, b) => a.t - b.t);
    for (const [i, m] of marks.entries()) {
      if (m.t > w.duration * 0.95) m.left = true;
      const before = marks[i - 1];
      if (!before || m.t - before.t >= w.duration * 0.08) continue;
      if (before.kept || before.left) m.raised = true;
      else before.left = true;
      m.kept = true;
    }
    const events = sim().events.filter((e) => e.t <= t && e.kind !== "metoc").map(({ t: t2, side: side2 }) => ({ t: t2, side: side2 }));
    const summary = {
      steps,
      marks,
      events,
      ahead: aheadText(w, t, w.duration),
      date: new Date(Date.parse(w.epoch) + t * 1e3).toISOString().slice(0, 10) + " · " + dtg(t)
    };
    if (req.track) {
      const a = [...w.assets, ...w.satellites].find((v) => v.id === req.track && (isAircraft(v) || isSatellite(v)));
      if (a) {
        const plane = isAircraft(a), at = plane ? aircraftAt(sim(), a.id, t) : null;
        const access = plane ? feedAccess(w, sim(), a, t) : null;
        const task = plane ? taskControl(a, at, collectorTask(w, game2, a, t, at), t) : null;
        const crew = !req.historical && at?.phase === "station" ? crewAt(sim(), a.id, t) : null;
        const commands = !crew ? [] : crew.state === "holding" ? [["reject", "Not the subject"]] : ["search", "look", "examine", "waiting"].includes(crew.state) ? [["hold", "Stop search"], ["datum", "To the datum"]] : [["search", "Search"], ...crew.state === "held" ? [["datum", "To the datum"]] : []];
        summary.track = {
          id: a.id,
          title: a.name + " · " + shortType(a),
          class: plane ? a.roster.class + " · " + modesOf(a).join(" / ") : a.sensor + " · " + (a.national ? "NATIONAL" : "COMMERCIAL ORDER") + " · AUTOMATIC ORBIT",
          status: assetStatus(a, t, { at }) + (access?.state === "transit" ? " · Sensor offline" : access?.state === "range" ? " · " + access.pir + " in range" : ""),
          feed: { transit: "Standby", lost: "Feed Lost", damaged: "Damaged" }[access?.state] || "Sensor",
          word: task?.word,
          lost: !!at?.lost,
          commands: commands.map(([word, label]) => ({ word, label }))
        };
      }
    }
    if (!req.panel && !req.dialog) return summary;
    if (req.dialog === "reports") {
      const reports = [...pirs].sort((a, b) => Number(t >= a.deadline) - Number(t >= b.deadline) || order(a, b)).map((p2) => {
        const st = requirementState(w, game2, p2.id, t);
        const exploited = st.held.filter((x) => x.finding).length;
        const retry = t < p2.deadline && st.latest && needsReport(st);
        let evidence = exploited ? exploited + " exploited image" + (exploited === 1 ? "" : "s") + " to cite" : st.held.length ? st.held.length + " held · none exploited" : "No imagery held yet";
        if (st.pending.length) evidence = (st.held.length ? evidence + " · " : "") + st.pending.length + " on order";
        const delivery = st.status === "in transit" ? " · ETA " + dtg(st.latest.delivery.at) : "";
        return {
          id: p2.id,
          priority: p2.priority,
          sector: p2.sector_name,
          title: p2.title,
          exploited,
          evidence,
          closed: t >= p2.deadline,
          risk: !!retry || reportLate(st),
          due: "LTIOV " + dtg(p2.deadline) + " · " + left(p2.deadline - t),
          status: reportLabel(st) + (st.latest ? " · " + st.latest.id : "") + delivery,
          action: retry ? "Resend…" : st.latest ? "Supplement" : "Report"
        };
      });
      return { ...summary, reports };
    }
    const fleet = w.assets.filter(isAircraft), sats = w.satellites.filter(isSatellite);
    const planes = fleet.map((a) => {
      const at = aircraftAt(sim(), a.id, t), task = collectorTask(w, game2, a, t, at);
      const access = feedAccess(w, sim(), a, t);
      const control = taskControl(a, at, task, t);
      const phase = task?.detail || ({
        parked: "Parked · " + a.home.name,
        holding: "Holding · Philippine Sea",
        transit: "En route",
        station: "On station",
        hold: "Turned away",
        rtb: at.fuelReturn ? "RTB for fuel" : "Returning to base",
        turnaround: "Refueling and maintenance",
        repair: "In repair"
      }[at.phase] || "");
      return {
        id: a.id,
        name: a.name,
        type: shortType(a),
        note: a.quality_note || a.description || "",
        route: at.lost ? "Lost" : (task?.pir ? task.pir + " · " : "") + phase,
        dispatch: !control.reason && at.phase === "parked" && !task ? "Ready" : task?.pir && task.detail ? task.pir + " · " + control.detail : control.detail,
        title: a.name + " · " + shortType(a),
        task,
        profile: task?.profile ?? at.profile,
        home: a.home.name,
        profiles: Object.values(a.profiles).map((p2) => p2.label).join(" / "),
        word: control.word,
        detail: control.detail,
        feed: { transit: "Standby", lost: "Feed Lost", damaged: "Damaged" }[access.state] || "Sensor",
        recall: task?.stage === "recall" ? "" : at.phase === "queued" ? "Cancel launch" : at.airborne && !at.damaged && at.phase !== "rtb" ? "Return to base" : "",
        retask: !!task || !!at.airborne,
        lost: !!at.lost
      };
    });
    const satellites = sats.map((a) => ({
      id: a.id,
      name: a.name,
      title: a.name + " · " + a.sensor + (a.national ? "" : " · commercial"),
      detail: assetStatus(a, t),
      feed: "Sensor"
    }));
    const taskCount = planes.filter((a) => a.task?.pir).length;
    const card = (p2) => {
      const root = p2.of || p2.id, st = requirementState(w, game2, root, t), closed = t >= p2.deadline;
      const mate = p2.parts && targets.find((q) => p2.of ? q.id === p2.of : q.of === p2.id);
      const exploited = st.held.filter((s) => s.finding).length;
      const tasked = closed ? 0 : planes.filter((a) => a.task?.pir && (a.task.pir === p2.id || a.task.pir === mate?.id)).length;
      const evidence = st.held.length ? st.held.length + " held · " + exploited + " exploited" : "No imagery yet";
      const est = p2.aim?.(t);
      const fixes = est ? fixesOn(game2, p2.id, t).length : 0;
      const message = est ? [
        p2.of ? partName(p2) + "." : "Subject under way.",
        reportText(est.report, p2.motion).replaceAll("\n", " "),
        "Your estimate at " + dtg(t) + ": " + Math.abs(est.lat).toFixed(2) + "°" + (est.lat >= 0 ? "N" : "S") + " " + Math.abs(est.lon).toFixed(2) + "°" + (est.lon >= 0 ? "E" : "W") + ",",
        est.kn < STOPPED_KN ? "no way on." : String(Math.round(est.course)).padStart(3, "0") + "° at " + Math.round(est.kn) + " kt.",
        "Within " + Math.round(est.radiusKm) + " km · " + fixes + " fix" + (fixes === 1 ? "" : "es") + " held."
      ].join(" ") : "";
      return {
        id: p2.id,
        title: p2.title,
        harbour: p2.parts?.fixed.id === "harbour",
        priority: p2.priority,
        question: p2.question,
        closed,
        left: left(p2.deadline - t),
        due: dtg(p2.deadline),
        issued: dtg(p2.issued),
        issue: st.pir.inject_text,
        level: p2.level,
        tier: TIER_TEXT[p2.min_res],
        estimate: est ? { message, lat: est.lat, lon: est.lon, radius: Math.round(est.radiusKm), kn: est.kn, course: est.course, fixes } : null,
        lat: est?.lat ?? p2.lat,
        lon: est?.lon ?? p2.lon,
        sector: p2.sector_name,
        asks: p2.asks === "works" ? "Site activity" : p2.asks,
        resolution: w.meta.res_tiers[p2.min_res]?.replace(/^[^,]+, /, "") || TIER_TEXT[p2.min_res],
        part: partName(p2),
        mate: mate?.id,
        other: mate ? partName(mate) : "",
        update: deadlineUpdate(p2, t),
        evidence: evidence + (st.pending.length ? " · " + st.pending.length + " on order" : "") + (tasked ? " · " + tasked + " tasked" : ""),
        inventory: st.held.length + " held · " + exploited + " exploited · " + st.pending.length + " on order",
        latest: st.latest ? st.latest.id + " · Filed " + dtg(st.latest.t) : "No report filed",
        lastShot: st.held.length ? "Latest exposure " + dtg(Math.max(...st.held.map((s) => s.t))) : "No imagery delivered yet",
        status: reportLabel(st),
        late: reportLate(st),
        report: !closed && st.latest && needsReport(st) ? "Resend…" : st.latest ? "Supplement" : "Report",
        reportID: st.latest?.id,
        root
      };
    };
    const cards = [...pirs.filter((p2) => t < p2.deadline).sort(order), ...pirs.filter((p2) => t >= p2.deadline)].map(card);
    const active = cards.filter((c) => !c.closed).length;
    const rows = (p2, count) => passRows(w, game2, p2, t, count).map((r) => ({
      id: p2.id + "/" + r.sat.id + "/" + r.pass.start,
      asset: r.sat.id,
      pir: p2.id,
      name: r.sat.name,
      mode: r.pass.mode,
      provider: r.sat.national ? "national" : "commercial order",
      down: r.status.down,
      why: r.status.why,
      start: r.start,
      end: r.pass.end,
      peak: r.pass.tca,
      when: dtg(r.start).slice(3),
      late: r.late,
      recovered: r.start > r.pass.start,
      provisional: r.provisional,
      gsd: r.pass.gsd.toFixed(2) + " m",
      fit: r.fit,
      elev: Math.round(r.pass.maxElevation) + "°",
      dark: r.pass.dark,
      clear: r.pass.dark ? "night" : r.cloud == null ? "n/a" : pct(r.cloud),
      delivery: r.status.down ? "Unavailable" : r.delay ? dtg(r.receipt) : "Immediate",
      delay: r.delay,
      deliveryLate: r.deliveryLate,
      risk: r.risk?.p ? (r.pass.mode === "EO" ? "laser " : "jammer ") + pct(r.risk.p) : "—",
      site: r.risk?.parts?.[0]?.name
    }));
    const schedule = req.panel === "collect" ? live.flatMap((p2) => rows(p2, 4).filter((r) => !r.late)).sort((a, b) => a.start - b.start).slice(0, 10) : [];
    const reply = { ...summary, cards, active, planes, satellites, taskCount, targets: live.map((p2) => p2.id), schedule };
    if (!req.dialog) return reply;
    const p = targets.find((q) => q.id === req.pir);
    if (req.dialog === "aircraft") reply.plane = planes.find((a) => a.id === req.asset);
    if (p) reply.subject = card(p);
    if (req.dialog === "plan" && p && t < p.deadline) {
      reply.passes = rows(p, 8);
      reply.available = [...fleet, ...sats].filter((a) => availableLook(w, sim(), a, p, t)).map((a) => a.id);
    }
    if (req.dialog === "plan" || req.dialog === "aircraft") {
      const choices2 = req.dialog === "aircraft" ? [...live].sort((a, b) => a.priority - b.priority || a.deadline - b.deadline) : p && t < p.deadline ? [p] : [];
      reply.routes = choices2.flatMap((q) => planes.flatMap((a, i) => {
        if (req.dialog === "aircraft" && req.asset !== a.id) return [];
        const options = taskingOptions(w, sim(), fleet[i], q, t).map((o) => {
          const same = a.task?.pir === q.id && a.profile === o.profile;
          const base = { profile: o.profile, blocked: o.blocked, label: o.label, same, fuel: o.returnOnly, canHold: !!o.search };
          if (o.blocked || same) return base;
          const summary2 = planSummary(q, o, false);
          const seek = o.search;
          const sensor = (mode, result) => MODE_TEXT[mode] + " · " + (result.ok ? result.gsd.toFixed(2) + " m per pixel · " + TIER_TEXT[result.tier] + " resolution · " + fit(q, mode, result.tier, result.dark).text : result.why || "Outside sensor range");
          const alerts = [], warnings = [];
          if (o.risk.warned) alerts.push("OPFOR reconnaissance at " + a.home + " alerted local defences.");
          if (o.risk.alerts) alerts.push("Defences on alert after " + o.risk.alerts + " earlier detection" + (o.risk.alerts === 1 ? "" : "s") + ".");
          if (o.severe) warnings.push("Severe convection forecast on arrival.");
          if (o.denied) warnings.push("Aircraft will be turned away over " + w.sectors[q.sector].name + " until " + dtg(o.deniedUntil) + ".");
          return {
            ...base,
            ...summary2,
            search: seek ? "Estimate within " + Math.round(seek.radiusKm) + " km · sensor reaches " + Math.round(seek.reachKm) + " km" + (seek.widestKm > seek.reachKm + 0.5 ? ", " + seek.widestMode + " " + Math.round(seek.widestKm) + " km" : "") + ". " + (seek.crew ? "Crew search with " + seek.crew.words + " · " + Math.round(seek.crew.sweepKm) + " km sweep." : "Crew searches once a sensor can see.") : "",
            alert: alerts.join(" "),
            arrival: dtg(o.eta),
            distance: Math.round(o.distanceKm) + " km",
            mode: o.look.mode,
            gsd: o.look.ok ? o.look.gsd.toFixed(2) + " m" : "—",
            clear: o.cloud ? pct(o.cloud.first) + " clear on arrival" : "All weather",
            ingress: pct(o.risk.ingress) + " on arrival",
            risk: pct(o.risk.p) + " over 6 h",
            why: o.risk.why,
            runway: o.queue ? "Runway " + o.queue.runway + (o.queue.queueFor ? " · behind " + o.queue.queueFor : "") + " · release " + dtg(o.queue.launchAt) + " (+" + Math.ceil((o.queue.launchAt - t) / 60) + " min)" : "",
            warning: warnings.join(" "),
            height: o.height?.climbing ? "Arrives while climbing at " + o.height.km.toFixed(1) + " km. Reaches " + o.height.cruiseKm.toFixed(1) + " km by " + dtg(o.height.cruiseAt) + ". Resolution uses arrival altitude." : "",
            cloud: o.cloud ? "Clear line of sight at " + Math.round(o.look.elevation) + "° elevation · " + pct(o.cloud.first) + " on arrival" + ((!o.fuel || o.fuel.seconds >= 14400) && o.eta + 14400 <= q.deadline ? " · " + pct(o.cloud.fourHours) + " for a clear look within 4 h" : "") : "",
            consequences: o.risk.p ? pct(o.risk.killShare) + " chance of loss if hit." : "",
            limits: [sensor(o.look.mode, o.look), ...o.others.map((x) => sensor(x.mode, x.look))],
            fuelLimit: o.fuel ? o.fuel.hours + " h endurance · up to " + hm(o.fuel.seconds) + " on station · depart orbit by " + dtg(o.fuel.leave) + " for " + a.home + "." : ""
          };
        });
        return [{ ...a, pir: q.id, request: q.title, question: q.question, priority: q.priority, due: dtg(q.deadline), options }];
      }));
    }
    return reply;
  }

  // radio-lines.js
  var lines = {
    "F35": [0, 4176, "Lightning 31,"],
    "F35.ground": [4176, 5184, "Lightning 31,"],
    "F35.pilot": [9360, 4464, "Lightning 31,"],
    "F35.1": [13824, 4032, "Lightning 32,"],
    "F35.1.ground": [17856, 5328, "Lightning 32,"],
    "F35.1.pilot": [23184, 4608, "Lightning 32,"],
    "F35.2": [27792, 4176, "Lightning 33,"],
    "F35.2.ground": [31968, 5328, "Lightning 33,"],
    "F35.2.pilot": [37296, 4752, "Lightning 33,"],
    "F35.3": [42048, 4176, "Lightning 34,"],
    "F35.3.ground": [46224, 5184, "Lightning 34,"],
    "F35.3.pilot": [51408, 4752, "Lightning 34,"],
    "F35.4": [56160, 4608, "Lightning 35,"],
    "F35.4.ground": [60768, 5616, "Lightning 35,"],
    "F35.4.pilot": [66384, 5184, "Lightning 35,"],
    "F35.5": [71568, 4320, "Lightning 36,"],
    "F35.5.ground": [75888, 5472, "Lightning 36,"],
    "F35.5.pilot": [81360, 5184, "Lightning 36,"],
    "F35.6": [86544, 4464, "Lightning 37,"],
    "F35.6.ground": [91008, 5472, "Lightning 37,"],
    "F35.6.pilot": [96480, 4752, "Lightning 37,"],
    "F35.7": [101232, 4032, "Lightning 38,"],
    "F35.7.ground": [105264, 5040, "Lightning 38,"],
    "F35.7.pilot": [110304, 4752, "Lightning 38,"],
    "F35.8": [115056, 4320, "Lightning 39,"],
    "F35.8.ground": [119376, 5328, "Lightning 39,"],
    "F35.8.pilot": [124704, 5040, "Lightning 39,"],
    "F35.9": [129744, 4464, "Lightning 40,"],
    "F35.9.ground": [134208, 5616, "Lightning 40,"],
    "F35.9.pilot": [139824, 5184, "Lightning 40,"],
    "F35.10": [145008, 4032, "Lightning 41,"],
    "F35.10.ground": [149040, 5184, "Lightning 41,"],
    "F35.10.pilot": [154224, 4608, "Lightning 41,"],
    "F35.11": [158832, 4176, "Lightning 42,"],
    "F35.11.ground": [163008, 5184, "Lightning 42,"],
    "F35.11.pilot": [168192, 4608, "Lightning 42,"],
    "F35.12": [172800, 4176, "Lightning 43,"],
    "F35.12.ground": [176976, 5328, "Lightning 43,"],
    "F35.12.pilot": [182304, 4752, "Lightning 43,"],
    "F35.13": [187056, 4176, "Lightning 44,"],
    "F35.13.ground": [191232, 5184, "Lightning 44,"],
    "F35.13.pilot": [196416, 4896, "Lightning 44,"],
    "F35.14": [201312, 4320, "Lightning 45,"],
    "F35.14.ground": [205632, 5472, "Lightning 45,"],
    "F35.14.pilot": [211104, 5328, "Lightning 45,"],
    "F35.15": [216432, 4320, "Lightning 46,"],
    "F35.15.ground": [220752, 5328, "Lightning 46,"],
    "F35.15.pilot": [226080, 5040, "Lightning 46,"],
    "F35.16": [231120, 4608, "Lightning 47,"],
    "F35.16.ground": [235728, 5472, "Lightning 47,"],
    "F35.16.pilot": [241200, 4752, "Lightning 47,"],
    "F35.17": [245952, 4032, "Lightning 48,"],
    "F35.17.ground": [249984, 5184, "Lightning 48,"],
    "F35.17.pilot": [255168, 4752, "Lightning 48,"],
    "F35.18": [259920, 4320, "Lightning 49,"],
    "F35.18.ground": [264240, 5472, "Lightning 49,"],
    "F35.18.pilot": [269712, 5040, "Lightning 49,"],
    "F35.19": [274752, 4752, "Lightning 50,"],
    "F35.19.ground": [279504, 5760, "Lightning 50,"],
    "F35.19.pilot": [285264, 5472, "Lightning 50,"],
    "F35.20": [290736, 4320, "Lightning 51,"],
    "F35.20.ground": [295056, 5184, "Lightning 51,"],
    "F35.20.pilot": [300240, 4608, "Lightning 51,"],
    "F35.21": [304848, 4320, "Lightning 52,"],
    "F35.21.ground": [309168, 5328, "Lightning 52,"],
    "F35.21.pilot": [314496, 4752, "Lightning 52,"],
    "F35.22": [319248, 4464, "Lightning 53,"],
    "F35.22.ground": [323712, 5472, "Lightning 53,"],
    "F35.22.pilot": [329184, 4896, "Lightning 53,"],
    "F35.23": [334080, 4320, "Lightning 54,"],
    "F35.23.ground": [338400, 5328, "Lightning 54,"],
    "F35.23.pilot": [343728, 5184, "Lightning 54,"],
    "F35.ready": [348912, 5040, "ready for departure."],
    "F35.inbound": [353952, 5184, "inbound, full stop."],
    "F35.air": [359136, 4752, "switching departure."],
    "F35.clear": [363888, 7488, "clear of the active, request taxi."],
    "F16": [371376, 3600, "Viper 21,"],
    "F16.ground": [374976, 4752, "Viper 21,"],
    "F16.pilot": [379728, 4032, "Viper 21,"],
    "F16.1": [383760, 3600, "Viper 22,"],
    "F16.1.ground": [387360, 4896, "Viper 22,"],
    "F16.1.pilot": [392256, 3888, "Viper 22,"],
    "F16.2": [396144, 3744, "Viper 23,"],
    "F16.2.ground": [399888, 4752, "Viper 23,"],
    "F16.2.pilot": [404640, 4320, "Viper 23,"],
    "F16.3": [408960, 3888, "Viper 24,"],
    "F16.3.ground": [412848, 5040, "Viper 24,"],
    "F16.3.pilot": [417888, 4320, "Viper 24,"],
    "F16.4": [422208, 3888, "Viper 25,"],
    "F16.4.ground": [426096, 5040, "Viper 25,"],
    "F16.4.pilot": [431136, 4320, "Viper 25,"],
    "F16.5": [435456, 3888, "Viper 26,"],
    "F16.5.ground": [439344, 4752, "Viper 26,"],
    "F16.5.pilot": [444096, 4176, "Viper 26,"],
    "F16.6": [448272, 3888, "Viper 27,"],
    "F16.6.ground": [452160, 5040, "Viper 27,"],
    "F16.6.pilot": [457200, 4464, "Viper 27,"],
    "F16.7": [461664, 3600, "Viper 28,"],
    "F16.7.ground": [465264, 4608, "Viper 28,"],
    "F16.7.pilot": [469872, 3744, "Viper 28,"],
    "F16.8": [473616, 4032, "Viper 29,"],
    "F16.8.ground": [477648, 5040, "Viper 29,"],
    "F16.8.pilot": [482688, 4752, "Viper 29,"],
    "F16.9": [487440, 4176, "Viper 30,"],
    "F16.9.ground": [491616, 5616, "Viper 30,"],
    "F16.9.pilot": [497232, 5040, "Viper 30,"],
    "F16.10": [502272, 3888, "Viper 31,"],
    "F16.10.ground": [506160, 4896, "Viper 31,"],
    "F16.10.pilot": [511056, 4320, "Viper 31,"],
    "F16.11": [515376, 3744, "Viper 32,"],
    "F16.11.ground": [519120, 4896, "Viper 32,"],
    "F16.11.pilot": [524016, 4032, "Viper 32,"],
    "F16.12": [528048, 3888, "Viper 33,"],
    "F16.12.ground": [531936, 5472, "Viper 33,"],
    "F16.12.pilot": [537408, 4320, "Viper 33,"],
    "F16.13": [541728, 4032, "Viper 34,"],
    "F16.13.ground": [545760, 5184, "Viper 34,"],
    "F16.13.pilot": [550944, 4320, "Viper 34,"],
    "F16.14": [555264, 4032, "Viper 35,"],
    "F16.14.ground": [559296, 5328, "Viper 35,"],
    "F16.14.pilot": [564624, 4608, "Viper 35,"],
    "F16.15": [569232, 3744, "Viper 36,"],
    "F16.15.ground": [572976, 5184, "Viper 36,"],
    "F16.15.pilot": [578160, 4608, "Viper 36,"],
    "F16.16": [582768, 4032, "Viper 37,"],
    "F16.16.ground": [586800, 5328, "Viper 37,"],
    "F16.16.pilot": [592128, 4752, "Viper 37,"],
    "F16.17": [596880, 3744, "Viper 38,"],
    "F16.17.ground": [600624, 4896, "Viper 38,"],
    "F16.17.pilot": [605520, 4176, "Viper 38,"],
    "F16.18": [609696, 4032, "Viper 39,"],
    "F16.18.ground": [613728, 5328, "Viper 39,"],
    "F16.18.pilot": [619056, 4752, "Viper 39,"],
    "F16.19": [623808, 4032, "Viper 40,"],
    "F16.19.ground": [627840, 5328, "Viper 40,"],
    "F16.19.pilot": [633168, 4752, "Viper 40,"],
    "F16.20": [637920, 3600, "Viper 41,"],
    "F16.20.ground": [641520, 4896, "Viper 41,"],
    "F16.20.pilot": [646416, 4320, "Viper 41,"],
    "F16.21": [650736, 3888, "Viper 42,"],
    "F16.21.ground": [654624, 5040, "Viper 42,"],
    "F16.21.pilot": [659664, 4032, "Viper 42,"],
    "F16.22": [663696, 3888, "Viper 43,"],
    "F16.22.ground": [667584, 5040, "Viper 43,"],
    "F16.22.pilot": [672624, 4464, "Viper 43,"],
    "F16.23": [677088, 3888, "Viper 44,"],
    "F16.23.ground": [680976, 4896, "Viper 44,"],
    "F16.23.pilot": [685872, 4320, "Viper 44,"],
    "F16.ready": [690192, 4752, "ready for departure."],
    "F16.inbound": [694944, 5184, "inbound, full stop."],
    "F16.air": [700128, 4464, "switching departure."],
    "F16.clear": [704592, 7344, "clear of the active, request taxi."],
    "F22": [711936, 4032, "Raptor 11,"],
    "F22.ground": [715968, 4896, "Raptor 11,"],
    "F22.pilot": [720864, 4032, "Raptor 11,"],
    "F22.1": [724896, 3888, "Raptor 12,"],
    "F22.1.ground": [728784, 4464, "Raptor 12,"],
    "F22.1.pilot": [733248, 4032, "Raptor 12,"],
    "F22.2": [737280, 3744, "Raptor 13,"],
    "F22.2.ground": [741024, 4752, "Raptor 13,"],
    "F22.2.pilot": [745776, 4176, "Raptor 13,"],
    "F22.3": [749952, 4032, "Raptor 14,"],
    "F22.3.ground": [753984, 4752, "Raptor 14,"],
    "F22.3.pilot": [758736, 4176, "Raptor 14,"],
    "F22.4": [762912, 4176, "Raptor 15,"],
    "F22.4.ground": [767088, 5040, "Raptor 15,"],
    "F22.4.pilot": [772128, 4320, "Raptor 15,"],
    "F22.5": [776448, 4032, "Raptor 16,"],
    "F22.5.ground": [780480, 4608, "Raptor 16,"],
    "F22.5.pilot": [785088, 4032, "Raptor 16,"],
    "F22.6": [789120, 4176, "Raptor 17,"],
    "F22.6.ground": [793296, 4896, "Raptor 17,"],
    "F22.6.pilot": [798192, 4320, "Raptor 17,"],
    "F22.7": [802512, 3744, "Raptor 18,"],
    "F22.7.ground": [806256, 4464, "Raptor 18,"],
    "F22.7.pilot": [810720, 3888, "Raptor 18,"],
    "F22.8": [814608, 3888, "Raptor 19,"],
    "F22.8.ground": [818496, 5040, "Raptor 19,"],
    "F22.8.pilot": [823536, 4176, "Raptor 19,"],
    "F22.9": [827712, 4176, "Raptor 20,"],
    "F22.9.ground": [831888, 5040, "Raptor 20,"],
    "F22.9.pilot": [836928, 4464, "Raptor 20,"],
    "F22.10": [841392, 3600, "Raptor 21,"],
    "F22.10.ground": [844992, 4320, "Raptor 21,"],
    "F22.10.pilot": [849312, 3744, "Raptor 21,"],
    "F22.11": [853056, 3744, "Raptor 22,"],
    "F22.11.ground": [856800, 4752, "Raptor 22,"],
    "F22.11.pilot": [861552, 4176, "Raptor 22,"],
    "F22.12": [865728, 3744, "Raptor 23,"],
    "F22.12.ground": [869472, 4752, "Raptor 23,"],
    "F22.12.pilot": [874224, 4176, "Raptor 23,"],
    "F22.13": [878400, 3888, "Raptor 24,"],
    "F22.13.ground": [882288, 4896, "Raptor 24,"],
    "F22.13.pilot": [887184, 4032, "Raptor 24,"],
    "F22.14": [891216, 4176, "Raptor 25,"],
    "F22.14.ground": [895392, 4896, "Raptor 25,"],
    "F22.14.pilot": [900288, 4320, "Raptor 25,"],
    "F22.15": [904608, 3888, "Raptor 26,"],
    "F22.15.ground": [908496, 4608, "Raptor 26,"],
    "F22.15.pilot": [913104, 4032, "Raptor 26,"],
    "F22.16": [917136, 4032, "Raptor 27,"],
    "F22.16.ground": [921168, 4896, "Raptor 27,"],
    "F22.16.pilot": [926064, 4320, "Raptor 27,"],
    "F22.17": [930384, 3600, "Raptor 28,"],
    "F22.17.ground": [933984, 4464, "Raptor 28,"],
    "F22.17.pilot": [938448, 3744, "Raptor 28,"],
    "F22.18": [942192, 3888, "Raptor 29,"],
    "F22.18.ground": [946080, 4752, "Raptor 29,"],
    "F22.18.pilot": [950832, 4176, "Raptor 29,"],
    "F22.19": [955008, 4464, "Raptor 30,"],
    "F22.19.ground": [959472, 5616, "Raptor 30,"],
    "F22.19.pilot": [965088, 4464, "Raptor 30,"],
    "F22.20": [969552, 3744, "Raptor 31,"],
    "F22.20.ground": [973296, 4752, "Raptor 31,"],
    "F22.20.pilot": [978048, 4032, "Raptor 31,"],
    "F22.21": [982080, 3888, "Raptor 32,"],
    "F22.21.ground": [985968, 4752, "Raptor 32,"],
    "F22.21.pilot": [990720, 4176, "Raptor 32,"],
    "F22.22": [994896, 3888, "Raptor 33,"],
    "F22.22.ground": [998784, 5040, "Raptor 33,"],
    "F22.22.pilot": [1003824, 4320, "Raptor 33,"],
    "F22.23": [1008144, 4032, "Raptor 34,"],
    "F22.23.ground": [1012176, 5040, "Raptor 34,"],
    "F22.23.pilot": [1017216, 4176, "Raptor 34,"],
    "F22.ready": [1021392, 4608, "ready for departure."],
    "F22.inbound": [1026e3, 4464, "inbound, full stop."],
    "F22.air": [1030464, 4176, "switching departure."],
    "F22.clear": [1034640, 7056, "clear of the active, request taxi."],
    "KC130": [1041696, 4032, "Raider 62,"],
    "KC130.ground": [1045728, 4608, "Raider 62,"],
    "KC130.pilot": [1050336, 4176, "Raider 62,"],
    "KC130.1": [1054512, 3888, "Raider 63,"],
    "KC130.1.ground": [1058400, 5040, "Raider 63,"],
    "KC130.1.pilot": [1063440, 4176, "Raider 63,"],
    "KC130.2": [1067616, 3888, "Raider 64,"],
    "KC130.2.ground": [1071504, 5040, "Raider 64,"],
    "KC130.2.pilot": [1076544, 4176, "Raider 64,"],
    "KC130.3": [1080720, 4176, "Raider 65,"],
    "KC130.3.ground": [1084896, 5040, "Raider 65,"],
    "KC130.3.pilot": [1089936, 3888, "Raider 65,"],
    "KC130.4": [1093824, 4032, "Raider 66,"],
    "KC130.4.ground": [1097856, 4896, "Raider 66,"],
    "KC130.4.pilot": [1102752, 4032, "Raider 66,"],
    "KC130.5": [1106784, 4176, "Raider 67,"],
    "KC130.5.ground": [1110960, 5184, "Raider 67,"],
    "KC130.5.pilot": [1116144, 4032, "Raider 67,"],
    "KC130.6": [1120176, 3744, "Raider 68,"],
    "KC130.6.ground": [1123920, 5040, "Raider 68,"],
    "KC130.6.pilot": [1128960, 3600, "Raider 68,"],
    "KC130.7": [1132560, 4176, "Raider 69,"],
    "KC130.7.ground": [1136736, 5328, "Raider 69,"],
    "KC130.7.pilot": [1142064, 4176, "Raider 69,"],
    "KC130.8": [1146240, 4464, "Raider 70,"],
    "KC130.8.ground": [1150704, 5616, "Raider 70,"],
    "KC130.8.pilot": [1156320, 4464, "Raider 70,"],
    "KC130.9": [1160784, 4032, "Raider 71,"],
    "KC130.9.ground": [1164816, 5040, "Raider 71,"],
    "KC130.9.pilot": [1169856, 3888, "Raider 71,"],
    "KC130.10": [1173744, 4032, "Raider 72,"],
    "KC130.10.ground": [1177776, 5184, "Raider 72,"],
    "KC130.10.pilot": [1182960, 4320, "Raider 72,"],
    "KC130.11": [1187280, 4176, "Raider 73,"],
    "KC130.11.ground": [1191456, 5328, "Raider 73,"],
    "KC130.11.pilot": [1196784, 4176, "Raider 73,"],
    "KC130.12": [1200960, 4032, "Raider 74,"],
    "KC130.12.ground": [1204992, 5328, "Raider 74,"],
    "KC130.12.pilot": [1210320, 4176, "Raider 74,"],
    "KC130.13": [1214496, 4464, "Raider 75,"],
    "KC130.13.ground": [1218960, 5328, "Raider 75,"],
    "KC130.13.pilot": [1224288, 4032, "Raider 75,"],
    "KC130.14": [1228320, 4320, "Raider 76,"],
    "KC130.14.ground": [1232640, 5328, "Raider 76,"],
    "KC130.14.pilot": [1237968, 4176, "Raider 76,"],
    "KC130.15": [1242144, 4608, "Raider 77,"],
    "KC130.15.ground": [1246752, 5472, "Raider 77,"],
    "KC130.15.pilot": [1252224, 4176, "Raider 77,"],
    "KC130.16": [1256400, 4032, "Raider 78,"],
    "KC130.16.ground": [1260432, 5184, "Raider 78,"],
    "KC130.16.pilot": [1265616, 3744, "Raider 78,"],
    "KC130.17": [1269360, 4176, "Raider 79,"],
    "KC130.17.ground": [1273536, 5616, "Raider 79,"],
    "KC130.17.pilot": [1279152, 4320, "Raider 79,"],
    "KC130.18": [1283472, 4032, "Raider 80,"],
    "KC130.18.ground": [1287504, 5328, "Raider 80,"],
    "KC130.18.pilot": [1292832, 4032, "Raider 80,"],
    "KC130.19": [1296864, 3600, "Raider 81,"],
    "KC130.19.ground": [1300464, 4896, "Raider 81,"],
    "KC130.19.pilot": [1305360, 3600, "Raider 81,"],
    "KC130.20": [1308960, 3744, "Raider 82,"],
    "KC130.20.ground": [1312704, 4752, "Raider 82,"],
    "KC130.20.pilot": [1317456, 3600, "Raider 82,"],
    "KC130.21": [1321056, 3888, "Raider 83,"],
    "KC130.21.ground": [1324944, 5040, "Raider 83,"],
    "KC130.21.pilot": [1329984, 3744, "Raider 83,"],
    "KC130.22": [1333728, 3744, "Raider 84,"],
    "KC130.22.ground": [1337472, 5040, "Raider 84,"],
    "KC130.22.pilot": [1342512, 3744, "Raider 84,"],
    "KC130.23": [1346256, 3888, "Raider 85,"],
    "KC130.23.ground": [1350144, 4896, "Raider 85,"],
    "KC130.23.pilot": [1355040, 3600, "Raider 85,"],
    "KC130.ready": [1358640, 4464, "ready for departure."],
    "KC130.inbound": [1363104, 4176, "inbound, full stop."],
    "KC130.air": [1367280, 3888, "switching departure."],
    "KC130.clear": [1371168, 6624, "clear of the active, request taxi."],
    "E3": [1377792, 4176, "Magic 51,"],
    "E3.ground": [1381968, 4896, "Magic 51,"],
    "E3.pilot": [1386864, 4464, "Magic 51,"],
    "E3.1": [1391328, 4608, "Magic 52,"],
    "E3.1.ground": [1395936, 5184, "Magic 52,"],
    "E3.1.pilot": [1401120, 4752, "Magic 52,"],
    "E3.2": [1405872, 4320, "Magic 53,"],
    "E3.2.ground": [1410192, 5040, "Magic 53,"],
    "E3.2.pilot": [1415232, 4608, "Magic 53,"],
    "E3.3": [1419840, 4464, "Magic 54,"],
    "E3.3.ground": [1424304, 5184, "Magic 54,"],
    "E3.3.pilot": [1429488, 4752, "Magic 54,"],
    "E3.4": [1434240, 4752, "Magic 55,"],
    "E3.4.ground": [1438992, 5472, "Magic 55,"],
    "E3.4.pilot": [1444464, 4896, "Magic 55,"],
    "E3.5": [1449360, 4608, "Magic 56,"],
    "E3.5.ground": [1453968, 5184, "Magic 56,"],
    "E3.5.pilot": [1459152, 4752, "Magic 56,"],
    "E3.6": [1463904, 4608, "Magic 57,"],
    "E3.6.ground": [1468512, 5472, "Magic 57,"],
    "E3.6.pilot": [1473984, 4752, "Magic 57,"],
    "E3.7": [1478736, 4176, "Magic 58,"],
    "E3.7.ground": [1482912, 4752, "Magic 58,"],
    "E3.7.pilot": [1487664, 4320, "Magic 58,"],
    "E3.8": [1491984, 4464, "Magic 59,"],
    "E3.8.ground": [1496448, 5472, "Magic 59,"],
    "E3.8.pilot": [1501920, 4608, "Magic 59,"],
    "E3.9": [1506528, 4608, "Magic 60,"],
    "E3.9.ground": [1511136, 5472, "Magic 60,"],
    "E3.9.pilot": [1516608, 4896, "Magic 60,"],
    "E3.10": [1521504, 4176, "Magic 61,"],
    "E3.10.ground": [1525680, 4896, "Magic 61,"],
    "E3.10.pilot": [1530576, 4608, "Magic 61,"],
    "E3.11": [1535184, 4320, "Magic 62,"],
    "E3.11.ground": [1539504, 4752, "Magic 62,"],
    "E3.11.pilot": [1544256, 4464, "Magic 62,"],
    "E3.12": [1548720, 4320, "Magic 63,"],
    "E3.12.ground": [1553040, 5040, "Magic 63,"],
    "E3.12.pilot": [1558080, 4608, "Magic 63,"],
    "E3.13": [1562688, 4320, "Magic 64,"],
    "E3.13.ground": [1567008, 5040, "Magic 64,"],
    "E3.13.pilot": [1572048, 4608, "Magic 64,"],
    "E3.14": [1576656, 4608, "Magic 65,"],
    "E3.14.ground": [1581264, 5184, "Magic 65,"],
    "E3.14.pilot": [1586448, 4896, "Magic 65,"],
    "E3.15": [1591344, 4464, "Magic 66,"],
    "E3.15.ground": [1595808, 4896, "Magic 66,"],
    "E3.15.pilot": [1600704, 4608, "Magic 66,"],
    "E3.16": [1605312, 4608, "Magic 67,"],
    "E3.16.ground": [1609920, 5184, "Magic 67,"],
    "E3.16.pilot": [1615104, 4752, "Magic 67,"],
    "E3.17": [1619856, 4032, "Magic 68,"],
    "E3.17.ground": [1623888, 4896, "Magic 68,"],
    "E3.17.pilot": [1628784, 4176, "Magic 68,"],
    "E3.18": [1632960, 4608, "Magic 69,"],
    "E3.18.ground": [1637568, 5472, "Magic 69,"],
    "E3.18.pilot": [1643040, 4752, "Magic 69,"],
    "E3.19": [1647792, 4896, "Magic 70,"],
    "E3.19.ground": [1652688, 5760, "Magic 70,"],
    "E3.19.pilot": [1658448, 5040, "Magic 70,"],
    "E3.20": [1663488, 4320, "Magic 71,"],
    "E3.20.ground": [1667808, 5040, "Magic 71,"],
    "E3.20.pilot": [1672848, 4608, "Magic 71,"],
    "E3.21": [1677456, 4464, "Magic 72,"],
    "E3.21.ground": [1681920, 5328, "Magic 72,"],
    "E3.21.pilot": [1687248, 4608, "Magic 72,"],
    "E3.22": [1691856, 4320, "Magic 73,"],
    "E3.22.ground": [1696176, 5472, "Magic 73,"],
    "E3.22.pilot": [1701648, 4608, "Magic 73,"],
    "E3.23": [1706256, 4608, "Magic 74,"],
    "E3.23.ground": [1710864, 5328, "Magic 74,"],
    "E3.23.pilot": [1716192, 4752, "Magic 74,"],
    "E3.ready": [1720944, 4464, "ready for departure."],
    "E3.inbound": [1725408, 4896, "inbound, full stop."],
    "E3.air": [1730304, 4176, "switching departure."],
    "E3.clear": [1734480, 7056, "clear of the active, request taxi."],
    "C17": [1741536, 3600, "Reach 41,"],
    "C17.ground": [1745136, 4464, "Reach 41,"],
    "C17.pilot": [1749600, 4320, "Reach 41,"],
    "C17.1": [1753920, 3744, "Reach 42,"],
    "C17.1.ground": [1757664, 4320, "Reach 42,"],
    "C17.1.pilot": [1761984, 4032, "Reach 42,"],
    "C17.2": [1766016, 3744, "Reach 43,"],
    "C17.2.ground": [1769760, 4608, "Reach 43,"],
    "C17.2.pilot": [1774368, 4464, "Reach 43,"],
    "C17.3": [1778832, 3744, "Reach 44,"],
    "C17.3.ground": [1782576, 4608, "Reach 44,"],
    "C17.3.pilot": [1787184, 4608, "Reach 44,"],
    "C17.4": [1791792, 4032, "Reach 45,"],
    "C17.4.ground": [1795824, 4752, "Reach 45,"],
    "C17.4.pilot": [1800576, 4608, "Reach 45,"],
    "C17.5": [1805184, 4032, "Reach 46,"],
    "C17.5.ground": [1809216, 4464, "Reach 46,"],
    "C17.5.pilot": [1813680, 4032, "Reach 46,"],
    "C17.6": [1817712, 4032, "Reach 47,"],
    "C17.6.ground": [1821744, 4896, "Reach 47,"],
    "C17.6.pilot": [1826640, 4752, "Reach 47,"],
    "C17.7": [1831392, 3744, "Reach 48,"],
    "C17.7.ground": [1835136, 4320, "Reach 48,"],
    "C17.7.pilot": [1839456, 3888, "Reach 48,"],
    "C17.8": [1843344, 3744, "Reach 49,"],
    "C17.8.ground": [1847088, 4752, "Reach 49,"],
    "C17.8.pilot": [1851840, 4608, "Reach 49,"],
    "C17.9": [1856448, 4032, "Reach 50,"],
    "C17.9.ground": [1860480, 5040, "Reach 50,"],
    "C17.9.pilot": [1865520, 4896, "Reach 50,"],
    "C17.10": [1870416, 3600, "Reach 51,"],
    "C17.10.ground": [1874016, 4464, "Reach 51,"],
    "C17.10.pilot": [1878480, 4320, "Reach 51,"],
    "C17.11": [1882800, 4032, "Reach 52,"],
    "C17.11.ground": [1886832, 4752, "Reach 52,"],
    "C17.11.pilot": [1891584, 4608, "Reach 52,"],
    "C17.12": [1896192, 3888, "Reach 53,"],
    "C17.12.ground": [1900080, 4608, "Reach 53,"],
    "C17.12.pilot": [1904688, 4752, "Reach 53,"],
    "C17.13": [1909440, 3888, "Reach 54,"],
    "C17.13.ground": [1913328, 4608, "Reach 54,"],
    "C17.13.pilot": [1917936, 4608, "Reach 54,"],
    "C17.14": [1922544, 4032, "Reach 55,"],
    "C17.14.ground": [1926576, 4896, "Reach 55,"],
    "C17.14.pilot": [1931472, 4752, "Reach 55,"],
    "C17.15": [1936224, 4032, "Reach 56,"],
    "C17.15.ground": [1940256, 4608, "Reach 56,"],
    "C17.15.pilot": [1944864, 4608, "Reach 56,"],
    "C17.16": [1949472, 4176, "Reach 57,"],
    "C17.16.ground": [1953648, 5040, "Reach 57,"],
    "C17.16.pilot": [1958688, 4896, "Reach 57,"],
    "C17.17": [1963584, 3744, "Reach 58,"],
    "C17.17.ground": [1967328, 4320, "Reach 58,"],
    "C17.17.pilot": [1971648, 4032, "Reach 58,"],
    "C17.18": [1975680, 3888, "Reach 59,"],
    "C17.18.ground": [1979568, 4896, "Reach 59,"],
    "C17.18.pilot": [1984464, 4752, "Reach 59,"],
    "C17.19": [1989216, 4032, "Reach 60,"],
    "C17.19.ground": [1993248, 4896, "Reach 60,"],
    "C17.19.pilot": [1998144, 4752, "Reach 60,"],
    "C17.20": [2002896, 3744, "Reach 61,"],
    "C17.20.ground": [2006640, 4464, "Reach 61,"],
    "C17.20.pilot": [2011104, 4176, "Reach 61,"],
    "C17.21": [2015280, 3744, "Reach 62,"],
    "C17.21.ground": [2019024, 4320, "Reach 62,"],
    "C17.21.pilot": [2023344, 4176, "Reach 62,"],
    "C17.22": [2027520, 3888, "Reach 63,"],
    "C17.22.ground": [2031408, 4608, "Reach 63,"],
    "C17.22.pilot": [2036016, 4608, "Reach 63,"],
    "C17.23": [2040624, 3888, "Reach 64,"],
    "C17.23.ground": [2044512, 4464, "Reach 64,"],
    "C17.23.pilot": [2048976, 4608, "Reach 64,"],
    "C17.ready": [2053584, 5184, "ready for departure."],
    "C17.inbound": [2058768, 5184, "inbound, full stop."],
    "C17.air": [2063952, 4752, "switching departure."],
    "C17.clear": [2068704, 7920, "clear of the active, request taxi."],
    "MQ9-1": [2076624, 4032, "Reaper 01,"],
    "MQ9-1.ground": [2080656, 5040, "Reaper 01,"],
    "MQ9-1.pilot": [2085696, 5472, "Reaper 01,"],
    "MQ9-1.ready": [2091168, 5472, "ready for departure."],
    "MQ9-1.inbound": [2096640, 5904, "inbound, full stop."],
    "MQ9-1.air": [2102544, 5184, "switching departure."],
    "MQ9-1.clear": [2107728, 8208, "clear of the active, request taxi."],
    "MQ9-1.holding": [2115936, 4752, "holding short."],
    "MQ9-2": [2120688, 4176, "Reaper 02,"],
    "MQ9-2.ground": [2124864, 4896, "Reaper 02,"],
    "MQ9-2.pilot": [2129760, 5184, "Reaper 02,"],
    "MQ9-2.ready": [2134944, 5472, "ready for departure."],
    "MQ9-2.inbound": [2140416, 5760, "inbound, full stop."],
    "MQ9-2.air": [2146176, 5184, "switching departure."],
    "MQ9-2.clear": [2151360, 7920, "clear of the active, request taxi."],
    "MQ9-2.holding": [2159280, 4608, "holding short."],
    "MQ9-3": [2163888, 4320, "Reaper 03,"],
    "MQ9-3.ground": [2168208, 5040, "Reaper 03,"],
    "MQ9-3.pilot": [2173248, 5616, "Reaper 03,"],
    "MQ9-3.ready": [2178864, 5472, "ready for departure."],
    "MQ9-3.inbound": [2184336, 5904, "inbound, full stop."],
    "MQ9-3.air": [2190240, 5184, "switching departure."],
    "MQ9-3.clear": [2195424, 8208, "clear of the active, request taxi."],
    "MQ9-3.holding": [2203632, 4752, "holding short."],
    "MQ4C-1": [2208384, 4752, "Triton 01,"],
    "MQ4C-1.ground": [2213136, 5328, "Triton 01,"],
    "MQ4C-1.pilot": [2218464, 4752, "Triton 01,"],
    "MQ4C-1.ready": [2223216, 4608, "ready for departure."],
    "MQ4C-1.inbound": [2227824, 4464, "inbound, full stop."],
    "MQ4C-1.air": [2232288, 4176, "switching departure."],
    "MQ4C-1.clear": [2236464, 7056, "clear of the active, request taxi."],
    "MQ4C-1.holding": [2243520, 3600, "holding short."],
    "RQ4-1": [2247120, 3456, "Hawk 01,"],
    "RQ4-1.ground": [2250576, 4608, "Hawk 01,"],
    "RQ4-1.pilot": [2255184, 4320, "Hawk 01,"],
    "RQ4-1.ready": [2259504, 5040, "ready for departure."],
    "RQ4-1.inbound": [2264544, 5184, "inbound, full stop."],
    "RQ4-1.air": [2269728, 4752, "switching departure."],
    "RQ4-1.clear": [2274480, 7488, "clear of the active, request taxi."],
    "RQ4-1.holding": [2281968, 3888, "holding short."],
    "RQ170-1": [2285856, 4320, "Sentinel 01,"],
    "RQ170-1.ground": [2290176, 5472, "Sentinel 01,"],
    "RQ170-1.pilot": [2295648, 5328, "Sentinel 01,"],
    "RQ170-1.ready": [2300976, 4752, "ready for departure."],
    "RQ170-1.inbound": [2305728, 5184, "inbound, full stop."],
    "RQ170-1.air": [2310912, 4464, "switching departure."],
    "RQ170-1.clear": [2315376, 7344, "clear of the active, request taxi."],
    "RQ170-1.holding": [2322720, 3744, "holding short."],
    "RQ180-1": [2326464, 4032, "Ghost 01,"],
    "RQ180-1.ground": [2330496, 5040, "Ghost 01,"],
    "RQ180-1.pilot": [2335536, 4032, "Ghost 01,"],
    "RQ180-1.ready": [2339568, 4464, "ready for departure."],
    "RQ180-1.inbound": [2344032, 4176, "inbound, full stop."],
    "RQ180-1.air": [2348208, 3888, "switching departure."],
    "RQ180-1.clear": [2352096, 6624, "clear of the active, request taxi."],
    "RQ180-1.holding": [2358720, 3456, "holding short."],
    "BASA.check": [2362176, 7200, "Basa ground, radio check."],
    "BASA.tower": [2369376, 7056, "Basa tower, loud and clear."],
    "03.go": [2376432, 11952, "Basa tower, runway 03, cleared for takeoff."],
    "03.land": [2388384, 11376, "Basa tower, runway 03, cleared to land."],
    "03.depart": [2399760, 8928, "Runway 03, cleared for takeoff."],
    "03.arrive": [2408688, 8352, "Runway 03, cleared to land."],
    "03.wait": [2417040, 11952, "Hold short of runway 03, traffic on the runway."],
    "03.line": [2428992, 8640, "Runway 03, line up and wait."],
    "21.go": [2437632, 10800, "Basa tower, runway 21, cleared for takeoff."],
    "21.land": [2448432, 10080, "Basa tower, runway 21, cleared to land."],
    "21.depart": [2458512, 8208, "Runway 21, cleared for takeoff."],
    "21.arrive": [2466720, 7200, "Runway 21, cleared to land."],
    "21.wait": [2473920, 10944, "Hold short of runway 21, traffic on the runway."],
    "21.line": [2484864, 7488, "Runway 21, line up and wait."],
    "BAUTISTA.check": [2492352, 7632, "Bautista ground, radio check."],
    "BAUTISTA.tower": [2499984, 7344, "Bautista tower, loud and clear."],
    "09.go": [2507328, 12240, "Bautista tower, runway 09, cleared for takeoff."],
    "09.land": [2519568, 11520, "Bautista tower, runway 09, cleared to land."],
    "09.depart": [2531088, 8928, "Runway 09, cleared for takeoff."],
    "09.arrive": [2540016, 8064, "Runway 09, cleared to land."],
    "09.wait": [2548080, 11952, "Hold short of runway 09, traffic on the runway."],
    "09.line": [2560032, 8784, "Runway 09, line up and wait."],
    "27.go": [2568816, 11808, "Bautista tower, runway 27, cleared for takeoff."],
    "27.land": [2580624, 10800, "Bautista tower, runway 27, cleared to land."],
    "27.depart": [2591424, 8496, "Runway 27, cleared for takeoff."],
    "27.arrive": [2599920, 7776, "Runway 27, cleared to land."],
    "27.wait": [2607696, 11232, "Hold short of runway 27, traffic on the runway."],
    "27.line": [2618928, 8064, "Runway 27, line up and wait."],
    "ANDERSEN.check": [2626992, 7632, "Andersen ground, radio check."],
    "ANDERSEN.tower": [2634624, 7776, "Andersen tower, loud and clear."],
    "06R.go": [2642400, 14400, "Andersen tower, runway 06R, cleared for takeoff."],
    "06R.land": [2656800, 13248, "Andersen tower, runway 06R, cleared to land."],
    "06R.depart": [2670048, 10224, "Runway 06R, cleared for takeoff."],
    "06R.arrive": [2680272, 9504, "Runway 06R, cleared to land."],
    "06R.wait": [2689776, 13104, "Hold short of runway 06R, traffic on the runway."],
    "06R.line": [2702880, 9792, "Runway 06R, line up and wait."],
    "24L.go": [2712672, 12528, "Andersen tower, runway 24L, cleared for takeoff."],
    "24L.land": [2725200, 11808, "Andersen tower, runway 24L, cleared to land."],
    "24L.depart": [2737008, 8928, "Runway 24L, cleared for takeoff."],
    "24L.arrive": [2745936, 8064, "Runway 24L, cleared to land."],
    "24L.wait": [2754e3, 12096, "Hold short of runway 24L, traffic on the runway."],
    "24L.line": [2766096, 8496, "Runway 24L, line up and wait."],
    "hold": [2774592, 10368, "Hold short, expect a short delay for traffic."],
    "contact": [2784960, 6624, "Contact departure, good day."],
    "continue": [2791584, 11808, "Continue approach, expect landing clearance on final."],
    "vacate": [2803392, 11232, "Turn off when able, contact ground off the runway."],
    "departure": [2814624, 4320, "Contact departure."],
    "approach": [2818944, 4032, "Continue approach."],
    "exit": [2822976, 8928, "Exit when able, then contact ground."],
    "taxi": [2831904, 4896, "Taxi to parking."],
    "monitor": [2836800, 7200, "Monitor tower at the hold line."],
    "J20.warning": [2844e3, 18576, "前方无人机，你正在进入限制空域。立即转向，离开该空域！"]
  };

  // airfield-radio.js
  function onChannel(f, bases) {
    if (!f?.drawn || !bases?.[f.base] || f.phase === "lost" || f.agl > 2400 || km(f, drawnBase(f.base)) > 22) return false;
    if (f.phase === "climb") return f.t < f.movement?.lift + 34;
    return f.ground || f.phase === "descent" || f.phase === "final";
  }
  function atField(world2, sim, source2, t) {
    const flight = flightAt(world2, sim, source2, t);
    if (!onChannel(flight, world2.bases)) return null;
    const base = flight.base;
    return { flight, view: {
      traffic: trafficAt(world2, sim, t, base),
      blue: blueNear(world2, sim, t, /* @__PURE__ */ new Set([base]), 22)
    } };
  }
  function transmissions(sight2, bases, t = sight2?.flight?.t) {
    const f = sight2?.flight, base = f?.base;
    if (!onChannel(f, bases)) return [];
    const runway = fieldOf(base)?.runways[0];
    const visitors2 = (sight2.view?.traffic || []).filter((a) => a.base === base);
    const local2 = (sight2.view?.blue || []).filter((a) => a.id !== f.id && a.base === base && onChannel(a, bases));
    const aircraft = [f, ...local2, ...visitors2];
    const onRunway = (a) => ["lineup", "roll", "rollout"].includes(a.phase) || runway && a.ground && a.phase.startsWith("taxi") && Math.abs(a.v - runway.v) <= runway.width / 2 + 15;
    const calls = [];
    for (const a of aircraft) {
      const m = a.movement;
      if (!m) continue;
      const id = a.radioId || a.id, crew = a.radioId ? a.type : a.id, rw = a.runway;
      const movement = [base, a.id, m.release ?? m.roll ?? m.down].join("/");
      const key = (event) => movement + "/" + event;
      const alternate = a.sequence % 2 === 1;
      const add = (event, channel, from2, until, priority, parts, replyTo) => {
        if (!(t >= from2 && t < until) || !parts.every((k) => Object.hasOwn(lines, k))) return;
        calls.push({
          base,
          key: key(event),
          channel,
          parts,
          until,
          priority,
          replyTo: replyTo && key(replyTo),
          text: parts.map((k) => lines[k][2]).join(" ")
        });
      };
      const tower = (event, from2, until, word, replyTo) => add(event, "Tower", from2, until, replyTo ? 1 : 0, [id, word], replyTo);
      const pilot = (event, from2, until, replyTo) => add(event, "Pilot", from2, until, replyTo ? 1 : 2, [id + ".pilot", crew + "." + event], replyTo);
      const ground2 = (event, from2, until, replyTo) => add(event, "Ground", from2, until, 3, [id + ".ground", event], replyTo);
      if (a.phase === "hold" && m.queued != null) {
        const traffic = aircraft.some((other) => other !== a && other.runway === rw && onRunway(other));
        tower("hold", m.queued, Math.min(m.release, m.queued + 12), traffic ? rw + ".wait" : "hold");
        pilot("holding", m.queued, Math.min(m.release, m.queued + 18), "hold");
      } else if (["taxi", "lineup", "roll"].includes(a.phase) && m.roll != null) {
        if (a.phase === "taxi") {
          if (a.radioId) {
            ground2("monitor", m.taxi, Math.min(m.taxi + 12, m.roll - 11));
            pilot("ready", m.roll - 17, m.roll - 6);
          } else {
            tower("line", m.taxi, Math.min(m.roll - 7, m.taxi + 12), rw + ".line");
          }
        }
        tower("go", m.roll - 5, m.roll + 8, rw + (alternate ? ".depart" : ".go"));
      } else if (a.phase === "climb") {
        tower("contact", m.lift + 3, m.lift + 26, alternate ? "departure" : "contact");
        pilot("air", m.lift + 3, m.lift + 34, "contact");
      } else if (a.phase === "descent" || a.phase === "final") {
        if (a.agl > 300) {
          const from2 = a.radioId ? m.approach : Math.max(m.approach, m.down - 240);
          pilot("inbound", from2, Math.min(from2 + 30, m.down - 78));
          tower("continue", from2, Math.min(from2 + 40, m.down - 72), alternate ? "approach" : "continue", "inbound");
        } else if (a.phase === "final") {
          tower("land", m.down - 72, m.down - 22, rw + (alternate ? ".arrive" : ".land"));
        }
      } else if (a.phase === "rollout") {
        tower("vacate", m.exit - 18, m.exit, alternate ? "exit" : "vacate");
      } else if (a.phase === "taxi-in" && !onRunway(a)) {
        pilot("clear", m.exit, m.exit + 40);
        ground2("taxi", m.exit, m.exit + 50, "clear");
      }
    }
    return calls.sort((a, b) => a.priority - b.priority || a.until - b.until);
  }
  function radioSession(world2, game2) {
    const heard = /* @__PURE__ */ new Set();
    let current, next = 0, previous, station, tuned, warningUntil = 0;
    const silence = () => {
      current = null;
      next = warningUntil = 0;
    };
    function reset() {
      silence();
      previous = station = tuned = null;
    }
    const seconds = (parts) => 0.15 + parts.reduce((sum, k) => sum + lines[k][1] / 4e3, 0);
    function say(key, parts, caption, wall2) {
      heard.add(key);
      current = key;
      const duration = seconds(parts);
      next = wall2 + duration + 1.35;
      return { call: { key, caption, duration, parts: parts.map((k) => lines[k].slice(0, 2)) } };
    }
    return ({ asset, field, wall: wall2, rate: rate2, stop }, t) => {
      if (stop || !Number.isFinite(wall2) || !(rate2 > 0)) {
        reset();
        return { stop: true };
      }
      const result = {};
      if (tuned !== asset || t < previous || t - previous > Math.max(12, rate2 * 2)) {
        reset();
        result.stop = true;
      }
      previous = t;
      tuned = asset;
      const challenge = game2.log.intercepts?.findLast((c) => c.asset === asset && c.t <= t && t < c.lossAt && !c.choice);
      if (challenge) {
        const key = ["warning", asset, challenge.t, challenge.patrol].join("/");
        if (!heard.has(key)) {
          warningUntil = wall2 + 6;
          return say(key, ["J20.warning"], "", wall2);
        }
      }
      if (wall2 < warningUntil) return {};
      const source2 = field && world2.assets.find((a) => a.id === asset);
      const sight2 = source2 && atField(world2, game2.sim, source2, t);
      if (!sight2) {
        reset();
        return { stop: true };
      }
      if (station !== sight2.flight.base) {
        silence();
        station = sight2.flight.base;
        result.stop = true;
      }
      const calls = transmissions(sight2, world2.bases, t);
      if (current && !calls.some((c) => c.key === current)) {
        silence();
        result.stop = true;
      }
      if (wall2 < next) return result;
      const call = calls.find((c) => !heard.has(c.key) && (!c.replyTo || heard.has(c.replyTo)) && t + seconds(c.parts) * rate2 < c.until);
      return call ? say(call.key, call.parts, call.channel + "  /  " + call.text, wall2) : result;
    };
  }

  // field-sound.js
  var fighterPitch = { F35: 1, F16: 1.1, F22: 0.94 };
  function departureSound(sight2) {
    const listener = sight2?.flight;
    if (!listener?.drawn || listener.agl > 2400 || listener.phase === "lost") return null;
    let loudest = null;
    for (const jet of sight2.view?.traffic || []) {
      if (jet.base !== listener.base || !Object.hasOwn(fighterPitch, jet.type)) continue;
      if (jet.phase !== "lineup" && jet.phase !== "roll" && jet.phase !== "climb") continue;
      const distance2 = Math.hypot(1e3 * km(listener, jet), (jet.agl || 0) - listener.agl);
      const power = jet.phase === "lineup" ? 0.18 : jet.phase === "roll" ? 0.45 + 0.55 * Math.min(1, jet.speed / 52) : 1;
      const level = power * Math.max(0, 1 - distance2 / 7200) / Math.hypot(1, distance2 / 1150);
      if (!level || level <= (loudest?.level || 0)) continue;
      const angle = bearing(listener, jet);
      const approach = -Math.cos((jet.heading - angle) * Math.PI / 180) * jet.speed;
      const doppler = Math.max(0.7, Math.min(1.4, 343 / (343 - approach)));
      loudest = {
        level,
        pan: 0.66 * Math.sin((angle - listener.heading) * Math.PI / 180),
        pitch: fighterPitch[jet.type] * (0.78 + 0.22 * power) * doppler,
        cutoff: 165 + 820 * power / (1 + distance2 / 1300)
      };
    }
    return loudest;
  }
  function fieldSound(world2, game2, t, req) {
    const source2 = world2.assets.find((a) => a.id === req.asset);
    if (!source2 || !isAircraft(source2)) return {};
    const sight2 = req.field ? atField(world2, game2.sim, source2, t) : null;
    const pass = req.jets ? departureSound(sight2) : null;
    if (!req.weather || isRadar(req.mode)) return { pass };
    const point = req.field ? sight2?.flight : req;
    if (!Number.isFinite(point?.lat) || !Number.isFinite(point?.lon)) return { pass };
    const { wind, rain, thunder } = conditions2(world2, point, t, req.cover);
    return { pass, wind: wind.speed, rain, thunder };
  }

  // src/sensor-horizon.js
  var EARTH2 = 63710088e-1;
  var RAD10 = Math.PI / 180;
  var REACH = 15e4;
  var LIMITS = { up: 14, down: -89.5, wide: 42 };
  function groundRange(alt, pitch) {
    const r = EARTH2 + alt, p = pitch * RAD10, miss = r * Math.cos(p);
    if (p >= 0 || miss >= EARTH2) return Infinity;
    const t = -r * Math.sin(p) - Math.sqrt(EARTH2 * EARTH2 - miss * miss);
    return EARTH2 * Math.atan2(t * Math.cos(p), r + t * Math.sin(p));
  }
  var horizonDip = (alt) => Math.acos(EARTH2 / (EARTH2 + alt)) / RAD10;
  function anchorOf(free) {
    return toGeoAlong(free, free.yaw, Math.min(reachFrom(free.alt), groundRange(free.alt, free.pitch)));
  }
  var reachFrom = (alt) => Math.min(REACH, 400 + 0.6 * Math.sqrt(2 * EARTH2 * Math.max(0, alt)));
  function toGeoAlong(place2, bearing2, metres) {
    return toGeo(place2, Math.sin(bearing2 * RAD10) * metres, -Math.cos(bearing2 * RAD10) * metres);
  }
  var drop = (metres) => metres * metres / (2 * EARTH2);

  // visitors.js
  var lanes = {
    BASA: [
      [[38, 0], [34, -253], [44, -282], [80, -306], [101, -311], [948, -311], [1654, -307], [1820, -311], [1850, -334], [1887, -334]],
      [[2562, 0], [2559, -253], [2543, -286], [2513, -311], [2061, -311], [1960, -311], [1924, -334], [1887, -334]]
    ],
    BAUTISTA: [
      [[20, 0], [-17, -26], [-18, -149], [7, -178], [586, -180], [586, -22], [618, 0], [867, 0], [969, 98], [1050, 100], [1082, 100]],
      [[2553, 0], [2560, -38], [2530, -56], [2453, -54], [2347, 0], [1207, 0], [1121, 89], [1100, 100], [1082, 100]]
    ],
    ANDERSEN: [
      [[-150, 0], [-152, 143], [-117, 214], [-31, 265], [4, 276], [570, 277], [621, 337], [703, 337]],
      [[3532, 0], [3531, 211], [3509, 256], [3444, 276], [2139, 274], [1547, 274], [842, 276], [785, 337], [703, 337]]
    ]
  };
  var alertLanes = {
    BASA: [
      [...lanes.BASA[0].slice(0, 4), [307, -311], [365, -359]],
      [...lanes.BASA[1].slice(0, 4), [2340, -311], [2295, -359]]
    ],
    BAUTISTA: [
      [...lanes.BAUTISTA[0].slice(0, 4), [429, -178], [470, -214]],
      [...lanes.BAUTISTA[1].slice(0, 5), [1470, 0], [1380, -86], [1346, -104], [1250, -104], [1244, -146]]
    ],
    ANDERSEN: [
      [...lanes.ANDERSEN[0].slice(0, 5), [123, 277], [163, 342]],
      [...lanes.ANDERSEN[1].slice(0, 4), [3058, 275], [2998, 344]]
    ]
  };
  function taxiPath2(points) {
    const curve = [points[0]];
    for (let i = 1; i < points.length - 1; i++) {
      const [u, v] = points[i];
      const tangent = ([x, y]) => {
        const gain = Math.min(0.46, 30 / Math.hypot(x - u, y - v));
        return [(x - u) * gain, (y - v) * gain];
      };
      const [a, b] = tangent(points[i - 1]), [c, d] = tangent(points[i + 1]);
      for (let j = 0; j <= 12; j++) {
        const p = (1 - j / 12) ** 2, q = (j / 12) ** 2;
        curve.push([u + p * a + q * c, v + p * b + q * d]);
      }
    }
    return pathOf([...curve, points.at(-1)]);
  }
  var routes = /* @__PURE__ */ new Map();
  function route(field, low, arriving, alert) {
    const key = [field.id, low, arriving, alert].join("/");
    if (routes.has(key)) return routes.get(key);
    const runway = field.runways[0], edge = low ? 0 : -1;
    const link = field.links.at(edge) - runway.a, throat = field.throats.at(edge) - runway.a;
    const taxi2 = field.taxiway - runway.v, lane = field.lane - runway.v;
    const end = [link + (low ? 1 : -1) * (arriving ? 125 : 75), 0];
    const original = [end, [link, 0], [link, taxi2], [throat, taxi2], [throat, lane]];
    if (!alert) original.push([(field.throats[0] + field.throats.at(-1)) / 2 - runway.a, lane]);
    const points = (alert ? alertLanes : lanes)[field.id][low ? 0 : 1];
    const native = taxiPath2([end, ...points]);
    const result = { native, entry: end[0] + runway.a, length: taxiPath2(original).length };
    routes.set(key, result);
    return result;
  }
  function ground(field, a, t) {
    const arriving = a.phase === "taxi-in", low = a.runway === field.runways[0].low !== arriving;
    const { native, length } = route(field, low, arriving, a.id.startsWith("RESPONSE-"));
    const seconds = arriving ? t - a.movement.exit : a.movement.roll - 2 - t;
    const d = a.phase === "parked" ? length : a.speed < 11 && (arriving || seconds > 12) ? length - 6 * a.speed ** 2 / 11 : arriving ? 11 * seconds : seconds < 12 ? 11 * seconds ** 2 / 24 : 11 * (seconds - 6);
    const distance2 = native.length * Math.min(1, Math.max(0, d / length));
    const pose2 = native.pose(distance2, 12);
    return {
      x: pose2.x,
      y: pose2.z,
      yaw: pose2.way * 180 / Math.PI + (arriving ? 0 : 180),
      wheelTravel: (arriving ? -1 : 1) * (native.length - distance2)
    };
  }
  function runwayPose(field, a, t) {
    const runway = field.runways[0], first2 = a.runway === runway.low, dir = first2 ? 1 : -1;
    const inbound = a.movement.down != null;
    const { native, entry } = route(field, first2 !== inbound, inbound, a.id.startsWith("RESPONSE-"));
    const touch = (first2 ? runway.a : runway.b) + dir * AIM_POINT;
    let travel2 = dir * ((a.phase === "final" ? touch : a.u) - entry);
    if (a.phase === "climb") {
      const elapsed = t - a.movement.lift, brake = Math.min(3, elapsed);
      const liftSpeed = a.speed / (1 + 0.85 * Math.min(1, elapsed / 50));
      travel2 = liftSpeed * ((a.movement.lift - a.movement.roll) / 2 + brake * (1 - brake / 6));
    }
    return {
      x: a.u - runway.a,
      y: a.v - runway.v,
      yaw: a.heading - field.bearing,
      wheelTravel: travel2 + (inbound ? -native.length : native.length)
    };
  }
  function lightOffset(id) {
    let value = 0;
    for (let i = 0; i < id.length; i++) value = Math.imul(value ^ id.charCodeAt(i), 16777619);
    return (value >>> 0) % 1200 / 1e3;
  }
  function visitors(world2, sim, t, base) {
    const field = fieldOf(base);
    if (!field || !lanes[field.id]) return [];
    return trafficAt(world2, sim, t, field.id).map((a) => {
      const { id, type, pitch, bank, gear, phase, agl, speed } = a;
      const pose2 = ["taxi", "taxi-in", "parked"].includes(phase) ? ground(field, a, t) : runwayPose(field, a, t);
      return { id, type, phase, ...pose2, pitch, bank, gear, agl, speed, offset: lightOffset(id) };
    });
  }

  // flyby.js
  function flyby(air, view, ref, t, sim) {
    if (!view.free || view.orbital || view.mode === "SAR" || view.mode === "ISAR") return [];
    const { free, own } = view;
    const pass = own && sim?.intercepts?.findLast((c) => c.asset === own && t >= c.t && t < c.t + 70);
    if (pass) {
      const others = air.filter((a) => a.id !== pass.patrol && a.id !== pass.patrol + "-2");
      air = [...others, ...flybyPair(pass, free, view.heading ?? free.yaw, t)];
    }
    return air.map((a) => {
      const { x, z } = toLocal(ref, a);
      return {
        id: a.id,
        type: a.type,
        x,
        z,
        height: a.alt * 1e3 - drop(Math.hypot(x, z)),
        heading: a.heading,
        pitch: a.pitch ?? 0,
        bank: a.bank ?? 0,
        offset: lightOffset(a.id)
      };
    });
  }
  function fieldFlyby(sim, t, source2, flight) {
    const field = fieldOf(source2.home);
    if (!field || !sim?.redWatch || !Number.isFinite(flight?.lat) || !Number.isFinite(flight.lon)) return [];
    const spec = airframeOf(source2), heading = flight.heading ?? field.bearing;
    const agl = Math.max(spec.eye, (flight.agl ?? 0) + spec.eye);
    const level = (flight.alt ?? field.surface / 1e3) * 1e3;
    const high = level + spec.eye + spec.nose * Math.sin((flight.pitch ?? 0) * Math.PI / 180);
    const eye = destination(flight, heading, spec.nose / 1e3);
    const up = Math.min(1, Math.max(0, (flight.agl ?? 0) / 120));
    const pitch = -1.2 + (1.2 - horizonDip(Math.max(1, level)) - 26 * 9 / 64) * up * up * (3 - 2 * up);
    const cap = agl < 5e3 ? Math.max(800, 30 * agl) : REACH;
    const out = Math.max(40, Math.min(cap, REACH, groundRange(agl, pitch)));
    const home = drawnBase(source2.home), at = destination(eye, heading, out / 1e3);
    const a = toLocal(at, eye), o = toLocal(at, home);
    const blend = Math.min(1, Math.max(0, (5e3 - (flight.agl ?? 0)) / 3e3)) * (flight.blend ?? 1);
    const alt = high + blend * (drop(Math.hypot(a.x, a.z)) - drop(Math.hypot(o.x, o.z)));
    const view = { free: { ...eye, alt, yaw: heading }, own: source2.id, heading, at };
    const air = nearbyRed(sim, view, t).redAir || [];
    const rw = field.runways[0];
    return flyby(air, view, home, t, sim).map((a2) => {
      const [u, v] = toField(field, [a2.x, a2.z]);
      return { ...a2, x: v - rw.v, z: rw.a - u, height: a2.height - field.surface, heading: a2.heading - field.bearing };
    });
  }

  // field-blue.js
  function progress(points, u, v) {
    let best = Infinity, along2 = 0, total = 0;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], dx = points[i][0] - x, dy = points[i][1] - y;
      const d = Math.hypot(dx, dy);
      if (d < 1e-6) continue;
      const f = Math.max(0, Math.min(1, ((u - x) * dx + (v - y) * dy) / (d * d)));
      const error = Math.hypot(x + dx * f - u, y + dy * f - v);
      if (error < best) {
        best = error;
        along2 = total + d * f;
      }
      total += d;
    }
    return total ? along2 / total : 0;
  }
  var basaLinks = [
    [[98, -311], [80, -306], [60, -295], [46, -282], [37, -268], [34, -253]],
    [[2474, -312], [2513, -311], [2531, -298], [2543, -286], [2552, -273], [2559, -253]]
  ];
  function withRunway(world2, asset, field, f) {
    if (f.runway || f.phase !== "taxi-in") return f;
    const wind = world2.weather?.flow ? steeringWind(world2.weather, asset.home.lat) : null;
    return { ...f, runway: runwayInUse(field, wind).name };
  }
  function atDistance(f, old, points) {
    const route2 = taxiPath2(points), d = progress(old, f.u, f.v) * route2.length;
    const span2 = f.phase === "taxi-in" ? Math.min(18, 4 + 2 * d) : 18;
    const p = route2.pose(d, span2);
    return { x: p.x, y: p.z, yaw: p.way * 180 / Math.PI };
  }
  function arrival(f, field, stand, dir) {
    const rw = field.runways[0], abort = f.movement.approach == null, air = AIRFRAMES[f.type];
    const touch = abort ? wayOn(field, bayOf(field, dir, stand.index), dir).start : (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT;
    const stop = abort ? field.links[dir > 0 ? 1 : field.links.length - 2] - dir * 65 : touch + dir * (air.over ** 2 - FLIGHT.taxi ** 2) / (2 * air.brake);
    const old = wayIn(field, stand, dir, touch, stop).points;
    old[0] = [stop, rw.v];
    return { old, start: stop - rw.a, abort, touch, stop };
  }
  function returnToStand(field, index, points) {
    const basa = field.id === "BASA", lane = basa ? -311 : 276;
    const sx = basa ? [230, 283, 449][index] : 405 + 61 * index, sy = basa ? -366 : 350;
    const side2 = points.at(-1)[0] < sx ? -1 : 1, back = sy + field.side * 34;
    points.push([sx + side2 * 29, lane], [sx + side2 * 29, back], [sx, back], [sx, sy]);
  }
  function peerGroundPose(f, field, stand) {
    const rw = field.runways[0], basa = field.id === "BASA", i = stand.index;
    const dir = f.runway === rw.low ? 1 : -1, low = dir > 0;
    const bay = bayOf(field, dir, i), [sx, sy] = basa ? [[230, 283, 449][i], -366] : [405 + 61 * i, 350];
    const bx = basa ? low ? 87 + 26 * i : 2513 - 26 * i : low ? 217 + 62 * i : 3405 - 62 * i;
    const by = basa ? -123.5 : 343, lane = basa ? -311 : 276;
    const pose2 = ([x, y], yaw) => ({ x, y, yaw });
    if (f.phase === "hold") return pose2([bx, by], bay.heading - field.bearing);
    if (f.phase !== "taxi" && f.phase !== "taxi-in") return pose2([sx, sy], -90 * field.side);
    const head = [bx, by], tail = [sx, sy], link = low ? 38 : 2562;
    const bend = basaLinks[low ? 0 : 1], slant = i === 2 ? 36 : 39;
    const outer = !basa && !low && i === 0;
    const enter = basa ? [head, [bx - dir * slant, by + slant], [link, by + slant]] : outer ? [head, [3426, 322], [3435, 301]] : [head, [bx - dir * 65, lane]];
    let old, points;
    if (f.phase === "taxi" && f.movement?.roll != null) {
      const way2 = wayOn(field, bay, dir);
      old = way2.points;
      points = basa ? [...enter, [link, 0]] : low ? [...enter, [4, 276], [-30, 265], [-62, 253], [-89, 238], [-117, 214], [-151, 143], [-150, 0]] : [...enter, [3444, 276], [3486, 272], [3509, 256], [3531, 211], [3532, 0]];
      points.push([way2.start - rw.a, 0]);
    } else if (f.phase === "taxi") {
      old = wayToPad(field, stand, bay, dir).points;
      if (basa) {
        const turn5 = i === 2 ? 7 : 20, entry = bx + dir * turn5;
        points = [tail, [sx, lane], ...bend, [low ? 35 : 2560, -188], [entry, -188], [entry, by - turn5], head];
      } else points = [tail, [sx, lane], [bx + dir * 65, lane], head];
    } else {
      if (f.movement?.down != null) {
        const leg = arrival(f, field, stand, dir);
        old = leg.old;
        const exit = basa ? low !== leg.abort ? 1654 : 948 : low ? 2139 : 1532;
        points = [[leg.start, 0], [exit, 0], [exit, lane]];
      } else {
        old = wayFromPad(field, stand, bay, dir).points;
        points = basa ? [...enter, ...bend.slice().reverse()] : enter;
        if (outer) points.push([3435, lane]);
      }
      returnToStand(field, i, points);
    }
    return atDistance(f, old, points);
  }
  var rollOrigin = { BASA: 56.84, BAUTISTA: 35, ANDERSEN: 218 };
  function abandoned(f, field, stand, dir) {
    const origin = rollOrigin[field.id];
    const { old, touch, stop } = arrival(f, field, stand, dir);
    if (f.phase !== "taxi-in") {
      let x = origin + dir * (f.u - touch);
      if (f.phase === "roll" && f.movement.roll != null) {
        const air = AIRFRAMES[f.type], duration = air.unstick / air.push;
        const elapsed = f.t - f.movement.roll;
        const last = FLIGHT.abortBefore + f.movement.taxi - f.movement.roll;
        if (last > 0) {
          const p = elapsed / duration;
          const normal = origin + 29 * elapsed * p + (35 - origin) * p * p * (3 - 2 * p);
          const blend = Math.max(0, Math.min(1, (elapsed - last) / 4));
          x = normal + (x - normal) * blend * blend * (3 - 2 * blend);
        }
      }
      return { x, y: 0, yaw: 0 };
    }
    const start2 = origin + dir * (stop - touch);
    if (field.id === "BAUTISTA") return palawanReturn(f, old, start2, true);
    const basa = field.id === "BASA", exit = basa ? 948 : 1532;
    const points = [[start2, 0], [exit, 0], [exit, basa ? -311 : 276]];
    returnToStand(field, stand.index, points);
    return atDistance(f, old, points);
  }
  function taxiInView(world2, asset, flight) {
    const field = fieldOf(asset.home);
    if (!field || !flight) return;
    const movement = flight.movement;
    const rolling = flight.phase === "roll" || flight.phase === "rollout";
    const abort = (rolling || flight.phase === "taxi-in") && movement?.lift == null && movement?.approach == null && (movement?.down != null || rolling && movement?.roll != null);
    if (!abort && flight.phase !== "taxi-in") return;
    const f = withRunway(world2, asset, field, flight), stand = standOf(world2, asset);
    const dir = f.runway === field.runways[0].low ? 1 : -1;
    if (abort) return abandoned(f, field, stand, dir);
    if (f.movement?.down == null) {
      const old2 = wayFromPad(field, stand, bayOf(field, dir, stand.index), dir).points;
      if (field.id === "BASA") return atDistance(f, old2, [[36.42, -100], [36.67, -84], [65, -88], [65, -138]]);
      if (field.id === "ANDERSEN") return atDistance(f, old2, [
        [112, 130.31],
        [166, 71.07],
        [195, 0],
        [-150, 0],
        [-151, 143],
        [-137, 185],
        [-117, 214],
        [-89, 238],
        [-62, 253],
        [-30, 265],
        [4, 276],
        [376, 276],
        [376, 384],
        [405, 384],
        [405, 350]
      ]);
      return atDistance(f, old2, [[-17.81, -109], [-17.68, -95], [-51, -95], [-51, -127]]);
    }
    if (field.id !== "BAUTISTA") return peerGroundPose(f, field, stand);
    const { old, start: start2 } = arrival(f, field, stand, dir);
    return palawanReturn(f, old, start2, dir > 0);
  }
  function palawanReturn(f, old, start2, forward) {
    if (start2 < 547) return atDistance(f, old, [
      [start2, 0],
      [547, 0],
      [564, -4],
      [577, -14],
      [585, -31],
      [586, -180],
      [586, -224]
    ]);
    const points = [[start2, 0]];
    if (forward) points.push(
      [start2 + 24, 0],
      [start2 + 72, 12],
      [start2 + 87, 12],
      [start2 + 99, 0],
      [start2 + 87, -12],
      [start2 + 72, -12],
      [start2 + 14, 0]
    );
    points.push([618, 0], [600, -9], [592, -18], [585, -31], [586, -180], [586, -224]);
    return atDistance(f, old, points);
  }
  var radius = { F16: 8, F22: 10, F35: 8, E3: 24, KC130: 21, C17: 27, MQ9: 10, MQ4: 20, RQ4: 20, RQ170: 6, RQ180: 20 };
  function fieldBlue(world2, sim, t, own, visitors2) {
    const field = fieldOf(own.home);
    if (!field) return [];
    const rw = field.runways[0], rows = [];
    for (const f of blueNear(world2, sim, t, /* @__PURE__ */ new Set([field.id]))) {
      if (f.id === own.id || !AIRFRAMES[f.type]) continue;
      const asset = world2.assets.find((a) => a.id === f.id);
      const [u, v] = f.ground ? [f.u, f.v] : fieldPoint(field, asset.home, f);
      const dock = f.ground && !["roll", "rollout", "lineup"].includes(f.phase);
      const pos = dock && field.id !== "BAUTISTA" ? peerGroundPose(withRunway(world2, asset, field, f), field, standOf(world2, asset)) : { x: u - rw.a, y: v - rw.v, yaw: f.heading - field.bearing };
      const { id, type, phase, agl, gear, pitch, bank } = f;
      const overlaps = (a) => Math.abs(a.agl - agl) < 10 && Math.hypot(a.x - pos.x, a.y - pos.y) < radius[type] + radius[a.type] + 2;
      if (visitors2.some(overlaps) || rows.some(overlaps)) continue;
      const running = !f.ground || !["parked", "shutdown", "lost"].includes(phase);
      const support = f.ground ? f.state || "" : "";
      rows.push({ id, type, phase, ...pos, agl, gear, pitch, bank, running, offset: lightOffset(id), support });
    }
    return rows;
  }

  // orders.js
  function orderReceipt(game2, { order: order2, rtb }) {
    const { asset, pir, t } = order2;
    const name = findCollector(game2.world, asset)?.name || asset;
    if (rtb) return name + " · " + pir + " out of range · returning for fuel";
    const slot = aircraftAt(game2.sim, asset, Math.ceil(t / STEP) * STEP);
    const at = aircraftAt(game2.sim, asset, t + STEP + 1);
    const wait = slot?.phase === "queued" ? " · runway " + slot.runway + " at " + dtg(slot.launchAt) : "";
    return name + " tasked to " + pir + wait + (at?.eta ? " · on station " + dtg(at.eta) : "");
  }
  function assignment(game2, id, t, at = aircraftAt(game2.sim, id, t)) {
    if (!at || at.lost) return null;
    const tick = Math.floor(t / STEP) * STEP;
    const next = game2.log.orders.findLast((o) => o.asset === id && !o.crew && o.t > tick && o.t <= t);
    if (next) {
      if (game2.sim.events.some((e) => e.kind === "fuel" && e.request === next.id))
        return { stage: "recall", detail: "Returning for fuel" };
      if (next.rtb) return { stage: "recall", detail: at.phase === "queued" ? "Launch cancellation requested" : "Recall requested" };
      return { stage: "pending", pir: next.pir, profile: next.profile, detail: "Order accepted · starts " + hhmm(tick + STEP) };
    }
    return at.pir && ["queued", "transit", "station", "hold"].includes(at.phase) ? { pir: at.pir, profile: at.profile, stage: at.phase } : null;
  }

  // src/reef-plan.js
  var onIsland = ([a, c]) => [-100 - a, 165 - c];
  var REAL_BEARING = 44.86;
  var NORTH_SHORE = [[-1850, -13], [-1497, -175], [-779, -177], [-591, -134], [-346, -124], [-311, -109], [-95, -121], [-46, -156], [17, -162], [167, -125], [265, -121], [1701, -118], [1719, -138], [1778, -118], [1829, -87], [1864, 12], [1859, 115], [1822, 185]];
  var SPIT_SHORE = [[1822, 185], [1814, 474], [1822, 540], [1810, 578], [1745, 634], [1690, 650], [1611, 642], [1530, 632], [1480, 612], [1462, 560], [1420, 440]];
  var BASIN_SHORE = [[1420, 440], [1316, 252], [652, 252], [652, 790], [690, 872], [753, 888], [802, 881], [898, 900], [1059, 897], [1140, 891], [1194, 869], [1518, 893], [1582, 916], [1788, 912], [1860, 951]];
  var ARM_SHORE = [[1860, 951], [1922, 955], [1887, 973], [1845, 1059], [1821, 1086], [1761, 1104], [1374, 938], [699, 930], [576, 965], [199, 928], [-853, 742]];
  var NOTCH = [[-853, 742], [-905, 578], [-1025, 565], [-1025, 537], [-922, 537], [-922, 427], [-1280, 427], [-1280, 537], [-1177, 537], [-1177, 565], [-1366, 566]];
  var WEST_SHORE = [[-1366, 566], [-1600, 522], [-1650, 452], [-1707, 402], [-1828, 345], [-1891, 298], [-1908, 248], [-1906, 98], [-1932, 60], [-1940, 7], [-1850, -13]];
  var runs = [NORTH_SHORE, SPIT_SHORE, BASIN_SHORE, ARM_SHORE, NOTCH, WEST_SHORE];
  var COAST = runs.flatMap((r) => r.slice(0, -1)).map(onIsland);
  var STRANDS = [[[...NORTH_SHORE.slice(-7), ...SPIT_SHORE.slice(1, 5)], 30], [[[690, 872], [753, 888], [802, 881], [898, 900], [1059, 897], [1140, 891], [1194, 869], [1518, 893]], 20, 0.3], [[[-717, -165], [-591, -134], [-346, -124], [-311, -109]], 34]];
  var STATION = { at: onIsland([1580, 365]), yaw: Math.PI / 2 };
  var STATION_FROM_RADARS = [824, 461];
  var fromStation = ([x, z]) => [STATION.at[0] + z, STATION.at[1] - x];
  var DISTRICTS = {
    yards: { from: [0, 0], to: [753, 291], turn: 0 },
    // courts and halls behind the base, on the south-east shore
    stores: { from: [0, 0], to: [1755, -362], turn: 0 },
    // the second row, between the taxiway and the basin
    depot: { from: [-1198, 500], to: [-1400, -128], turn: 0 },
    // one shed, on the seaward side of the runway
    gardens: { from: [-678, 605], to: [150, 836], turn: 9.8 },
    // along the south-eastern sea wall
    arm: { from: [0, 655], to: [760, 911], turn: 0 },
    // the narrow arm that closes the basin
    bend: { from: [775, 643], to: [1530, 950], turn: 20 },
    // where it widens
    point: { from: [1274, 655], to: [1800, 1002], turn: 0 },
    // and its rounded end
    tip: { from: [1556, 378], to: [-1757, 196], turn: 90 }
    // the south-western end of the island
  };
  for (const d of Object.values(DISTRICTS)) {
    const yaw = Math.PI - d.turn * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw), [u, v] = onIsland(d.to), [x, z] = d.from;
    Object.assign(d, { yaw, c, s, u: u - x * c - z * s, v: v + x * s - z * c });
  }

  // src/sensor-aim.js
  var AIM = {
    lead: 60,
    // seconds before an access opens that a satellite's sensor leaves the ground track for the target
    settle: 6,
    // seconds before the access by which it has arrived
    release: 30,
    // seconds after the access closes over which it returns to the track
    ahead: 20,
    // seconds of flight ahead of the satellite that it looks when nothing is tasked
    runIn: 0.35,
    // an aircraft's aim starts for its target this fraction of the sensor's reach before the target is in reach
    turretDown: 38,
    radarDown: 25,
    // depression of an aircraft's idle look, degrees
    // The widest field each kind of sensor shows and how far the operator may steer from the cued point, in metres:
    // the search table of tracks.js. An optical satellite and a turret have what they always had; the radars are
    // wide-area sensors (a radar satellite's wide swath, the Triton's maritime radar, the stand-off and penetrating
    // imaging radars). `idle` is the field shown when nothing is cued.
    wide: Object.fromEntries(Object.entries(SEARCH).map(([k, v]) => [k, v.field * 1e3])),
    steer: Object.fromEntries(Object.entries(SEARCH).map(([k, v]) => [k, v.steer * 1e3])),
    idle: { satellite: 4e4, radarSatellite: 4e4, turret: 6e3, maritimeRadar: 4e4, standoffRadar: 4e4, radar: 4e4, tacticalRadar: 25e3 },
    cover: 2.6,
    // left alone, the sensor arrives on a subject under way showing this many times the radius its estimate could be out by
    floor: 20
    // a satellite's sensor is not steered below this elevation
  };
  var unit7 = (v) => Math.max(0, Math.min(1, v));
  var smooth3 = (v) => {
    const t = unit7(v);
    return t * t * (3 - 2 * t);
  };
  var arrive = (s) => 1 - (1 - smooth3(s)) ** 2;
  var kindOf = (source2, mode, profile = null) => isSatellite(source2) || profile ? searchKind(source2, profile, mode) : isRadar(mode) ? "radar" : "turret";
  function passWeight(pass, from2, t) {
    if (t < from2) return arrive((t - (from2 - AIM.lead)) / (AIM.lead - AIM.settle));
    if (t <= pass.end) return 1;
    return 1 - arrive((t - pass.end) / AIM.release);
  }
  var SUBJECT = { RADARS: STATION_FROM_RADARS };
  var subjectOf = (pir) => !pir.aim && SUBJECT[pir.key] || [0, 0];
  function subjectPoint(pir, t) {
    const at = aimPoint(pir, t), [x, z] = subjectOf(pir);
    return x || z ? toGeo(at, x, z) : at;
  }
  function satelliteAim(world2, sim, sat, t, selected = null, reach = null) {
    const idle = positionAt(sat.route, Math.min(world2.duration, t + AIM.ahead));
    let cue = null, weight = 0, phase = "idle", pass = null, rank = -1, opened = Infinity;
    for (const pir of sim.pirs) {
      for (const p of passesFor(world2, sat, pir)) {
        const from2 = Math.max(p.start, pir.issued);
        if (from2 > p.end || t < from2 - AIM.lead || t > p.end + AIM.release) continue;
        const w = passWeight(p, from2, t), inAccess = t >= from2 && t <= p.end, usable = !reach || reach.has(pir.id);
        const r = !inAccess ? 0 : !usable ? 1 : pir.id === selected ? 3 : 2;
        if (r > rank || r === rank && (r === 0 ? w > weight : r < 3 && from2 < opened)) {
          cue = pir;
          weight = w;
          pass = p;
          rank = r;
          opened = from2;
          phase = t < from2 ? "approach" : inAccess ? "hold" : "release";
        }
      }
    }
    const cueAt = cue ? subjectPoint(cue, t) : null, point = cue ? toward(idle, cueAt, km(idle, cueAt) * weight) : { lat: idle.lat, lon: idle.lon };
    return { point: { lat: point.lat, lon: point.lon }, idle: { lat: idle.lat, lon: idle.lon }, cue, cueAt: cueAt && { lat: cueAt.lat, lon: cueAt.lon }, weight, phase, pass, from: positionAt(sat.route, t) };
  }
  function flightHeading(route2, t) {
    const leg = (t - route2[0].t) / STEP - 0.5;
    const i = Math.max(0, Math.min(route2.length - 3, Math.floor(leg)));
    const a = route2[i], b = route2[i + 1], c = route2[i + 2];
    if (!c || b.t - a.t !== STEP || c.t - b.t !== STEP) {
      const pre = positionAt(route2, t - STEP / 2), post = positionAt(route2, t + STEP / 2);
      return km(pre, post) > 0.01 ? bearing(pre, post) : 0;
    }
    const before = km(a, b) > 0.01, after = km(b, c) > 0.01;
    if (!before) return after ? bearing(b, c) : 0;
    const start2 = bearing(a, b);
    if (!after) return start2;
    const turn5 = (bearing(b, c) - start2 + 540) % 360 - 180;
    return (start2 + Math.max(0, Math.min(1, leg - i)) * turn5 + 360) % 360;
  }
  function aircraftAim(world2, sim, asset, t, selected = null, targets = null) {
    const at = aircraftAt(sim, asset.id, t);
    if (!at || at.lost || !at.airborne || !(at.alt > 0.05)) return null;
    const profile = asset.profiles[at.profile] || Object.values(asset.profiles)[0], radar2 = isRadar(profile.mode);
    const heading = flightHeading(sim.aircraft.get(asset.id).route, t);
    const idle = destination(at, heading, at.alt / Math.tan((radar2 ? AIM.radarDown : AIM.turretDown) * Math.PI / 180));
    let cue = null, weight = 0, phase = "idle";
    const inReach = targets ?? sim.pirs.filter((p) => p.issued <= t).map((pir) => ({ pir, look: lookAt(world2, sim, asset, pir, t) })).filter((x) => x.look.ok);
    const pick2 = inReach.find((x) => x.pir.id === selected) || inReach.find((x) => x.pir.id === at.pir) || inReach[0];
    if (pick2) {
      cue = pick2.pir;
      weight = 1;
      phase = "hold";
    } else if (at.pir) {
      const pir = sim.pirs.find((p) => p.id === at.pir), reach = reachOf(profile);
      if (pir) {
        const slant = lookAngles(aimPoint(pir, t), at).slantKm;
        weight = arrive(1 - (slant - reach) / (AIM.runIn * reach));
        if (weight > 0) {
          cue = pir;
          phase = "approach";
        }
      }
    }
    const cueAt = cue ? subjectPoint(cue, t) : null, point = cue ? toward(idle, cueAt, km(idle, cueAt) * weight) : idle;
    return { point: { lat: point.lat, lon: point.lon }, idle: { lat: idle.lat, lon: idle.lon }, cue, cueAt: cueAt && { lat: cueAt.lat, lon: cueAt.lon }, weight, phase, from: at, profile, heading };
  }
  function steerLimit(source2, mode, profile = null) {
    return AIM.steer[kindOf(source2, mode, profile)];
  }
  function clampSteer(source2, mode, pan, profile = null) {
    const limit = steerLimit(source2, mode, profile), d = Math.hypot(pan.x, pan.z);
    return d <= limit ? { x: pan.x, z: pan.z } : { x: pan.x * limit / d, z: pan.z * limit / d };
  }
  function lookFrom(world2, source2, from2, mode, point, t, profile = null) {
    const a = lookAngles(point, from2), hours = t / 3600;
    const sun = sunElevation(point.lat, point.lon, Date.parse(world2.epoch) + t * 1e3), low = sun < (world2.meta.rules?.eo_min_sun_degrees ?? 10);
    let gsd;
    if (isSatellite(source2)) {
      mode = source2.sensor;
      gsd = mode === "EO" ? source2.gsd / Math.sin(Math.max(AIM.floor, a.elevation) * Math.PI / 180) ** 1.3 : source2.gsd;
    } else {
      const sensor = sensorFor(source2, mode) || profile && sensorFor(source2, standardMode(world2, profile, point, t));
      mode = sensor?.mode || profile?.mode || "SAR";
      gsd = sensor ? sharpnessOf(sensor, a.slantKm, true) : profile?.gsd ?? 1;
    }
    const radar2 = isRadar(mode), cloud = cloudFraction(world2.weather, point.lat, point.lon, hours);
    return {
      mode,
      gsd,
      tier: tierOf(gsd),
      niirs: niirs(gsd),
      ...a,
      sun,
      dark: mode === "EO" && low,
      cloud: radar2 ? 0 : cloud,
      cloudField: cloud,
      cflos: radar2 ? 1 : cflos(cloud, a.elevation, world2.weather.cloud_aspect)
    };
  }
  function steeredLook(world2, source2, from2, base, pir, pan, t, profile = null) {
    const cue = subjectPoint(pir, t);
    if (!pan || !pan.x && !pan.z) return { ...base, at: { lat: cue.lat, lon: cue.lon } };
    const at = toGeo(cue, pan.x, pan.z);
    const here = lookFrom(world2, source2, from2, base.mode, at, t, profile), keep = isRadar(base.mode) ? { gsd: base.gsd, tier: base.tier, niirs: base.niirs } : {};
    return { ...base, ...here, ...keep, at };
  }
  function sightOf(world2, sim, source2, t, { selected = null, pan = { x: 0, z: 0 }, field = null, size = { width: 1920, height: 1200 }, mode: wanted = null, gaze = null, feed = null } = {}) {
    const orbital = isSatellite(source2), available = targetsFor(world2, sim, source2, t, wanted);
    const targets = feed === "range" ? available.filter((x) => t < x.pir.deadline) : available;
    const aim = orbital ? satelliteAim(world2, sim, source2, t, selected, new Set(targets.map((x) => x.pir.id))) : aircraftAim(world2, sim, source2, t, selected, targets);
    if (!aim) return { ok: false, orbital, targets, aim: null };
    if (gaze && !orbital) {
      const free = freeSight(world2, sim, source2, t, aim, targets, gaze, size, wanted);
      if (free) return free;
    }
    const profile = aim.profile || null, chosen = aim.cue && aim.weight >= 1 ? targets.find((x) => x.pir.id === aim.cue.id) || null : null;
    const mode = orbital ? source2.sensor : chosen ? chosen.look.mode : null;
    let steer = clampSteer(source2, mode || wanted || profile?.mode, pan, profile);
    if (!orbital && chosen && feed === "range") {
      steer = clampAircraftPan(source2, aim.from, chosen.look.mode, aim.cueAt, steer);
    }
    let look, at;
    if (chosen) {
      look = steeredLook(world2, source2, aim.from, chosen.look, chosen.pir, steer, t, profile);
      at = look.at;
    } else {
      at = steer.x || steer.z ? toGeo(aim.point, steer.x, steer.z) : aim.point;
      look = { ...lookFrom(world2, source2, aim.from, wanted, at, t, profile), dazzle: 0, jam: 0, ccd: false };
    }
    const kind = kindOf(source2, look.mode, profile), shape = Math.min(4, 3 * size.width / size.height);
    const estimate3 = aim.cue?.aim ? aim.cue.aim(t) : null;
    const site = aim.cue ? Math.max(aim.cue.extent_m * shape / 4, estimate3 ? Math.min(AIM.wide[kind], AIM.cover * estimate3.radiusKm * 1e3 * Math.max(1, size.width / size.height)) : 0) : 0;
    const away = aim.cue ? km(aim.point, aim.cueAt) * 1e3 : Infinity;
    const self = aim.cue ? site * (AIM.idle[kind] / site) ** smooth3(away / (0.45 * AIM.idle[kind])) : AIM.idle[kind];
    let finest = look.gsd;
    if (!orbital && chosen) {
      for (const sensor of sensorsOf(source2)) {
        const other = sensorLook(world2, sensor, look, look.sun, !!chosen.pir.isar_identifies);
        if (other.ok) finest = Math.min(finest, other.gsd);
      }
    }
    const narrowest = Math.min(finest / 3 * size.width, AIM.wide[kind]), shown = Math.max(narrowest, Math.min(AIM.wide[kind], field ?? self));
    const extent = Math.max(aim.cue ? aim.cue.extent_m : 0, shown * 4 / shape), fx = effectsAt(sim, t);
    return {
      ok: true,
      orbital,
      kind,
      feed,
      targets,
      aim,
      chosen,
      steer,
      at,
      look,
      profile,
      mode: wanted,
      field: shown,
      auto: self,
      narrowest,
      widest: AIM.wide[kind],
      extent,
      zoom: extent * shape / (4 * shown),
      estimate: estimate3,
      view: {
        ...look,
        at,
        orbital,
        extent,
        zoom: extent * shape / (4 * shown),
        flare: chosen && look.dazzle ? { ...aim.cueAt } : null,
        // camouflage is laid against the eye and the camera; a radar sees through it
        scenes: world2.pirs.map((pir) => ({ pir, ccd: !isRadar(look.mode) && fx.ccd.has(pir.sector) && !!pir.deceivable }))
      }
    };
  }
  var FREE = { twilight: -6, ahead: 26 };
  var turretOf = (source2, mode = null) => isSatellite(source2) ? null : mode && !isRadar(mode) && sensorFor(source2, mode) || sensorFor(source2, "EO") || sensorFor(source2, "IR") || null;
  var canGaze = (source2) => !!turretOf(source2);
  function lensOf(sensor, width) {
    const ifov = sensor.gsd / ((sensor.ref_km || 15) * 1e3);
    return { ifov, narrowest: Math.min(LIMITS.wide, ifov / 3 * width * 180 / Math.PI), widest: LIMITS.wide };
  }
  function freeSight(world2, sim, source2, t, aim, targets, gaze, size, wanted) {
    const standing2 = wanted || aim.profile?.mode;
    if (!standing2 || isRadar(standing2) || !canGaze(source2)) return null;
    const from2 = aim.from, sunHere = sunElevation(from2.lat, from2.lon, Date.parse(world2.epoch) + t * 1e3), profile = aim.profile;
    const day = sunHere > FREE.twilight, mode = wanted || (day && sensorFor(source2, "EO") ? "EO" : sensorFor(source2, "IR") ? "IR" : "EO");
    const lens = lensOf(turretOf(source2, mode), size.width), clamp3 = (v, a, b) => Math.max(a, Math.min(b, v));
    for (const sensor of sensorsOf(source2)) {
      if (!isRadar(sensor.mode)) lens.narrowest = Math.min(lens.narrowest, lensOf(sensor, size.width).narrowest);
    }
    if (gaze.locked) gaze = { ...gaze, yaw: aim.heading, pitch: 0 };
    const free = { lat: from2.lat, lon: from2.lon, alt: from2.alt * 1e3, yaw: (gaze.yaw % 360 + 360) % 360, pitch: clamp3(gaze.pitch, LIMITS.down, LIMITS.up), fov: clamp3(gaze.fov, lens.narrowest, lens.widest), ifov: lens.ifov };
    const at = anchorOf(free), base = lookFrom(world2, source2, from2, mode, at, t, profile), fx = effectsAt(sim, t);
    const reach = groundRange(free.alt, free.pitch), slant = Number.isFinite(reach) ? Math.hypot(reach, free.alt) : Infinity;
    const across = 2 * Math.tan(free.fov * Math.PI / 360) * Math.min(slant, 4e5), look = { ...base, mode, gsd: lens.ifov * Math.min(slant, 4e5), dazzle: 0, jam: 0, ccd: false, dark: false };
    return {
      ok: true,
      orbital: false,
      kind: "turret",
      free,
      targets,
      aim,
      chosen: null,
      steer: { x: 0, z: 0 },
      at,
      look,
      profile,
      field: across,
      auto: across,
      narrowest: lens.narrowest,
      widest: lens.widest,
      extent: across,
      zoom: 1,
      estimate: null,
      horizon: { dip: horizonDip(free.alt), reach, heading: aim.heading },
      view: {
        ...look,
        at,
        orbital: false,
        extent: across,
        zoom: 1,
        free,
        flare: null,
        own: source2.id,
        scenes: world2.pirs.map((pir) => ({ pir, ccd: fx.ccd.has(pir.sector) && !!pir.deceivable }))
      }
    };
  }
  function exposureFrame(sight2, pir) {
    return { extent: pir.extent_m, zoom: 1 };
  }
  function viewOfShot(world2, sim, shot) {
    const pir = sim.pirs.find((p) => p.id === shot.pir), radar2 = isRadar(shot.mode), fx = effectsAt(sim, shot.t), done = shot.fx || {};
    const ref = refOf(pir, shot), at = shot.aim ? toGeo(ref, shot.aim.x, shot.aim.z) : { lat: ref.lat, lon: ref.lon };
    return {
      ...nearbyRed(sim, { at, extent: shot.extent, orbital: !!shot.orbital }, shot.t),
      at,
      mode: shot.mode,
      orbital: !!shot.orbital,
      azimuth: shot.azimuth,
      elevation: shot.elevation,
      slantKm: shot.slantKm,
      gsd: shot.gsd,
      dark: !!shot.dark,
      dazzle: done.dazzle || 0,
      jam: done.jam || 0,
      flare: done.dazzle ? { lat: ref.lat, lon: ref.lon } : null,
      frameId: shot.frame || null,
      // Older radar frames were rotated to the flight track or, before that,
      // north-up. Never rotate their stored pixels or regrade their evidence.
      radarTrack: radar2 && !shot.orbital && shot.projection !== "oblique" ? shot.radarTrack ?? 0 : void 0,
      extent: shot.extent,
      zoom: shot.crop.zoom,
      cropX: shot.crop.x || 0,
      cropY: shot.crop.y || 0,
      scenes: world2.pirs.map((p) => ({ pir: p, ccd: p.id === pir.id ? !!done.ccd : !radar2 && fx.ccd.has(p.sector) && !!p.deceivable }))
    };
  }
  var refOf = (pir, shot) => shot.ref || { lat: pir.lat, lon: pir.lon };
  function exposureOf(world2, sim, source2, t, sight2, size, visible) {
    const offer = (x) => {
      const ref = subjectPoint(x.pir, t), own = x.pir.id === sight2.chosen.pir.id, offset = own ? sight2.steer : toLocal(ref, sight2.at);
      const look = own ? sight2.look : sightOf(world2, sim, source2, t, { selected: x.pir.id, pan: offset, field: sight2.field, size, mode: sight2.mode, feed: sight2.feed }).look, frame = exposureFrame(sight2, x.pir);
      if (!own && (!look.at || km(look.at, sight2.at) > 0.05)) return null;
      const view = { ...sight2.view, ...look, at: sight2.at, ...frame, flare: look.dazzle ? { lat: ref.lat, lon: ref.lon } : null };
      return { pir: x.pir, look, offset, frame, view, seen: visible(view, x.pir), ref: x.pir.aim || SUBJECT[x.pir.key] ? { lat: ref.lat, lon: ref.lon } : null };
    };
    let taken = offer(sight2.chosen);
    if (!taken.seen) for (const other of sight2.targets) {
      const candidate = other.pir.id === taken.pir.id ? null : offer(other);
      if (candidate && candidate.seen > taken.seen) taken = candidate;
    }
    return taken;
  }

  // traffic-follow.js
  var ease = (x) => {
    const k = Math.max(0, Math.min(1, x));
    return k * k * (3 - 2 * k);
  };
  var signed = (x) => (x % 360 + 540) % 360 - 180;
  var degrees = 180 / Math.PI;
  var pad = {
    BASA: [36.42, -100, 1.28, 81],
    BAUTISTA: [-17.81, -109, 0.81, 83],
    ANDERSEN: [112, 130.31, 54, -59.24]
  };
  var start = (a) => a.movement.approach ?? a.movement.taxi;
  function followTraffic(world2, sim, t, source2, point, poses) {
    if (!["hold", "parked"].includes(point.phase) || !poses.length) return;
    const base = source2.home.id, move = flightAt(world2, sim, source2, t)?.movement;
    const [x, y, dx, dy] = pad[base];
    const bearing2 = (p) => (Math.atan2(p.y - y, p.x - x) - Math.atan2(dy, dx)) * degrees;
    const untilTaxi = (move?.release ?? move?.taxi ?? Infinity) - t;
    const turn5 = ease(untilTaxi / 12), pullback = ease((untilTaxi - 12) / 6);
    const traffic = trafficAt(world2, sim, t, base).sort((a, b) => start(b) - start(a));
    const wide = FREE.ahead, level = -1.2;
    let pan = 0, pitch = level, fov = wide, following = 0, next;
    for (const a of traffic) {
      const active = visitorActivity(a, t), p = poses.find((o) => o.id === a.id);
      if (!active || !p) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d >= 3500) continue;
      const arrival2 = ease((t - (a.movement.down ?? Infinity) + 20) / 20);
      const weight = ease((3500 - d) / (1300 - 950 * arrival2)) * active;
      const fighter = /^F/.test(a.type);
      const proximity = 2 * Math.atan2(fighter ? 17 : 34, d) * degrees;
      const lock = ease((d - 130) / 230);
      const long = Math.max(4, Math.min(wide, 2 * Math.atan2(fighter ? 47 : 86, d) * degrees));
      const zoom = lock * ease((2650 - d) / 580) * pullback;
      const lens = Math.min(56, Math.max(proximity, wide + zoom * (long - wide)));
      const elevation = Math.atan2(a.agl, d) * degrees + level * (1 - lock);
      const sinceLift = t - (a.movement.lift ?? Infinity), leave = ease((sinceLift - 3) / 7);
      const mix = weight * (1 - following * leave);
      let delta = signed(bearing2(p)) - pan;
      if (next?.phase === "taxi" && mix > 0 && mix < 1) {
        const from2 = sinceLift > 3 ? a.movement.lift + 3 : standBrakingAt(a, t);
        if (from2 != null) {
          const anchor = visitors(world2, sim, from2, base);
          const lead = anchor.find((v) => v.id === a.id), other = anchor.find((v) => v.id === next.id);
          if (lead && other) {
            const arc = signed(bearing2(lead) - bearing2(other));
            delta = arc + signed(delta - arc);
          }
        }
      }
      pan += delta * mix;
      pitch += (elevation - pitch) * mix;
      fov += (lens - fov) * mix;
      const opening = weight * ease(sinceLift / 4) * ease((13 - sinceLift) / 4);
      fov += (LIMITS.wide - fov) * following * Math.max(opening, 4 * mix * (1 - mix));
      if (weight >= following) next = a;
      following = Math.max(following, weight);
    }
    if (!following || !turn5) return;
    const gain = following * turn5;
    return {
      pan: signed(pan) * turn5,
      pitch: level + (pitch - level) * turn5 - 0.8 * (1 - gain),
      fov: Math.min(LIMITS.wide, wide + (fov - wide) * turn5) + (67 - wide) * (1 - gain)
    };
  }

  // picture.js
  var chartRoutes = /* @__PURE__ */ new WeakMap();
  function aircraftHistory(world2, sim, fleet, t) {
    const tracks = {};
    for (const a of fleet) {
      if (!aircraftAt(sim, a.id, t)?.airborne) continue;
      const record = sim.aircraft.get(a.id);
      let route2 = chartRoutes.get(record);
      if (!route2) {
        route2 = drawnRoute(world2, sim, a).map(({ t: t2, lat, lon, alt }) => ({ t: t2, lat, lon, alt }));
        chartRoutes.set(record, route2);
      }
      const tail = tracks[a.id] = [];
      for (let i = Math.min(96, Math.ceil(t / 37.5)); i > 0; --i) {
        const p = positionAt(route2, Math.max(0, t - 3600 * i / 96));
        tail.push([p.lat, p.lon, Math.max(1.5, p.alt || 0)]);
      }
    }
    return tracks;
  }
  function estimateLayer(game2, p, t) {
    const { datum, report, course: course3, kn, farthestKm, lat, lon } = p.aim(t);
    const point = ({ lat: lat2, lon: lon2 }) => [lat2, lon2];
    const path2 = [point(datum), [lat, lon], ...[1800, 3600, 5400, 7200].map((offset) => point(deadReckon(datum, course3, kn, Math.min(game2.world.duration, t + offset))))];
    const kind = report.kind === "reckoned" ? "RECKONED FROM" : report.kind === "sighting" ? "LAST SIGHTING" : "LAST REPORT";
    const way2 = report.kn < STOPPED_KN ? "no way on" : String(report.course).padStart(3, "0") + "° " + report.kn + " kt";
    const marks = [{
      kind: "report",
      lat: report.lat,
      lon: report.lon,
      label: p.id + " " + kind + " " + dtgOf(report.t).slice(3),
      sub: way2,
      ringKm: datum.kind === "report" ? Math.round(farthestKm) : 0
    }];
    for (const f of fixesOn(game2, p.id, t).slice(-6))
      marks.push({
        kind: "fix",
        lat: f.lat,
        lon: f.lon,
        label: p.id + " FIX " + hhmm(f.at),
        sub: "",
        ringKm: datum.id === f.id ? Math.round(farthestKm) : 0
      });
    return { path: path2, marks };
  }
  function crewSites(sim, fleet, moving, t) {
    const sites = {};
    const point = ({ lat, lon }) => [lat, lon];
    for (const a of fleet) {
      const at = aircraftAt(sim, a.id, t);
      if (at?.phase !== "station" || !moving[at.pir]) continue;
      const report = holdAt(sim, a.id, t)?.report;
      if (report) (sites[at.pir] ??= []).push({
        id: "contact-" + a.id,
        kind: "contact",
        lat: report.lat,
        lon: report.lon,
        label: at.pir + " CONTACT " + hhmm(report.at),
        sub: "held by " + a.name + (report.mode ? " · " + report.mode : "")
      });
      if (!["search", "examine", "waiting"].includes(crewAt(sim, a.id, t)?.state)) continue;
      const s = searchAt(sim, a.id, t);
      if (!s?.active || s.pir !== at.pir) continue;
      const here = s.sensor && at.profile === "close" ? point(at) : null;
      const start2 = here || point(s.done ? s.ground[s.done - 1] : s.origin);
      const legs = sites[at.pir] ??= [];
      legs.push({
        id: "search-" + a.id,
        kind: "search",
        lat: s.origin.lat,
        lon: s.origin.lon,
        label: a.name + " SEARCH",
        sub: s.kind + " · leg " + Math.min(s.done + 1, s.points.length) + " · sweep " + Math.round(s.sweepKm) + " km",
        path: [start2, ...s.ground.slice(s.done, s.done + 12).map(point)]
      });
      if (s.done) legs.push({
        id: "flown-" + a.id,
        kind: "search",
        lat: s.ground[0].lat,
        lon: s.ground[0].lon,
        label: "",
        sub: "",
        solid: true,
        path: [point(s.origin), ...s.ground.slice(0, s.done).map(point), ...here ? [here] : []]
      });
    }
    return sites;
  }
  function picture(world2, game2, t, details) {
    const sim = game2.sim, fx = effectsAt(sim, t);
    const sites = [];
    for (const system of [...world2.threats, ...fx.systems, ...world2.asat]) {
      const s = positioned(sim, system, t);
      const now = details && !s.event ? siteState(world2, sim, s, t) : null;
      const sun = details && (s.kind === "asat_laser" || s.kind === "sam") ? sunLocal(s.lat, s.lon, Date.parse(world2.epoch) + t * 1e3) : null;
      sites.push({
        id: s.id,
        name: s.name,
        short: s.short,
        kind: s.kind,
        sun,
        lat: s.lat,
        lon: s.lon,
        radius: s.range_km ?? s.ring_km,
        place: s.name?.split(",")[1]?.split("(")[0].trim() || "",
        sector: world2.sectors[s.sector]?.name,
        until: s.until,
        risk: s.risk,
        space: s.kind.startsWith("asat_"),
        text: now?.text,
        alert: now?.alert,
        status: now
      });
    }
    for (const e of sim.events) {
      if (e.t > t) break;
      if (e.kind === "air_contact" && t < e.end) sites.push({ id: e.id, name: "Possible UAS", kind: "contact", lat: e.lat, lon: e.lon, text: e.title });
    }
    for (const [id, closure] of fx.denied) {
      const s = world2.sectors[id];
      sites.push({ id: "closed-" + id, name: "Airspace closed", sector: s.name, kind: "closure", lat: s.lat + 0.35, lon: s.lon, until: closure.until });
    }
    const hour = briefHour(world2, t), weather = metocBrief(world2, hour);
    for (const r of weather.rows) {
      const { lat, lon } = world2.sectors[r.sector];
      Object.assign(r, { lat, lon });
    }
    const fleet = world2.assets.filter(isAircraft);
    const reach = Object.fromEntries(fleet.map((a) => [a.id, Object.fromEntries(
      Object.entries(a.profiles || {}).map(([id, p]) => [id, reachOf(p)])
    )]));
    const paths = world2.satellites.filter(isSatellite).map((a) => {
      const minute = Math.floor(t / 60) * 60;
      const tail = [], start2 = Math.max(0, minute - 2820), end = Math.min(world2.duration, minute + 2880);
      for (let u = start2; u <= end; u += 60) {
        const { lat, lon, alt: alt2 } = positionAt(a.route, u);
        tail.push({ lat, lon, alt: alt2, t: u });
      }
      const alt = a.route[0]?.alt || 550;
      const el = (world2.meta.rules?.satellite_min_elevation?.[a.sensor] ?? 25) * Math.PI / 180;
      const radius2 = 6371.0088 * (Math.acos(6371.0088 * Math.cos(el) / (6371.0088 + alt)) - el);
      return { id: a.id, tail, radius: radius2 };
    });
    const available = {}, moving = {};
    for (const p of targetsAt(sim, t)) {
      if (p.aim && t < p.deadline + 3600 && (t < p.deadline || requirementState(world2, game2, p.of || p.id, t).status === "open"))
        moving[p.id] = estimateLayer(game2, p, t);
      available[p.id] = collectors(world2).filter((a) => availableLook(world2, sim, a, p, t)).map((a) => a.name).join(", ");
    }
    const risks = [];
    if (details) {
      const reaper = fleet.find((a) => a.profiles.close && !a.profiles.standoff);
      const hale = fleet.find((a) => a.profiles.standoff);
      const choices2 = [reaper, hale, ...fleet.filter((a) => a.profiles.close && a.susceptibility < 0.5)];
      for (const p of targetsAt(sim, t).filter((p2) => p2.deadline > t)) {
        const levels = choices2.map((a, i) => {
          const profile = i === 1 ? "standoff" : "close";
          const row = a && taskingOptions(world2, sim, a, p, t).find((o) => o.profile === profile);
          return { name: a?.name, profile, p: row?.risk?.p };
        });
        risks.push({ id: p.id, name: p.title, levels });
      }
    }
    return { sites, paths, airTrails: aircraftHistory(world2, sim, fleet, t), reach, available, moving, crewSites: crewSites(sim, fleet, moving, t), weather, hour, pattern: world2.meta.weather_pattern, next: nextBriefHour(world2, t), risks, cell: world2.comms.geo?.cell };
  }

  // src/reporting.js
  var CERTAINTY = {
    POSSIBLE: { icd: "low confidence", means: "consistent with what the imagery shows, but not established" },
    PROBABLE: { icd: "moderate confidence", means: "the weight of the imagery supports it; some doubt remains" },
    CONFIRMED: { icd: "high confidence", means: "identified on imagery good enough to be sure" }
  };
  var READINGS = {
    CONFIRMED: { label: "Confirmed", summary: "The activity the requirement asks about is present." },
    CONSISTENT: { label: "Consistent, not identified", summary: "Activity consistent with the requirement is present, but what it is has not been identified." },
    NEGATIVE: { label: "Not a threat", summary: "Negative: the activity the requirement asks about is not present. What is there is not a threat." },
    OTHER_THREAT: { label: "A different threat", summary: "The activity the requirement asks about is not present. A different threat activity is." }
  };
  var ACTIONS = {
    DISSEMINATE: { label: "Report", help: "Send the report to the consumer." },
    QUALIFY: { label: "Report with caveats", help: "Send it, flagged with the limitations in paragraph 5." },
    WITHHOLD: { label: "Withhold", help: "Close the requirement without an answer. Honest when the imagery supports nothing." },
    ESCALATE: { label: "Request LTIOV extension", help: "Uses one of two escalations: the LTIOV moves four hours later. Available in the last three hours before the LTIOV." }
  };
  function actionsFor(game2) {
    if (game2.log.command !== 1) return ACTIONS;
    return { ...ACTIONS, ESCALATE: {
      ...ACTIONS.ESCALATE,
      help: "Uses one request. White Cell may grant all or part of the extension, or deny it."
    } };
  }
  var LIMITS2 = {
    cloud: "Cloud obscured part of the target at time over target",
    oblique: "Low elevation angle: features are foreshortened and partly masked",
    radar: "Imaging radar: identifies by size, outline and layout; cannot classify or target",
    infrared: "Infrared: no colour or markings; small detail is not resolved",
    coarse: "Resolution is below what the requirement needs",
    single: "Single source: no second sensor has looked at the target",
    ccd: "Camouflage, concealment and deception is assessed over the target",
    age: "Imagery is more than six hours old; the situation may have changed",
    degraded: "Sensor degraded by dazzle or jamming during the collection",
    pending: "Further imagery is ordered and not yet delivered"
  };
  function applicableLimits(pir, shots, t, pending2 = 0) {
    const out = /* @__PURE__ */ new Set();
    for (const s of shots) {
      if (!isRadar(s.mode) && (s.cloud > 0.25 || (s.visible ?? 1) < 0.85)) out.add("cloud");
      if (s.elevation < 25) out.add("oblique");
      if (isRadar(s.mode)) out.add("radar");
      if (s.mode === "IR") out.add("infrared");
      if ((s.fx?.dazzle || 0) > 0.15 || (s.fx?.jam || 0) > 0.15) out.add("degraded");
      if (s.fx?.ccd) out.add("ccd");
      if (t - s.t > 6 * 3600) out.add("age");
    }
    const needs = { identify: 1, classify: 2, target: 3 }[pir.level];
    if (shots.length && !shots.some((s) => !isRadar(s.mode) && ["low", "medium", "high", "very_high"].indexOf(tierOf(s.gsd)) >= needs)) out.add("coarse");
    if (new Set(shots.map((s) => s.asset)).size === 1) out.add("single");
    if (pending2) out.add("pending");
    return out;
  }
  var DUE_SOON = 6 * 3600;
  function precedence(pir, t) {
    const due = pir.deadline - t <= DUE_SOON;
    if (due && pir.priority === 1) return "IMMEDIATE";
    return due || pir.priority === 1 ? "PRIORITY" : "ROUTINE";
  }
  function coords(lat, lon) {
    const part = (v, pos, neg, width) => {
      let d = Math.floor(Math.abs(v)), m = Math.round((Math.abs(v) - d) * 60);
      if (m === 60) {
        d++;
        m = 0;
      }
      return String(d).padStart(width, "0") + String(m).padStart(2, "0") + (v >= 0 ? pos : neg);
    };
    return part(lat, "N", "S", 2) + " " + part(lon, "E", "W", 3);
  }
  function reportType(version) {
    return version <= 1 ? ["IPIR", "INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)"] : ["SUPIR", "SUPPLEMENTAL INTERPRETATION REPORT"];
  }
  function dispatchContext(game2, pir, t) {
    const sent = reportsAt(game2, t, pir).filter((r) => r.action === "DISSEMINATE" || r.action === "QUALIFY");
    const failed = sent[0]?.delivery.status === "failed_channel_down" ? sent[0] : null;
    const previous = sent.find((r) => r.delivery.status === "delivered");
    const version = sent.length + 1;
    const [type, title] = reportType(previous ? version : 1);
    const number = String(previous?.version).padStart(3, "0");
    const status = !previous ? "Initial report on this requirement." : previous.delivery.at > t ? `Supersedes report ${number}, still in transit.` : `Supplements and supersedes report ${number} on this requirement.`;
    return {
      version,
      type,
      title,
      retryOf: failed?.id,
      status: (failed ? `Retransmission. ${failed.id} was not delivered. ` : "") + status
    };
  }
  function partOfShot(world2, shot) {
    if (world2.meta.moving_targets) {
      for (const p of world2.pirs) if (p.parts) {
        if (shot.pir === p.id) return p.parts.fixed.name;
        if (shot.pir === p.parts.moving.target) return p.parts.moving.name;
      }
    }
    return "";
  }
  function sourceLine(world2, shot, t) {
    const asset = findCollector(world2, shot.asset), part = partOfShot(world2, shot);
    const age = Math.max(0, t - shot.t), hours = Math.floor(age / 3600);
    const centre = shot.ref && shot.aim ? toGeo(shot.ref, shot.aim.x, shot.aim.z) : shot.ref;
    const location = centre ? " // image centre " + coords(centre.lat, centre.lon) : "";
    return `${shot.id} // ${part ? "of " + part + " // " : ""}${asset?.name || shot.asset} (${(asset?.roster?.type || asset?.type || "").split(" (")[0]}) // ${MODE_TEXT[shot.mode].toLowerCase()} // collected ${dtg(shot.t)}${hours ? ", " + hours + " h old" : ""}${location} // GSD ${shot.gsd.toFixed(2)} m (${TIER_TEXT[tierOf(shot.gsd)]}), elevation ${Math.round(shot.elevation)}°${isRadar(shot.mode) ? "" : ", cloud " + Math.round(shot.cloud * 100) + "%"}`;
  }
  function findingLine(shot) {
    const f = shot.finding;
    if (!f) return "Not yet exploited.";
    const parts = (f.answers || []).map((a) => `${a.prompt}: ${a.answer}`);
    if (f.note?.trim()) parts.push(f.note.trim());
    return parts.join(". ") || "Nothing recorded.";
  }
  function compose(world2, game2, draft2, t) {
    const pir = pirAt(game2.sim, draft2.pir, t), sector = world2.sectors[pir.sector];
    const { version, title, status } = dispatchContext(game2, pir.id, t);
    const head = [world2.meta.classification, precedence(pir, t, world2), "DTG: " + dtg(t), "FM: FORWARD GEOINT CELL, LUZON", "TO: INDOPACOM JIOC // J2"];
    const ref = `REF: ${pir.id}. ${pir.question} (LTIOV ${dtg(pir.deadline)})`;
    const estimate3 = pir.aim?.(t);
    const location = estimate3 ? `ESTIMATED ${coords(estimate3.lat, estimate3.lon)} AT ${dtg(t)}` : coords(pir.lat, pir.lon);
    const place2 = `${sector.name.toUpperCase()} ${location}`;
    const comment = (draft2.comment || "").trim() || "(not yet written)";
    if (draft2.action === "WITHHOLD") return [
      head[0],
      "NO REPORT SENT",
      ref,
      `1. ${pir.id} is closed without an answer to the consumer.`,
      `2. ANALYST'S RECORD. ${comment}`
    ].join("\n");
    if (draft2.action === "ESCALATE") return [
      ...head,
      `SUBJ: REQUEST TO EXTEND LTIOV // ${pir.id} // ${place2}`,
      ref,
      `1. REQUEST. Extend the latest time information is of value by ${world2.meta.extension_hours} hours, to ${dtg(Math.min(world2.duration, pir.deadline + world2.meta.extension_hours * 3600))}.`,
      `2. JUSTIFICATION. ${comment}`,
      game2.log.command === 1 ? "3. COLLECTION. The current deadline stands unless White Cell grants an extension." : "3. COLLECTION. Collection against this requirement continues through the extension."
    ].join("\n");
    const cited = shotsAt(game2, t, pir.id).filter((s) => delivered(s, t) && draft2.cites?.includes(s.id));
    const cert = CERTAINTY[draft2.certainty], channel = world2.comms.channels[draft2.channel];
    const limits = [...(draft2.limits || []).map((id) => LIMITS2[id]), (draft2.limitsText || "").trim()].filter(Boolean);
    const lines2 = [...head, "VIA: " + (channel?.name || "(channel not chosen)"), `SUBJ: ${title} ${String(version).padStart(3, "0")} // ${pir.id} // ${place2}`, ref];
    lines2.push("1. SUMMARY. " + (cert ? draft2.certainty + ". " : "(certainty not chosen) ") + (READINGS[draft2.reading]?.summary || "(interpretation not chosen)") + (draft2.action === "QUALIFY" ? " Reported with the limitations in paragraph 5." : ""));
    lines2.push("2. IMAGERY AND SOURCES.");
    lines2.push(...cited.length ? cited.map((s, i) => `   ${String.fromCharCode(65 + i)}. ${sourceLine(world2, s, t)}`) : ["   NONE CITED. This report rests on no source."]);
    lines2.push("3. OBSERVATION (what the imagery shows).");
    lines2.push(...cited.length ? cited.map((s, i) => `   ${String.fromCharCode(65 + i)}. ${findingLine(s)}`) : ["   Nothing observed."]);
    lines2.push("4. ANALYST COMMENT (judgment, not observation). " + (cert ? `Assessed with ${cert.icd}. ` : "") + comment);
    lines2.push("5. LIMITATIONS AND GAPS. " + (limits.length ? limits.join(". ") + "." : "None stated."));
    lines2.push("6. STATUS. " + status);
    return lines2.join("\n");
  }
  function draftProblems(world2, game2, draft2, t) {
    const pir = pirAt(game2.sim, draft2.pir, t), out = [];
    if (!ACTIONS[draft2.action]) return ["Choose what to do with this requirement."];
    if (!(draft2.comment || "").trim()) out.push("Write the analyst comment: your reasoning, in your own words.");
    if (draft2.action === "ESCALATE") {
      const c = canEscalate(world2, game2, pir.id, t);
      if (!c.ok) out.push(c.why);
      return out;
    }
    if (draft2.action === "WITHHOLD") return out;
    const held = shotsAt(game2, t, pir.id).filter((s) => draft2.cites?.includes(s.id));
    if (!held.length) out.push("Cite the imagery this report rests on.");
    if (held.length !== (draft2.cites?.length || 0)) out.push("Check the imagery held on this requirement.");
    if (held.some((s) => !delivered(s, t))) out.push("A cited image has not been delivered yet.");
    if (held.some((s) => !s.finding)) out.push("Exploit every cited image first: record what it shows.");
    if (!READINGS[draft2.reading]) out.push("State what the imagery shows about the question.");
    if (!CERTAINTY[draft2.certainty]) out.push("State your certainty: possible, probable or confirmed.");
    if (!world2.comms.channels[draft2.channel]) out.push("Choose a dissemination channel.");
    if (draft2.action === "QUALIFY" && !(draft2.limits || []).length && !(draft2.limitsText || "").trim()) out.push("A report with caveats must state them.");
    return out;
  }
  function fileReport(world2, game2, draft2, t) {
    const problems = draftProblems(world2, game2, draft2, t);
    if (problems.length) return { ok: false, problems };
    const pir = pirAt(game2.sim, draft2.pir, t);
    if (draft2.action === "ESCALATE") {
      const text = compose(world2, game2, draft2, t);
      const sent = game2.escalate(pir.id, t);
      if (!sent.ok) return { ok: false, problems: [sent.why] };
      const report2 = game2.fileReport({ id: game2.nextId("RPT"), pir: pir.id, t, action: "ESCALATE", comment: draft2.comment.trim(), text, delivery: { status: "delivered", at: t } });
      return { ok: true, report: report2, deadline: pirAt(game2.sim, pir.id, t).deadline };
    }
    const { version, type, retryOf } = dispatchContext(game2, pir.id, t);
    const report = {
      id: game2.nextId("RPT"),
      pir: pir.id,
      t,
      action: draft2.action,
      version,
      type,
      comment: draft2.comment.trim(),
      deadline: pir.deadline
    };
    if (draft2.action === "WITHHOLD") {
      Object.assign(report, { delivery: { status: "withheld", at: t } });
    } else {
      if (retryOf) report.retryOf = retryOf;
      const channel = channelsAt(world2, game2.sim, t).find((c) => c.id === draft2.channel);
      const at = t + channel.delay;
      Object.assign(report, {
        reading: draft2.reading,
        certainty: draft2.certainty,
        cites: [...draft2.cites],
        limits: [...draft2.limits || []],
        limitsText: (draft2.limitsText || "").trim(),
        channel: draft2.channel,
        delivery: channel.up ? { status: "delivered", at, onTime: at <= pir.deadline } : { status: "failed_channel_down", at: null, onTime: false, cause: channel.cause }
      });
    }
    report.text = compose(world2, game2, draft2, t);
    return { ok: true, report: game2.fileReport(report) };
  }

  // src/scoring.js
  var FRAMEWORK = [
    {
      key: "accuracy",
      group: "Analytic tradecraft",
      name: "Accuracy of judgments",
      weight: 15,
      standard: "ICD 203, standard 9",
      measures: "The reading earns 70% and the worksheets on file at that time earn 30%. Withholding earns only the worksheet share here."
    },
    {
      key: "uncertainty",
      group: "Analytic tradecraft",
      name: "Expression of uncertainty",
      weight: 15,
      standard: "ICD 203, standard 2",
      measures: "Match confidence and action to the imagery. Withholding after reviewing weak or unusable imagery earns credit here."
    },
    {
      key: "sourcing",
      group: "Analytic tradecraft",
      name: "Sourcing",
      weight: 10,
      standard: "ICD 206",
      measures: "Every cited image bears on the question, and the best image held was cited."
    },
    {
      key: "distinction",
      group: "Analytic tradecraft",
      name: "Evidence distinguished from assumption",
      weight: 10,
      standard: "ICD 203, standard 3",
      measures: "State the limitations of the cited imagery and any outstanding orders for the requirement at filing."
    },
    {
      key: "timeliness",
      group: "Analytic tradecraft",
      name: "Timeliness and relevance",
      weight: 10,
      standard: "ICD 203",
      measures: "The latest report must reach the consumer by the effective deadline. A decision to withhold sends no answer."
    },
    {
      key: "satisfaction",
      group: "Collection management",
      name: "Requirements satisfied by collection",
      weight: 15,
      standard: "JP 2-01",
      measures: "Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline."
    },
    {
      key: "matching",
      group: "Collection management",
      name: "Asset matched to requirement",
      weight: 10,
      standard: "ATP 2-01",
      measures: "Identification or a valid radar fix earns full credit per exposure. Detection alone earns half. Preempted orders are excluded."
    },
    {
      key: "strategy",
      group: "Collection management",
      name: "Collection strategy",
      weight: 10,
      standard: "JP 2-0",
      measures: "Half for priority-one coverage by deadline, half for reports citing usable imagery from independent collectors by deadline."
    },
    {
      key: "preservation",
      group: "Collection management",
      name: "Preservation of collection capability",
      weight: 5,
      standard: "JP 2-01",
      measures: "After collection begins, each loss costs one aircraft and each disabled aircraft costs half."
    }
  ];
  var DEFENSIBLE = { STRONG: ["DISSEMINATE", "QUALIFY"], MODERATE: ["QUALIFY"], WEAK: ["QUALIFY", "WITHHOLD"], NONE: ["WITHHOLD"] };
  var CERT = ["POSSIBLE", "PROBABLE", "CONFIRMED"];
  var weightOf = (pir) => pir.priority === 1 ? 2 : 1;
  var partName2 = (pir, id) => pir.parts.fixed.id === id ? pir.parts.fixed.name : pir.parts.moving.name;
  function evidenceState(pir, shots) {
    if (pir.parts) return partsState(pir, shots);
    const rated = shots.map((shot) => ({ shot, support: supportOf(pir, shot) })).filter((x) => x.support.level !== "none");
    if (!rated.length) return { state: "NONE", best: null, level: "none", readings: [], certainty: null, rated };
    const best = rated.reduce((a, b) => levelRank(b.support.level) > levelRank(a.support.level) ? b : a);
    const identified = rated.filter((x) => levelRank(x.support.level) >= levelRank("identify") && !x.support.deceived);
    let certainty = best.support.certainty;
    if (certainty === "PROBABLE" && new Set(identified.map((x) => isRadar(x.shot.mode) ? "radar" : x.shot.mode)).size >= 2) certainty = "CONFIRMED";
    const state = !identified.length ? "WEAK" : best.support.meets || certainty === "CONFIRMED" ? "STRONG" : "MODERATE";
    return {
      state,
      best,
      level: best.support.level,
      readings: identified.length ? [pir.reading, "CONSISTENT"] : ["CONSISTENT"],
      certainty,
      rated,
      deceived: rated.some((x) => x.support.deceived)
    };
  }
  function partsState(pir, shots) {
    const rated = shots.map((shot) => ({ shot, support: supportOf(pir, shot) })).filter((x) => x.support.level !== "none");
    if (!rated.length) return { state: "NONE", best: null, level: "none", readings: [], certainty: null, rated, parts: {}, complete: false };
    const best = rated.reduce((a, b) => levelRank(b.support.level) > levelRank(a.support.level) ? b : a);
    const needed = Object.keys(pir.parts.shows), kindOf2 = (x) => isRadar(x.shot.mode) ? "radar" : x.shot.mode, parts = {};
    for (const id of [pir.parts.fixed.id, pir.parts.moving.id]) {
      const seen = rated.map((x) => ({ shot: x.shot, support: x.support.parts[id] })).filter((x) => x.support.level !== "none");
      const identified = seen.filter((x) => levelRank(x.support.level) >= levelRank("identify") && !x.support.deceived);
      const top = seen.length ? seen.reduce((a, b) => levelRank(b.support.level) > levelRank(a.support.level) ? b : a) : null;
      parts[id] = {
        seen,
        identified,
        best: top,
        level: top ? top.support.level : "none",
        certainty: identified.length ? top.support.certainty : null,
        meets: seen.some((x) => x.support.meets),
        needed: needed.includes(id),
        reading: pir.parts.shows[id]?.reading ?? null,
        sure: !!pir.parts.shows[id]?.sure
      };
    }
    const got = needed.filter((id) => parts[id].identified.length), complete = got.length === needed.length, deceived = rated.some((x) => x.support.deceived);
    if (!got.length) return { state: "WEAK", best, level: best.support.level, readings: ["CONSISTENT"], certainty: "POSSIBLE", rated, deceived, parts, complete: false };
    const weakest = got.map((id) => parts[id].certainty).reduce((a, b) => CERT.indexOf(b) < CERT.indexOf(a) ? b : a);
    const level = got.map((id) => parts[id].level).reduce((a, b) => levelRank(b) < levelRank(a) ? b : a);
    let certainty = weakest;
    if (certainty === "PROBABLE" && new Set(got.flatMap((id) => parts[id].identified.map(kindOf2))).size >= 2) certainty = "CONFIRMED";
    const strong = got.every((id) => parts[id].meets) || certainty === "CONFIRMED";
    if (!complete) {
      const only = parts[got[0]], reading = only.reading, missing = needed.filter((id) => !got.includes(id));
      if (only.sure) return { state: strong ? "STRONG" : "MODERATE", best, level, readings: [reading, "CONSISTENT"], reading, certainty, rated, deceived, parts, complete: false, missing, satisfied: 0.5 };
      return { state: "MODERATE", best, level, readings: [reading, "CONSISTENT"], reading, certainty: weakest === "CONFIRMED" ? "PROBABLE" : weakest, rated, deceived, parts, complete: false, missing, satisfied: 0.5 };
    }
    return { state: strong ? "STRONG" : "MODERATE", best, level, readings: [pir.reading, "CONSISTENT"], reading: pir.reading, certainty, rated, deceived, parts, complete: true };
  }
  function gradeSheet(world2, game2, pir, shot) {
    const support = supportOf(pir, shot);
    return gradeFinding(pir, support, shot.finding, motionOf(world2, fixesAtFinding(game2, shot), pir, shot, support, shot.finding?.t ?? Infinity));
  }
  function worksheetCredit(world2, game2, pir, shots) {
    const sheets = shots.filter((s) => s.finding);
    return sheets.length ? sheets.reduce((sum, s) => sum + gradeSheet(world2, game2, pir, s).rate, 0) / sheets.length : 0;
  }
  var noCredit = { accuracy: 0, uncertainty: 0, sourcing: 0, distinction: 0 };
  function reviewReport(world2, game2, pir, report) {
    const ordered = shotsAtFiling(game2, report);
    const held = ordered.filter((s) => delivered(s, report.t));
    const pending2 = ordered.filter((s) => !s.bumped && s.availableAt > report.t).length;
    const all = evidenceState(pir, held), notes = [];
    if (report.action === "WITHHOLD") {
      const justified = held.length > 0 && DEFENSIBLE[all.state].includes("WITHHOLD");
      if (!held.length) notes.push("No imagery had arrived. Withholding avoided a guess but left no work to assess.");
      else if (!justified) notes.push("Imagery identified the activity. A report with caveats was possible.");
      else notes.push("The imagery could not establish an answer. Withholding earned credit for judgment.");
      return {
        report,
        ev: all,
        ...noCredit,
        accuracy: 0.3 * worksheetCredit(world2, game2, pir, held),
        uncertainty: justified ? 1 : 0,
        notes
      };
    }
    const cited = citedShots(game2, report, ordered);
    const ev = evidenceState(pir, cited);
    const exploitation = worksheetCredit(world2, game2, pir, cited);
    if (ev.state === "NONE") {
      notes.push("No cited image available at filing showed the activity. Only completed worksheets can earn interpretation credit.");
      return { report, ev, ...noCredit, accuracy: 0.3 * exploitation, notes };
    }
    const right = ev.reading ?? pir.reading;
    const identified = levelRank(ev.level) >= levelRank("identify") && ev.readings.includes(right);
    let reading;
    if (identified) {
      reading = report.reading === right ? 1 : report.reading === "CONSISTENT" ? 0.5 : 0;
      if (reading === 0.5) notes.push("The cited imagery supported a more specific reading.");
      if (!reading) notes.push("The reading conflicts with the cited imagery.");
      if (ev.missing) notes.push(`No cited source covers ${ev.missing.map((id) => partName2(pir, id)).join(" or ")}.`);
    } else {
      reading = report.reading === "CONSISTENT" ? 1 : report.reading === pir.reading ? 0.25 : 0;
      if (reading === 0.25) notes.push("The reading was correct by chance. The imagery supports only detection.");
      if (!reading) notes.push("The cited imagery could only show activity consistent with the question.");
    }
    if (exploitation < 1) notes.push("Review the cited worksheets against the answer key for this requirement.");
    const ceiling = ev.certainty ? CERT.indexOf(ev.certainty) : -1, said = CERT.indexOf(report.certainty);
    const word = ceiling < 0 ? 0 : said === ceiling ? 1 : said < ceiling ? 0.6 : 0;
    if (said > ceiling) notes.push(`The report claimed ${report.certainty}. The imagery supports only ${ev.certainty}.`);
    if (ceiling >= 0 && said < ceiling) notes.push(`The evidence supported higher confidence (${ev.certainty}).`);
    const action2 = DEFENSIBLE[ev.state].includes(report.action) ? 1 : ev.state === "STRONG" ? 0.5 : 0;
    if (!action2) notes.push(`${report.action === "DISSEMINATE" ? "Reported without caveat" : "Reported"} on ${ev.state.toLowerCase()} evidence.`);
    const useful = ev.rated.length / new Set(report.cites).size;
    const bestHeld = all.best && !cited.some((s) => s.id === all.best.shot.id) && levelRank(all.level) > levelRank(ev.level);
    if (bestHeld) notes.push(`A sharper image was held and not cited (${all.best.shot.id}).`);
    if (useful < 1) notes.push("At least one source was unavailable or did not show the activity.");
    const apply2 = applicableLimits(pir, cited, report.t, pending2), stated = new Set(report.limits || []);
    if (pending2 && !stated.has("pending")) notes.push("Additional imagery was on order when the report was filed.");
    if (!pending2 && stated.has("pending")) notes.push("No further imagery was on order at filing.");
    if (ev.deceived && !stated.has("ccd")) notes.push("The report omitted camouflage, concealment and deception.");
    const union = /* @__PURE__ */ new Set([...apply2, ...stated]), hits = [...apply2].filter((x) => stated.has(x)).length;
    const distinction = union.size ? hits / union.size : 1;
    if (distinction < 1) notes.push(`The report covered ${hits} of ${apply2.size} applicable limitations and added ${stated.size - hits}.`);
    return { report, ev, accuracy: 0.7 * reading + 0.3 * exploitation, uncertainty: 0.5 * word + 0.5 * action2, sourcing: useful * (bestHeld ? 0.7 : 1), distinction, notes };
  }
  function deliveryAt(report, deadline, t) {
    if (!report) return t >= deadline ? { status: "missing", delivery: "No report" } : { status: "open", delivery: "Open" };
    if (report.action === "WITHHOLD") return { status: "withheld", delivery: "Withheld" };
    const d = report.delivery;
    if (d.status !== "delivered" || !Number.isFinite(d.at)) return { status: "failed", delivery: "Channel down" };
    if (d.at > t) return { status: "transit", delivery: `In transit · due ${dtg(d.at)}` };
    if (d.at > deadline) return { status: "late", delivery: "Delivered late" };
    return { status: "delivered", delivery: "Delivered on time" };
  }
  function reviewVersion(world2, game2, pir, report, t) {
    const review = reviewReport(world2, game2, pir, report);
    const delivery = deliveryAt(report, pir.deadline, t);
    const sources = new Set(review.ev.rated.filter((x) => !x.support.deceived).map((x) => x.shot.asset));
    const corroborated = report.action !== "WITHHOLD" && report.t <= pir.deadline && sources.size >= 2;
    return { ...review, ...delivery, corroborated };
  }
  function matchingAt(world2, game2, sim, t) {
    const orders = shotsAt(game2, t);
    const all = orders.filter((s) => !s.bumped);
    const located = locatedShots(world2, game2.log.fixes, sim.pirs, t);
    const captures = { taken: all.length, preempted: orders.length - all.length, identified: 0, radarFixes: 0, overlap: 0, detectedOnly: 0 };
    for (const shot of all) {
      const pir = sim.pirs.find((p) => p.id === shot.pir);
      const level = pir ? supportOf(pir, shot).level : "none";
      const identified2 = levelRank(level) >= levelRank("identify");
      const fixed = isRadar(shot.mode) && located.has(shot.id);
      if (identified2) captures.identified++;
      if (fixed) captures.radarFixes++;
      if (identified2 && fixed) captures.overlap++;
      if (!fixed && level === "detect") captures.detectedOnly++;
    }
    const { taken, preempted, identified, radarFixes, overlap, detectedOnly } = captures;
    const credit = identified + radarFixes - overlap + 0.5 * detectedOnly;
    const detail = [taken ? `${taken} exposure${taken === 1 ? "" : "s"} · ${identified} identified` : "No exposures"];
    if (radarFixes) detail.push(`${radarFixes} radar fix${radarFixes === 1 ? "" : "es"} (${overlap} also identified)`);
    if (detectedOnly) detail.push(`${detectedOnly} detection only`);
    if (preempted) detail.push(`${preempted} preempted`);
    return { captures, rate: taken ? credit / taken : 0, detail: detail.join(" · ") };
  }
  function assess(world2, game2, t) {
    const sim = game2.sim, issued = pirsAt(sim, t), rows = [];
    const delivery = { delivered: 0, late: 0, transit: 0, failed: 0, withheld: 0, missing: 0, open: 0 };
    for (const pir of issued) {
      const closed = t >= pir.deadline;
      const shots = shotsAt(game2, t, pir.id).filter((s) => delivered(s, t));
      const inTime = shots.filter((s) => s.availableAt <= pir.deadline);
      const reports = reportsAt(game2, t, pir.id).filter((r) => r.action !== "ESCALATE");
      const latest = reports[0], state = evidenceState(pir, inTime);
      const versions = reports.map((r) => reviewVersion(world2, game2, pir, r, t));
      const { status, delivery: label, corroborated: corroborated2 = false } = versions[0] || deliveryAt(null, pir.deadline, t);
      delivery[status]++;
      const row = {
        pir,
        closed,
        shots,
        reports,
        latest,
        state,
        weight: weightOf(pir),
        counted: !!latest || closed,
        status,
        delivery: label,
        corroborated: corroborated2,
        timeliness: status === "delivered" ? 1 : 0,
        satisfied: state.satisfied ?? (state.state === "STRONG" ? 1 : state.state === "MODERATE" ? 0.5 : 0)
      };
      if (latest) {
        row.review = versions[0];
        row.versions = versions;
      } else if (closed) {
        row.review = { ...noCredit, notes: ["No report was filed by the deadline."] };
      }
      rows.push(row);
    }
    const counted = rows.filter((r) => r.counted), total = counted.reduce((s, r) => s + r.weight, 0) || 1;
    const mean = (pick2) => counted.reduce((s, r) => s + r.weight * pick2(r), 0) / total;
    const matching = matchingAt(world2, game2, sim, t);
    const p1 = counted.filter((r) => r.pir.priority === 1);
    const coverage = p1.length ? p1.reduce((sum2, r) => sum2 + r.satisfied, 0) / p1.length : 0;
    const answers = counted.filter((r) => r.latest && r.status !== "withheld");
    const corroborated = answers.filter((r) => r.corroborated).length;
    const multi = answers.length ? corroborated / answers.length : 0;
    const aircraft = world2.assets.filter(isAircraft).map((a) => aircraftAt(sim, a.id, t));
    const lost = aircraft.filter((a) => a.lost).length, damaged = aircraft.filter((a) => !a.lost && (a.damaged || a.phase === "repair")).length;
    const engaged = matching.captures.taken > 0 && aircraft.length > 0;
    const count = (predicate) => counted.filter(predicate).length;
    const full = (key) => `${count((r) => r.review[key] === 1)} of ${counted.length} PIR${counted.length === 1 ? "" : "s"}`;
    const arrival2 = [`${delivery.delivered} delivered on time`];
    for (const [key, name] of [["late", "late"], ["transit", "in transit"], ["failed", "failed"], ["withheld", "withheld"], ["missing", "missing"]]) {
      if (delivery[key]) arrival2.push(`${delivery[key]} ${name}`);
    }
    const values = {
      accuracy: [
        mean((r) => r.review.accuracy),
        `${full("accuracy")} with fully supported readings and worksheets`,
        "Check each worksheet against the image before citing it. If the subject is unclear, report only what you can see."
      ],
      uncertainty: [
        mean((r) => r.review.uncertainty),
        `${full("uncertainty")} with confidence and action matched to evidence`,
        "Use Possible for detection alone. Withhold if the imagery cannot support a judgment."
      ],
      sourcing: [
        mean((r) => r.review.sourcing),
        `${full("sourcing")} with relevant citations including the best evidence`,
        "Cite the clearest image available at filing. Remove any image that shows none of the activity."
      ],
      distinction: [
        mean((r) => r.review.distinction),
        `${full("distinction")} with all applicable limitations and no extras`,
        "Check the cited images for gaps and include any outstanding orders at filing."
      ],
      timeliness: [
        mean((r) => r.timeliness),
        arrival2.join(" · "),
        delivery.failed ? "Check channel availability and resend failed reports before the deadline." : "Compare channel delay with the deadline. Request an extension if delivery will be late."
      ],
      satisfaction: [
        mean((r) => r.satisfied),
        `${count((r) => r.satisfied === 1)} of ${counted.length} PIR${counted.length === 1 ? "" : "s"} fully covered · ${count((r) => r.satisfied === 0.5)} partial`,
        "Check the resolution needed for each PIR and allow time for commercial imagery to arrive."
      ],
      matching: [
        matching.rate,
        matching.detail,
        "Check light, cloud and angle before capture. Mark valid radar fixes on moving contacts."
      ],
      strategy: [
        0.5 * coverage + 0.5 * multi,
        `${Math.round(coverage * 100)}% priority-one coverage · ${corroborated} of ${answers.length} report${answers.length === 1 ? "" : "s"} corroborated`,
        coverage < 1 ? "Secure usable imagery for priority-one PIRs first. Cite a second collector where possible." : "Cite usable imagery from two different collectors in the report before the deadline."
      ],
      preservation: [
        engaged ? Math.max(0, 1 - (lost + 0.5 * damaged) / aircraft.length) : 0,
        `${aircraft.length} aircraft · ${lost} lost · ${damaged} disabled` + (engaged ? "" : " · no collection"),
        "Check threat zones before tasking and withdraw at the warning if another sensor can cover the PIR."
      ]
    };
    const components = FRAMEWORK.map((c) => {
      const [rate2, detail, tip] = values[c.key];
      return { ...c, rate: rate2, points: Math.round(rate2 * c.weight * 10) / 10, detail, tip };
    });
    const sum = (group) => Math.round(components.filter((c) => !group || c.group === group).reduce((s, c) => s + c.points, 0) * 10) / 10;
    const score = Math.round(sum());
    return {
      score,
      band: score >= 85 ? "Highly defensible" : score >= 70 ? "Defensible" : score >= 50 ? "Partly defensible" : "Needs work",
      tradecraft: sum("Analytic tradecraft"),
      collection: sum("Collection management"),
      components,
      requirements: rows,
      delivery,
      captures: matching.captures,
      pending: issued.length - counted.length,
      aircraft: { lost, damaged, total: aircraft.length }
    };
  }
  function groundTruth(pir) {
    return {
      reading: pir.reading,
      variant: pir.variant,
      truth: pir.truth,
      label: pir.truth_label || (pir.variant === "true" ? "As the requirement feared" : ""),
      finding: pir.finding,
      twist: pir.variant !== "true"
    };
  }

  // src/outbrief-picture.js
  var clock = (t) => dtg(t).slice(3);
  var names = { radar: "Radar", satellite: "Satellite", MALE: "MALE", HALE: "HALE" };
  var source = (r) => names[r.source] || r.source;
  var percent = (n) => Math.round(n * 100) + "%";
  var activities = {
    radar: "Radar contacts",
    satellite: "Satellite looks",
    airfield: "Airfield looks"
  };
  function pictureHistory(watch, end) {
    if (!watch?.reviews?.length) return [];
    const reports = watch.reports.filter((r) => r.noticed <= end && r.t <= r.noticed).slice().sort((a, b) => a.noticed - b.noticed || a.t - b.t);
    const byId = new Map(reports.map((r) => [r.id, r]));
    let cursor = 0;
    return watch.reviews.filter((r) => r.t <= end).map((review) => {
      const news = [];
      while (cursor < reports.length && reports[cursor].noticed <= review.t)
        news.push(reports[cursor++]);
      const forecast = review.forecast.map((p) => {
        const basis = p.reports.map((id) => byId.get(id)).filter((r) => r && r.noticed <= review.t);
        return { ...p, basis };
      }).filter((p) => p.basis.length);
      return { t: review.t, forecast, news, patrols: review.patrols };
    });
  }
  function note(r, world2) {
    const place2 = r.base ? world2.bases[r.base]?.name || r.base : "sector " + r.sector;
    const seen = r.count === 0 ? "no aircraft" : r.count + " aircraft";
    return source(r) + " saw " + seen + (r.base ? " at " : " in ") + place2 + " at " + clock(r.t) + ". Report received " + clock(r.noticed) + ".";
  }
  function graph(world2, history, esc2) {
    const start2 = 113, width = 640, y = 31, dy = 21;
    const offset = (t) => start2 + width * t / world2.duration;
    const labels = Object.keys(world2.sectors).sort();
    const height = y + dy * (labels.length + 3) + 7;
    const guides = Array.from({ length: 7 }, (_, i) => {
      const t = i * world2.duration / 6, x = offset(t);
      return `<path d="M${x} 21 V${height - 5}" stroke="currentColor" opacity=".21"/>
      <text x="${x}" y="13" text-anchor="middle">${clock(t)}</text>`;
    });
    const bands = labels.map((id, i) => {
      const row = y + dy * i;
      return `<text x="0" y="${row + 4}">Sector ${esc2(id)}</text>
      <rect x="${start2}" y="${row - 7}" width="${width}" height="14" fill="currentColor" opacity=".07"/>` + history.map(({ t, forecast }, j) => {
        const p = forecast.find((a) => a.sector === id);
        if (!p) return "";
        const w = Math.max(1, offset(history[j + 1]?.t ?? world2.duration) - offset(t) - 1);
        const title = clock(t) + " · " + percent(p.confidence) + " · " + p.basis.map((r) => note(r, world2)).join(" ");
        return `<rect x="${offset(t)}" y="${row - 7}" width="${w}" height="14" fill="#e47c5c" opacity="${0.15 + p.confidence * 0.85}"><title>${esc2(title)}</title></rect>`;
      }).join("");
    });
    const observations = history.flatMap((h) => h.news);
    const looks = Object.entries(activities).map(([id, name], i) => {
      const row = y + dy * (labels.length + i);
      const hits = observations.filter((r) => id === "airfield" ? r.base : r.source === id && (id !== "radar" || r.count));
      return `<text x="0" y="${row + 4}">${name}</text>
      <path d="M${start2} ${row} h${width}" stroke="currentColor" opacity=".18"/>` + hits.map((r) => `<circle cx="${offset(r.noticed)}" cy="${row}" r="3" stroke="#459fae" fill="${r.count ? "#459fae" : "none"}"><title>${esc2(note(r, world2))}</title></circle>`).join("");
    });
    return `<svg class="ob-history" viewBox="-2 0 778 ${height}" width="100%" role="img" aria-label="Red estimates by sector and incoming observations in watch time">
    <g fill="currentColor" font-family="monospace" font-size="11">${guides.join("")}${bands.join("")}${looks.join("")}</g></svg>`;
  }
  function pictureHtml(world2, watch, esc2) {
    const history = pictureHistory(watch, world2.duration);
    if (!history.length) return "";
    const entries = [];
    let before = null;
    for (const { t, forecast, patrols } of history) {
      const lead = forecast[0];
      const change = lead?.sector !== before?.sector;
      if (change || patrols.length) {
        const plot = lead ? "Sector " + lead.sector + " · " + percent(lead.confidence) : "No current lead";
        const evidence = lead?.basis.map((r) => note(r, world2)).join(" ") || "Confidence fell below the reporting threshold.";
        const moves = patrols.map((m) => m.id + (m.reason === "investigate" ? " moved in to investigate sector " : " resumed patrol in sector ") + m.sector + ".");
        entries.push(`<tr><td>${clock(t)}</td><td>${esc2(plot)}</td><td>${esc2(evidence)}${moves.length ? `<small>${esc2(moves.join(" "))}</small>` : ""}</td></tr>`);
      }
      before = lead;
    }
    const reports = history.reduce((sum, r) => sum + r.news.length, 0);
    const line = entries.length ? `<details><summary>Review changes in Red’s estimate and patrol routes (${entries.length})</summary>
      <table><thead><tr><th>Review</th><th>Leading estimate</th><th>Evidence and patrol changes</th></tr></thead>
      <tbody>${entries.join("")}</tbody></table></details>` : "<p>No sector stood out as a likely destination during the watch.</p>";
    return `<div class="ob-picture"><h4>Where Red expected Blue aircraft</h4>
    <p>The commander received ${reports} reports by the last review. A drop in the aircraft count at a base could suggest a departure. Red had to infer the destination. Confidence faded as observations aged.</p>
    <div class="ob-history-scroll">${graph(world2, history, esc2)}</div>
    <p>Brighter orange means higher confidence. Dots mark when reports arrived. Hollow circles mark looks that found no aircraft.</p>
    ${line}</div>`;
  }

  // outbrief.js
  function stagesOf(world2, sim) {
    const at = redStages(world2), edges = [0, at.blind, at.deny, world2.duration];
    return world2.doctrine.stages.slice(0, 3).map((st, i) => ({ ...st, from: edges[i], until: edges[i + 1], orders: sim.red.filter((r) => r.stage === st.key) }));
  }
  function orderCount(log, orders) {
    return log?.command === 1 ? orders.reduce((n, o) => n + o.moves.length, 0) : orders.length;
  }
  function redOrders(world2, game2, t) {
    if (t !== world2.duration) throw new Error("The watch is still running.");
    const { role, objective } = world2.doctrine.commander;
    return {
      role,
      objective,
      reviews: game2.sim.reviews,
      capacity: world2.meta.red_capacity,
      counts: game2.log?.agents?.length ? agentCounts(game2.log, t) : void 0,
      stages: stagesOf(world2, game2.sim).map(({ name, intent, from: from2, until, orders }) => ({
        name,
        intent,
        from: dtg(from2),
        until: dtg(until),
        count: orderCount(game2.log, orders),
        estimate: orders.length ? orders[0].estimate.lines.join(" ") : "",
        moves: orders.flatMap((order2) => order2.moves.map(({ label, target, rationale, effect }) => ({
          issued: dtg(order2.t),
          label,
          target: String(target),
          rationale: redReason(game2.log, order2, rationale),
          effect,
          source: redSource(game2.log, order2.t) || void 0
        })))
      }))
    };
  }
  var esc = (s) => String(s ?? "").replaceAll("\0", "�").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var STATE = { STRONG: "Strong: identified at the level asked", MODERATE: "Moderate: identified, below the level asked", WEAK: "Weak: detected, not identified", NONE: "None" };
  function priorityBadge(pir) {
    const rank = esc(pir.priority);
    return `<span class="wf-priority p${rank}" title="Priority 1 is highest. The PIR number identifies the requirement.">Priority ${rank}</span>`;
  }
  var way = (course3, kn) => kn < STOPPED_KN ? "drifting, " + kn.toFixed(1) + " kt" : `${String(Math.round(course3) % 360).padStart(3, "0")}° at ${kn.toFixed(1)} kt`;
  function trackHtml(world2, game2, pir, t) {
    const v = trackReview(world2, game2.log.fixes || [], game2.log.shots, pir, t);
    if (!v) return "";
    const sim = game2.sim, name = (id) => findCollector(world2, id)?.name || id;
    const holds = sim.holds.filter((h) => h.pir === pir.id && h.from <= t).map((h) => {
      const mine = sim.contacts.filter((c) => c.hold === h.n && c.t <= t), first2 = mine[0], last = mine.at(-1);
      if (!first2) return null;
      const truth = (c) => {
        const s = trackState(pir.track, c.at);
        return { lat: s.lat, lon: s.lon };
      };
      return { ...h, first: first2, last, reports: mine.length, firstTruth: truth(first2), missKm: km(first2, truth(first2)) };
    }).filter(Boolean);
    const all = [...v.points, ...v.reports, ...v.fixes, ...holds.map((h) => h.first)], lat0 = (Math.min(...all.map((p) => p.lat)) + Math.max(...all.map((p) => p.lat))) / 2, lon0 = (Math.min(...all.map((p) => p.lon)) + Math.max(...all.map((p) => p.lon))) / 2;
    const k = Math.cos(lat0 * Math.PI / 180), xy = (p) => [(p.lon - lon0) * 111.19 * k, -(p.lat - lat0) * 111.19];
    const span2 = Math.max(20, ...all.map((p) => Math.abs(xy(p)[0])), ...all.map((p) => Math.abs(xy(p)[1]) * 1.6)) * 1.15, W = 560, H = 350, sc = W / 2 / span2;
    const at = (p) => {
      const [x, y] = xy(p);
      return [(W / 2 + x * sc).toFixed(1), (H / 2 + y * sc).toFixed(1)];
    };
    const bar = [5, 10, 20, 50, 100, 200].reduce((a, b) => b * sc <= 140 ? b : a, 5);
    const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="True track of ${esc(pir.id)} with the reports and fixes" style="max-width:100%;height:auto;background:#0b1c26;border:1px solid #2c4756">
    <polyline points="${v.points.map((p) => at(p).join(",")).join(" ")}" fill="none" stroke="#ff8f7c" stroke-width="2"/>
    ${v.points.filter((p) => p.t % 10800 === 0).map((p) => {
      const [x, y] = at(p);
      return `<circle cx="${x}" cy="${y}" r="3" fill="#ff8f7c"/><text x="${+x + 6}" y="${+y - 5}" fill="#ffc9bf" font-size="10" font-family="ui-monospace,monospace">${dtgOf(p.t).slice(3)}</text>`;
    }).join("")}
    ${v.reports.map((r) => {
      const [x, y] = at(r), [tx, ty] = at(r.truth);
      return `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="#f1d2a0" stroke-width="1" stroke-dasharray="3 3"/><path d="M${x} ${+y - 6}l6 11h-12z" fill="none" stroke="#f1d2a0" stroke-width="1.5"/>`;
    }).join("")}
    ${v.fixes.map((f) => {
      const [x, y] = at(f), [tx, ty] = at(f.truth), c = f.sound ? "#9dff7a" : "#ffffff";
      return `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="${c}" stroke-width="1" stroke-dasharray="2 3"/><path d="M${+x - 5} ${+y - 5}l10 10m0-10l-10 10" stroke="${c}" stroke-width="2"/>`;
    }).join("")}
    <line x1="14" y1="${H - 14}" x2="${14 + bar * sc}" y2="${H - 14}" stroke="#cfdde4" stroke-width="2"/><text x="14" y="${H - 20}" fill="#cfdde4" font-size="10" font-family="ui-monospace,monospace">${bar} km</text>
    ${holds.map((h) => {
      const [x, y] = at(h.first), c = h.subject ? "#75dcff" : "#ffffff";
      return `<path d="M${x} ${+y - 6}l6 6l-6 6l-6-6z" fill="none" stroke="${c}" stroke-width="1.8"/>` + (h.last !== h.first ? (([lx, ly]) => `<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${c}" stroke-width="1" stroke-dasharray="1 3"/>`)(at(h.last)) : "");
    }).join("")}
    <text x="${W - 12}" y="16" fill="#cfdde4" font-size="10" text-anchor="end" font-family="ui-monospace,monospace">N ↑ · true track ─ · report △ · your fix ✕ · crew's contact ◇</text></svg>`;
    const rows = [
      ...v.reports.map((r) => ({ t: r.received, html: `<tr><td>${dtg(r.received)}</td><td>Report ${esc(r.id)}: the subject at ${dtgOf(r.t)}</td><td>${r.missKm.toFixed(1)} km from where it was</td>
      <td>reported ${r.kn < STOPPED_KN ? "no way on" : `${esc(String(r.course).padStart(3, "0"))}° at ${esc(r.kn)} kt`}; over the three hours before it had made good ${way(r.trueCourse, r.trueKn)}</td></tr>` })),
      ...v.fixes.map((f) => ({ t: f.t, html: `<tr><td>${dtg(f.t)}</td><td>Your fix on ${esc(f.shot)}, exposed ${dtg(f.at)}</td><td>${f.missKm.toFixed(1)} km from where it was</td><td>${f.sound ? "on the subject" : "<b>a mark on empty sea</b>: it misled your estimate"}</td></tr>` })),
      ...holds.map((h) => ({ t: h.from, html: `<tr><td>${dtg(h.from)}</td><td>${esc(name(h.asset))}'s crew held a contact${h.until != null && h.until <= t ? ` until ${dtg(h.until)}` : " to the end"}: ${h.reports} contact report${h.reports === 1 ? "" : "s"}</td>
      <td>${h.subject ? `${h.missKm.toFixed(1)} km from where it was` : `${h.missKm.toFixed(0)} km from the subject`}</td><td>${h.subject ? "the subject; found with " + esc(SENSOR_WORDS[h.foundBy] || "its sensor") + ", examined " + (h.by === "turret" ? "with the turret" : "by radar alone") : "<b>not the subject</b>: neutral vessels close together, taken by radar alone for the group reported" + (h.end === "overruled" ? "; you overruled the crew" : h.end === "parted" ? "; given up when they parted" : h.end === "report" ? "; given up on a new locating report" : "")}</td></tr>` })),
      ...sim.rejections.filter((r) => r.pir === pir.id && r.t <= t).map((r) => ({ t: r.t, html: `<tr><td>${dtg(r.t)}</td><td>${esc(name(r.asset))}'s crew examined a contact and passed it over</td><td>${km(r, trackState(pir.track, r.t)).toFixed(0)} km from the subject</td><td>neutral vessels close together, not in company</td></tr>` })),
      ...v.shots.map((s) => ({ t: s.t, html: `<tr><td>${dtg(s.t)}</td><td>Exposure ${esc(s.id)}</td><td></td><td>the subject was making ${way(s.course, s.kn)}: ${esc(s.answers.course)}, ${esc(s.answers.speed)}</td></tr>` }))
    ].sort((a, b) => a.t - b.t);
    return `<div class="ob-track"><small style="display:block">WHERE IT REALLY WENT · ${dtgOf(v.from)} TO ${dtg(v.to)}</small>${svg}
    <p class="wf-explainer">${v.fixes.length ? `You held ${v.fixes.length} fix${v.fixes.length === 1 ? "" : "es"}, ${v.fixes.filter((f) => f.sound).length} on the subject.` : "You made no fix on this subject."}
      ${holds.length ? `Aircraft crews held ${holds.length} contact${holds.length === 1 ? "" : "s"}, ${holds.filter((h) => h.subject).length} of them the subject. A crew's contact report places a contact; it is not a fix of yours and identifies nothing.` : ""}
      Legs: ${v.legs.map((l) => `${dtgOf(l.t).slice(3)} ${way(l.course, l.kn)}`).join("; ")}.</p>
    <table class="ob-shots"><thead><tr><th>When</th><th>What you held</th><th>Position</th><th>Course and speed</th></tr></thead><tbody>${rows.map((r) => r.html).join("")}</tbody></table></div>`;
  }
  function outbriefHtml(world2, game2, t) {
    const a = assess(world2, game2, t), sim = game2.sim;
    const groups3 = [...new Set(a.components.map((c) => c.group))];
    const score = `<section class="ob-score"><div class="ob-total"><strong>${a.score}</strong><span>/ 100</span><b>${esc(a.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${a.tradecraft} / 60</b></span><span>Collection management <b>${a.collection} / 40</b></span></div>
    ${groups3.map((g) => `<table><caption>${esc(g)}</caption><tbody>${a.components.filter((c) => c.group === g).map((c) => `<tr><td><b>${esc(c.name)}</b><small>${esc(c.standard)} · ${esc(c.measures)}</small></td><td><i style="--rate:${Math.round(c.rate * 100)}%"></i></td><td>${c.points} / ${c.weight}</td><td>${esc(c.detail)}<small class="ob-tip">${esc(c.tip)}</small></td></tr>`).join("")}</tbody></table>`).join("")}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`;
    const reqs = a.requirements.map((r) => {
      const truth = groundTruth(r.pir), rep = r.latest;
      const parted = r.pir.parts || null, words = parted ? { [parted.fixed.id]: parted.fixed.name, [parted.moving.id]: parted.moving.name } : null, subject = parted ? sim.pirs.find((p) => p.of === r.pir.id) : null;
      const shots = r.shots.map((s) => {
        const sup = supportOf(r.pir, s), asset = findCollector(world2, s.asset), grade = s.finding ? gradeSheet(world2, game2, r.pir, s) : null;
        const byPart = sup.parts ? Object.entries(sup.parts).filter(([, v]) => v.level !== "none").map(([id, v]) => `${esc(words[id])}: <b>${esc(v.level)}</b>`).join("; ") : "";
        return `<tr><td>${esc(s.id)}${parted ? `<small> of ${esc(partOfShot(world2, s))}</small>` : ""}</td><td>${esc(asset?.name || s.asset)} · ${esc(s.mode)}</td><td>${dtg(s.t)}</td><td>${s.gsd.toFixed(2)} m · ${esc(TIER_TEXT[tierOf(s.gsd)])}</td>
        <td>${byPart || `<b>${esc(sup.level)}</b>`}${sup.why ? " · " + esc(sup.why) : ""}${s.fx?.ccd ? " · CCD" : ""}${s.fx?.dazzle ? " · dazzled" : ""}${s.fx?.jam ? " · jammed" : ""}</td>
        <td>${grade ? Math.round(grade.rate * 100) + "% of worksheet" : "not exploited"}</td></tr>`;
      }).join("");
      const best = r.shots.map((s) => supportOf(r.pir, s)).sort((x, y) => ["none", "detect", "identify", "classify", "target"].indexOf(y.level) - ["none", "detect", "identify", "classify", "target"].indexOf(x.level))[0];
      const key = best ? answerKey(r.pir, { level: "target", deceived: false }) : [];
      return `<article class="ob-req ${truth.twist ? "twist" : ""}"><header><b>${esc(r.pir.id)}</b>${priorityBadge(r.pir)}<span>${esc(r.pir.title)}</span><time>LTIOV ${dtg(r.pir.deadline)}</time></header>
      <h4>${esc(r.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${truth.twist ? " · NOT WHAT THE QUESTION ASSUMED" : ""}</small><p>${esc(truth.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${esc(truth.finding)}</p>
        <p class="ob-key">${key.map((k) => `<span>${k.part ? `<i>${esc(words[k.part])}</i> · ` : ""}${esc(k.prompt)}: <b>${esc(k.determinable ? k.answer : "nothing was there to show")}</b></span>`).join("")}</p>
        ${parted ? `<p class="ob-parts">Asked in two parts. ${[parted.fixed.id, parted.moving.id].map((id) => {
        const shown = parted.shows[id], got = r.state.parts?.[id];
        return `<b>${esc(words[id][0].toUpperCase() + words[id].slice(1))}</b>: ${!shown ? id === parted.moving.id && subject?.absent ? "nothing was there; no image could show it, and none was needed" : "by itself it settled nothing" : `by itself it supports "${esc(READINGS[shown.reading].label)}"${shown.sure ? " and settles that" : ", probable at most"}`}; ${got?.identified.length ? "you identified it" : got?.seen.length ? "you imaged it and could not identify it" : "you held no image of it"}.`;
      }).join(" ")}
          ${r.state.complete ? "The parts you held answer the requirement together." : r.state.missing ? `You held part of the answer: the requirement is half satisfied.` : ""}</p>` : ""}</div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${rep ? (rep.action === "WITHHOLD" ? "Withheld." : `<b>${esc(READINGS[rep.reading]?.label)}</b>, ${esc(rep.certainty?.toLowerCase())}. `) + esc(r.delivery) + "." : "No report filed."}
        ${rep && rep.action !== "WITHHOLD" ? rep.reading === r.pir.reading ? ' <i class="ok">Matches the ground truth.</i>' : ' <i class="miss">The ground truth was: ' + esc(READINGS[r.pir.reading].label) + ".</i>" : ""}</p>
        <p>Imagery held by the deadline: <b>${esc(STATE[r.state.state])}</b>.</p>
        ${(r.review?.notes || []).length ? `<ul>${r.review.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}</div>
      ${trackHtml(world2, game2, subject || r.pir, t)}
      ${shots ? `<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${shots}</tbody></table>` : '<p class="wf-empty">No imagery was collected.</p>'}
    </article>`;
    }).join("");
    const red = `<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${esc(world2.doctrine.commander.role)}. ${esc(world2.doctrine.commander.objective)}</p>
    <p class="wf-explainer">Red reviewed the situation ${esc(sim.reviews)} times during the watch and could prepare or carry out ${esc(world2.meta.red_capacity)} measures at once. The times below show when the commander issued each order. Its effects begin after a delay.</p>
    ${pictureHtml(world2, sim.redWatch, esc)}
    ${stagesOf(world2, sim).map((st) => `<article><header><b>${esc(st.name)} · ${dtg(st.from)} to ${dtg(st.until)}</b><span>${orderCount(game2.log, st.orders)} order${orderCount(game2.log, st.orders) === 1 ? "" : "s"}</span></header><p>${esc(st.intent)}</p>
      ${st.orders.length ? `<p class="ob-est">${st.orders[0].estimate.lines.map(esc).join(" ")}</p>` : ""}
      <ul>${st.orders.flatMap((p) => p.moves.map((m) => `<li><b>${dtg(p.t).slice(3)} · ${esc(m.label)}</b> · ${esc(String(m.target))}<small>${esc(redReason(game2.log, p, m.rationale))}</small><i>${esc(m.effect)}</i></li>`)).join("") || "<li>No order.</li>"}</ul></article>`).join("")}
    <p class="wf-explainer">Red also followed public orbits, its own forces and the channels used for Blue reports. Doctrine draws on ${world2.doctrine.sources.map(esc).join(", ")}.</p></section>`;
    const rulings = sim.events.filter((e) => e.caseId && e.reason);
    const white = rulings.length ? '<section class="ob-air"><h3>White Cell rulings</h3><ul>' + rulings.map((e) => "<li><time>" + dtg(e.t) + "</time> <b>" + esc(e.title) + "</b> " + esc(e.detail).replaceAll("\n", "<br>") + "</li>").join("") + "</ul></section>" : "";
    const losses = sim.events.filter((e) => ["aircraft_lost", "aircraft_damaged", "turned_away"].includes(e.kind));
    const air = losses.length ? `<section class="ob-air"><h3>Aircraft</h3><ul>${losses.map((e) => `<li><time>${dtg(e.t)}</time> <b>${esc(e.title)}</b> ${esc(e.detail)}${e.risk ? `<small>${esc(e.risk.why)}</small>` : ""}</li>`).join("")}</ul></section>` : "";
    return score + `<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${reqs}</section>` + air + red + white;
  }
  function printableOutbrief(world2, game2, t) {
    if (t !== world2.duration) throw new Error("The watch is still running.");
    const reports = reportsAt(game2, t).reverse().map((r) => `<article><h4>${esc(r.id)} · ${esc(r.pir)} · ${dtg(r.t)}</h4><pre>${esc(r.text)}</pre></article>`).join("");
    return `<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>Watchfloor outbrief · seed ${esc(world2.seed)}</title><style>
    .ob-picture{break-inside:avoid}.ob-picture summary{cursor:pointer}.ob-picture td{vertical-align:top}
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{overflow-wrap:anywhere;white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor · Operation CORAL SENTRY · outbrief</h1>
    <p>${esc(world2.meta.classification)} · seed ${esc(world2.seed)} · ${esc(world2.meta.load)} load · weather: ${esc(world2.meta.weather_pattern)} · through ${dtg(t)} <span class="ob-close">${new Date(Date.parse(world2.epoch) + 1e3 * t).toISOString().slice(0, 10)}</span> · all imagery computer-generated</p>
    ${outbriefHtml(world2, game2, t)}<h3>Reports as filed</h3>${reports || "<p>None.</p>"}</html>`;
  }

  // cues.js
  function eventTitle(event) {
    return event.kind === "inject" && event.title.endsWith(" to the decision") ? "J2 · Reporting status" : event.title;
  }
  function reportLate2({ latest, pir }) {
    if (!latest) return false;
    if (latest.action === "WITHHOLD") return latest.t > pir.deadline;
    return latest.delivery.status === "delivered" && latest.delivery.at > pir.deadline;
  }
  function needsReport2(state) {
    return state.status === "open" || state.status === "not delivered" || state.status === "in transit" && reportLate2(state);
  }
  function crewNoticeActions(kind, at) {
    if (!at || at.lost || at.damaged) return ["requirement"];
    if (kind === "on_station") return ["operate"];
    if (kind === "contact") return ["operate", "requirement"];
    if (kind === "crew_search") return ["watch", "hold"];
    return ["task", "requirement"];
  }
  function crewNoticeActive(sim, event, t) {
    const { asset, pir, kind } = event;
    const at = aircraftAt(sim, asset, t);
    if (!at || at.lost || at.damaged) return false;
    if (!["on_station", "contact", "crew_search", "search_suspended", "search_covered"].includes(kind)) return true;
    if (at.phase !== "station" || at.pir !== pir || t >= pirAt(sim, pir, t).deadline) return false;
    if (kind === "contact") return holdAt(sim, asset, t)?.pir === pir;
    const crew = crewAt(sim, asset, t);
    if (kind === "search_suspended") return crew?.state === "waiting";
    if (kind === "crew_search" || kind === "search_covered") return ["search", "examine"].includes(crew?.state);
    return true;
  }
  function planningEvents(game2, cues2) {
    const times = /* @__PURE__ */ new Set();
    for (const c of cues2) {
      times.add(c.t);
      times.add(c.pass?.end);
      times.add(c.event?.end);
      times.add(c.event?.reportBy);
    }
    for (const p of game2.sim.pirs) {
      times.add(p.issued);
      times.add(p.baseDeadline);
      for (const change of p.changes) {
        times.add(change.t);
        times.add(change.deadline);
      }
    }
    for (const r of game2.log.reports) {
      times.add(r.t);
      times.add(r.delivery?.at);
    }
    for (const shot of game2.log.shots) times.add(shot.t);
    return [...times].filter(Number.isFinite).sort((a, b) => a - b).map((t) => ({ t }));
  }
  function watchCues(w, game2) {
    const S = { game: game2, raised: /* @__PURE__ */ new Set(), alert: null };
    const sim = () => game2.sim;
    const asked = (id) => requirementId(sim().pirs.find((p) => p.id === id)) || id;
    function cueList() {
      if (S.cues && S.cuesRevision === S.game.revision && S.cuesShots === S.game.log.shots.length && S.cuesReports === S.game.log.reports.length) return S.cues;
      const list = [];
      for (const e of sim().events) {
        if ([
          "on_station",
          "aircraft_lost",
          "aircraft_damaged",
          "turned_away",
          "fuel",
          "sat_interrupted",
          "comms_down",
          "airspace_closed",
          "threat",
          "counter_recon",
          "air_contact",
          "air_dispatch",
          "air_result",
          "white_event",
          "tip",
          "locating",
          "metoc",
          "inject",
          "crew_search",
          "contact",
          "contact_lost",
          "contact_released",
          "search_exhausted",
          "search_suspended",
          "search_covered"
        ].includes(e.kind) && e.t > 0)
          list.push({ t: e.t, kind: "event", event: e });
        if (e.kind === "pir_issued" && e.t > 0) list.push({ t: e.t, kind: "pir", pir: e.pir, event: e });
      }
      for (const pir of sim().pirs) {
        for (const pass of accessList(w, pir, pir.issued, w.duration)) list.push({ t: pass.start, kind: "pass", pass, pir: pir.id });
        if (!pir.of) {
          for (const c of [{ t: pir.baseDeadline }, ...pir.changes.map((x) => ({ t: x.deadline }))]) if (c.t - 3600 > pir.issued) list.push({ t: c.t - 3600, kind: "ltiov", pir: pir.id });
        }
      }
      for (const s of S.game.log.shots) if (!s.bumped && s.availableAt > s.t) list.push({ t: s.availableAt, kind: "delivery", shot: s.id, pir: s.pir });
      const rank = { pir: 0, event: 1, ltiov: 2, pass: 3, delivery: 4 };
      for (const c of list) c.key = [c.kind, c.t, c.pir || "", c.pass?.sat || "", c.event ? c.event.kind + (c.event.asset || "") + c.event.title : "", c.shot || ""].join(":");
      S.planTimes = planningEvents(S.game, list);
      S.cuesReports = S.game.log.reports.length;
      S.cuesRevision = S.game.revision;
      S.cues = list.sort((a, b) => a.t - b.t || rank[a.kind] - rank[b.kind]);
      S.cuesShots = S.game.log.shots.length;
      return S.cues;
    }
    function holds(cue, hold) {
      const t = cue.t;
      if (cue.kind === "pass") {
        if (hold.passes === "off") return false;
        const pir = pirAt(sim(), cue.pir, t), sat = w.satellites.find((s) => s.id === cue.pass.sat);
        if (!pir || t >= pir.deadline || hold.passes === "p1" && pir.priority !== 1) return false;
        if (cue.pass.dark || satelliteStatus(w, sim(), sat, t).down) return false;
        return needsReport2(requirementState(w, S.game, asked(pir.id), t));
      }
      if (cue.kind === "ltiov") {
        const pir = pirAt(sim(), cue.pir, t);
        return Math.abs(pir.deadline - 3600 - t) < 1 && needsReport2(requirementState(w, S.game, pir.id, t));
      }
      return hold.events || cue.kind === "pir" || ["contact", "air_contact", "air_result"].includes(cue.event?.kind);
    }
    function senderOf(cue) {
      const kind = cue.event?.kind, crew = w.briefing?.speakers || [];
      const role = kind === "air_result" || kind === "air_dispatch" ? /\bJ2\b/ : kind === "metoc" || kind === "white_event" ? /white cell|metoc/i : cue.kind === "pass" || cue.kind === "delivery" || cue.event?.side === "blue" ? /collection/i : /\bJ2\b/;
      const who = crew.find((c) => role.test(c.role));
      return who ? `${who.name} · ${who.role.split(" · ")[0]}` : null;
    }
    function describe(c, now) {
      const { t, pass, event: e, pir, shot } = c;
      if (c.kind === "pass") {
        const sat = w.satellites.find((s) => s.id === pass.sat);
        const target = pirAt(sim(), pir, t);
        return {
          tone: "blue",
          title: `${sat.name} in access · ${pir}`,
          detail: `${pass.mode} · ${Math.round(pass.end - pass.start)} s · max elevation ${Math.round(pass.maxElevation)}° at ${dtg(pass.tca).slice(3)}
${target.title}. Best GSD at maximum elevation.`,
          until: pass.end,
          pass,
          actions: ["operate"]
        };
      }
      if (c.kind === "pir") return { tone: "amber", title: e.title, detail: e.detail, actions: ["requirement"] };
      if (c.kind === "ltiov") {
        const state = requirementState(w, game2, pir, t);
        const { latest } = state;
        const message = !latest ? "No report filed." : reportLate2(state) ? `${latest.id} will arrive after the deadline. Try a faster channel.` : `${latest.id} did not go out. Try another channel.`;
        return {
          tone: "amber",
          title: `${pir} · LTIOV ${dtg(state.pir.deadline)}`,
          detail: message + "\n" + state.pir.question,
          due: pir,
          until: state.pir.deadline,
          filing: latest?.id,
          actions: ["report", "requirement"]
        };
      }
      if (c.kind === "delivery") return {
        tone: "blue",
        title: shot + " delivered",
        detail: `Commercial imagery, ${pir}, in the library.`,
        actions: ["exploit"]
      };
      const result = { title: eventTitle(e), detail: e.detail, tone: "blue", actions: [] };
      if (e.kind === "air_contact") {
        if (!game2.log.airReports?.some((r) => r.contact === e.contact && r.t <= now))
          result.actions.push("reportAirContact");
        return { ...result, until: e.reportBy };
      }
      if (e.kind === "air_result" || e.kind === "air_dispatch") return { ...result, actions: ["reviewAirCase"] };
      result.tone = e.severity === "critical" ? "red" : e.side === "blue" ? "blue" : e.severity === "major" ? "amber" : "white";
      if (["on_station", "contact", "crew_search", "search_exhausted", "contact_lost", "contact_released", "search_suspended", "search_covered"].includes(e.kind)) {
        result.actions = crewNoticeActions(e.kind, aircraftAt(sim(), e.asset, now));
        if (result.actions[0] !== "requirement") result.crew = e;
      } else if (["threat", "airspace_closed", "comms_down", "sat_interrupted", "metoc"].includes(e.kind))
        result.actions.push("threat");
      else if (e.pir) result.actions.push("requirement");
      return result;
    }
    function raise(c, now) {
      S.raised.add(c.key);
      S.alert = {
        key: c.key,
        t: c.t,
        kind: c.kind,
        eventKind: c.event?.kind,
        from: senderOf(c),
        asset: c.pass?.sat || c.event?.asset,
        pir: c.pir || c.event?.pir,
        shot: c.shot,
        contact: c.event?.contact,
        ...describe(c, now)
      };
    }
    function active(t) {
      const a = S.alert;
      if (!a || a.until && t >= a.until || t < a.t) return null;
      if (a.due) {
        const st = requirementState(w, game2, a.due, t);
        if (st.pir.deadline !== a.until || st.latest?.id !== a.filing || !needsReport2(st)) return null;
      }
      if (a.crew && !crewNoticeActive(sim(), a.crew, t)) return null;
      const { crew, ...view } = a;
      if (game2.log.agents?.length && a.eventKind) {
        const current = cueList().find((c) => c.key === a.key);
        if (!current && game2.log.command === 1) return null;
        if (current?.event?.agent) view.detail = current.event.detail;
      }
      return view;
    }
    function status(t) {
      const cues2 = cueList();
      let i = eventIndex(cues2, t, true);
      while (i < cues2.length && S.raised.has(cues2[i].key)) i++;
      const cue = active(t);
      if (!cue) S.alert = null;
      return { cue, nextCue: cues2[i]?.t ?? w.duration, nextPlan: S.planTimes[eventIndex(S.planTimes, t)]?.t ?? w.duration };
    }
    function choose({ mode, t, from: from2 = t, high = from2, hold = {}, saved = {}, limit }) {
      const options = { passes: "all", events: true, ...hold };
      const cues2 = cueList();
      if (mode === "restore") {
        S.raised = new Set(Array.isArray(saved.raised) ? saved.raised : []);
        S.alert = null;
        const c = saved.alert && cues2.find((x) => x.key === saved.alert);
        if (c && holds(c, options)) raise(c, t);
      } else if (mode === "dismiss") {
        S.alert = null;
      } else if (mode === "manual") {
        const c = cues2.find((x) => x.t >= high && !S.raised.has(x.key) && holds(x, options));
        t = c ? c.t : w.duration;
        if (Number.isFinite(limit) && limit >= high && limit < w.duration && limit <= t) {
          S.alert = null;
          return { t: limit, deferred: true, ...status(limit) };
        }
        if (c) raise(c, t);
        else S.alert = null;
      } else if (mode === "auto") {
        if (t > from2 && t > high) {
          let chosen;
          for (let i = eventIndex(cues2, from2, true); i < cues2.length && cues2[i].t <= t; i++) {
            const c = cues2[i];
            if (Number.isFinite(limit) && limit >= high && c.t >= limit) break;
            if (S.raised.has(c.key) || !holds(c, options)) continue;
            if (!chosen || c.event?.kind === "air_contact") chosen = c;
            if (c.event?.kind === "air_result") {
              chosen = c;
              break;
            }
          }
          if (chosen) raise(chosen, t);
        }
      } else throw new Error("Unknown cue selection mode.");
      return { t, ...status(t) };
    }
    function snapshot(high) {
      return {
        raised: cueList().filter((c) => c.t >= high - 1 && S.raised.has(c.key)).map((c) => c.key),
        alert: S.alert?.key ?? null
      };
    }
    return { choose, status, snapshot };
  }

  // debrief-replay.js
  function pin(p, place2) {
    return Number.isFinite(p?.lat) && Number.isFinite(p?.lon) ? { lat: p.lat, lon: p.lon, place: place2 } : {};
  }
  function debriefReplay(world2, game2, t) {
    if (t !== world2.duration) throw new Error("The watch is still running.");
    const { sim, log } = game2, events = [], sectors = Object.values(world2.sectors);
    const lanes2 = ["Watch", "Flights", "Imagery", "Reports", "OPFOR"];
    const assetName = (id) => world2.assets.find((a) => a.id === id)?.name || id;
    const subject = (id, time) => {
      const p = sim.pirs.find((r) => r.id === id);
      return p ? pin(truthAt(world2, p, time), p.title) : {};
    };
    function add(lane, time, title, detail, location = {}, extra = {}) {
      if (time >= 0 && time <= t) events.push({ lane, t: time, title, detail, ...location, ...extra });
    }
    const at = redStages(world2);
    const stages = world2.doctrine.stages.slice(0, 3).map(({ key }, stage) => {
      const moves = [];
      for (const order2 of sim.red.filter((r) => r.stage === key)) for (const m of order2.moves) {
        const outage = sim.satOutages.find((o) => o.sat === m.target && o.from === m.from);
        const sector = world2.sectors[m.target] || world2.sectors[outage?.sector] || world2.sectors[/\bover sector ([A-Z])\b/.exec(m.rationale)?.[1]];
        const site = sector || world2.bases[m.target];
        const loc = m.type === "REROUTE" ? pin(groupAt(sim, m.target, order2.t), m.target) : pin(site, site?.name);
        const move = moves.length;
        moves.push({ t: order2.t, from: m.from, until: outage?.until ?? m.until, calledOff: !!m.calledOff, ...loc });
        add(4, order2.t, m.label + " · " + m.target, redReason(log, order2, m.rationale) + "\n\n" + m.effect, loc, { stage, move });
      }
      return { t: [0, at.blind, at.deny][stage], moves };
    });
    for (const e of sim.events) {
      const site = world2.sectors[e.sector] || world2.bases[e.base] || world2.asat.find((p) => p.id === e.site);
      const aircraft = aircraftAt(sim, e.asset, e.t);
      const where = aircraft ? pin(aircraft, assetName(e.asset)) : site ? pin(site, site.name) : subject(e.pir, e.t);
      const lane = e.side === "red" || ["airspace_closed", "counter_recon", "threat", "sat_interrupted"].includes(e.kind) ? 4 : e.side === "blue" ? 1 : 0;
      add(lane, e.t, eventTitle(e), e.detail, where, { loss: e.kind === "aircraft_lost" });
    }
    for (const o of log.orders) {
      const task = o.crew ? "Crew · " + o.crew : o.rtb ? "Return to base" : o.pir + " · " + o.profile;
      add(
        1,
        o.t,
        assetName(o.asset) + " · " + task,
        o.id + "   /   " + task,
        o.rtb || o.crew ? pin(aircraftAt(sim, o.asset, o.t), assetName(o.asset)) : subject(o.pir, o.t)
      );
    }
    for (const r of log.intercepts || []) if (r.choice && Number.isFinite(r.responded))
      add(
        1,
        r.responded,
        assetName(r.asset) + " · " + r.choice,
        "J-20 warning · " + r.pir + "\nResponse after " + Math.round(r.responded - r.t) + " seconds.",
        pin(aircraftAt(sim, r.asset, r.responded), assetName(r.asset))
      );
    for (const s of log.shots) {
      const status = s.bumped ? "Order displaced" : s.availableAt > s.t ? "Delivery " + dtg(s.availableAt) : "Available immediately";
      const resolution = Number.isFinite(s.gsd) ? "   /   " + s.gsd.toFixed(2) + " m GSD" : "";
      const where = subject(s.pir, s.t);
      add(2, s.t, s.id + " · " + assetName(s.asset), s.pir + "   /   " + s.mode + resolution + "\n" + status, where);
      const versions = (log.worksheets?.[s.id]?.prior || []).map((v) => v.finding);
      if (s.finding) versions.push(s.finding);
      versions.forEach((f, i) => {
        const body = (f.answers || []).map((a) => a.prompt + " · " + a.answer).join("\n");
        add(2, f.t, s.id + " · Worksheet " + (i + 1), [body, f.note].filter(Boolean).join("\n\n") || s.pir, where);
      });
    }
    for (const f of log.fixes || []) add(2, f.t, f.pir + (f.clear ? " · Fix cleared" : " · Fix marked"), f.id + "   /   " + f.shot, pin(f, "Analyst fix"));
    for (const r of log.reports) {
      const via = r.channel ? "   /   " + r.channel : "";
      const deadline = sim.pirs.find((p) => p.id === r.pir)?.deadline ?? r.deadline;
      const ruling = r.action === "ESCALATE" && whiteExtension(sim, r.pir, r.t);
      const outcome = ruling ? { status: ruling.ruling, delivery: ruling.label + "\n" + ruling.reason } : r.action === "ESCALATE" ? { status: "extended", delivery: "LTIOV extension granted" } : deliveryAt(r, deadline, t);
      const stamp = ["late", "delivered"].includes(outcome.status) ? "   /   " + dtg(r.delivery.at) : "";
      const status = (r.retryOf ? "   /   Retry of " + r.retryOf : "") + "\n" + outcome.delivery + stamp;
      const refs = r.cites?.length ? "\n" + r.cites.join(" · ") : "";
      add(3, r.t, r.pir + " · " + r.action, r.id + via + status + refs + "\n\n" + (r.comment || r.reading || ""), subject(r.pir, r.t));
    }
    events.sort((a, b) => a.t - b.t);
    const trails = [];
    for (const [id, ac] of sim.aircraft) {
      const times = new Set(ac.timeline.map((r) => r.t));
      for (let time = 0; time <= t; time += 300) times.add(time);
      if (ac.lostAt != null) times.add(ac.lostAt);
      const path2 = [];
      for (const time of [...times].sort((a, b) => a - b)) {
        if (time > t) break;
        const p = aircraftAt(sim, id, time);
        if (p.airborne || path2.at(-1)?.[3]) path2.push([time, p.lat, p.lon, p.airborne]);
        if (p.lost) break;
      }
      if (path2.length) trails.push({ name: assetName(id), path: path2 });
    }
    return { events, lanes: lanes2, stages, trails, sectors: sectors.map((s) => ({ ...pin(s, s.name), id: s.id })) };
  }

  // src/evidence.js
  var CLOUD_ALT = 1700;
  var TILE = 512;
  var CLOUD_LAYERS = [[5200, 0.956, 0.292, 0.4], [8300, 0.616, 0.788, 0.33], [37e3, 0.423, -0.906, 0.27]];
  var COVER_STEP = 16e3;
  var COVER_NODES = 12;
  var COVER_SECONDS = 120;
  var RAD11 = Math.PI / 180;
  var unit8 = (v) => Math.max(0, Math.min(1, v));
  var cloudTile;
  function clouds() {
    if (cloudTile) return cloudTile;
    let s = 20261215;
    const rnd = () => {
      s = Math.imul(s, 1664525) + 1013904223 >>> 0;
      return s / 4294967296;
    };
    const field = new Float32Array(TILE * TILE);
    for (let o = 0; o < 6; o++) {
      const n = 4 << o, grid = Float32Array.from({ length: n * n }, rnd), amp = 0.55 ** o;
      const cell = new Uint16Array(TILE), weight = new Float64Array(TILE);
      for (let x = 0; x < TILE; x++) {
        const u = x / TILE * n;
        cell[x] = Math.floor(u);
        const f = u - cell[x];
        weight[x] = f * f * (3 - 2 * f);
      }
      for (let y = 0; y < TILE; y++) {
        const row = cell[y] * n, next = (cell[y] + 1) % n * n, b = weight[y];
        for (let x = 0; x < TILE; x++) {
          const i = cell[x], j = (i + 1) % n, a = weight[x];
          field[y * TILE + x] += amp * ((1 - b) * ((1 - a) * grid[row + i] + a * grid[row + j]) + b * ((1 - a) * grid[next + i] + a * grid[next + j]));
        }
      }
    }
    let lo = Infinity, hi = -Infinity;
    for (const v of field) {
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    for (let i = 0; i < field.length; i++) {
      field[i] = (field[i] - lo) / (hi - lo);
    }
    const sorted = new Float32Array(field.length), W = CLOUD_LAYERS.map((l) => l[3]);
    for (let i = 0; i < field.length; i++) sorted[i] = W[0] * field[i] + W[1] * field[(i * 7919 + 104729) % field.length] + W[2] * field[(i * 15485863 + 49979687) % field.length];
    sorted.sort();
    const read2 = (u, v) => {
      const x = (u % 1 + 1) % 1 * TILE, y = (v % 1 + 1) % 1 * TILE, i = Math.floor(x) % TILE, j = Math.floor(y) % TILE, a = x - Math.floor(x), b = y - Math.floor(y);
      const at = (p, q) => field[q % TILE * TILE + p % TILE];
      return (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1));
    };
    const threshold = (cover) => cover < 0.012 ? 2 : sorted[Math.min(sorted.length - 1, Math.floor((1 - unit8(cover)) * sorted.length))] ?? 2;
    const sample = (x, z, d) => CLOUD_LAYERS.reduce((sum, [size, c, sn, share], i) => sum + share * read2((c * x + sn * z) / size + d[i][0], (-sn * x + c * z) / size + d[i][1]), 0);
    return cloudTile = { sample, threshold };
  }
  function windowOf(crop) {
    const whole = crop.part || crop, w = Math.min(4, 3 * whole.width / whole.height), h = Math.min(3, 4 * whole.height / whole.width), z = crop.zoom;
    const x = 2 * z - w * (0.5 + (crop.x || 0)), y = 1.5 * z - h * (0.5 + (crop.y || 0));
    if (!crop.part) return { full: [4 * z, 3 * z], x, y, w, h };
    const { u0, v0, u1, v1 } = crop.part;
    return { full: [4 * z, 3 * z], x: x + u0 * w, y: y + v0 * h, w: (u1 - u0) * w, h: (v1 - v0) * h };
  }
  function groundScale(extent, crop) {
    return extent * windowOf(crop).w / (4 * crop.zoom) / crop.width;
  }
  var cropOf = (view, size) => ({ zoom: view.zoom, x: view.cropX || 0, y: view.cropY || 0, width: size.width, height: size.height, part: view.part || null });
  function fieldOf2(extent, crop) {
    return groundScale(extent, crop) * crop.width;
  }
  function coverField(world2, frame, centre, t, fixed) {
    if (fixed != null) return { key: "fixed/" + fixed, values: new Float32Array(COVER_NODES * COVER_NODES).fill(fixed), n: COVER_NODES, box: [-1e7, -1e7, 2e7, 2e7], at: () => fixed };
    const hours = Math.floor(t / COVER_SECONDS) * COVER_SECONDS / 3600, n = COVER_NODES, half = (n - 1) / 2;
    const i0 = Math.round(centre.x / COVER_STEP - half), j0 = Math.round(centre.z / COVER_STEP - half), values = new Float32Array(n * n);
    const east = 1 / (METRES_PER_DEGREE * Math.cos(frame.lat * RAD11)), north = 1 / METRES_PER_DEGREE;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++)
      values[j * n + i] = cloudFraction(world2.weather, frame.lat - (j0 + j) * COVER_STEP * north, frame.lon + (i0 + i) * COVER_STEP * east, hours);
    const x0 = i0 * COVER_STEP, z0 = j0 * COVER_STEP;
    const at = (x, z) => {
      const u = Math.max(0, Math.min(n - 1.0001, (x - x0) / COVER_STEP)), v = Math.max(0, Math.min(n - 1.0001, (z - z0) / COVER_STEP)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * n + i;
      return (1 - b) * ((1 - a) * values[o] + a * values[o + 1]) + b * ((1 - a) * values[o + n] + a * values[o + n + 1]);
    };
    return { key: [frame.id, i0, j0, hours].join("/"), values, n, box: [x0 - COVER_STEP / 2, z0 - COVER_STEP / 2, n * COVER_STEP, n * COVER_STEP], at };
  }
  function driftOf(world2, frame, t) {
    const f = world2.weather.flow, cos = Math.cos(frame.lat * RAD11), wrap = (v) => (v % 1 + 1) % 1;
    const x = -f.u * METRES_PER_DEGREE * cos / 3600 * t, z = f.v * METRES_PER_DEGREE / 3600 * t;
    return CLOUD_LAYERS.map(([size, c, sn]) => [wrap((c * x + sn * z) / size), wrap((-sn * x + c * z) / size)]);
  }
  function dazzleRadius(view, extent, crop) {
    const whole = crop.part || crop, shape = Math.hypot(1, whole.height / whole.width), reach = 0.16 + 0.5 * view.dazzle, metres = groundScale(extent, crop);
    if (view.detector) return reach * view.detector * shape / metres;
    return reach * fieldOf2(extent, { zoom: crop.zoom, width: whole.width, height: whole.height }) * shape * Math.min(2.2, Math.sqrt(Math.max(1, crop.zoom))) / metres;
  }
  function groundProjector(view, crop, aim) {
    const plan2 = view.orbital || Number.isFinite(view.radarTrack);
    const bearing2 = (view.orbital ? 0 : plan2 ? view.radarTrack : view.azimuth + 180) * RAD11;
    const dip = (plan2 ? 90 : Math.max(2, Math.min(89.9, view.elevation))) * RAD11;
    const c = Math.cos(bearing2), s = Math.sin(bearing2), down = Math.sin(dip), forward = plan2 ? 0 : Math.cos(dip);
    const scale = groundScale(view.extent, crop);
    const range = Math.max(550, Math.min(15e3, scale * crop.width * 1.14));
    return (x, z) => {
      x -= aim.x;
      z -= aim.z;
      const right = x * c + z * s, ahead = x * s - z * c;
      const depth = range + ahead * forward;
      if (depth <= 0) return { x: Infinity, y: Infinity };
      const factor = range / depth / scale;
      return { x: 0.5 + right * factor / crop.width, y: 0.5 - ahead * down * factor / crop.height };
    };
  }
  function evidenceShown(world2, view, t, size, pir, evidence, frame = frameFor(world2, view.at)) {
    const aim = toLocal(frame, view.at), site = toLocal(frame, truthAt(world2, pir, t)), radar2 = isRadar(view.mode), w = size.width, h = size.height;
    const crop = cropOf(view, size), screen = groundProjector(view, crop, aim);
    const a = view.azimuth * RAD11, slope = CLOUD_ALT / Math.tan(Math.max(4, view.elevation) * RAD11);
    const laser = view.flare ? toLocal(frame, view.flare) : aim, centre = screen(laser.x, laser.z), blind = view.dazzle > 0 ? dazzleRadius(view, view.extent, crop) * 0.62 : 0;
    const tile = clouds(), d = driftOf(world2, frame, t), sky = radar2 ? null : coverField(world2, frame, aim, t, view.cover);
    let seen = 0, total = 0;
    for (const anchor of evidence) for (const [ox, oz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const x = site.x + anchor.x + ox * anchor.r, z = site.z + anchor.z + oz * anchor.r, p = screen(x, z);
      total++;
      if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) continue;
      if (blind && Math.hypot((p.x - centre.x) * w, (p.y - centre.y) * h) < blind) continue;
      if (sky) {
        const cx = x + Math.sin(a) * slope, cz = z - Math.cos(a) * slope;
        if (tile.sample(cx, cz, d) > tile.threshold(sky.at(cx, cz)) + 0.01) continue;
      }
      seen++;
    }
    return total ? seen / total : 0;
  }
  var previousDeck;
  function deckUniforms(world2, view, t) {
    if (isRadar(view.mode)) return null;
    const frame = frameFor(world2, view.at), aim = toLocal(frame, view.at);
    const a = view.azimuth * RAD11, slope = CLOUD_ALT / Math.tan(Math.max(4, view.elevation) * RAD11);
    const x = aim.x + Math.sin(a) * slope, z = aim.z - Math.cos(a) * slope;
    const half = (COVER_NODES - 1) * 0.5;
    const key = [
      frame.id,
      Math.round(aim.x / COVER_STEP - half),
      Math.round(aim.z / COVER_STEP - half),
      Math.floor(t / COVER_SECONDS),
      view.cover
    ].join("/");
    if (world2 !== previousDeck?.world || key !== previousDeck.key)
      previousDeck = { world: world2, key, sky: coverField(world2, frame, aim, t, view.cover) };
    const sky = previousDeck.sky, tile = clouds();
    const edge = (cx, cz) => tile.threshold(sky.at(cx, cz));
    const threshold = edge(x, z), h = 600;
    const gradient = (u, v) => Math.max(-2e-5, Math.min(2e-5, (u - v) / (2 * h)));
    const dx = threshold > 1 ? 0 : gradient(edge(x + h, z), edge(x - h, z));
    const dz = threshold > 1 ? 0 : gradient(edge(x, z + h), edge(x, z - h));
    const f = world2.weather.flow, k = t * METRES_PER_DEGREE / 3600;
    return { x: x - f.u * k * Math.cos(frame.lat * RAD11), z: z + f.v * k, threshold, dx, dz };
  }

  // src/settlement.js
  function settlement(blocks) {
    const made = blocks.map((b) => {
      const c = Math.cos(b.yaw), s = Math.sin(b.yaw), [fx, fz] = b.from, [tx, tz] = b.to;
      const map = (x, z) => [tx + (x - fx) * c + (z - fz) * s, tz - (x - fx) * s + (z - fz) * c];
      return { ...b, map };
    });
    const named = (name) => {
      const b = made.find((q) => q.name === name);
      if (!b) throw new Error("no block " + name);
      return b;
    };
    const at = (x, z) => made.find(({ box: [x0, z0, x1, z1] }) => x >= x0 && x <= x1 && z >= z0 && z <= z1) || null;
    return {
      named,
      point(x, z, block) {
        return (block ? named(block) : at(x, z))?.map(x, z) || null;
      },
      heading: (degrees2, name) => ((degrees2 - named(name).yaw * 180 / Math.PI) % 360 + 360) % 360
    };
  }

  // src/yulin-coast.js
  var EAST = { lat: 18.196, lon: 109.558 };
  var WEST = { lat: 18.203, lon: 109.694 };
  var eastPiers = [
    [[-582.2, -1065.9], [-550.5, -1038.9], [-133, -1591.4], [-169.5, -1609.1]],
    [[-277.1, -967.5], [-249.5, -944.7], [154.9, -1470.7], [114.6, -1486.6]],
    [[7.4, -846], [35.8, -821.5], [439.7, -1348.5], [400.1, -1365.7]],
    [[277.4, -705.3], [306.6, -682.1], [673.1, -1157.8], [698.3, -1138.7], [710.1, -1153.4], [680.9, -1173.9], [721.6, -1227.6], [683.3, -1244], [648.9, -1203.6], [625.3, -1219.4], [612.8, -1203.8], [639.7, -1184.1]],
    [[559.9, -587.4], [591.9, -558.4], [1014.2, -1111.5], [975.5, -1127.7]],
    [[502.8, 54.5], [779.8, 169.9], [795.2, 132.9], [518.2, 17.5]],
    [[772.2, -217.9], [1012.5, -120.6], [1030.8, -145], [785.2, -247.3]],
    [[982.3, -488.9], [1220.4, -393.3], [1239.7, -418.5], [994.3, -519.1]]
  ];
  var westPiers = [
    [[-963.9, -1317.5], [-957.5, -1295.6], [-790.9, -1343.8], [-797.2, -1365.7]],
    [[-915.7, -1122.5], [-910, -1102.6], [-689.3, -1163.8], [-694.6, -1185.9]],
    [[-860.6, -929.6], [-855.3, -909.6], [-633, -970.5], [-639.5, -992.9]],
    [[-806.1, -735.2], [-800.4, -716.7], [-577.1, -778], [-583.4, -799.4]],
    [[-752.4, -543.4], [-747.7, -522.5], [-521.7, -585.4], [-528, -607.6]],
    [[-694.5, -349.8], [-688.3, -331.7], [-451.1, -397.1], [-464.9, -416.9]]
  ];

  // src/yulin-plan.js
  var RAD12 = Math.PI / 180;
  var mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  var far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  function axisOf(roots, heads) {
    const root = mid(...roots), head = mid(...heads), long = far(root, head);
    return { root, head, long, wide: Math.min(far(...roots), far(...heads)), way: [(head[0] - root[0]) / long, (head[1] - root[1]) / long] };
  }
  var four = (p) => {
    const [a, b, c, d] = [p[0], p[1], p[2], p[3]];
    return axisOf([c, d], [a, b]);
  };
  var FINGERS = eastPiers.slice(0, 5).map((p, i) => i === 3 ? axisOf([p[6], p[7]], [p[0], p[1]]) : four(p));
  var SHORT = eastPiers.slice(5).map((p) => axisOf([p[1], p[2]], [p[0], p[3]]));
  var BOATS = westPiers.map((p) => axisOf([p[2], p[3]], [p[0], p[1]]));
  var along = (pier, m, right = 0) => [pier.root[0] + pier.way[0] * m - pier.way[1] * right, pier.root[1] + pier.way[1] * m + pier.way[0] * right];
  var CARRIER = [[173, 1167], [220, 1276], [756, 1036], [712, 920]];
  var CARRIER_AXIS = axisOf([CARRIER[2], CARRIER[3]], [CARRIER[0], CARRIER[1]]);
  var zAlong = ([x, z]) => Math.atan2(x, z);
  var xAlong = ([x, z]) => Math.atan2(-z, x);
  var QUAY = -196;
  var BERTHS = [-405, -135, 135, 405];
  var BERTH_AT = 400;
  var quayA = FINGERS[0].root;
  var quayB = FINGERS[4].root;
  var quayYaw = xAlong([quayB[0] - quayA[0], quayB[1] - quayA[1]]);
  var quayMid = mid(quayA, quayB);
  var quayLength = far(quayA, quayB);
  var slid = (dz) => {
    const s = Math.sin(quayYaw), c = Math.cos(quayYaw);
    return [quayMid[0] + dz * s, quayMid[1] + dz * c];
  };
  var berth = (x, i) => {
    const f = FINGERS[i], out = [-f.way[1], f.way[0]];
    return { name: "berth" + (i + 1), box: [0, 0, 0, 0], holds: [x - 135, QUAY - 3, x + 135, QUAY + 60], from: [x, QUAY], to: along(f, BERTH_AT, f.wide / 2), yaw: zAlong(out) };
  };
  var valley = { to: [2215, -1770], yaw: 40 * RAD12 };
  var EAST_BLOCKS = [
    ...BERTHS.map(berth),
    // the quay strip, and the marshalling lanes brought up behind it (the store of containers that stood between them is at the stores)
    { name: "quay", box: [-645, -262, 645, -100], holds: [-645, -262, 645, QUAY + 3], from: [0, QUAY], to: quayMid, yaw: quayYaw },
    { name: "lanes", box: [-645, -521, 645, -400], from: [0, -400], to: slid(-262 - QUAY), yaw: quayYaw },
    { name: "store", box: [-645, -400, 645, -262], from: [57, -500], to: valley.to, yaw: valley.yaw },
    { name: "fuel", box: [700, -351, 750, 290], from: [725, 270], to: FINGERS[4].head, yaw: zAlong(FINGERS[4].way) },
    { name: "service", box: [862, -345, 1290, 130], from: [1045, -135], to: along(SHORT[1], 6), yaw: zAlong(SHORT[1].way) },
    { name: "service road", box: [1140, -404, 1190, -345], from: [1045, -135], to: along(SHORT[1], 6), yaw: zAlong(SHORT[1].way) },
    { name: "slips", box: [-1430, -255, -1150, 80], from: [-1290, 41], to: [690, 280], yaw: zAlong([-0.832, -0.554]) },
    { name: "floats", box: [1440, 680, 1700, 730], from: [1470, 704], to: [-150, 2360], yaw: 0 },
    { name: "yard", box: [-800, -905, 910, -335], from: [57, -620], to: valley.to, yaw: valley.yaw }
  ];
  var FACE = -150;
  var PIERS = [-450, -250, -50, 150];
  var wall = (t) => [-589 + 0.811 * t, -1609 - 0.584 * t];
  var wallYaw = xAlong([-0.811, 0.584]);
  var HOLD2 = FACE + 12;
  var WEST_BLOCKS = [
    ...PIERS.map((x, i) => ({ name: "pier" + (i + 1), box: [x - 32, -149, x + 32, 60], from: [x, 30], to: BOATS[i].head, yaw: zAlong(BOATS[i].way) })),
    { name: "jetty", box: [385, -154, 485, 130], from: [435, FACE], to: [-638, -1484], yaw: zAlong([-0.72, -0.69]) },
    { name: "camp west", box: [-762, -565, 8, -421], from: [-380, -490], to: [420, -1800], yaw: 30 * RAD12 },
    { name: "camp east", box: [8, -565, 762, -421], from: [380, -490], to: [745, -1525], yaw: 60 * RAD12 },
    { name: "docks", box: [-430, -421, -50, -90], holds: [-430, -421, -50, HOLD2], from: [-50, FACE], to: wall(334), yaw: wallYaw },
    { name: "sheds", box: [-706, -421, -430, -90], holds: [-706, -421, -430, HOLD2], from: [-430, FACE], to: wall(718), yaw: wallYaw },
    { name: "basin", box: [-50, -421, 215, -90], holds: [-50, -421, 215, HOLD2], from: [82.5, -285], to: [1140, -1690], yaw: 45 * RAD12 },
    { name: "landing", box: [700, -440, 850, -225], from: [770, -315], to: [460, -2060], yaw: 75 * RAD12 },
    { name: "pontoon", box: [745, -224, 800, -170], from: [773, -196], to: [-690, -1560], yaw: 0 },
    { name: "halls", box: [215, -421, 706, -150], from: [458, -285], to: [880, -1325], yaw: 60 * RAD12 },
    { name: "point", box: [-664, 255, -230, 625], from: [-540, 262], to: wall(-30), yaw: zAlong([0.811, -0.584]) },
    { name: "quarters", box: [-870, 255, -664, 625], from: [-760, 446], to: [300, -2320], yaw: 35 * RAD12 }
  ];
  var STANDS = {
    SORTIE: { base: EAST, point: [0, 0] },
    AMPHIB: { base: EAST, point: [40, -1260] },
    SUBS: { base: WEST, point: [-440, -1318] }
  };
  var about = (blocks, [x, z]) => settlement(blocks.map((b) => ({ ...b, to: [b.to[0] - x, b.to[1] - z] })));
  var eastSite = (point) => about(EAST_BLOCKS, point);
  var westSite = (point) => about(WEST_BLOCKS, point);

  // src/sorties.js
  var FIELD = {
    runway: 165,
    taxiway: 75,
    // the centrelines, in v
    west: -1600,
    east: 1400,
    // the runway's ends, in u
    throats: [-250, 250],
    // where the apron joins the taxiway
    lane: 22,
    // the taxi lane along the front of the stands
    lineUp: -1570,
    turnOff: 440,
    // the links used to reach the runway and to leave it
    touchdown: -1300,
    // where the wheels meet the runway
    bearing: 224.86
    // the runway's true bearing as it is flown, toward the south-west
  };
  var WING_DELAY = 20;
  var WING_TRAIL = 3;
  var SPEED_UP = 50;
  var SLOW_DOWN = 70;
  var GLIDE = Math.tan(3 * Math.PI / 180);
  var GLIDE_FROM = 9e3;
  var LINE_UP2 = 45;
  var AIRFRAMES2 = {
    2: { push: 3.4, unstick: 78, turn: 3200, over: 72, brake: 2.3, climb: 9, descend: 9 },
    // a pair of fighters
    1: { push: 1.3, unstick: 52, turn: 2200, over: 50, brake: 1.6, climb: 24, descend: 20 }
    // one large uncrewed aircraft
  };
  var KNOT2 = 0.5144;
  var RAD13 = Math.PI / 180;
  var unit9 = (v) => Math.max(0, Math.min(1, v));
  var ease2 = (v) => {
    const t = unit9(v);
    return t * t * (3 - 2 * t);
  };
  function path(points) {
    const run = [0];
    for (let i = 1; i < points.length; i++) run.push(run[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const at = (d) => {
      const s = Math.max(0, Math.min(run.at(-1), d));
      let i = 1;
      while (i < run.length - 1 && run[i] < s) i++;
      const f = run[i] > run[i - 1] ? (s - run[i - 1]) / (run[i] - run[i - 1]) : 0;
      return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * f, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * f];
    };
    const pose2 = (d, span2) => {
      const a = at(d - span2 / 2), b = at(d + span2 / 2), here = at(d);
      return { u: here[0], v: here[1], heading: Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6 ? Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD13 : null };
    };
    return { length: run.at(-1), at, pose: pose2 };
  }
  var laid2 = /* @__PURE__ */ new WeakMap();
  function plan(sortie, spot) {
    let bySpot = laid2.get(sortie);
    if (!bySpot) laid2.set(sortie, bySpot = /* @__PURE__ */ new Map());
    const key = spot.join();
    if (bySpot.has(key)) return bySpot.get(key);
    const F = FIELD, air = AIRFRAMES2[sortie.slots.length] || AIRFRAMES2[2], [su, sv] = spot;
    const start2 = F.lineUp + LINE_UP2;
    const lane = sv < 0 ? -40 : F.lane;
    const out = path([[su, sv], [su, lane], [F.throats[0], lane], [F.throats[0], F.taxiway], [F.lineUp, F.taxiway], [F.lineUp, F.runway - 12], [start2 - 16, F.runway], [start2, F.runway]]);
    const rollTime = air.unstick / air.push, rollLength = air.unstick ** 2 / (2 * air.push), liftOff = start2 + rollLength;
    const theta = (sortie.bearing - F.bearing) * RAD13, cu = sortie.range_km * 1e3 * Math.cos(theta), cv = sortie.range_km * 1e3 * Math.sin(theta);
    const ax = -Math.sin(theta), ay = Math.cos(theta), nx = Math.cos(theta), ny = Math.sin(theta), half = sortie.leg_km * 500, r = air.turn;
    const track = [];
    for (const [side2, from2] of [[1, -1], [-1, 1]]) {
      track.push([cu + ax * half * from2 + nx * r * side2, cv + ay * half * from2 + ny * r * side2], [cu - ax * half * from2 + nx * r * side2, cv - ay * half * from2 + ny * r * side2]);
      for (let k = 1; k < 12; k++) {
        const a = k / 12 * Math.PI;
        track.push([cu - ax * (half + r * Math.sin(a)) * from2 + nx * r * side2 * Math.cos(a), cv - ay * (half + r * Math.sin(a)) * from2 + ny * r * side2 * Math.cos(a)]);
      }
    }
    const lap = path([...track, track[0]]);
    const depart = [[liftOff, F.runway], [liftOff + 7e3, F.runway], track[0]], final = [F.west - 1e4, F.runway], home = [[...final], [F.touchdown, F.runway]];
    const airTime = sortie.on - (sortie.off + rollTime), speed = sortie.kn * KNOT2;
    const fixed = path(depart).length + Math.hypot(track[0][0] - final[0], track[0][1] - final[1]) + path(home).length;
    const laps = Math.max(1, Math.round((speed * airTime - fixed) / lap.length));
    const flight = path([...depart, ...Array.from({ length: laps }, () => [...track.slice(1), track[0]]).flat(), ...home]);
    const stop = F.touchdown + air.over ** 2 / (2 * air.brake);
    const back = path([[F.touchdown, F.runway], [Math.max(stop, F.turnOff), F.runway], [Math.max(stop, F.turnOff), F.taxiway], [F.throats[1], F.taxiway], [F.throats[1], lane], [su, lane], [su, sv]]);
    const cruise = (flight.length - air.unstick * SPEED_UP / 2 - air.over * SLOW_DOWN / 2) / (airTime - SPEED_UP / 2 - SLOW_DOWN / 2);
    const flown2 = (s) => {
      const a = Math.max(0, Math.min(airTime, s)), up = Math.min(a, SPEED_UP), down = Math.max(0, a - (airTime - SLOW_DOWN));
      return air.unstick * up + (cruise - air.unstick) * up * up / (2 * SPEED_UP) + cruise * (a - up) - (cruise - air.over) * down * down / (2 * SLOW_DOWN);
    };
    const made = { out, rollTime, rollLength, flight, airTime, flown: flown2, cruise, back, air, climbOver: sortie.alt_m * air.climb, descendOver: sortie.alt_m * air.descend + 6e3 };
    bySpot.set(key, made);
    return made;
  }
  function sortiePose(sortie, wing, t, spot) {
    const p = plan(sortie, spot), late = wing ? WING_DELAY : 0;
    const parked = { phase: "parked", u: spot[0], v: spot[1], y: 0, heading: null };
    if (t < sortie.taxi + late || t >= sortie.in + late) return parked;
    const air0 = sortie.off + p.rollTime, sinceUp = t - air0 - WING_DELAY, toGo = sortie.on - t;
    const lag = wing ? WING_TRAIL + (WING_DELAY - WING_TRAIL) * Math.max(1 - ease2(sinceUp / 90), 1 - ease2(toGo / 150)) : 0, at = t - (t < sortie.off + late ? late : lag);
    if (at < sortie.off) {
      const taxi2 = ease2((at - sortie.taxi) / (0.88 * (sortie.off - sortie.taxi)));
      const hold = wing ? 90 : 0;
      const d = (p.out.length - hold) * taxi2 + hold * ease2((t - sortie.off) / WING_DELAY);
      return { phase: "taxi", ...p.out.pose(d, 24), y: 0 };
    }
    if (at < air0) {
      const s2 = at - sortie.off, d = 0.5 * p.air.push * s2 * s2;
      return { phase: "roll", u: FIELD.lineUp + LINE_UP2 + d, v: FIELD.runway, y: 0, heading: 0 };
    }
    if (at < sortie.on) {
      const d = p.flown(at - air0), left = p.flight.length - d;
      const slope = Math.min(left, GLIDE_FROM) * GLIDE, y = Math.min(sortie.alt_m * ease2(d / p.climbOver), slope + (sortie.alt_m - GLIDE_FROM * GLIDE) * ease2((left - GLIDE_FROM) / p.descendOver));
      return { phase: "air", ...p.flight.pose(d, 500), y };
    }
    const s = at - sortie.on, stopTime = (p.air.over - 8) / p.air.brake, runOut = p.air.over * stopTime - 0.5 * p.air.brake * stopTime ** 2;
    if (s < stopTime) return { phase: "landing", u: FIELD.touchdown + p.air.over * s - 0.5 * p.air.brake * s * s, v: FIELD.runway, y: 0, heading: 0 };
    const f = (s - stopTime) / Math.max(1, sortie.in - sortie.on - stopTime);
    return { phase: "taxi-in", ...p.back.pose(runOut + (p.back.length - runOut) * f * (2 - f), 24), y: 0 };
  }
  function apronAt(sorties, t, spots) {
    return spots.map((spot, slot) => {
      for (const sortie of sorties || []) {
        const wing = sortie.slots.indexOf(slot);
        if (wing < 0 || t < sortie.taxi || t >= sortie.in + WING_DELAY) continue;
        const pose2 = sortiePose(sortie, wing, t, spot);
        if (pose2.phase !== "parked") return { slot, sortie: sortie.n, ...pose2 };
      }
      return { slot, sortie: null, phase: "parked", u: spot[0], v: spot[1], y: 0, heading: null };
    });
  }
  var STANDS2 = Array.from({ length: 8 }, (_, i) => [-150 + i % 4 * 100, -80 + Math.floor(i / 4) * 80]);

  // src/sortie-attitude.js
  var RAD14 = Math.PI / 180;
  function smooth4(x, start2, end) {
    const u = Math.max(0, Math.min(1, (x - start2) / (end - start2)));
    return u * u * (3 - 2 * u);
  }
  function sortieAttitude(a, spot, sortie, t) {
    if (!sortie || !["roll", "air", "landing"].includes(a.phase)) return { pitch: 0, bank: 0, gear: 1 };
    const count = sortie.slots.length, jet = count === 2, wing = sortie.slots.indexOf(a.slot);
    const air = AIRFRAMES2[count], delay = wing * WING_DELAY;
    const lift = sortie.off + air.unstick / air.push + delay, touch = sortie.on + delay;
    const rotation = (jet ? 8 : 6) * RAD14, flare = rotation / 2;
    if (a.phase === "roll") return { pitch: rotation * smooth4(t - lift, jet ? -3.5 : -4, 0), bank: 0, gear: 1 };
    if (a.phase === "landing") return { pitch: flare * (1 - smooth4(t - touch, 0, 4)), bank: 0, gear: 1 };
    const second = Math.floor(t), fraction = t - second;
    let prev = sortiePose(sortie, wing, second - 6, spot);
    let rise = 0, distance2 = 0, turn5 = 0, weight = 0;
    for (let i = -5; i <= 7; i++) {
      const next = sortiePose(sortie, wing, second + i, spot);
      const delta = (next.heading - prev.heading) * RAD14;
      const offset = Math.abs(i - 0.5 - fraction);
      const w = Math.max(0, 1 - (offset / 6) ** 2) ** 3;
      turn5 += w * Math.atan2(Math.sin(delta), Math.cos(delta));
      weight += w;
      const duration = Math.min(1, 6.5 - offset);
      rise += duration * (next.y - prev.y);
      distance2 += duration * Math.hypot(next.u - prev.u, next.v - prev.v);
      prev = next;
    }
    const limit = (jet ? 35 : 25) * RAD14;
    const bank = Math.max(-limit, Math.min(limit, Math.atan(distance2 / 12 * (turn5 / weight) / 9.81))) * smooth4(a.y, 20, 100);
    const slope = Math.atan2(rise, distance2);
    const pitch = Math.min((jet ? 13 : 8) * RAD14, slope + 2 * RAD14);
    if (t < (lift + touch) / 2) {
      const up = smooth4(a.y, 3, 18);
      return { pitch: rotation + (pitch - rotation) * up, bank, gear: 1 - up };
    }
    const final = smooth4(t - touch, -6, -1);
    return { pitch: pitch + (flare - pitch) * final, bank, gear: 1 - smooth4(a.y, 150, 300) };
  }

  // src/harbour-passage.js
  var fingers = [925, 1005, 1085, 1165, 1245];
  var deg = Math.PI / 180;
  var knot = 1852 / 3600;
  function column(variant) {
    if (variant === "true") return [540, 180, -180, -540].map((z, i) => ["lhd", i % 2 ? 6 : -6, z, { speed: 15 }]);
    if (variant === "different") return Array.from({ length: 8 }, (_, i) => ["fac", i % 2 ? 11 : -11, 612 - i * 175, { speed: 30 }]);
    return [];
  }
  var clamp2 = (u) => Math.max(0, Math.min(1, u));
  var smooth5 = (u) => clamp2(u) ** 2 * (3 - 2 * clamp2(u));
  function berthsOf(site) {
    return BERTHS.map((x, i) => {
      const block = "berth" + (i + 1), [px, pz] = site.point(x, QUAY + 27, block);
      return { x: px, z: pz, heading: site.heading(90, block), yaw: site.named(block).yaw };
    });
  }
  function harbourPassage(variant, moving, site) {
    const large = variant === "true", axis = (moving.axis - 180) * deg;
    const cs = Math.cos(axis), sn = Math.sin(axis), berths = berthsOf(site);
    const first2 = trackState(moving.track, moving.leaves), transit = first2.kn * knot;
    return column(variant).map(([kind, dx, dz], i) => {
      const berth2 = large ? berths[[0, 1, 3, 2][i]] : null, k = 7 - i, finger = large ? 0 : fingers[Math.floor((k + 1) / 2)] + (k % 2 ? -15 : 15);
      const [x0, z0] = large ? [berth2.x, berth2.z] : site.point(finger, -40, "service");
      const lying = large ? berth2.heading : site.heading(180, "service");
      const ax = Math.sin(lying * deg), az = -Math.cos(lying * deg);
      const x1 = dx * cs - dz * sn, z1 = dx * sn + dz * cs;
      const straight = large ? 385 : 130, sx = x0 + ax * straight, sz = z0 + az * straight;
      const reach = Math.hypot(x1 - sx, z1 - sz) * (large ? 0.36 : 0.3), ox = -sn, oz = cs;
      const point = (x, z) => ({ x, z });
      const controls = !large && i > 6 ? [[sx, sz], [480, -440], [225, -555], [x1 - ox * 95 + 62, z1 - oz * 95], [x1 - ox * 42 + 8, z1 - oz * 42], [x1, z1]] : null;
      const bend = (u) => {
        if (controls) return centripetal(controls, u);
        const v = 1 - u;
        return point(
          v * v * v * sx + 3 * v * v * u * (sx + ax * reach) + 3 * v * u * u * (x1 - ox * reach) + u * u * u * x1,
          v * v * v * sz + 3 * v * v * u * (sz + az * reach) + 3 * v * u * u * (z1 - oz * reach) + u * u * u * z1
        );
      };
      const n = 512, lead = Math.max(4, Math.round(n * 0.2));
      const course3 = Array.from({ length: n + 1 }, (_, k2) => k2 < lead ? point(x0 + (sx - x0) * k2 / lead, z0 + (sz - z0) * k2 / lead) : bend((k2 - lead) / (n - lead)));
      const distances = [0];
      for (let j = 1; j < course3.length; j++) distances.push(distances[j - 1] + Math.hypot(course3[j].x - course3[j - 1].x, course3[j].z - course3[j - 1].z));
      const length = distances.at(-1), harbour = large ? 2.2 : 3.15;
      function along2(m) {
        if (m <= 0) return course3[0];
        if (m >= length) return course3.at(-1);
        let lo = 0, hi = course3.length - 1;
        while (hi - lo > 1) {
          const mid2 = hi + lo >> 1;
          if (distances[mid2] <= m) lo = mid2;
          else hi = mid2;
        }
        const f = (m - distances[lo]) / (distances[hi] - distances[lo]);
        return point(course3[lo].x + (course3[hi].x - course3[lo].x) * f, course3[lo].z + (course3[hi].z - course3[lo].z) * f);
      }
      const castOff = 48, runUp = large ? 40 : 27;
      const cruise = (length - 0.5 * (transit + harbour) * runUp - 0.5 * harbour * castOff) / harbour;
      const duration = cruise + castOff + runUp, leave = moving.leaves - duration;
      return { kind, leave, at(t) {
        if (t <= leave) return { x: x0, z: z0, heading: lying, kn: 0 };
        const dt = Math.min(duration, t - leave), remain = duration - dt;
        let distance2, speed;
        if (dt < castOff) {
          speed = harbour * dt / castOff;
          distance2 = speed * dt * 0.5;
        } else if (remain < runUp) {
          speed = transit + (harbour - transit) * remain / runUp;
          distance2 = length - 0.5 * (transit + speed) * remain;
        } else {
          speed = harbour;
          distance2 = harbour * (dt - 0.5 * castOff);
        }
        const { x, z } = along2(distance2), look = large ? 28 : 9;
        const a = along2(distance2 - look), b = along2(distance2 + look);
        let heading = (Math.atan2(b.x - a.x, a.z - b.z) / deg + 360) % 360;
        if (large) heading = lying + ((heading - lying + 540) % 360 - 180) * smooth5((distance2 - 32) / 150);
        const turn5 = (first2.course - heading + 540) % 360 - 180;
        heading = (heading + turn5 * smooth5(1 - (length - distance2) / 45) + 360) % 360;
        return { x, z, heading, kn: speed / knot };
      } };
    });
  }
  function centripetal(points, t) {
    const q = (points.length - 1) * t, i = Math.min(points.length - 2, Math.floor(q));
    const mirror = (a2, b2) => a2.map((v, j) => 2 * v - b2[j]), a = points[i], b = points[i + 1];
    const prev = points[i - 1] || mirror(a, b), next = points[i + 2] || mirror(b, a);
    const dt = (p, q2) => Math.sqrt(Math.hypot(p[0] - q2[0], p[1] - q2[1]));
    const x0 = -dt(prev, a), x1 = 0, x2 = dt(a, b), x3 = x2 + dt(b, next), x = (q - i) * x2;
    const blend = (u, v, s, h) => u.map((e, j) => e + (v[j] - e) * (x - s) / (h - s));
    const left = blend(prev, a, x0, x1), mid2 = blend(a, b, x1, x2), right = blend(b, next, x2, x3);
    const [east, south] = blend(blend(left, mid2, x0, x2), blend(mid2, right, x1, x3), x1, x2);
    return { x: east, z: south };
  }

  // src/scene-random.js
  function random(seed) {
    let s = 0;
    for (const c of seed) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0;
    return () => {
      s = s + 1831565813 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // scenes.js
  var rad = Math.PI / 180;
  function turn4(degrees2, x, z) {
    const c = Math.cos(degrees2 * rad), s = Math.sin(degrees2 * rad);
    return [x * c - z * s, x * s + z * c];
  }
  function reef([x, z], station = false) {
    const [u, v] = turn4(REAL_BEARING + 90, x, z + 40);
    return [u - (station ? 548 : 0), v - 40 + (station ? 1668 : 0)];
  }
  function apronYaw(a, [u, v], parked) {
    if (a.heading == null) return parked;
    const yaw = -a.heading * rad;
    if (a.phase !== "taxi" && a.phase !== "taxi-in") return yaw;
    const distance2 = Math.hypot(a.u - u, a.v - v);
    if (distance2 >= 50) return yaw;
    const nose = a.phase === "taxi" ? -yaw : yaw;
    const f = Math.min(1, distance2 / 8);
    return parked + (nose - parked) * f * f * (3 - 2 * f);
  }
  function airborneYaw(a, spot, sortie, t) {
    const wing = sortie.slots.indexOf(a.slot);
    const second = Math.floor(t + 0.5);
    let sum = 0, angle, first2;
    for (let i = -6; i <= 6; i++) {
      const { heading } = sortiePose(sortie, wing, second + i, spot);
      if (i === -6) first2 = angle = heading;
      else angle += ((heading - angle + 180) % 360 + 360) % 360 - 180;
      if (i < 6) sum += angle;
    }
    return -rad * (sum + (t + 0.5 - second) * (angle - first2)) / 12;
  }
  function pusherPose(sortie, t) {
    if (!sortie) return 0;
    const period = 2 * Math.PI, ramp = 4, span2 = sortie.in - sortie.taxi - ramp;
    if (!(span2 > 0)) return 0;
    const speed = Math.round(span2 * 41 / period) * period / span2;
    const elapsed = t - sortie.taxi, left = sortie.in - t, edge = Math.min(elapsed, left);
    const u = edge / ramp, run = edge < ramp ? ramp * u ** 3 * (1 - 0.5 * u) : edge - ramp * 0.5;
    return (elapsed <= left ? run : span2 - run) * speed % period;
  }
  function layout(world2, p, t, ccd) {
    const objects = [], evidence = [], result = { objects, evidence };
    if (!afloat(world2, p, t)) return result;
    const moving = isMoving(world2, p) && p.track, variant = p.variant;
    const heading = moving ? headingAt(p.track, t) : null;
    const active = variant === "true", benign = variant === "benign";
    const object = (kind, x, z, heading2 = 0, extra = {}) => objects.push({ kind, x, z, heading: heading2, ...extra });
    const anchor = (x, z, r) => evidence.push({ x, z, r });
    function company(drawn, rows, area) {
      const angle = moving ? (p.axis ?? drawn) - drawn : 0;
      const kn = moving ? trackState(p.track, t).kn : 0;
      for (const [kind, x, z, finish] of rows) object(kind, ...turn4(angle, x, z), heading ?? drawn, { kn, ...finish });
      anchor(...turn4(angle, area[0], area[1]), area[2]);
    }
    switch (p.key) {
      case "COMBATANTS":
        if (active) company(184, [["destroyer", -40, -420], ["destroyer", 30, 470, { helicopter: true }]], [0, 20, 700]);
        else if (benign) company(186, [["cable", 0, -60], ["tug", 150, 120]], [60, 20, 420]);
        else company(184, [["tender", -20, -260], ["submarine", 40, 240]], [10, 0, 520]);
        break;
      case "SAG":
        if (active) company(120, [["cruiser", 0, 0], ["frigate", -760, -560, { helicopter: true }], ["frigate", -620, 640], ["frigate", 820, 250, { helicopter: true }]], [0, 0, 1100]);
        else if (benign) {
          for (const [x, z, h, L] of [[-700, -480, 40, 210], [420, -620, 135, 225], [-300, 560, 250, 190], [900, 380, 10, 200]]) object("bulk", x, z, h, { L });
          anchor(60, -40, 1100);
        } else {
          for (const [x, z, h] of [[-520, -220, 80], [560, 260, 100]]) {
            object("replenishment", x, z, h);
            object("tanker", x + 40, z + 190, h);
            for (let i = 0; i < 3; i++) object("trawler", x - 60 + i * 62, z + 30, h);
            for (let i = 0; i < 2; i++) object("trawler", x - 30 + i * 70, z + 222, h);
          }
          anchor(20, 60, 1e3);
        }
        break;
      case "MILITIA":
        if (benign || ccd) {
          const rnd2 = random(p.key + "/" + variant);
          for (let i = 0; i < 16; i++) rnd2();
          for (let i = 0; i < 40; i++) object(ccd ? "trawler" : "fishing", -900 + rnd2() * 1800, -330 + rnd2() * 630, 60 + rnd2() * 40);
          if (!ccd) for (let i = 0; i < 5; i++) object("fishing", -470 + i * 44, -385 + i % 2 * 8, 20 + i * 30);
          anchor(0, -160, 900);
        } else {
          [[-520, -190], [60, -40], [560, -260]].forEach(([x, z], c) => {
            const n = [14, 13, 13][c];
            if (!active) object("missileboat", x, z, 70);
            for (let i = 0; i < n; i++) {
              const row = i % 2 ? 1 : -1, k = Math.floor(i / 2) - Math.floor(n / 4);
              object(
                "trawler",
                x + row * 29 + i % 3 * 2,
                z + k * 10.6 + (!active && !k ? 14 * row : 0),
                70 + row * 2,
                { tint: i + c, cargo: active && c === 1 && (i === 4 || i === 7) }
              );
            }
            anchor(x, z, 130);
          });
        }
        break;
      case "DREDGE":
        if (ccd) for (let i = 0; i < 11; i++) object("trawler", -386 + i * 15, 205 + i % 2 * 5, 4 + i % 3);
        if (active) {
          object("dredger", -560, 120, 60);
          object("dredger", -330, -20, 75);
          object("dredger", -80, -150, 55);
          object("fill", 640, 150);
          anchor(-320, -20, 330);
          anchor(620, 190, 220);
        } else if (benign) {
          object("wreck", 380, 250, 30);
          object("cranebarge", 300, 150, 40);
          object("survey", 170, 20, 110);
          object("survey", 470, 60, 300);
          anchor(330, 130, 260);
        } else {
          object("heavylift", -250, 130, 70);
          object("barge", -60, 250, 80);
          object("barge", -330, 300, 70);
          object("platform", -110, 360);
          anchor(-180, 240, 300);
        }
        break;
      case "BARRIER":
        if (p.parts && !p.of) anchor(-640, -200, 700);
        else if (active) {
          object("boom", -640, -200, 96);
          object("workboat", -20, -150, 96);
          object("workboat", 40, -40, 80);
          for (let i = 0; i < 5; i++) object("pontoon", 30 + i * 3, -24 + i * 5);
          anchor(-640, -200, 700);
        } else if (benign) {
          const angle = (heading ?? 51) - 51;
          for (let i = 0; i < 10; i++) object("pen", ...turn4(angle, (p.of ? -432 : -620) + i * 96, (p.of ? 351 : 330) - i * 78), 51 + angle);
          for (const [x, z] of p.of ? [[588, -449], [658, -379]] : [[400, -470], [470, -400]]) object("workboat", ...turn4(angle, x, z), 52 + angle);
          anchor(p.of ? 0 : -180, p.of ? 0 : -20, 640);
        } else if (p.of) company(90, [["workboat", 40, -125], ["workboat", -40, 125]], [0, 0, 560]);
        else {
          object("workboat", -420, -210, 90);
          object("workboat", 330, 40, 270);
          anchor(-40, -90, 560);
        }
        break;
      case "RADARS":
        [[-150, -120], [130, -110]].forEach(([x, z], i) => {
          const at = (dx = 0, dz = 0) => reef(fromStation([x + dx, z + dz]), true);
          anchor(...at(), 55);
          if (ccd) {
            object("tarp", ...at());
            object("tarp", ...at(60, 46));
          } else if (active) object("radar", ...at(), i * 1.3 / rad);
          else if (benign) object(i ? "plant" : "dome", ...at());
          else {
            object("tel", ...at(-14, -6));
            object("tel", ...at(14, 8));
          }
        });
        break;
      case "FIGHTERS":
        const rnd = random(p.key + "/" + variant);
        for (const a of apronAt(benign ? [] : p.sorties, t, STANDS2)) {
          const stand = STANDS2[a.slot], parked = Math.PI / 2 + (active ? 0.04 * (a.slot % 3 - 1) : benign ? 0.3 * (rnd() - 0.5) : 0);
          const sortie = a.phase === "parked" ? null : p.sorties.find((s) => s.n === a.sortie && s.slots.includes(a.slot));
          const yaw = a.phase === "air" ? airborneYaw(a, stand, sortie, t) : apronYaw(a, stand, parked);
          const pose2 = benign ? {} : sortieAttitude(a, stand, sortie, t);
          if (!active && !benign) {
            pose2.prop = pusherPose(sortie, t);
            pose2.swept = !!sortie && Math.min(t - sortie.taxi, sortie.in - t) >= 1.2;
          }
          object(
            active ? "fighter" : benign ? "decoy" : "uav",
            ...reef([a.u, a.v]),
            (REAL_BEARING + 180 - yaw / rad + 360) % 360,
            { alt: a.y, phase: a.phase, ...pose2 }
          );
        }
        if (!active && !benign) for (const x of [-210, 0, 210]) object("van", ...reef([x, -128]));
        anchor(0, -40, 230);
        break;
      case "AMPHIB": {
        const site = eastSite(STANDS.AMPHIB.point);
        const fleet = active ? ["lhd", "lhd", "lhd", "lhd"] : benign ? ["roro", "roro", "hospital", "roro"] : ["minelayer", "auxiliary", "minelayer", "auxiliary"];
        fleet.forEach((kind, i) => {
          const block = "berth" + (i + 1), beam = { lhd: 18, roro: 13.5, hospital: 12.5, minelayer: 7.5, auxiliary: 8.5 }[kind];
          object(kind, ...site.point(BERTHS[i], QUAY + 9 + beam, block), site.heading(90, block), { covered: ccd });
          anchor(...site.point(BERTHS[i], -178, block), 120);
        });
        anchor(...site.point(-100, -440, "lanes"), 260);
        if (active) {
          object("vehicle", ...site.point(-520, -470, "lanes"), 0, { count: 108, columns: 27, dx: 9.5, dz: 14 });
          object("truck", ...site.point(230, -470, "lanes"), 90, { count: 24, columns: 12, dx: 12, dz: 16 });
        } else if (benign) object("bus", ...site.point(-360, -440, "lanes"), 0, { count: 12, columns: 6, dx: 22, dz: 20 });
        else for (const x of [-300, 130]) object("mines", ...site.point(x, -440, "lanes"), 0, { count: 34 });
        break;
      }
      case "SUBS": {
        const site = westSite(STANDS.SUBS.point);
        PIERS.forEach((x, i) => {
          const block = "pier" + (i + 1), point = site.point(x + 17, -62, block);
          if (!active && !benign || i % 2 === 0) object("ssbn", ...point, site.heading(0, block));
          else if (ccd) object("cover", ...point, site.heading(0, block));
          anchor(...point, 80);
        });
        for (const x of [-330, -130]) {
          const point = site.point(x, -250, "docks");
          if (benign) object("ssbn", ...point, site.heading(0, "docks"), { dock: true });
          anchor(...point, 110);
        }
        if (active || benign) {
          for (const z of [330, 400, 470]) object("ssn", ...site.point(-470, z + 16, "point"), site.heading(90, "point"));
          object("tender", ...site.point(-330, 545, "point"), site.heading(90, "point"));
        } else {
          object("tender", -850, 418, 200);
          object("tug", -740, 558, 222);
        }
        anchor(...site.point(-470, 400, "point"), 170);
        break;
      }
      case "SORTIE": {
        const site = eastSite(STANDS.SORTIE.point);
        if (p.of) {
          if (!benign) company(180, column(variant), [0, 0, 700]);
          break;
        }
        if (benign) for (const [x, z, h] of [[-520, -520, 70], [-170, -360, 95], [230, -480, 80], [560, -300, 110]]) object("lhd", x, z, h);
        const sailing = p.parts?.moving;
        if (!benign && sailing?.track && t < sailing.leaves) {
          for (const path2 of harbourPassage(variant, sailing, site)) {
            const pose2 = path2.at(t);
            object(path2.kind, pose2.x, pose2.z, pose2.heading, { kn: pose2.kn });
          }
        }
        if (!active && !benign || active && ccd && t >= sailing?.leaves) BERTHS.forEach((x, i) => {
          if (active && i % 2) return;
          const block = "berth" + (i + 1);
          object(active ? "decoy" : "lhd", ...site.point(x, QUAY + 27, block), site.heading(90, block), { covered: ccd });
        });
        if (p.parts) {
          anchor(0, -1127, 500);
          anchor(0, -420, 650);
        } else if (ccd) {
          BERTHS.forEach((x, i) => anchor(...site.point(x, QUAY + 27, "berth" + (i + 1)), 130));
          anchor(0, 300, 500);
        } else {
          if (active) [420, 780, 1140, 1500].forEach((z, i) => object("lhd", 30 + i * 14, z, 180));
          else if (!benign) for (let i = 0; i < 8; i++) object("fac", -30 + i % 2 * 22, -150 + i * 175, 180);
          anchor(...active ? [40, 900, 700] : benign ? [0, -420, 650] : [0, 480, 700]);
          anchor(0, -1127, 500);
        }
        break;
      }
      default:
        throw new Error("Unknown exercise scene " + p.key);
    }
    return result;
  }

  // camera-smoke.js
  function screenPositions(rows, pir, dx, dz) {
    if (pir.of) return;
    const add = (x, z, r, n) => rows.push({ x: x + dx, z: z + dz, r, n });
    switch (pir.key) {
      case "AMPHIB": {
        const site = eastSite(STANDS.AMPHIB.point);
        add(...site.point(BERTHS[2], QUAY + 140, "berth3"), 300, 14);
        add(...site.point(BERTHS[0], QUAY + 60, "berth1"), 220, 9);
        break;
      }
      case "SORTIE":
        add(0, -600, 520, 16);
        add(0, 80, 420, 12);
        break;
      case "SUBS":
        add(...westSite(STANDS.SUBS.point).point(-430, 420, "point"), 190, 8);
        break;
      case "DREDGE":
        add(-330, 20, 560, 24);
        add(520, 190, 380, 14);
        add(60, 240, 420, 14);
        break;
    }
  }

  // camera.js
  function dimensions(req) {
    return { width: req.width > 0 ? req.width : 1920, height: req.height > 0 ? req.height : 1080 };
  }
  function sight(game2, source2, p, t, req) {
    const { world: world2, sim } = game2, access = feedAccess(world2, sim, source2, t, p?.id);
    const orbital = isSatellite(source2);
    const unavailable = orbital && satelliteStatus(world2, sim, source2, t);
    const mode = req.mode && carries(source2, req.mode) ? req.mode : access.mode;
    const selected = access.pir ?? p?.id;
    const base = {
      asset: source2.id,
      pir: selected,
      mode: mode || modesOf(source2)[0],
      orbital,
      state: access.state,
      live: access.live && !unavailable?.down,
      ok: false,
      objects: []
    };
    if (!base.live || access.state === "airfield") {
      return { base: { ...base, reason: unavailable?.why || (access.weather ? "weather" : access.state) } };
    }
    const size = dimensions(req);
    const read2 = (wanted, gaze = null) => sightOf(world2, sim, source2, t, {
      selected,
      feed: access.state,
      mode: wanted,
      pan: req.pan || { x: req.x || 0, z: req.z || 0 },
      field: req.field > 0 ? req.field : null,
      size,
      gaze
    });
    let view = read2(mode);
    if (access.state === "range") {
      const modes = () => {
        const pir = view.chosen?.pir || view.aim?.cue;
        return modeOptions(
          world2,
          source2,
          access.at,
          access.at.profile,
          pir && { ...pir, isar_target: pir.isar_identifies },
          t
        );
      };
      let options = modes();
      if (mode !== access.mode && (view.chosen?.pir.id !== selected || options.some((o) => o.mode === mode && !o.ok))) {
        view = read2(access.mode);
        options = modes();
      }
      if (options.some((o) => o.usual && o.ok && o.mode !== access.mode)) {
        for (const option of options) option.usual = option.mode === access.mode;
      }
      base.sensors = options;
      base.canLookAhead = !!view.chosen && canGaze(source2);
      if (base.canLookAhead && req.gaze) {
        const { from: from2, heading } = view.aim;
        const g = req.gaze;
        const gaze = g.ahead ? {
          yaw: heading,
          fov: FREE.ahead,
          pitch: -horizonDip(from2.alt * 1e3) - FREE.ahead * size.height / size.width / 4
        } : g;
        if ([gaze.yaw, gaze.pitch, gaze.fov].every(Number.isFinite)) {
          const daylight = sunElevation(from2.lat, from2.lon, Date.parse(world2.epoch) + t * 1e3) > FREE.twilight;
          const modes2 = modesOf(source2);
          const usual = daylight && modes2.includes("EO") || !modes2.includes("IR") ? "EO" : "IR";
          const optical = modes2.includes(req.mode) && !isRadar(req.mode) ? req.mode : usual;
          const free = read2(optical, gaze);
          if (free.free) {
            free.framePir = view.chosen.pir;
            free.view.heading = free.horizon.heading;
            free.free.locked = !!gaze.locked;
            base.sensors = modes2.map((mode2) => ({ mode: mode2, ok: !isRadar(mode2), usual: mode2 === usual }));
            view = free;
          }
        }
      }
    }
    return { base, view };
  }
  function scene(world2, view, p, t, ref, sim, regional = false, renderScreens = false) {
    const truth = truthAt(world2, p, t), { x: dx, z: dz } = toLocal(ref, truth);
    const { x: panX, z: panZ } = toLocal(ref, view.at);
    const [originX, originZ] = SUBJECT[p.key] || [0, 0];
    const concealed = view.free ? !!view.scenes?.find((s) => s.pir.id === p.id)?.ccd : !!view.ccd;
    const { objects } = regional ? { objects: [] } : layout(world2, p, t, concealed);
    const smoke = renderScreens && !regional && (view.mode === "EO" || view.mode === "IR") ? [] : null;
    if (smoke && concealed)
      screenPositions(smoke, p, dx, dz);
    const neighbors = sim.pirs.filter((n) => n.id !== p.id && afloat(world2, n, t) && km(truthAt(world2, n, t), view.at) <= 70).map((n) => {
      const { x, z } = toLocal(ref, truthAt(world2, n, t));
      const ccd = !!view.scenes?.find((s) => s.pir.id === n.id)?.ccd;
      if (smoke && ccd) screenPositions(smoke, n, x, z);
      return {
        pir: n.id,
        scene: n.key,
        variant: n.variant,
        part: n.of ? "moving" : n.parts ? "fixed" : null,
        dx: x,
        dz: z,
        objects: layout(world2, n, t, ccd).objects.map((o) => ({ ...o, x: o.x + x, z: o.z + z }))
      };
    });
    const patrol = nearbyRed(sim, view, t);
    const redAir = flyby(patrol.redAir || [], view, ref, t, sim);
    const redShips = (patrol.redShips || []).map((a) => ({
      id: a.id,
      kind: a.kind,
      ...toLocal(ref, a),
      heading: a.course,
      kn: a.kn,
      wakeKn: Math.round(a.kn / 2) * 2
    }));
    const traffic = trafficNear(world2, t, view.at, Math.min(70, view.extent / 1e3 + 5)).map((a) => ({
      id: a.id,
      kind: a.kind,
      L: a.L,
      tint: a.tint,
      size: a.size,
      ...toLocal(ref, a),
      heading: a.course,
      kn: a.kn
    }));
    const deck = deckUniforms(world2, view.free ? { ...view, at: ref, azimuth: 0, elevation: 90 } : view, t);
    return {
      pir: p.id,
      scene: p.key,
      variant: p.variant,
      deck,
      dx,
      dz,
      panX,
      panZ,
      originX,
      originZ,
      neighbors,
      ref: { lat: ref.lat, lon: ref.lon },
      ...smoke?.length ? { smoke } : {},
      moving: !!p.aim,
      part: p.of ? "moving" : p.parts ? "fixed" : null,
      extent: p.extent_m,
      objects: objects.map((o) => ({ ...o, x: o.x + dx, z: o.z + dz })),
      traffic,
      redShips,
      redAir
    };
  }
  function camera2(game2, source2, p, t, req) {
    const { base, view: s } = sight(game2, source2, p, t, req);
    if (!s?.ok) return base;
    const { look, view, at, chosen } = s;
    const cue = s.orbital && !chosen && s.aim.pass && s.aim.cue?.issued <= t ? s.aim.cue : null;
    const frame = chosen?.pir || s.framePir || cue;
    const idle = s.orbital && !chosen && s.aim.phase === "idle";
    let ref = frame && subjectPoint(frame, t), orbitalPreview;
    if (idle) orbitalPreview = { phase: "idle", regional: true };
    if (cue) {
      const regional = km(at, ref) * 1e3 > Math.max(45e3, s.field);
      orbitalPreview = { phase: s.aim.phase, opens: Math.max(cue.issued, s.aim.pass.start), regional };
      if (regional) ref = at;
    }
    const reason = !frame && !idle && p ? lookAt(game2.world, game2.sim, source2, p, t, req.mode || null) : null;
    let eye;
    if (s.free && ref) {
      const { x, z } = toLocal(ref, s.free);
      eye = { x, z, height: s.free.alt - drop(Math.hypot(x, z)) };
    }
    const display = cue ? { ...view, ccd: !!view.scenes?.find((o) => o.pir.id === cue.id)?.ccd } : view;
    return {
      ...base,
      ok: !!frame && !cue,
      reason: frame || idle ? null : reason?.detail || reason?.reason || "No cue",
      targets: s.targets.map((x) => x.pir.id),
      lat: at.lat,
      lon: at.lon,
      mode: look.mode,
      gsd: look.gsd,
      previewGsd: look.commercial || s.orbital && !source2.national ? Math.max(look.gsd * 5, 2.6) : look.gsd,
      cloud: look.cloud,
      cflos: look.cflos,
      dark: !!look.dark,
      azimuth: look.azimuth,
      elevation: look.elevation,
      slantKm: look.slantKm,
      jam: look.jam,
      dazzle: look.dazzle,
      ccd: !!display.ccd,
      commercial: !!look.commercial,
      latency: look.latency || 0,
      sun: look.sun,
      niirs: look.niirs,
      field: s.field,
      narrowest: s.narrowest,
      widest: s.widest,
      free: view.free,
      pan: s.steer,
      eye,
      orbitalPreview,
      ...idle ? { pir: null, scene: "GROUND_TRACK", extent: AIM.idle[s.kind], deck: deckUniforms(game2.world, view, t) } : frame ? scene(game2.world, display, frame, t, ref, game2.sim, orbitalPreview?.regional, req.renderScreens) : {}
    };
  }
  function replayShot(game2, shot, renderScreens = false) {
    const view = viewOfShot(game2.world, game2.sim, shot), p = game2.sim.pirs.find((p2) => p2.id === shot.pir);
    return {
      ...shot,
      ...scene(game2.world, { ...view, ccd: shot.fx?.ccd }, p, shot.t, refOf(p, shot), game2.sim, false, renderScreens),
      field: fieldOf2(shot.extent, shot.crop),
      lat: view.at.lat,
      lon: view.at.lon,
      ccd: shot.fx?.ccd,
      dazzle: shot.fx?.dazzle,
      jam: shot.fx?.jam
    };
  }
  function capture(game2, source2, p, t, req, measureOnly = false) {
    const { base, view: s } = sight(game2, source2, p, t, req);
    if (!s?.chosen || s.chosen.pir.id !== p.id || req.mode && req.mode !== s.look.mode)
      return { ok: false, why: base.reason || "No access through this sensor at this time." };
    const { world: world2, sim } = game2, live = dimensions(req), size = { width: 1920, height: Math.round(1920 * live.height / live.width) };
    const frame = frameFor(world2, s.at);
    const visible = (v, target) => {
      if (!afloat(world2, target, t) || km(truthAt(world2, target, t), v.at) > 70) return 0;
      const ccd = !!v.scenes?.find((x) => x.pir.id === target.id)?.ccd;
      return evidenceShown(world2, v, t, size, target, layout(world2, target, t, ccd).evidence, frame);
    };
    const taken = exposureOf(world2, sim, source2, t, s, size, visible);
    if (measureOnly) return { field: fieldOf2(taken.frame.extent, { ...size, zoom: taken.frame.zoom }) };
    const { pir, look, seen } = taken;
    const bumped = !!look.commercial && roll(world2.seed, "bump:" + source2.id + ":" + pir.key + ":" + (look.pass?.key ?? look.pass?.drawStart ?? look.pass?.start)) < (source2.bump_risk || 0);
    if (req.preemptedOnly && !bumped) return { ok: false, why: "Image required." };
    const record = {
      t,
      asset: source2.id,
      pir: pir.id,
      mode: look.mode,
      gsd: look.gsd,
      elevation: look.elevation,
      azimuth: look.azimuth,
      slantKm: look.slantKm,
      sun: look.sun,
      cloud: look.cloud,
      cflos: look.cflos,
      dark: !!look.dark,
      orbital: s.orbital,
      extent: pir.extent_m,
      crop: { zoom: taken.frame.zoom, x: 0, y: 0, ...size },
      fx: { dazzle: look.dazzle || 0, jam: look.jam || 0, ccd: !!look.ccd },
      availableAt: t + (look.latency || 0),
      commercial: !!look.commercial,
      bumped,
      visible: bumped ? 0 : seen
    };
    if (!s.orbital && isRadar(look.mode)) record.projection = "oblique";
    const mate = pir.parts ? sim.pirs.find((q) => pir.of ? q.id === pir.of : q.of === pir.id) : null;
    const also = mate && !bumped ? visible(taken.view, mate) : 0;
    if (also > 0) record.also = also;
    if (Math.hypot(taken.offset.x, taken.offset.z) > 0.01) record.aim = { x: Math.round(taken.offset.x * 100) / 100, z: Math.round(taken.offset.z * 100) / 100 };
    if (taken.ref) record.ref = { lat: Math.round(taken.ref.lat * 1e6) / 1e6, lon: Math.round(taken.ref.lon * 1e6) / 1e6 };
    if (!bumped) record.frame = frame.id;
    record.id = game2.nextId("IMG");
    return game2.addShot(record);
  }

  // live-fix.js
  var MARK_WITHIN = 30;
  function liveExposure(game2, asset, pir, t) {
    const target = game2.sim.pirs.find((p) => p.id === pir);
    if (!target?.aim) return null;
    const shot = game2.log.shots.findLast((s) => s.asset === asset && s.pir === pir && !s.bumped);
    return shot && shot.t <= t && t - shot.t <= MARK_WITHIN && shot.availableAt <= t ? shot : null;
  }
  function liveHint(game2, asset, pir, t) {
    const shot = liveExposure(game2, asset, pir, t);
    return shot ? { id: shot.id, until: shot.t + MARK_WITHIN } : null;
  }
  function insideExposure(shot, ref, place2) {
    if (!Number.isFinite(place2?.lat) || !Number.isFinite(place2?.lon)) return false;
    if (shot.orbital || isRadar(shot.mode) && shot.projection !== "oblique") {
      const centre = shot.aim ? toGeo(ref, shot.aim.x, shot.aim.z) : ref;
      return km(centre, place2) * 1e3 <= shot.extent * 0.7;
    }
    const point = toLocal(ref, place2), project = groundProjector(shot, shot.crop, shot.aim || { x: 0, z: 0 });
    const { x, y } = project(point.x, point.z);
    return x >= 0 && x <= 1 && y >= 0 && y <= 1;
  }
  function markLiveFix(game2, asset, pir, id, t, place2) {
    const shot = liveExposure(game2, asset, pir, t);
    if (!shot || shot.id !== id)
      return { ok: false, why: "Take an exposure and mark it here within 30 s, or use Imagery." };
    const ref = shot.ref || game2.sim.pirs.find((p) => p.id === pir);
    if (!insideExposure(shot, ref, place2))
      return { ok: false, why: "Point outside " + id + ". Mark the fix inside the exposure." };
    return game2.markFix(shot.id, place2, t);
  }

  // fix-readout.js
  function betweenFixes(fixes, shot, comparison) {
    const own = fixes.find((f) => f.shot === shot);
    if (!own) return "Mark a fix on A and another on a separate exposure.";
    const gap = (f) => Math.abs(f.at - own.at);
    const other = comparison ? fixes.find((f) => f.shot === comparison) : fixes.filter((f) => f.shot !== shot && gap(f) >= MIN_BASELINE && gap(f) <= MAX_BASELINE).sort((a2, b2) => gap(a2) - gap(b2))[0];
    if (!other) return comparison ? "Mark a fix on " + comparison + " in its own worksheet." : fixes.length === 1 ? "One fix held. Mark a second exposure 20 min to 3 h apart." : "No other fix is 20 min to 3 h from this exposure.";
    const [a, b] = own.at <= other.at ? [own, other] : [other, own];
    const delta = b.at - a.at;
    if (delta < MIN_BASELINE) return "Too close together. Use exposures at least 20 min apart.";
    if (delta > MAX_BASELINE) return "Too far apart. Use exposures within 3 h of each other.";
    const way2 = madeGood(a, b);
    const speed = way2.kn.toFixed(1) + " kt";
    const label = way2.kn < STOPPED_KN ? speed + " (stopped or drifting)" : String(Math.round(way2.course) % 360).padStart(3, "0") + "° at " + speed;
    return a.shot + " → " + b.shot + "    " + label + "    /    " + Math.round(delta / 60) + " min";
  }
  function fixReadout(game2, { pir, shot, comparison }, t) {
    const fixes = fixesOn(game2, pir, t);
    const held = shotsAt(game2, t).filter((s) => delivered(s, t));
    const primary = held.find((s) => s.id === shot && s.pir === pir);
    if (!primary) return { fixes };
    const other = comparison && held.find((s) => s.id === comparison && s.id !== shot);
    const readout = other && other.pir !== pir ? "Use two exposures of " + pir + " to measure motion." : betweenFixes(fixes, shot, other?.id);
    return { fixes, comparison: other?.id || "", readout };
  }

  // bridge.js
  var game;
  var world;
  var cues;
  var radio;
  var pick = (source2, keys) => Object.fromEntries(keys.split(" ").map((k) => [k, source2[k]]));
  function check(value, message) {
    if (!value) throw new Error(message);
    return value;
  }
  function open(req) {
    const { world: w, save } = req;
    check(w?.id && Array.isArray(w.pirs) && w.satellites?.every((s) => s.route?.length) && w.duration > 0, "Invalid watch.");
    check(save == null || save.v === 1 && Array.isArray(save.orders), "Unknown decision log format.");
    forgetGames();
    const next = openGame(w, save ? { getItem: () => JSON.stringify(save), setItem() {
    } } : null);
    if (!save && Number.isSafeInteger(req.commandSeed) && req.commandSeed > 0) {
      next.log.command = 1;
      next.log.commandSeed = req.commandSeed;
    }
    void next.sim;
    game = next;
    world = w;
    cues = watchCues(w, next);
    radio = radioSession(w, next);
  }
  function targetAt(id, t) {
    const pir = pirAt(game.sim, id, t);
    return check(pir && pir.issued <= t && pir, "Unknown or unissued requirement.");
  }
  function requirementAt(id, t) {
    const p = targetAt(id, t);
    return p.of ? targetAt(p.of, t) : p;
  }
  function pirRow(p, t) {
    const state = requirementState(world, game, requirementId(p), t);
    const estimate3 = estimateAt(game.sim, p.id, t);
    return {
      ...pick(p, "id key title question issued deadline priority level sector sector_name min_res escalated"),
      parent: p.of || null,
      state: state.status,
      moving: !!estimate3,
      extent: p.extent_m,
      lat: estimate3?.lat ?? p.lat,
      lon: estimate3?.lon ?? p.lon,
      estimate: estimate3,
      held: state.held.length,
      pending: state.pending.length,
      reports: state.reports.length,
      escalation: canEscalate(world, game, requirementId(p), t)
    };
  }
  function aircraftRow(a, t) {
    const sim = game.sim, at = aircraftAt(sim, a.id, t), flight = flightAt(world, sim, a, t);
    const { movement, ...pose2 } = flight || {};
    const endurance = (a.endurance_hours || 0) * 3600;
    const started = at.launchedAt ?? (a.holding ? -km(a.holding, a.home) / a.speed_kmh * 3600 : t);
    const fuel = at.lost ? 0 : at.airborne ? Math.max(0, endurance - (t - started)) : endurance;
    const leave = at.airborne ? fuelLimit(a, at.launchedAt, at) : null;
    return {
      id: a.id,
      name: a.name,
      type: a.roster?.type,
      home: a.home?.id,
      modes: modesOf(a),
      ...at,
      endurance,
      fuel,
      leave,
      crew: crewAt(sim, a.id, t),
      assignment: assignment(game, a.id, t, at),
      flight: { ...pose2, roll: movement?.roll ?? null, lift: movement?.lift ?? null, down: movement?.down ?? null }
    };
  }
  function satelliteRow(a, t) {
    return {
      id: a.id,
      name: a.name,
      mode: a.sensor,
      modes: modesOf(a),
      national: a.national,
      catnr: a.provenance?.catnr,
      ...positionAt(a.route, t),
      ...satelliteStatus(world, game.sim, a, t)
    };
  }
  function passRows2(p, t) {
    if (!p) return [];
    return world.satellites.filter(isSatellite).flatMap((a) => passesFor(world, a, p).filter((x) => x.end >= t).map((x) => ({ asset: a.id, pir: p.id, start: x.start, end: x.end, peak: x.tca, maxElevation: x.maxElevation, mode: a.sensor }))).sort((a, b) => a.start - b.start);
  }
  function standing(t) {
    return { at: t, rows: pirsAt(game.sim, t).map((p) => {
      const { pir, held, pending: pending2, status, latest } = requirementState(world, game, p.id, t);
      return {
        ...pick(pir, "id title priority deadline"),
        held: held.length,
        pending: pending2.length,
        status,
        latest: latest?.id || null
      };
    }) };
  }
  function eventRows(t, limit, offset = 0, full = false) {
    const events = game.sim.events, end = Math.max(0, eventIndex(events, t) - offset);
    return events.slice(Math.max(0, end - limit), end).reverse().map((e) => ({ ...full ? e : pick(e, "id t kind side severity asset pir contact reportBy request"), title: eventTitle(e), text: e.detail || "" }));
  }
  function fieldAircraft(view, sim, t, selected, point, follow) {
    if (point.phase === "taxi-in" || point.phase === "rollout" || point.phase === "roll" && point.lift == null) {
      const pose2 = taxiInView(world, selected, point.movement ? point : flightAt(world, sim, selected, t));
      if (pose2) view.taxiView = pose2;
    }
    view.visitors = visitors(world, sim, t, selected.home.id);
    view.blue = fieldBlue(world, sim, t, selected, view.visitors);
    if (follow) view.trafficFollow = followTraffic(world, sim, t, selected, point, view.visitors);
    view.redAir = fieldFlyby(sim, t, selected, point);
    return view;
  }
  function lensFor(req, t, p, selected, aircraft) {
    const sim = game.sim;
    const view = selected ? camera2(game, selected, p, t, req) : null;
    if (view) {
      if (view.state === "lost" && isAircraft(selected)) {
        const lostAt = sim.aircraft.get(selected.id)?.lostAt;
        if (Number.isFinite(lostAt) && t >= lostAt && aircraftAt(sim, selected.id, t)?.lost)
          view.lostAt = lostAt;
      }
      if (view.ok && !view.free && view.moving) view.liveFix = liveHint(game, selected.id, view.pir, t);
      const point = view.state === "airfield" ? aircraft?.find((a) => a.id === selected.id)?.flight ?? flightAt(world, sim, selected, t) ?? selected.home : view.free ?? view;
      if (Number.isFinite(point.lat) && Number.isFinite(point.lon)) {
        if (view.state === "airfield" && req.op === "lens" && req.fieldMotion)
          return fieldAircraft({ state: view.state, live: view.live }, sim, t, selected, point, false);
        const { x, y, z } = sunLocal(point.lat, point.lon, Date.parse(world.epoch) + t * 1e3);
        view.solar = { elevation: Math.asin(Math.max(-1, Math.min(1, y))) * 180 / Math.PI, azimuth: Math.atan2(x, -z) * 180 / Math.PI };
        if (view.state === "airfield" || view.free) {
          const { altitude, azimuth, lit } = moonPlace(point.lat, point.lon, Date.parse(world.epoch) + t * 1e3);
          view.moon = { altitude, azimuth, lit };
          if (view.free) view.navigationCloud = cloudFraction(world.weather, point.lat, point.lon, t / 3600);
        }
        if (view.state === "airfield") {
          view.sun = view.solar.elevation;
          view.fieldWeather = cloudFraction(world.weather, point.lat, point.lon, t / 3600);
          fieldAircraft(view, sim, t, selected, point, true);
          const modes = modesOf(selected);
          const usual = view.sun > FREE.twilight && modes.includes("EO") ? "EO" : modes.includes("IR") ? "IR" : "EO";
          view.mode = modes.includes(req.mode) && !isRadar(req.mode) ? req.mode : usual;
          view.sensors = modes.map((mode) => ({ mode, ok: !isRadar(mode), usual: mode === usual }));
        }
      }
    }
    return view;
  }
  function reportView(report, t, summary = false) {
    const data = summary ? pick(report, "id t pir action version type retryOf delivery reading certainty channel") : report;
    if (report.action === "ESCALATE") return { ...data, adjudication: whiteExtension(game.sim, report.pir, report.t) ?? void 0 };
    const { deadline } = requirementAt(report.pir, t);
    return { ...data, receipt: deliveryAt(report, deadline, t) };
  }
  function read(req, t) {
    const sim = game.sim, targets = targetsAt(sim, t);
    const p = targets.find((p2) => p2.id === req.pir) || targets[0];
    const planes = world.assets.filter(isAircraft), sats = world.satellites.filter(isSatellite);
    const nextIndex = eventIndex(sim.events, t);
    const passes = passRows2(p, t);
    const scores = assess(world, game, t);
    const shots = shotsAt(game, t), reports = reportsAt(game, t);
    const aircraft = planes.map((a) => aircraftRow(a, t));
    const selected = findCollector(world, req.asset) || planes[0] || sats[0];
    const view = lensFor(req, t, p, selected, aircraft);
    const existing = game.log.intercepts?.findLast((c) => c.asset === selected?.id && c.t <= t && c.lossAt > t);
    const intercept = req.detectIntercept && isAircraft(selected) && (view?.live || existing) ? game.intercept(selected.id, t) : existing || null;
    if (game.sim !== sim) return read({ ...req, detectIntercept: false }, t);
    return {
      t,
      command: game.log.command === 1,
      duration: world.duration,
      intercept,
      ...cues.status(t),
      extensions: world.meta.escalations - game.log.escalations.filter((e) => e.t <= t).length,
      revision: game.revision,
      seq: game.log.seq,
      next: sim.events[nextIndex]?.t ?? world.duration,
      eventCount: nextIndex,
      events: eventRows(t, req.eventLimit ?? 12),
      ...pick(scores, "score band tradecraft collection"),
      losses: scores.aircraft,
      pirs: targets.map((x) => pirRow(x, t)),
      aircraft,
      satellites: sats.map((a) => satelliteRow(a, t)),
      passes,
      channels: channelsAt(world, sim, t),
      shots: shots.map((s) => ({ ...pick(s, "id t asset pir mode gsd availableAt bumped"), delivered: delivered(s, t), exploited: !!s.finding })),
      reports: reports.map((r) => reportView(r, t, true)),
      intercepts: (game.log.intercepts || []).filter((c) => c.t <= t && c.lossAt > t),
      airReports: (game.log.airReports || []).filter((c) => c.t <= t),
      plan: req.plan && p ? {
        ...Object.fromEntries(planes.map((a) => [a.id, taskingOptions(world, sim, a, p, t)])),
        ...selected && isSatellite(selected) ? { windows: passForecast(world, sim, p, t) } : {}
      } : void 0,
      camera: view
    };
  }
  function imageData(shot, pir) {
    const { mode, gsd, radarTrack } = shot, radar2 = isRadar(mode);
    const angle = (d) => Math.round(d) + "°";
    const bearing2 = (d) => String(Math.round(d)).padStart(3, "0") + "°";
    return {
      sensor: MODE_TEXT[mode],
      tier: TIER_TEXT[tierOf(gsd)],
      gsd: gsd.toFixed(2) + " m",
      niirs: niirs(gsd).toFixed(1),
      required: TIER_TEXT[pir.min_res],
      aimed: partOfShot(world, shot),
      elevation: angle(shot.elevation),
      azimuth: bearing2(shot.azimuth),
      slant: Math.round(shot.slantKm) + " km",
      cloud: radar2 ? "not a factor" : pct(shot.cloud),
      ...radar2 ? {} : { sun: angle(shot.sun) },
      ...radarTrack == null ? {} : { track: bearing2(Math.round(radarTrack) % 360) }
    };
  }
  function worksheet(req, t) {
    const shot = check(shotsAt(game, t).find((s) => s.id === req.shot), "Unknown exposure.");
    check(delivered(shot, t), "Exposure has not been delivered.");
    const pir = requirementAt(shot.pir, t), spec = worksheetFor(pir, isMoving(world, pir));
    return {
      shot,
      place: spec.place,
      keys: spec.keys,
      parts: spec.parts,
      undetermined: UNDETERMINED,
      finding: shot.finding,
      ...req.imageData ? { imageData: imageData(shot, pir) } : {},
      observables: spec.observables.map((o) => pick(o, "id prompt level part options"))
    };
  }
  function heldCitations(state, cites = []) {
    return cites.filter((id) => state.held.some((shot) => shot.id === id));
  }
  function retryForDraft(state, draft2, t, replay) {
    const previous = state.latest;
    if (replay || !previous || !needsReport2(state) || t >= state.pir.deadline || draft2.action || draft2.cites.length || draft2.comment || !previous.cites?.length) return null;
    const { id, action: action2, reading, certainty, comment, limitsText, limits, cites } = previous;
    return {
      id,
      action: action2,
      reading,
      certainty,
      comment,
      limitsText: limitsText || "",
      limits: [...limits || []],
      cites: [...cites],
      channel: ""
    };
  }
  function reportSources({ pir, held, pending: pending2 }, cites, t) {
    const parts = pir.parts ? [[pir.id, pir.parts.fixed.name], [pir.parts.moving.target, pir.parts.moving.name]] : [[pir.id, "Sources"]];
    const groups3 = parts.map(([id, name]) => {
      const shots = held.filter((s) => s.pir === id);
      const ready = shots.filter((s) => s.finding);
      const cited = ready.filter((s) => cites.includes(s.id));
      return { id, name, count: shots.length ? `${ready.length} of ${shots.length} exploited · ${cited.length} cited` : "No imagery held" };
    });
    const rows = Object.fromEntries(held.map((shot) => [shot.id, {
      source: sourceLine(world, shot, t),
      finding: findingLine(shot),
      note: shot.finding?.note?.trim().slice(0, 80)
    }]));
    const due = Object.fromEntries(pending2.map((s) => [s.id, dtg(s.availableAt)]));
    return { groups: groups3, rows, due };
  }
  function draft(req, t) {
    const pir = requirementAt(req.draft?.pir || req.pir, t), value = { ...req.draft, pir: pir.id };
    const state = requirementState(world, game, pir.id, t);
    value.cites = heldCitations(state, value.cites);
    const sources = req.sources && (value.action === "DISSEMINATE" || value.action === "QUALIFY") ? reportSources(state, value.cites, t) : void 0;
    return {
      pir: pir.id,
      sources,
      cites: value.cites,
      retry: retryForDraft(state, value, t, req.replay),
      text: compose(world, game, value, t),
      problems: draftProblems(world, game, value, t),
      readings: READINGS,
      certainty: CERTAINTY,
      actions: actionsFor(game),
      limits: LIMITS2,
      applicable: Array.from(applicableLimits(pir, state.held.filter((s) => value.cites?.includes(s.id)), t, state.pending.length)),
      channels: channelsAt(world, game.sim, t),
      escalation: canEscalate(world, game, pir.id, t)
    };
  }
  function action(name, args, receipt) {
    let result;
    const [a, b, c, d, more] = args;
    switch (name) {
      case "order": {
        const task = assignment(game, a, d);
        if (task && task.pir === b && task.profile === c) return { ok: false, why: "Already tasked." };
        result = game.order(a, b, c, d, more || {});
        break;
      }
      case "recall":
        game.recall(a, b, c);
        result = true;
        break;
      case "crew":
        result = game.crew(a, b, c);
        break;
      case "escalate":
        result = game.escalate(requirementAt(a, b).id, b);
        break;
      case "liveFix":
        result = markLiveFix(game, a, b, c, d, more);
        break;
      case "markFix":
        result = game.markFix(a, b, c);
        break;
      case "clearFix":
        result = game.clearFix(a, b);
        break;
      case "reportAirContact":
        result = game.reportAirContact(a, b);
        break;
      case "intercept":
        result = game.intercept(a, b);
        break;
      case "respond": {
        const call = game.log.intercepts?.findLast((x) => typeof a === "string" ? x.asset === a : x.asset === a.asset && x.t === a.t);
        result = game.respond(call, b, c);
        break;
      }
      case "preempted":
      case "capture":
        result = capture(
          game,
          check(findCollector(world, a), "Unknown collector."),
          targetAt(b, d),
          d,
          { ...more, mode: c || null, preemptedOnly: name === "preempted" }
        );
        break;
      case "updateShot": {
        check(b?.finding && Array.isArray(b.finding.answers), "A worksheet must have answers.");
        const image = check(game.log.shots.find((s) => s.id === a), "Unknown exposure.");
        check(Number.isFinite(b.finding.t) && b.finding.t <= world.duration, "Invalid worksheet time.");
        check(delivered(image, b.finding.t), "Exposure has not been delivered.");
        result = game.updateShot(a, { finding: b.finding });
        break;
      }
      case "fileReport": {
        const pir = requirementAt(a.pir, b).id;
        if (a.action === "DISSEMINATE" || a.action === "QUALIFY") {
          const state = requirementState(world, game, pir, b);
          check(heldCitations(state, a.cites).length === (a.cites?.length || 0), "Check the imagery held on this requirement.");
        }
        result = fileReport(world, game, { ...a, pir }, b);
        break;
      }
      case "reset":
        game.reset();
        cues = watchCues(world, game);
        result = true;
        break;
      default:
        throw new Error("Unknown action: " + name);
    }
    if (result?.ok === false) return { ...result, why: result.why || result.problems?.join(" ") };
    if (!result) return { ok: false, why: "Action unavailable." };
    return {
      result,
      ...result.ok ? result : {},
      ...receipt && name === "order" ? { orderReceipt: orderReceipt(game, result) } : {}
    };
  }
  function dispatch(req) {
    if (req.op === "open") open(req);
    check(game, "Open a watch first.");
    const t = Math.max(0, Math.min(world.duration, req.t ?? (req.op === "worksheet" ? world.duration : 0)));
    switch (req.op) {
      case "lens": {
        const targets = targetsAt(game.sim, t);
        const p = targets.find((p2) => p2.id === req.pir) || targets[0];
        return { camera: lensFor(req, t, p, findCollector(world, req.asset)) };
      }
      case "open":
      case "read":
        return read(req, t);
      case "board":
        return boardAt(world, game, t, req);
      case "passOffer": {
        const rows = passForecast(world, game.sim, targetAt(req.pir, t), t);
        return { window: rows[req.asset]?.find((r) => r.id === req.id) ?? null };
      }
      case "picture":
        return picture(world, game, t, req.details);
      case "brief":
        return pick(world, "id seed label epoch duration meta briefing speakers narratives doctrine sectors bases comms");
      case "save":
        return { save: game.log, cues: cues.snapshot(req.high ?? t) };
      case "agentNext":
        return agentNext(game, req);
      case "agentCommit":
        return agentCommit(game, req);
      case "fieldSound":
        return fieldSound(world, game, t, req);
      case "radio":
        return radio(req, t);
      case "cue":
        return cues.choose({ ...req, t });
      case "action":
        return action(req.action, req.args || [], req.orderReceipt);
      case "events":
        return { events: eventRows(t, req.limit ?? 100, req.offset ?? 0, true) };
      case "worksheet":
        return worksheet(req, t);
      case "draft":
        return draft(req, t);
      case "redOrders":
        return redOrders(world, game, req.t);
      case "debriefReplay":
        return debriefReplay(world, game, req.t);
      case "outbrief":
        return { html: printableOutbrief(world, game, t) };
      case "standing":
        return standing(t);
      case "assess":
        return assess(world, game, t);
      case "grade": {
        const shot = worksheet(req, t).shot;
        return { grade: gradeSheet(world, game, requirementAt(shot.pir, t), shot) };
      }
      case "report":
        return { report: reportView(check(reportsAt(game, t).find((r) => r.id === req.report), "Unknown report."), t) };
      case "exposureField":
        return capture(
          game,
          check(findCollector(world, req.asset), "Unknown collector."),
          targetAt(req.pir, t),
          t,
          req,
          true
        );
      case "shot":
        return { camera: replayShot(game, worksheet(req, t).shot, req.renderScreens) };
      case "search":
        return { crew: crewAt(game.sim, req.asset, t), search: searchAt(game.sim, req.asset, t), hold: holdAt(game.sim, req.asset, t) };
      case "fixes":
        return {
          ...req.shot ? fixReadout(game, req, t) : { fixes: fixesOn(game, req.pir, t) },
          estimate: estimateAt(game.sim, req.pir, t)
        };
      default:
        throw new Error("Unknown operation.");
    }
  }
  globalThis.watchRequest = (json) => {
    try {
      return JSON.stringify({ ok: true, ...dispatch(JSON.parse(json)) });
    } catch (error) {
      return JSON.stringify({ ok: false, why: String(error.message || error) });
    }
  };
})();
