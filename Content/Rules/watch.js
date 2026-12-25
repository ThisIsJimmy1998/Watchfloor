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
  var pct = (p) => Math.round(p * 100) + "%";

  // src/red-sky.js
  var DEG = 180 / Math.PI;
  var TWO = Math.PI * 2;
  function scoutFlight(world2, id, base, from2, until, type, ordered = from2 - 1800) {
    const medium = type === "MALE";
    const offset = roll(world2.seed, id + ":phase") * TWO;
    const hand = roll(world2.seed, id + ":hand") < 0.5 ? -1 : 1;
    const radius = medium ? 4.8 : 11;
    const speed = medium ? 0.059 : 0.132;
    const centre = destination(world2.bases[base], offset * DEG, radius * (1.12 + 0.52 * roll(world2.seed, id + ":offset")));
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
      radius,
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
    const turn4 = f.offset + (inside - f.from) * rate2;
    const k = Math.min(1, Math.abs(outside) / 25);
    const bend = outside * rate2 * (1 - k) ** 3;
    const a = turn4 + bend;
    const travel2 = outside * f.speed - bend * f.radius / f.hand;
    const e = f.radius * Math.sin(a) + f.hand * travel2 * Math.cos(a);
    const n = f.radius * Math.cos(a) - f.hand * travel2 * Math.sin(a);
    const tilt = (1 - k) ** 2 * (1 + 2 * k);
    return { e, n, bank: f.hand * tilt * (f.type === "PATROL" ? 10 : f.type === "MALE" ? 6 : 9) };
  }
  function placeOf(f, p) {
    return destination(f.centre, Math.atan2(p.e, p.n) * DEG, Math.hypot(p.e, p.n));
  }
  function scoutPosition(f, t) {
    if (t < f.start || t >= f.end) return null;
    return { ...placeOf(f, trace(f, t)), alt: f.alt };
  }
  function scoutAt(f, t) {
    if (t < f.start || t >= f.end) return null;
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
        const radius = i ? offshore : 16.5;
        const rate2 = (i ? -1 : 1) * (13 + roll(world2.seed, id + ":speed") * 4) * KNOT;
        const angle = TAU * roll(world2.seed, id + ":angle");
        squadron.push({
          id,
          sector: s.id,
          anchor: { lat: anchor.lat, lon: anchor.lon },
          reserve: !!i,
          kind: i ? "destroyer" : "frigate",
          radius,
          rate: rate2,
          changes: [{ t: 0, duration: 1, from: radius, to: radius, angle, reason: "patrol" }]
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
    const turn4 = Math.min(1, elapsed / 120), drift = change.radial ?? 0;
    const radius = from2 + (to - from2) * blend + drift * elapsed * (1 - turn4) ** 2;
    const radial = (to - from2) * 6 * u * (1 - u) / duration + drift * (1 - turn4) * (1 - 3 * turn4);
    const angular = w0 + (w1 - w0) * blend;
    const tangential = R_EARTH * Math.sin(radius / R_EARTH) * angular;
    return {
      angle: a,
      radius,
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
  function reviewPatrols(fleet, t, forecast) {
    const moves = [];
    for (const ship of fleet) {
      const last = ship.changes.at(-1);
      if (ship.reserve || t < last.t + last.duration) continue;
      const p = forecast.find((o) => o.sector === ship.sector);
      const suspicious = (p?.confidence || 0) >= 0.35;
      const radius = suspicious ? 11.25 : ship.radius;
      if (!redirect(ship, t, radius, 3600, suspicious ? "investigate" : "patrol", p?.reports || [])) continue;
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

  // src/world-frame.js
  var RAD2 = Math.PI / 180;
  var LINK_KM = 70;
  var HOME_KM = 150;
  var LATTICE = 0.5;
  var HOLD = 1.15;
  var METRES_PER_DEGREE = 111194.93;
  var MAP_LAT = 15;
  function toLocal(frame, place2) {
    const d = km(frame, place2) * 1e3;
    if (d < 1e-4) return { x: 0, z: 0 };
    const b = bearing(frame, place2) * RAD2;
    return { x: d * Math.sin(b), z: -d * Math.cos(b) };
  }
  function toGeo(frame, x, z) {
    const d = Math.hypot(x, z);
    if (d < 1e-4) return { lat: frame.lat, lon: frame.lon };
    return destination(frame, Math.atan2(x, -z) / RAD2, d / 1e3);
  }
  function make(lat, lon, id) {
    const stretch = Math.cos(MAP_LAT * RAD2) / Math.cos(lat * RAD2);
    return {
      lat,
      lon,
      id,
      // frame metres to map metres, and where the frame's origin lies on the map
      mapScale: [stretch, 1],
      mapAt: [lon * METRES_PER_DEGREE * Math.cos(MAP_LAT * RAD2), -lat * METRES_PER_DEGREE]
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
      const radius = previous?.id === field.id ? FIELD_KM * HOLD : FIELD_KM;
      if (km(at, field) < radius || eye?.agl < 2e3 && km(eye, field) < radius) return field;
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

  // src/field-anchors.js
  var RAD3 = Math.PI / 180;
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
    const h = Math.sin((d - b) * RAD3 / 2) ** 2 + Math.cos(b * RAD3) * Math.cos(d * RAD3) * Math.sin((c - a) * RAD3 / 2) ** 2;
    return 2 * EARTH * Math.asin(Math.sqrt(h));
  }
  function course2([a, b], [c, d]) {
    const y = Math.sin((c - a) * RAD3) * Math.cos(d * RAD3), x = Math.cos(b * RAD3) * Math.sin(d * RAD3) - Math.sin(b * RAD3) * Math.cos(d * RAD3) * Math.cos((c - a) * RAD3);
    return (Math.atan2(y, x) / RAD3 + 360) % 360;
  }
  function from([lon, lat], way, metres) {
    const d = metres / EARTH, p = lat * RAD3, q = Math.asin(Math.sin(p) * Math.cos(d) + Math.cos(p) * Math.sin(d) * Math.cos(way * RAD3));
    return [lon + Math.atan2(Math.sin(way * RAD3) * Math.sin(d) * Math.cos(p), Math.cos(d) - Math.sin(p) * Math.sin(q)) / RAD3, q / RAD3];
  }
  function surveyedRunway(id) {
    const { ends: [a, b], ground: ground2 } = SURVEYED[id], length = distance(a, b), middle = from(a, course2(a, b), length / 2);
    return { length, bearing: course2(middle, b), middle, ground: ground2 };
  }
  var anchors = /* @__PURE__ */ new Map();
  function anchorField(id, u, v) {
    const { middle, bearing: bearing2 } = surveyedRunway(id), [lon, lat] = from(middle, bearing2 + 180 + Math.atan2(v, u) / RAD3, Math.hypot(u, v));
    const anchor = Object.freeze({ id, lat, lon });
    anchors.set(id, anchor);
    return anchor;
  }
  var drawnBase = (base) => anchors.get(base?.id ?? base) ?? base;

  // src/blue-bases.js
  var RAD4 = Math.PI / 180;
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
    const b = field.bearing * RAD4;
    return [u * Math.sin(b) + v * Math.cos(b), -u * Math.cos(b) + v * Math.sin(b)];
  }
  function toField(field, [x, z]) {
    const b = field.bearing * RAD4;
    return [x * Math.sin(b) - z * Math.cos(b), x * Math.cos(b) + z * Math.sin(b)];
  }
  function placeOf2(field, base, p) {
    const [x, z] = toSite(field, p);
    return toGeo(drawnBase(base), x, z);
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
    const w = (field.ruled ?? field).bearing * RAD4, wu = (wind?.x || 0) * Math.sin(w) - (wind?.z || 0) * Math.cos(w), dir = wu > 0 || !wu && field.bearing >= 180 ? -1 : 1, rw = field.runways[0];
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
    const pad = padOf(field, dir);
    return pad.bays[index % pad.bays.length];
  }
  function wayOn(field, bay, dir) {
    const rw = field.runways[0], s = field.side, pad = padOf(field, dir), end = dir > 0 ? rw.a : rw.b, slant = Math.abs(bay.v - pad.lane), r = 30;
    const start = dir > 0 ? Math.max(end + LINE_UP, pad.link + r + 12) : Math.min(end - LINE_UP, pad.link - r - 12);
    const round3 = Array.from({ length: 9 }, (_, i) => {
      const a = i / 8 * Math.PI / 2;
      return [pad.link + dir * r * (1 - Math.cos(a)), rw.v + s * r * (1 - Math.sin(a))];
    });
    return { start, points: [[bay.u, bay.v], [bay.u - dir * slant, pad.lane], [pad.link + dir * 12, pad.lane], [pad.link, pad.lane - s * 12], ...round3, [start, rw.v]] };
  }
  function wayToPad(field, stand, bay, dir) {
    const slant = Math.abs(field.taxiway - bay.v), turnIn = bay.u + dir * slant, throat = nearest(field.throats, stand.u + (turnIn - stand.u) * 0.2);
    return { points: [[stand.u, stand.v], [stand.u, field.lane], [throat, field.lane], [throat, field.taxiway], [turnIn, field.taxiway], [bay.u, bay.v]] };
  }
  function wayFromPad(field, stand, bay, dir) {
    const s = field.side, pad = padOf(field, dir), slant = Math.abs(bay.v - pad.lane), throat = nearest(field.throats, stand.u + (pad.link - stand.u) * 0.2), beside = stand.u + (throat > stand.u ? 1 : -1) * field.spacing / 2;
    return { points: [[bay.u, bay.v], [bay.u - dir * slant, pad.lane], [pad.link + dir * 12, pad.lane], [pad.link, pad.lane + s * 12], [pad.link, field.taxiway], [throat, field.taxiway], [throat, field.lane], [beside, field.lane], [beside, field.back], [stand.u, field.back], [stand.u, stand.v]] };
  }
  var nearest = (list, to) => list.reduce((best, x) => Math.abs(x - to) < Math.abs(best - to) ? x : best, list[0]);

  // src/sensor-horizon.js
  var EARTH2 = 63710088e-1;
  var RAD5 = Math.PI / 180;
  var REACH = 15e4;
  var LIMITS = { up: 14, down: -89.5, wide: 42 };
  function groundRange(alt, pitch) {
    const r = EARTH2 + alt, p = pitch * RAD5, miss = r * Math.cos(p);
    if (p >= 0 || miss >= EARTH2) return Infinity;
    const t = -r * Math.sin(p) - Math.sqrt(EARTH2 * EARTH2 - miss * miss);
    return EARTH2 * Math.atan2(t * Math.cos(p), r + t * Math.sin(p));
  }
  var horizonDip = (alt) => Math.acos(EARTH2 / (EARTH2 + alt)) / RAD5;
  function anchorOf(free) {
    return toGeoAlong(free, free.yaw, Math.min(reachFrom(free.alt), groundRange(free.alt, free.pitch)));
  }
  var reachFrom = (alt) => Math.min(REACH, 400 + 0.6 * Math.sqrt(2 * EARTH2 * Math.max(0, alt)));
  function toGeoAlong(place2, bearing2, metres) {
    return toGeo(place2, Math.sin(bearing2 * RAD5) * metres, -Math.cos(bearing2 * RAD5) * metres);
  }
  var drop = (metres) => metres * metres / (2 * EARTH2);

  // src/weather-field.js
  var KM_PER_DEG = 111.2;
  var unit2 = (v) => Math.max(0, Math.min(1, v));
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
    let d = unit2((deck + trough + 0.55 * (env - 0.5) - (wx.base ?? 0.37)) * (wx.gain ?? 2.3)) * 0.84;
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
        v = unit2(1.05 * cdo * eye + 0.9 * Math.exp(-((r / (1.7 * R)) ** 2)) * arms ** 1.3 * (0.5 + 0.5 * tex));
      } else if (m.kind === "front") {
        const c = Math.cos(m.rot), sn = Math.sin(m.rot);
        const along2 = dx * c + dy * sn;
        const across = -dx * sn + dy * c + (m.bend || 0) * along2 * along2 / m.len_km;
        const wid = m.wid_km * (0.7 + 0.6 * vnoise(along2 / 180 + 3, m.len_km, s + 5));
        v = Math.exp(-((across / wid) ** 2)) * Math.exp(-((along2 / m.len_km) ** 4)) * (0.4 + 0.6 * tex);
      } else {
        v = Math.exp(-((Math.hypot(dx, dy) / m.r_km) ** 2)) * (0.35 + 0.65 * tex);
      }
      d = Math.max(d, unit2(v * k * m.peak));
    }
    return d;
  }
  var OFFSETS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
  function cloudFraction(wx, lat, lon, hours, radiusDeg = 0.25) {
    let sum = 0;
    for (const [ox, oy] of OFFSETS) {
      const x = unit2((density(wx, lat + oy * radiusDeg, lon + ox * radiusDeg, hours) - 0.12) / 0.68);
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

  // src/star-catalogue.js
  var RAD6 = Math.PI / 180;
  var TAU2 = 2 * Math.PI;

  // src/weather-visuals.js
  function steeringWind(weather, lat) {
    const x = weather.flow.u * 111200 * Math.cos(lat * Math.PI / 180) / 3600;
    const z = -weather.flow.v * 111200 / 3600;
    return { x, z, baseSpeed: Math.hypot(x, z) };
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
      const { centre, radius, start, sweep, entry } = a.arc;
      if (!entry || f >= entry.fraction) {
        const along2 = entry ? (f - entry.fraction) / (1 - entry.fraction) : f;
        return { t, ...destination(centre, start + sweep * along2, radius), alt: a.alt + (b.alt - a.alt) * f };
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
  var RAD7 = Math.PI / 180;
  var G = 9.81;
  var KT = 1.9438;
  var AIR = /* @__PURE__ */ new Set(["transit", "station", "hold", "holding", "rtb"]);
  var unit3 = (v) => Math.max(0, Math.min(1, v));
  var turn = (a) => (a % 360 + 540) % 360 - 180;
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
    const pose3 = (d, span2 = 20) => {
      const here = at(d), lo = Math.max(0, d - span2 / 2), hi = Math.min(length, d + span2 / 2), a = at(lo), b = at(hi);
      return { x: here[0], z: here[1], way: Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : null };
    };
    return { length, at, pose: pose3, points };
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
    let x = x0, z = z0, way = way0;
    const arc = (side2, angle) => {
      const cx = x - r * Math.sin(way) * side2, cz = z + r * Math.cos(way) * side2, n = Math.max(1, Math.ceil(angle / (2 * RAD7)));
      for (let i = 1; i <= n; i++) {
        const w = way + side2 * angle * i / n;
        out.push([cx + r * Math.sin(w) * side2, cz - r * Math.cos(w) * side2]);
      }
      way += side2 * angle;
      [x, z] = out.at(-1);
    };
    arc(s0, t);
    x += Math.cos(way) * p * r;
    z += Math.sin(way) * p * r;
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
    const t = unit3(x), t2 = t * t, t3 = t2 * t;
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
    const start = leg.turn ?? o.lift, end = leg === o ? o.originalJoin ?? o.join : o.join;
    const back = Math.max(start, t - 1), ahead = Math.min(end, t + 1);
    const rise = (leg.height(ahead) - leg.height(back)) / (ahead - back);
    const climbing = Math.max(4, Math.atan2(rise, leg.fly.speed(t - start)) / RAD7 + 3);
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
    const along2 = Math.atan2(-Math.cos(heading * RAD7), Math.sin(heading * RAD7));
    const way = state.way ?? Math.atan2(fix[1] - state.at[1], fix[0] - state.at[0]);
    return pathOf([...turnOnto(state.at, way, fix, along2, air.turn), toSite(field, [touch, rw.v])]);
  }
  var earlyCircuit = (...about2) => circuitOf(true, ...about2);
  function circuitOf(ruled, world2, asset, record, off, t, pir, pirs) {
    const drawn = forecastOf(asset, record, off, t, pir, pirs), forecast = drawn && ruled ? { ...drawn, ruled } : drawn;
    const prior = forecast && plansOf(world2, forecast, asset)[0];
    if (!prior?.out) return null;
    const out = prior.out, turn4 = Math.max(t, out.lift + FLIGHT.initialClimb);
    let state, departure = out;
    if (turn4 < out.join) {
      const leg = out.branch && turn4 >= out.branch.turn ? out.branch : out;
      const elapsed = turn4 - (leg.turn ?? out.lift), point = leg.path.pose(leg.fly.at(elapsed));
      departure = { ...out, join: turn4, originalJoin: out.originalJoin ?? out.join };
      state = {
        at: [point.x, point.z],
        way: point.way,
        speed: leg.fly.speed(elapsed),
        alt: leg.height(turn4),
        rate: (leg.height(turn4 + 1) - leg.height(turn4 - 1)) / 2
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
    const earliest = turn4 + Math.max(FLIGHT.leaveFrom, minimum, (state.alt - field.surface) / air.sink + 90);
    return { earliest, out: departure, leave: { t: turn4, r: state, path: path2 }, asked: { t, pir, pirs } };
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
    const site = (p) => toSite(field, p), heading = dir > 0 ? field.bearing : field.bearing + 180, along2 = Math.atan2(-Math.cos(heading * RAD7), Math.sin(heading * RAD7));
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
      const way = sortie.off != null ? wayOn(field, bay, dir) : null, taxiOut = way && pathOf(way.points), go = way && travel(taxiOut.length, FLIGHT.enter, FLIGHT.enterPush);
      const move0 = stagger("off", sortie.off, 35), roll0 = move0 != null ? move0 + go.total + FLIGHT.hold : null, end = sortie.on ?? sortie.lost ?? world2.duration;
      const down = stagger("on", sortie.on, 60);
      const rollTime = air.unstick / air.push, rollLength = air.unstick ** 2 / (2 * air.push), touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT;
      if (span2 < FLIGHT.abandon) {
        const run = Math.min(...field.links.map((u) => (u - way.start) * dir).filter((d) => d > 0)) - 65;
        const top = Math.sqrt((2 * run + FLIGHT.taxi ** 2 / air.brake) / (1 / air.push + 1 / air.brake)), up = top / air.push, slow = (top - FLIGHT.taxi) / air.brake, d1 = 0.5 * air.push * up * up, d2 = top * slow - 0.5 * air.brake * slow * slow;
        const back = pathOf(wayIn(field, stand, dir, way.start, way.start + dir * run).points);
        const ramp = FLIGHT.taxi / FLIGHT.taxiPush, total = (back.length - run) / FLIGHT.taxi + ramp / 2;
        const rest = { ...flown(back.length - run, total, FLIGHT.taxi, 0, 0, ramp), total };
        plan2.out = { taxi: taxiOut, go, roll0, start: way.start, from: move0, abandoned: { top, up, slow, d1, d2, back, rest, until: Math.max(roll0 + up + slow + rest.total + FLIGHT.shutDown, sortie.on ?? -Infinity) } };
        continue;
      }
      const lift = roll0 != null ? roll0 + rollTime : null, liftAt = way && site([way.start + dir * rollLength, rw.v]), ahead = way && site([way.start + dir * (rollLength + FLIGHT.climbOut), rw.v]);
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
      if (way && join) {
        const fly = flown(join.path.length, join.t - lift, air.unstick, v, 35, 30), first2 = air.unstick * Math.tan(air.climb * RAD7) * (join.t - lift);
        plan2.out = {
          taxi: taxiOut,
          go,
          roll0,
          start: way.start,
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
          const turn4 = Math.max(change.t, lift + FLIGHT.initialClimb);
          if (prior && change.t >= prior.join && change.t - prior.join <= 2) plan2.out = prior;
          if (prior && turn4 < prior.join) {
            const point = prior.path.pose(prior.fly.at(turn4 - lift));
            const speed = prior.fly.speed(turn4 - lift), alt = prior.height(turn4);
            const rate2 = (prior.height(turn4 + 1) - prior.height(turn4 - 1)) / 2;
            const limit = Math.min(leave?.t ?? end, turn4 + FLIGHT.joinBy);
            for (let t = turn4 + FLIGHT.joinFrom; t <= limit; t += FLIGHT.step) {
              const r = ruled(t), duration = t - turn4;
              const path2 = pathOf(turnOnto([point.x, point.z], point.way, r.at, r.way ?? point.way, air.turn));
              const fly = flown(path2.length, duration, speed, v, 30, 30);
              if (fly.steady < air.over || fly.steady > FLIGHT.fastest * v) continue;
              const height = (when) => hermite((when - turn4) / duration, alt, r.alt, rate2 * duration, r.rate * duration);
              plan2.out = { ...prior, join: t, originalJoin: prior.join, branch: { turn: turn4, path: path2, fly, height } };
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
    return { u: p.x, v: p.z, heading: p.way == null ? fallback : field.bearing + p.way / RAD7 };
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
      const v = asset.speed_kmh / 3.6, rate2 = (b.alt - a.alt) * 1e3 / 40, pitch = Math.atan2(rate2, v) / RAD7 + (rate2 >= 0 ? 3 * unit3(rate2 / 2) : 1.5 * unit3(-rate2 / 2));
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
        heading: moving ? (Math.atan2(l.x, -l.z) / RAD7 + 360) % 360 : 0,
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
      const way = p.way ?? 0, swing = a.way != null && b.way != null ? Math.atan2(Math.sin(b.way - a.way), Math.cos(b.way - a.way)) / 3 : 0;
      return {
        ...tag,
        phase,
        words,
        lat: g.lat,
        lon: g.lon,
        alt: alt / 1e3,
        agl: alt - field.surface,
        heading: (Math.atan2(Math.cos(way), -Math.sin(way)) / RAD7 + 360) % 360,
        bank: Math.max(-35, Math.min(35, Math.atan(speed * swing / G) / RAD7)),
        speed,
        ground: false,
        drawn: true,
        gear: unit3(1 - (alt - field.surface - 150) / 250),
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
      return { ...state, pitch: climbPitch(o, t), blend: unit3((join - t) / 60) };
    }
    if (h && t >= h.leave) {
      tag.movement = { approach: h.leave, down: h.down, exit: h.down + h.stopTime };
      if (t < h.down) {
        const d = h.fly.at(t - h.leave), alt = h.height(d), speed = h.fly.speed(t - h.leave), left2 = h.path.length - d, back = Math.max(t - 1, h.leave);
        const ahead = Math.min(t + 1, h.down);
        const sink = (h.height(h.fly.at(ahead - h.leave)) - h.height(h.fly.at(back - h.leave))) / (ahead - back);
        const approach = Math.atan2(sink, speed) / RAD7 + hermite((FLIGHT.glideFrom - left2) / 500, 1.5, 3, 0, 0);
        const flare = hermite(1 - left2 * FLIGHT.glide / (FLIGHT.flare + 4), 0, 4, 0, 0);
        let pitch = hermite((500 - left2) / 200, approach, flare, 0, 0);
        if (o?.join === h.leave && t < h.leave + 4) pitch = hermite((t - h.leave) / 4, climbPitch(o, h.leave), pitch, 0, 0);
        const final = left2 <= FLIGHT.glideFrom, words = final ? `On final, runway ${rn} · ${(left2 / 1e3).toFixed(1)} km to run` : `Descending for ${name} · runway ${rn} · ${(alt / 1e3).toFixed(1)} km`;
        return {
          ...flying(final ? "final" : "descent", words, h.path, d, alt, speed),
          pitch,
          gear: unit3((6e3 - left2) / 2500 + 1),
          blend: unit3((t - h.leave) / 60)
        };
      }
      const s = t - h.down, touch = h.back.points[0][0];
      if (s < h.stopTime) return { ...tag, ...onField(field, base, "rollout", `Touchdown · rolling out on runway ${rn}`, touch + plan2.dir * (air.over * s - 0.5 * air.brake * s * s), rw.v, runwayWay, air.over - air.brake * s, { pitch: hermite(s / 4, 4, 0, 0, 0) }), runway: rn };
      const b = s - h.stopTime, rest = h.back.length - h.runOut, cruise = h.taxiTime - FLIGHT.taxi / FLIGHT.taxiPush, left = h.taxiTime - b;
      if (b < h.taxiTime) {
        const d = b <= cruise ? FLIGHT.taxi * b : rest - 0.5 * FLIGHT.taxiPush * left * left;
        const p = fieldPose(field, h.back, h.runOut + d, facing);
        const heading = runwayWay + turn(p.heading - runwayWay) * hermite(2 * d / HEADING_SPAN, 0, 1, 0, 0);
        return { ...tag, ...onField(field, base, "taxi-in", "Taxiing in to parking", p.u, p.v, heading, b <= cruise ? FLIGHT.taxi : FLIGHT.taxiPush * left), runway: rn };
      }
      return { ...tag, ...onField(field, base, "shutdown", "Shutting down", stand.u, stand.v, facing, 0), state: "start" };
    }
    return AIR.has(row.phase) ? asRules("enroute") : parked();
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
  var RAD8 = Math.PI / 180;
  var TAXI = 11;
  var RAMP = 12;
  var unit4 = (x) => Math.max(0, Math.min(1, x));
  var smooth = (x) => {
    const a = unit4(x);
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
      return { phase, u: p.x, v: p.z, heading: field.bearing + p.way / RAD8, speed: speed2 };
    };
    if (t < down) {
      const left = (down - t) * spec.over, h = left * FLIGHT.glide;
      return {
        ...straight("final", touch - dir * left, spec.over, 1 + 3 * smooth(1 - h / 12)),
        agl: h < 12 ? h * (0.5 + h / 24) : h,
        gear: smooth((8500 - left) / 2500)
      };
    }
    if (t < clear) {
      const s2 = t - down, speed2 = spec.over + (TAXI - spec.over) * s2 / (clear - down);
      return straight("rollout", touch + dir * (spec.over + speed2) * s2 / 2, speed2, 4 * smooth(1 - s2 / 5));
    }
    if (t < parked) return along2("taxi-in", inbound, inbound.length - taxi(parked - t), TAXI * unit4((parked - t) / RAMP));
    if (t < visit.taxi) return along2("parked", outbound, 0, 0);
    if (t < rollAt - 2) {
      const elapsed = t - visit.taxi, left = rollAt - 2 - t;
      return along2("taxi", outbound, left < RAMP ? outbound.length - taxi(left) : taxi(elapsed), TAXI * unit4(Math.min(elapsed, left) / RAMP));
    }
    if (t < rollAt) return straight("lineup", line, 0);
    if (t < lift) {
      const speed2 = spec.lift * (t - rollAt) / (lift - rollAt);
      return straight("roll", line + dir * speed2 * (t - rollAt) / 2, speed2, 8 * smooth(1 - (lift - t) / 4));
    }
    const s = t - lift, gain = spec.lift * 0.85, speed = spec.lift + gain * unit4(s / 50);
    const distance2 = spec.lift * s + gain * (s < 50 ? s * s / 100 : s - 25);
    const bend = unit4((s - 50) / 35), side2 = -field.side * dir, angle = side2 * 42 * RAD8, radius = speed * 35 / angle;
    const straightRun = distance2 - Math.max(0, s - 50) * speed, after = Math.max(0, s - 85) * speed;
    const u = line + dir * (spec.run + straightRun + radius * Math.sin(angle * bend) + after * Math.cos(angle));
    const slope = Math.tan(spec.climb * RAD8);
    return {
      phase: "climb",
      u,
      v: v + dir * (radius * (1 - Math.cos(angle * bend)) + after * Math.sin(angle)),
      agl: slope * (distance2 - 75 * (1 - Math.exp(-distance2 / 75))),
      speed,
      gear: 1 - smooth((s - 2) / 9),
      heading: table.heading + angle * bend / RAD8,
      pitch: 8 + (spec.climb - 5) * smooth(s / 4),
      bank: side2 * 17 * smooth(Math.min(s - 48, 87 - s) / 4)
    };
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
    const result = { native, length: taxiPath2(original).length };
    routes.set(key, result);
    return result;
  }
  function ground(field, a, t) {
    const arriving = a.phase === "taxi-in", low = a.runway === field.runways[0].low !== arriving;
    const { native, length } = route(field, low, arriving, a.id.startsWith("RESPONSE-"));
    const seconds = arriving ? t - a.movement.exit : a.movement.roll - 2 - t;
    const d = a.phase === "parked" ? length : a.speed < 11 && (arriving || seconds > 12) ? length - 6 * a.speed ** 2 / 11 : arriving ? 11 * seconds : seconds < 12 ? 11 * seconds ** 2 / 24 : 11 * (seconds - 6);
    const pose3 = native.pose(native.length * Math.min(1, Math.max(0, d / length)), 12);
    return { x: pose3.x, y: pose3.z, yaw: pose3.way * 180 / Math.PI + (arriving ? 0 : 180) };
  }
  function lightOffset(id) {
    let value = 0;
    for (let i = 0; i < id.length; i++) value = Math.imul(value ^ id.charCodeAt(i), 16777619);
    return (value >>> 0) % 1200 / 1e3;
  }
  function visitors(world2, sim, t, base) {
    const field = fieldOf(base);
    if (!field || !lanes[field.id]) return [];
    const runway = field.runways[0];
    return trafficAt(world2, sim, t, field.id).map((a) => {
      const { id, type, pitch, bank, gear, phase, agl, speed } = a;
      const pose3 = ["taxi", "taxi-in", "parked"].includes(phase) ? ground(field, a, t) : { x: a.u - runway.a, y: a.v - runway.v, yaw: a.heading - field.bearing };
      return { id, type, phase, ...pose3, pitch, bank, gear, agl, speed, offset: lightOffset(id) };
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
  function fieldFlyby(sim, t, source, flight) {
    const field = fieldOf(source.home);
    if (!field || !sim?.redWatch || !Number.isFinite(flight?.lat) || !Number.isFinite(flight.lon)) return [];
    const spec = airframeOf(source), heading = flight.heading ?? field.bearing;
    const agl = Math.max(spec.eye, (flight.agl ?? 0) + spec.eye);
    const alt = (flight.alt ?? field.surface / 1e3) * 1e3 + spec.eye + spec.nose * Math.sin((flight.pitch ?? 0) * Math.PI / 180);
    const eye = destination(flight, heading, spec.nose / 1e3);
    const up = Math.min(1, Math.max(0, (flight.agl ?? 0) / 120));
    const pitch = -1.2 + (1.2 - horizonDip(Math.max(1, alt)) - 26 * 9 / 64) * up * up * (3 - 2 * up);
    const cap = agl < 5e3 ? Math.max(800, 30 * agl) : REACH;
    const out = Math.max(40, Math.min(cap, REACH, groundRange(agl, pitch)));
    const view = { free: { ...eye, alt, yaw: heading }, own: source.id, heading, at: destination(eye, heading, out / 1e3) };
    const air = nearbyRed(sim, view, t).redAir || [];
    const rw = field.runways[0];
    return flyby(air, view, drawnBase(source.home), t, sim).map((a) => {
      const [u, v] = toField(field, [a.x, a.z]);
      return { ...a, x: v - rw.v, z: rw.a - u, height: a.height - field.surface, heading: a.heading - field.bearing };
    });
  }

  // src/threat.js
  var ORBIT_RADIUS_KM = 35;
  var EDGE_LOSS = 0.6;
  var ALERT_STEP = 0.08;
  var READINESS_CAP = 0.95;
  var OFF_AXIS_DEG = 25;
  var MASK_FULL_EL = 35;
  var MASK_MIN_EL = 15;
  var unit5 = (v) => Math.max(0, Math.min(1, v));
  var round = (v, n = 4) => Math.round(v * 10 ** n) / 10 ** n;
  function readinessOf(system, alerts = 0) {
    return Math.min(READINESS_CAP, (system.readiness ?? 0.7) + ALERT_STEP * alerts * (system.event ? 0 : 1));
  }
  function combine(ps) {
    let q = 1;
    for (const p of ps) q *= 1 - unit5(p);
    return 1 - q;
  }
  function engagement(systems, station, willingness2, susceptibility = 1, alerts = 0) {
    const parts = [];
    for (const s of systems) {
      const d = km(station, s), range = s.range_km;
      const geometry = unit5((range - d + ORBIT_RADIUS_KM) / (2 * ORBIT_RADIUS_KM));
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
      const mask = unit5((elevation - MASK_MIN_EL) / (MASK_FULL_EL - MASK_MIN_EL));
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

  // src/tracks.js
  var KNOT_KMH = 1.852;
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
  var RAD9 = Math.PI / 180;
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
  function trackState(track, t) {
    let i = 0;
    for (let k = 0; k < track.length - 1; k++) if (track[k].t <= t) i = k;
    const a = track[i], b = track[i + 1], d = km(a, b), at = positionAt(track, t);
    return { lat: at.lat, lon: at.lon, course: d > 1e-6 ? bearing(a, b) : 0, kn: d / ((b.t - a.t) / 3600) / KNOT_KMH };
  }
  function headingAt(track, t) {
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
    const way = own ? madeGood(...pair) : { course: report.course, kn: report.kn }, acc = own ? CMG_ACCURACY : motion.accuracy;
    const hours = Math.max(0, t - datum.at) / 3600, start = datum.kind === "report" ? motion.accuracy.km : datum.kind === "contact" ? contactKm : FIX_KM;
    const growth = Math.hypot(way.kn * Math.sin(acc.deg * RAD9), acc.kn) * KNOT_KMH, farthest = start + motion.top_kn * KNOT_KMH * hours;
    const at = deadReckon(datum, way.course, way.kn, t);
    return {
      lat: at.lat,
      lon: at.lon,
      course: way.course,
      kn: way.kn,
      by: !own ? "report" : pair.some((p) => p.kind === "fix") ? "fixes" : "contacts",
      datum,
      report,
      radiusKm: Math.min(start + growth * hours, farthest),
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
      if (pir && isMoving(world2, pir) && afloat(world2, pir, f.at) && km(f, positionAt(pir.track, f.at)) <= FIX_TRUE_KM) out.add(f.shot);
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
    const sound = fixesAt(fixes.filter((f) => f.pir === pir.id), asOf).filter((f) => km(f, positionAt(pir.track, f.at)) <= FIX_TRUE_KM), made = [];
    for (let i = 0; i < sound.length; i++) for (let j = i + 1; j < sound.length; j++) {
      const a = sound[i], b = sound[j], gap = b.at - a.at;
      if (gap < MIN_BASELINE || gap > MAX_BASELINE || shot.t < a.at - FIX_NEAR || shot.t > b.at + FIX_NEAR) continue;
      made.push({
        ...madeGood({ ...positionAt(pir.track, a.at), at: a.at }, { ...positionAt(pir.track, b.at), at: b.at }),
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
    const way = report.kn < STOPPED_KN ? "no way on" : `course ${String(report.course).padStart(3, "0")}°, ${report.kn} kt`;
    return `Last reported ${lat} ${lon} at ${dtgOf(report.t)}, ${way}, by ${report.source}.
Accuracy about ${motion.accuracy.km} km, ${motion.accuracy.deg}°, ${motion.accuracy.kn} kt. Not imagery.`;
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
    function graze(start, end) {
      const peak = peakBetween(el, start, end);
      if (peak.e >= min) close(edge(start, peak.t, true), edge(end, peak.t, false), peak);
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
    const allowed = (fraction) => {
      const a = lookAngles(toGeo(cue, pan.x * fraction, pan.z * fraction), from2);
      return !belowHorizon(a) && !outOfRange(sensor, a) && !(radar2 && tooSteep(sensor, a));
    };
    if (allowed(1)) return pan;
    let lo = 0, hi = 1;
    for (let i = 0; i < 18; i++) {
      const mid2 = (lo + hi) / 2;
      if (allowed(mid2)) lo = mid2;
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
  function createRedWatch(world2, legacyPasses = false) {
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
    function scramble(system, t) {
      fighters.push(patrolFlight(world2, system, t));
      return system.id;
    }
    function dispatch2(t) {
      if (t < nextFlight || !fields2.length) return;
      const type = (visit + (seed & 1)) % 2 ? "MALE" : "HALE";
      const option = (b) => {
        const seen = lastSeen.get(b) ?? -1;
        const away = flights.some((f) => f.base === b && t < f.end);
        return (away ? -4 : 0) + (seen < 0 ? 2 : Math.min(1, (t - seen) / (6 * HOUR))) + (bases[b].hosts?.includes(type) ? 0.22 : 0) + 0.24 * roll(seed, "patrol:" + visit + ":" + b);
      };
      const base = fields2.slice().sort((a, b) => option(b) - option(a))[0];
      const from2 = visit === 0 ? 0 : t + 1200;
      launch(type, base, from2, from2 + 2 * HOUR, t - (!visit ? 1200 : 0), "PATROL-" + visit);
      nextFlight = t + 60 * (176 + Math.floor(55 * roll(seed, "patrol-interval:" + visit)));
      visit++;
    }
    function report(source, observer, t, delay, data) {
      const row = { id: "R" + (reports.length + 1), source, observer, t, noticed: t + delay, ...data };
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
        report: r.id
      });
      for (const p of forecast) add("anticipated_activity", p);
      for (const ship of fleet) if (ship.reserve)
        add("own_picket", { sector: ship.sector, transit: picketTransit(ship, t) });
      const patrols = reviewPatrols(fleet, t, forecast);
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
    const lines = Object.keys(doctrine.lines).sort();
    if (seed == null || lines.length < 2) return { favours: null, neglects: null, weight: () => 1, text: "" };
    const favours = lines[Math.floor(roll(seed, "red:disposition") * lines.length) % lines.length];
    const rest = lines.filter((l) => l !== favours);
    const neglects = rest[Math.floor(roll(seed, "red:neglect") * rest.length) % rest.length];
    return {
      favours,
      neglects,
      weight: (line) => line === favours ? 1.14 : line === neglects ? 0.9 : 1,
      text: `This commander ${DISPOSITION[favours] || "favours " + doctrine.lines[favours].name.toLowerCase()}.`
    };
  }
  function stageOf(doctrine, snap) {
    const stages = doctrine.stages, { turn: turn4, max_turn: maxTurn = 4 } = snap;
    if (snap.stage) return stages.find((s) => s.key === snap.stage) || stages[0];
    if (turn4 <= 1) return stages[0];
    return turn4 <= Math.max(2, Math.floor((maxTurn + 1) / 2)) ? stages[1] : stages[2];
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
    const lines = [], idle = sorted(new Set(acts.filter((o) => o.active === false).map((o) => o.sector)));
    if (main.length) lines.push(`Main effort to protect: sector(s) ${main.join(", ")}.` + (other.length ? ` Lesser activity in ${other.join(", ")}.` : "") + (idle.length ? ` Nothing under way in ${idle.join(", ")} at present.` : ""));
    if (Object.keys(detections).length) lines.push("Adversary ISR aircraft were detected over " + Object.entries(detections).sort().map(([s, n]) => `${s} (${n} time${n > 1 ? "s" : ""})`).join(", ") + ".");
    const forecast = of("anticipated_activity");
    for (const p of forecast.slice(0, 2)) lines.push(`Red expects activity in sector ${p.sector} with ${Math.round(100 * p.confidence)}% confidence from ${p.sources.join(" and ")} reports.`);
    for (const o of recon) if (o.seen != null) {
      lines.push(`${o.source} saw ${o.seen} aircraft on the ground at ${o.name}. Their tasking and readiness are unknown.`);
    } else lines.push(`Reconnaissance of ${o.name}: ${(o.ready || []).join(", ") || "nothing"} ready to fly; within reach of sector(s) ${(o.reach || []).join(", ") || "none"}.`);
    const seen = sorted(new Set(of("comms_observed").map((o) => o.channel)));
    if (seen.length) lines.push(`His reports have been observed moving on: ${seen.join(", ")}.`);
    const passes = of("public_pass");
    if (passes.length) lines.push(`${passes.length} satellite pass(es) over the area in the hours ahead are predictable from public orbits.`);
    const worst = passes.filter((o) => main.includes(o.sector) && o.threat != null).sort((a, b) => b.threat - a.threat || a.start - b.start)[0];
    if (worst) lines.push(`Greatest collection threat to the main effort: ${worst.asset} over sector ${worst.sector} at ${worst.time} (${worst.sensor === "EO" ? `optical, about ${worst.gsd} m, ${Math.round(worst.clear * 100)}% chance of a clear line of sight` : `radar, about ${worst.gsd} m, unaffected by cloud`}).`);
    const late = sorted(new Set(passes.filter((o) => o.useful != null && o.useful < 0.6).map((o) => o.asset)));
    if (late.length) lines.push(`${late.join(", ")} pass${late.length > 1 ? "" : "es"} too late for the imagery to be read and reported before the movements complete.`);
    const covered = passes.filter((o) => camera(o) && !radar(o) && o.clear != null && o.clear < HIDDEN && main.includes(o.sector));
    if (covered.length) lines.push(`Cloud covers the main effort from ${[...new Set(covered.map((o) => o.asset))].sort().join(", ")}; no measure is needed against those passes.`);
    const silent = sorted(new Set(of("link_silent").map((o) => o.name || o.channel)));
    if (silent.length) lines.push(`His ${silent.join(" and ")} ${silent.length > 1 ? "are" : "is"} already silent. The other link is left up: a headquarters gone silent would be read as the opening of something larger.`);
    const spent = of("own_history").filter((o) => o.action === "SAT_INTERRUPTION").length;
    if (spent) lines.push(`${spent} satellite${spent > 1 ? "s" : ""} already interrupted: a further interruption is a larger step, and is weighed as one.`);
    const running = of("own_measure");
    if (running.length) lines.push(`${running.length} measure${running.length > 1 ? "s" : ""} in force or in preparation` + (snap.capacity ? ` of the ${snap.capacity} his forces can sustain at once.` : "."));
    const temper = disposition(doctrine, snap.seed);
    if (temper.text) lines.push(temper.text);
    return {
      stage: st.key,
      stageName: st.name,
      intent: st.intent,
      mainEffort: main,
      otherActivity: other,
      detections,
      threatened,
      lines,
      disposition: temper.favours,
      ...forecast.length ? { forecast } : {}
    };
  }
  function candidates(doctrine, snap) {
    if (!Object.keys(LINE_OF).length) for (const [k, v] of Object.entries(doctrine.lines)) for (const m of v.moves) LINE_OF[m] = k;
    const { observations: obs, turn: turn4 } = snap, est = estimate2(doctrine, snap), st = stageOf(doctrine, snap);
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
    const final = turn4 >= (snap.max_turn ?? 4), out = [];
    const interrupted = now && hist.some((o) => o.action === "SAT_INTERRUPTION" && snap.t - o.t_used < hours("interrupt_every"));
    const resting = now && hist.some((o) => o.action === "COMMS_DISRUPTION" && snap.t < (o.until ?? o.t_used) + hours("channel_rest"));
    function add(type, target, provenance, score, why) {
      const mv = doctrine.moves[type];
      if (!mv || score <= 0) return;
      const family = mv.family === "posture" ? st.posture : st[mv.family];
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
        repeat = last(type, target) === turn4 - 1 ? 0.55 : 1;
      }
      const judgment = snap.seed == null ? 1 : 0.92 + 0.16 * roll(snap.seed, `red:${now ? st.key : turn4}:${type}:${target}`);
      out.push({
        type,
        target,
        provenance,
        score: Math.round(score * family * repeat * judgment * temper.weight(LINE_OF[type]) * 1e3) / 1e3,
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
        if (own[s] && (!o.source || o.source === "radar") && (det[s] || 0) >= 2) add("SAM_REDEPLOY", s, o.obs_id, 0.95 * w, `repeated ISR flights over sector ${s}; bring a second battery forward`);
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
  function decide(doctrine, snap) {
    const order = (a, b) => b.score - a.score || (a.type < b.type ? -1 : a.type > b.type ? 1 : 0) || (String(a.target) < String(b.target) ? -1 : String(a.target) > String(b.target) ? 1 : 0);
    const running = timed(snap) ? snap.observations.filter((o) => o.kind === "own_measure") : [];
    if (timed(snap) && running.length >= (snap.capacity ?? Infinity)) return [];
    const open2 = (c) => !running.some((r) => r.target === c.target && (r.action === c.type || r.state === "preparing"));
    const cands = candidates(doctrine, snap).filter(open2).sort(order);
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
    for (const c of tops.sort(order)) if (room()) take(c);
    for (const c of cands) {
      if (!room()) break;
      take(c);
    }
    return picked;
  }

  // src/crew.js
  var NUMBER = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
  var COMPASS2 = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  var compass = (deg2) => COMPASS2[Math.round((deg2 % 360 + 360) % 360 / 45) % 8];
  var place = (p) => `${Math.abs(p.lat).toFixed(2)}°${p.lat >= 0 ? "N" : "S"} ${Math.abs(p.lon).toFixed(2)}°${p.lon >= 0 ? "E" : "W"}`;
  var turn2 = (a, b) => Math.abs((a - b + 540) % 360 - 180);
  var RAD10 = Math.PI / 180;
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
      const near = h / Math.tan(row.band.steepest * RAD10), far2 = Math.min(Math.sqrt(Math.max(0, row.band.slantKm ** 2 - h * h)), h / Math.tan(row.band.shallowest * RAD10));
      width = Math.min(width, 2 * Math.max(0, far2 - near));
    }
    return width;
  }
  function examineSeconds(world2, asset, kind, radiusKm, rangeKm) {
    const figures = world2.meta.crew.examine;
    if (kind === "turret") return 2 * Math.PI * radiusKm * figures.pass_orbits / asset.speed_kmh * 3600;
    const track = figures.track[kind] || figures.track.radar, dv = (world2.meta.crew.company[kind] || world2.meta.crew.company.radar).kn * KNOT_MS;
    const sigma = Math.hypot(track.fix_m, rangeKm * 1e3 * Math.tan(track.azimuth_deg * RAD10));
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
    const alike = (v, o) => rule.deg == null || (Math.max(v.kn, o.kn) < STOPPED_KN || turn2(v.course, o.course) <= rule.deg) && Math.abs(v.kn - o.kn) <= rule.kn;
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
    const together = group.every((g) => km(group[0], g) <= rule.km && (Math.max(group[0].kn, g.kn) < STOPPED_KN || turn2(group[0].course, g.course) <= rule.deg) && Math.abs(group[0].kn - g.kn) <= rule.kn);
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
    const note = (ac, t, state, words2, more = {}) => {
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
      note(ac, t, "look", `${ac.pir.id} · searching at datum${why ? " (" + why + ")" : ""}`);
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
      note(ac, t, "search", `${ac.pir.id} · ${s.kind} · ${SENSOR_WORDS[s.sensor].replace("the ", "")} · leg ${s.index + 1} · ${Math.round(km(origin, from2))} km from datum`, { search: s.n, leg: s.index + 1 });
    }
    function suspend(ac, t) {
      const crew = ac.crew;
      if (crew.state === "waiting") return;
      crew.state = "waiting";
      note(ac, t, "waiting", `${ac.pir.id} · search suspended, no usable sensor`);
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
      if (stays) note(ac, t, "exhausted", `${ac.pir.id} · search ended, negative contact`);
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
      note(ac, t, "examine", `${ac.pir.id} · ${camera3 ? "closing to examine" : "examining"} contact, ${offDatum(cand, origin)}`);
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
        note(ac, t, "holding", `${ac.pir.id} · holding contact`, { hold: crew.hold.n });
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
        note(ac, t, "look", `${ac.pir.id} · searching at datum`);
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
          note(ac, t, "datum", `${ac.pir.id} · at datum, LTIOV passed, no search`);
          return;
        }
        if (ac.order?.search === false) {
          ac.crew = { state: "datum", examined: /* @__PURE__ */ new Map(), stoodDown: true };
          note(ac, t, "datum", `${ac.pir.id} · at datum, no search`);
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
        note(ac, t, "off", "");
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
          note(ac, t, "held", `${ac.pir.id} · holding on order, no search`);
        } else if (o.crew === "datum") {
          crew.state = "datum";
          crew.stoodDown = true;
          say(t, "search_stopped", `${ac.asset.name} · ${ac.pir.id} · search stopped, returning to datum`, `Search stopped on analyst's order; returning to orbit the datum.`, { side: "blue", asset: ac.asset.id, pir: ac.pir.id });
          note(ac, t, "datum", `${ac.pir.id} · at datum, no search`);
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
              note(ac, t, "look", `${pir.id} · joining contact held by another aircraft`);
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
          if (!sim.legacyWatch && crew.state === "look") note(ac, t, "look", pir.id + " · searching from last contact report");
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
            note(ac, t, "holding", pir.id + " · " + status + (expired ? " · LTIOV passed" : ""), { hold: hold.n });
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
            if (!sim.legacyWatch) note(ac, t, "look", pir.id + (crew.following ? " · joining contact held by another aircraft" : " · search resumed at datum"));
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
  function approachPlan(world2, asset, from2, pir, profile, t, start, project = true) {
    let aimed = pir, station = stationFor(world2, asset, from2, pir, profile, t);
    const distanceTo = (orbit) => {
      const offset = km(from2, orbit.centre) - orbit.radius;
      return project ? Math.abs(offset) : Math.max(0, offset);
    };
    if (project && pir.aim) {
      const arrival = start + distanceTo(station) / asset.speed_kmh * HOUR3;
      const ahead = pir.aim(Math.min(arrival, world2.duration), t);
      aimed = { ...pir, aim: () => ahead };
      station = stationFor(world2, asset, from2, aimed, profile, t);
    }
    const distance2 = distanceTo(station);
    return { aimed, station, distance: distance2, eta: start + distance2 / asset.speed_kmh * HOUR3 };
  }
  var RESERVE = 600;
  var APPROACH = 300;
  var homeSeconds = (asset, from2) => km(from2, asset.home) / asset.speed_kmh * 3600;
  function fuelLimit(asset, launchedAt, from2) {
    const start = launchedAt ?? (asset.holding ? -homeSeconds(asset, asset.holding) : null);
    if (start == null || !asset.endurance_hours) return null;
    const descent = (from2.alt ?? 0) * 1e3 / (asset.climb?.fastest_mps || Infinity);
    return start + asset.endurance_hours * HOUR3 - Math.max(homeSeconds(asset, from2), descent) - RESERVE - APPROACH;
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
      const start = asset.route[0], airborne = start.alt > 0;
      air.set(asset.id, {
        asset,
        phase: airborne ? "holding" : "parked",
        lat: start.lat,
        lon: start.lon,
        alt: start.alt,
        climb: airborne ? { t: 0, km: start.alt } : null,
        homing: null,
        centre: airborne ? { lat: start.lat, lon: start.lon } : null,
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
    const watch = log.v === 1 && !log.redWatch ? null : createRedWatch(world2, legacyWatch);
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
      const last = ac.timeline.at(-1), pir = ac.pir?.id || null, order = ac.order?.id || null;
      if (last && last.phase === ac.phase && last.pir === pir && last.profile === ac.profile && last.order === order && last.readyAt === ac.readyAt && last.damaged === !!ac.damaged && !!last.fuelReturn === !!ac.fuelReturn) return;
      const row = {
        t,
        phase: ac.phase,
        pir,
        profile: ac.profile,
        order,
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
        if (t < h.until) add("own_measure", { action: h.action, target: h.target, state: t < h.from ? "preparing" : "in force", from: h.from, until: h.until });
      }
      return { t, stage: redStageAt(world2, t).key, end: duration, tempo, capacity: world2.meta.red_capacity, budget: 1, seed, observations: obs };
    }
    function applyRed(t, snapshot, m) {
      const n = sim.red.length + 1, source = snapshot.observations.find((o) => o.obs_id === m.provenance), spec = tempo.measures[m.type];
      const draw = (name) => minutes(between(spec[name], roll(seed, `red:${n}:${m.type}:${m.target}:${name}`)) * HOUR3);
      const from2 = spec ? t + draw("ready") : source.start, until = spec ? from2 + draw("hours") : source.end;
      const row = { ...m, label: world2.doctrine.moves[m.type].label, effect: "", ordered: t, from: from2, until };
      const past = { action: m.type, target: m.target, t_used: t, from: from2, until };
      const window = `from ${dtg(from2)} until ${dtg(until)}`;
      if (m.type === "DECEPTION") {
        effect("ccd", m.target, from2, until);
        row.effect = `Camouflage, concealment and deception over ${world2.sectors[m.target].name} ${window}.`;
      } else if (m.type === "DOWNLINK_DEGRADATION") {
        effect("downlink", m.target, from2, until);
        row.effect = `${m.target} downlink jammed ${window}.`;
      } else if (m.type === "SAT_INTERRUPTION") {
        const sat = world2.satellites.find((s) => s.id === m.target);
        const back = Math.min(duration, source.start + world2.meta.sat_disable_hours * 3600);
        const by = source.counter;
        sim.satOutages.push({
          sat: m.target,
          kind: sat.sensor === "EO" ? "dazzle" : "jam",
          from: source.start,
          passEnd: source.end,
          until: back,
          sector: source.sector,
          site: by?.site || null,
          siteName: by?.name || null
        });
        row.effect = `${m.target} ${sat.sensor === "EO" ? "dazzled" : "jammed"} on its ${dtg(source.start)} pass${by ? " by the " + by.name : ""}; payload offline until ${dtg(back)}.`;
        const story = first(world2.narratives.SAT_INTERRUPTION?.[sat.sensor], (x) => x.fx === (sat.sensor === "EO" ? "dazzle" : "jam"));
        say(
          source.end,
          "sat_interrupted",
          `${sat.name} · payload offline`,
          `Unavailable until ${dtg(back)}.
${story?.text || ""}`.trim(),
          { severity: "major", asset: sat.id, end: back, site: by?.site || null }
        );
      } else if (m.type === "COMMS_DISRUPTION") {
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
      } else if (m.type === "AIRBORNE_DENIAL") {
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
      } else if (m.type === "UAS_RECON") {
        effect("recon", m.target, from2, until, { scout: "SCOUT-" + n });
        const type = world2.bases[m.target].hosts?.includes("MALE") && n % 2 ? "MALE" : "HALE";
        if (watch) {
          past.scout = "SCOUT-" + n;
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
        const key = { FIGHTER_CAP: "CAP", SAM_REDEPLOY: "SAM_MOVE", SURFACE_PICKET: "PICKET" }[m.type], kit = world2.event_systems[key];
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
          system.sortie = watch.scramble(system, t);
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
      sim.red.push({ t, n, stage: snapshot.stage, estimate: estimate2(world2.doctrine, snapshot), moves: [row], observations: snapshot.observations.length });
    }
    function review(t) {
      sim.reviews++;
      const snapshot = redSnapshot(t), [move] = decide(world2.doctrine, snapshot);
      if (move) applyRed(t, snapshot, move);
    }
    function white(ev, t) {
      const eff = ev.effect, c = ev.candidates, until = t + ev.duration, values = { until: dtg(until) };
      let ok = true;
      if (eff.comms_down) {
        if (fx.comms.size) {
          const back = Math.max(...[...fx.comms.values()].map((e) => e.until));
          if (back + LATE_EVENT <= duration) at(back, (now) => white(ev, now));
          return;
        }
        const ch = world2.comms.channels[eff.comms_down];
        effect("comms", eff.comms_down, t, until, { title: ev.title, how: "", effect: "", restore: "", source: "white", cause: eff.cause });
        values.channel = ch.name.toLowerCase();
      } else if (eff.asset_down?.kind === "sat") {
        const id = first(c.assets, (a) => !fx.satDown.has(a) && !sim.satOutages.some((o) => o.sat === a && o.until > t));
        const sat = world2.satellites.find((s) => s.id === id);
        if (sat) {
          effect("satDown", id, t, until, { why: eff.asset_down.why });
          Object.assign(values, { asset: sat.name, asset_type: sat.type });
        }
        ok = !!sat;
      } else if (eff.asset_down?.kind === "air") {
        const id = first(c.assets, (a) => air.get(a)?.phase === "parked" && air.get(a).readyAt <= t);
        if (id) {
          const ac = air.get(id);
          effect("nmc", id, t, until);
          ac.readyAt = until;
          Object.assign(values, { asset: ac.asset.name, asset_type: ac.asset.roster.type });
        }
        ok = !!id;
      } else if (eff.base_closed) {
        const id = first(c.bases, (b) => !fx.baseClosed.has(b) && [...air.values()].some((ac) => ac.asset.home.id === b && ac.phase !== "lost"));
        if (id) {
          effect("baseClosed", id, t, until);
          values.base = world2.bases[id].name;
        }
        ok = !!id;
      } else if (eff.latency?.vendor_pick) {
        const sat = world2.satellites.find((s) => s.id === first(c.assets, (a) => world2.satellites.some((s2) => s2.id === a)));
        if (sat) {
          effect("surge", sat.id, t, until);
          Object.assign(values, { asset: sat.name, asset_type: sat.type, latency: hoursText(world2.meta.surge_latency_hours) });
        }
        ok = !!sat;
      } else if (eff.latency) {
        effect("ped", "SAR", t, until, { delay: ev.delay });
        values.delay = span(ev.delay);
      } else if ("deadline_shift" in eff) {
        const left = world2.meta.brief_leaves_hours * HOUR3;
        const pir = pirById.get(first(c.pirs, (id) => {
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
        const id = first(c.sectors, (s) => world2.sectors[s]);
        effect("closeDenied", id, t, until);
        values.sector = world2.sectors[id].name;
      } else if (eff.partner_report) {
        const pir = pirById.get(first(c.pirs, (id) => pirById.get(id).issued <= t && pirById.get(id).deadline > t));
        if (pir) {
          sim.tips.push({ t, pir: pir.id, text: eff.partner_report });
          Object.assign(values, { pir: pir.id, sector: world2.sectors[pir.sector].name });
        }
        ok = !!pir;
      }
      if (!ok) return;
      sim.white.push({ ...ev, at: t, until: ev.duration ? until : null, values });
      say(t, "white_event", ev.title, capital(fill(ev.text, values)), { severity: ev.kind === "support" ? "info" : "moderate", key: ev.key, end: ev.duration ? until : null, tag: ev.tag });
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
      const start = slot?.at ?? t;
      const plan2 = approachPlan(world2, asset, ac, pir, o.profile, t, start, !legacyWatch);
      const fuel = orbitFuel(asset, parked ? start : ac.launchedAt, plan2.station, plan2.eta);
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
            const arrival = t + STEP * Math.max(0, Math.ceil(d / move - 1e-8) - 1, Math.ceil(descent / STEP));
            let earliest = arrival;
            if (!legacyWatch && ac.launchedAt != null && !ac.abort && t - ac.launchedAt <= FLIGHT.joinBy + 2 * STEP) {
              const circuit = earlyCircuit(world2, asset, ac, ac.launchedAt, t - STEP, ac.pir, sim.pirs);
              if (circuit) {
                (ac.circuits ??= /* @__PURE__ */ new Map()).set(ac.launchedAt, circuit);
                earliest = Math.max(arrival, ac.launchedAt + FLIGHT.circuit, Math.ceil(circuit.earliest / STEP) * STEP);
              }
            }
            if (ac.launchedAt == null || earliest - ac.launchedAt >= FLIGHT.abandon) {
              ac.landing = runwaySlot(world2, sim, asset, t, earliest, STEP, true, ac.legacy);
              if (earliest > arrival) ac.landing.circuit = true;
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
        const order = redHistory.find((h) => h.scout === scout.id);
        if (order && order.until > now) order.until = now;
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
      const { asset, launchedAt, order } = ac;
      if (legacyWatch || launchedAt == null || ac.phase !== "transit" && t >= launchedAt + 2 * STEP || t > launchedAt + FLIGHT.joinBy + 2 * STEP) return ac;
      if (ac.departure?.order !== order) {
        const forecast = projectedDeparture(asset, ac, launchedAt, t, ac.pir, sim.pirs);
        if (!forecast) return ac;
        ac.departure = { order, ...forecast };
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
    for (const ev of world2.white_events) at(ev.t, (now) => white(ev, now));
    for (const when of redReviews(world2)) at(when, review);
    for (let t = 0; t <= duration; t += STEP) {
      if (stale || t >= nextEdge) refresh(t);
      for (let i = 0; i < agenda.length; ) {
        if (agenda[i].t > t || t >= duration) {
          i++;
          continue;
        }
        const [item] = agenda.splice(i, 1);
        item.run(t);
        if (stale) refresh(t);
      }
      while (escalationIndex < escalations.length && escalations[escalationIndex].t <= t) {
        const e = escalations[escalationIndex++], pir = pirById.get(e.pir);
        if (pir && pir.deadline < duration) {
          pir.deadline = Math.min(duration, pir.deadline + world2.meta.extension_hours * HOUR3);
          pir.escalated = e.t;
          pir.changes.push({ t: e.t, deadline: pir.deadline, why: "escalated" });
        }
      }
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
    const start = at.launchAt ?? slot?.at ?? (finishLeg ? next : t);
    const departure = finishLeg ? positionAt(sim.aircraft.get(asset.id).route, next) : at;
    const queue = at.phase === "queued" || slot?.queueFor ? { launchAt: start, runway: at.runway ?? slot?.runway, queueFor: at.queueFor ?? slot?.queueFor } : null;
    return Object.entries(asset.profiles).sort(([a], [b]) => a < b ? 1 : -1).map(([name, profile]) => {
      const { aimed, station, distance: distance2, eta } = approachPlan(world2, asset, departure, pir, name, t, start);
      const target = aimPoint(aimed, t);
      const risk = stationRisk(world2, sim, asset, pir, station, t, name);
      const closure = fx.denied.get(pir.sector);
      const onStation = name === "close" ? destination(station.centre, 0, station.radius) : station.centre;
      const law = lawOf(asset), now = at.airborne ? departure.alt : 0, arrival = climbHeight(law, now, Math.max(0, eta - start));
      const height = { km: arrival, cruiseKm: law.cruise_km, cruiseAt: start + secondsToCruise(law, now), climbing: arrival < law.cruise_km - 1e-6 };
      const from2 = { ...onStation, alt: arrival }, seen = { ...aimed, isar_target: pir.isar_identifies }, when = Math.min(eta, world2.duration);
      const look = aircraftLook(world2, asset, from2, name, seen, when);
      const others = sensorsOf(asset).filter((x) => x.mode !== look.mode).map((x) => ({ mode: x.mode, label: x.label || MODE_TEXT[x.mode], look: aircraftLook(world2, asset, from2, name, seen, when, x.mode) }));
      const fuel = orbitFuel(asset, at.airborne ? at.launchedAt : start, station, eta);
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
  function issueOrder(game2, order) {
    const trial = simulate(game2.world, { ...game2.log, orders: [...game2.log.orders, order] });
    const lostAt = trial.aircraft.get(order.asset)?.lostAt;
    const why = lostAt != null && lostAt <= order.t ? "Aircraft lost" : trial.rejected.find((r) => r.order === order.id)?.why;
    if (why) {
      game2.save(false);
      if (why === "unavailable" && landingBeforeOrder(
        trial,
        trial.aircraft.get(order.asset).asset,
        aircraftAt(trial, order.asset, order.t),
        order.t
      )) return { ok: false, why: LANDING_BEFORE_ORDER };
      return { ok: false, why };
    }
    game2.log.orders.push(order);
    game2.save();
    game2._sim = trial;
    game2._simRevision = game2.revision;
    if (!order.crew && trial.events.some((e) => e.kind === "fuel" && e.request === order.id)) return { ok: true, order, rtb: true };
    return { ok: true, order };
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
        const s = this.log.shots.find((x) => x.id === id);
        if (s) {
          Object.assign(s, patch);
          this.save(false);
        }
        return s;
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
        this.log = EMPTY();
        this.save();
      }
    };
    games.set(key, game2);
    return game2;
  }
  function forgetGames() {
    games.clear();
  }
  function shotsAt(game2, t, pirId) {
    const part = pirId && movingPart(game2.world, game2.world.pirs.find((p) => p.id === pirId))?.id;
    return game2.log.shots.filter((s) => s.t <= t && (!pirId || s.pir === pirId || s.pir === part));
  }
  var delivered = (shot, t) => !shot.bumped && shot.availableAt <= t;
  function reportsAt(game2, t, pirId) {
    return game2.log.reports.map((r, i) => [r, i]).filter(([r]) => r.t <= t && (!pirId || r.pir === pirId)).sort((a, b) => b[0].t - a[0].t || b[1] - a[1]).map(([r]) => r);
  }
  function canEscalate(world2, game2, pirId, t) {
    const pir = pirAt(game2.sim, pirId, t), window = world2.meta.extension_window_hours;
    const requests = game2.log.escalations.filter((e) => e.t <= t), used = requests.length;
    if (!pir) return { ok: false, why: "Unknown requirement" };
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

  // picture.js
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
    const reach = Object.fromEntries(fleet.map((a) => [a.id, longestReach(a)]));
    const paths = world2.satellites.filter(isSatellite).map((a) => {
      const tail = [], start = Math.max(0, Math.floor(t / 60) * 60 - 900), end = Math.min(world2.duration, t + 3600);
      for (let u = start; u <= end; u += 30) {
        const { lat, lon } = positionAt(a.route, u);
        tail.push({ lat, lon, t: u });
      }
      const { alt } = positionAt(a.route, t);
      const el = (world2.meta.rules?.satellite_min_elevation?.[a.sensor] ?? 25) * Math.PI / 180;
      const radius = 6371 * (Math.acos(6371 * Math.cos(el) / (6371 + alt)) - el);
      return { id: a.id, tail, radius };
    });
    const risks = [];
    if (details) {
      const reaper = fleet.find((a) => a.profiles.close && !a.profiles.standoff);
      const hale = fleet.find((a) => a.profiles.standoff);
      const choices = [reaper, hale, ...fleet.filter((a) => a.profiles.close && a.susceptibility < 0.5)];
      for (const p of targetsAt(sim, t).filter((p2) => p2.deadline > t)) {
        const levels = choices.map((a, i) => {
          const profile = i === 1 ? "standoff" : "close";
          const row = a && taskingOptions(world2, sim, a, p, t).find((o) => o.profile === profile);
          return { name: a?.name, profile, p: row?.risk?.p };
        });
        risks.push({ id: p.id, name: p.title, levels });
      }
    }
    return { sites, paths, reach, weather, hour, next: nextBriefHour(world2, t), risks, cell: world2.comms.geo?.cell };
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
  function applicableLimits(pir, shots, t, pending = 0) {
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
    if (pending) out.add("pending");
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
    const version = draft2.version ?? reportsAt(game2, t, pir.id).filter((r) => r.action !== "ESCALATE" && r.action !== "WITHHOLD").length + 1;
    const [, long] = reportType(version);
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
      "3. COLLECTION. Collection against this requirement continues through the extension."
    ].join("\n");
    const cited = game2.log.shots.filter((s) => (draft2.cites || []).includes(s.id));
    const cert = CERTAINTY[draft2.certainty], channel = world2.comms.channels[draft2.channel];
    const limits = [...(draft2.limits || []).map((id) => LIMITS2[id]), (draft2.limitsText || "").trim()].filter(Boolean);
    const lines = [...head, "VIA: " + (channel?.name || "(channel not chosen)"), `SUBJ: ${long} ${String(version).padStart(3, "0")} // ${pir.id} // ${place2}`, ref];
    lines.push("1. SUMMARY. " + (cert ? draft2.certainty + ". " : "(certainty not chosen) ") + (READINGS[draft2.reading]?.summary || "(interpretation not chosen)") + (draft2.action === "QUALIFY" ? " Reported with the limitations in paragraph 5." : ""));
    lines.push("2. IMAGERY AND SOURCES.");
    lines.push(...cited.length ? cited.map((s, i) => `   ${String.fromCharCode(65 + i)}. ${sourceLine(world2, s, t)}`) : ["   NONE CITED. This report rests on no source."]);
    lines.push("3. OBSERVATION (what the imagery shows).");
    lines.push(...cited.length ? cited.map((s, i) => `   ${String.fromCharCode(65 + i)}. ${findingLine(s)}`) : ["   Nothing observed."]);
    lines.push("4. ANALYST COMMENT (judgment, not observation). " + (cert ? `Assessed with ${cert.icd}. ` : "") + comment);
    lines.push("5. LIMITATIONS AND GAPS. " + (limits.length ? limits.join(". ") + "." : "None stated."));
    lines.push("6. STATUS. " + (version <= 1 ? "Initial report on this requirement." : `Supplements and supersedes report ${String(version - 1).padStart(3, "0")} on this requirement.`));
    return lines.join("\n");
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
    const held = game2.log.shots.filter((s) => (draft2.cites || []).includes(s.id));
    if (!held.length) out.push("Cite the imagery this report rests on.");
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
    const prior = reportsAt(game2, t, pir.id).filter((r) => r.action === "DISSEMINATE" || r.action === "QUALIFY").length;
    const version = prior + 1, [short] = reportType(version);
    const report = {
      id: game2.nextId("RPT"),
      pir: pir.id,
      t,
      action: draft2.action,
      version,
      type: short,
      comment: draft2.comment.trim(),
      deadline: pir.deadline
    };
    if (draft2.action === "WITHHOLD") {
      Object.assign(report, { delivery: { status: "withheld", at: t } });
    } else {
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
    report.text = compose(world2, game2, { ...draft2, version }, t);
    return { ok: true, report: game2.fileReport(report) };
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

  // src/scoring.js
  var FRAMEWORK = [
    {
      key: "accuracy",
      group: "Analytic tradecraft",
      name: "Accuracy of judgments",
      weight: 15,
      standard: "ICD 203, standard 9",
      measures: "Each report's reading against what its cited imagery supports, and each exploitation worksheet against what its image shows."
    },
    {
      key: "uncertainty",
      group: "Analytic tradecraft",
      name: "Expression of uncertainty",
      weight: 15,
      standard: "ICD 203, standard 2",
      measures: "Possible, probable or confirmed, and report, caveat or withhold, each matched to the strength of the cited imagery."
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
      measures: "The limitations stated are the ones that apply to the cited imagery, no more and no fewer."
    },
    {
      key: "timeliness",
      group: "Analytic tradecraft",
      name: "Timeliness and relevance",
      weight: 10,
      standard: "ICD 203",
      measures: "A report delivered to the consumer before the latest time the information is of value."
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
      measures: "Share of exposures taken with a sensor, geometry and sky that could show the activity."
    },
    {
      key: "strategy",
      group: "Collection management",
      name: "Collection strategy",
      weight: 10,
      standard: "JP 2-0",
      measures: "Priority one requirements served first, and answers corroborated by a second source or sensor."
    },
    {
      key: "preservation",
      group: "Collection management",
      name: "Preservation of collection capability",
      weight: 5,
      standard: "JP 2-01",
      measures: "Aircraft still available at the end of the watch."
    }
  ];
  var DEFENSIBLE = { STRONG: ["DISSEMINATE", "QUALIFY"], MODERATE: ["QUALIFY"], WEAK: ["QUALIFY", "WITHHOLD"], NONE: ["WITHHOLD"] };
  var CERT = ["POSSIBLE", "PROBABLE", "CONFIRMED"];
  var weightOf = (pir) => pir.priority === 1 ? 2 : 1;
  var partName = (pir, id) => pir.parts.fixed.id === id ? pir.parts.fixed.name : pir.parts.moving.name;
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
    return gradeFinding(pir, support, shot.finding, motionOf(world2, game2.log.fixes || [], pir, shot, support, shot.finding?.t ?? Infinity));
  }
  function reviewReport(world2, game2, pir, report, heldAtFiling) {
    const cited = game2.log.shots.filter((s) => (report.cites || []).includes(s.id));
    const ev = evidenceState(pir, cited), all = evidenceState(pir, heldAtFiling), notes = [];
    if (report.action === "WITHHOLD") {
      const ok = all.state === "NONE" || all.state === "WEAK";
      if (!ok) notes.push("Avoidable silence: imagery that identified the activity was held and a report was withheld.");
      else notes.push(all.state === "NONE" ? "No usable imagery was held: withholding was the honest call." : "Only weak imagery was held: withholding was defensible.");
      return { report, ev: all, accuracy: ok ? 1 : all.state === "MODERATE" ? 0.5 : 0, uncertainty: ok ? 1 : 0, sourcing: 1, distinction: 1, notes };
    }
    const right = ev.reading ?? pir.reading;
    const identified = levelRank(ev.level) >= levelRank("identify") && ev.readings.includes(right);
    let reading;
    if (ev.state === "NONE") {
      reading = 0;
      notes.push("The cited imagery shows nothing usable; the report rests on no evidence.");
    } else if (identified) {
      reading = report.reading === right ? 1 : report.reading === "CONSISTENT" ? 0.5 : 0;
      if (reading === 0.5) notes.push("Under-read: the cited imagery identified what was there.");
      if (!reading) notes.push("Misread: the cited imagery showed something else.");
      if (ev.missing) notes.push(`The cited imagery shows one part of what was asked: nothing cited shows ${ev.missing.map((id) => partName(pir, id)).join(" or ")}.`);
    } else {
      reading = report.reading === "CONSISTENT" ? 1 : report.reading === pir.reading ? 0.25 : 0;
      if (reading === 0.25) notes.push("Right, but the cited imagery could not show it: a guess the evidence did not support.");
      if (!reading) notes.push("The cited imagery could only show activity consistent with the question.");
    }
    const sheets = cited.filter((s) => s.finding).map((s) => gradeSheet(world2, game2, pir, s).rate);
    const exploitation = sheets.length ? sheets.reduce((a, b) => a + b, 0) / sheets.length : 0;
    const ceiling = ev.certainty ? CERT.indexOf(ev.certainty) : -1, said = CERT.indexOf(report.certainty);
    const word = ceiling < 0 ? 0 : said === ceiling ? 1 : said < ceiling ? 0.6 : 0;
    if (said > ceiling) notes.push(`Overstated: reported ${report.certainty} on imagery that supports ${ev.certainty || "nothing"}.`);
    if (ceiling >= 0 && said < ceiling) notes.push(`Understated: the imagery supported ${ev.certainty}.`);
    const action2 = DEFENSIBLE[ev.state].includes(report.action) ? 1 : ev.state === "STRONG" ? 0.5 : 0;
    if (!action2) notes.push(`${report.action === "DISSEMINATE" ? "Reported without caveat" : "Reported"} on ${ev.state.toLowerCase()} evidence.`);
    const useful = cited.length ? ev.rated.length / cited.length : 0;
    const bestHeld = all.best && !cited.includes(all.best.shot) && levelRank(all.level) > levelRank(ev.level);
    if (bestHeld) notes.push(`A sharper image was held and not cited (${all.best.shot.id}).`);
    if (useful < 1 && cited.length) notes.push("An image was cited that shows nothing of the activity.");
    const apply = applicableLimits(pir, cited, report.t), stated = new Set(report.limits || []);
    if (ev.deceived && !stated.has("ccd")) notes.push("Camouflage, concealment and deception was over the target and was not called out.");
    const union = /* @__PURE__ */ new Set([...apply, ...stated]), hits = [...apply].filter((x) => stated.has(x)).length;
    const distinction = union.size ? hits / union.size : 1;
    return { report, ev, accuracy: 0.7 * reading + 0.3 * exploitation, uncertainty: 0.5 * word + 0.5 * action2, sourcing: useful * (bestHeld ? 0.7 : 1), distinction, notes };
  }
  function assess(world2, game2, t) {
    const sim = game2.sim, issued = pirsAt(sim, t), rows = [];
    for (const pir of issued) {
      const closed = t >= pir.deadline;
      const shots = shotsAt(game2, t, pir.id).filter((s) => delivered(s, t));
      const inTime = shots.filter((s) => s.availableAt <= pir.deadline);
      const reports = reportsAt(game2, t, pir.id).filter((r) => r.action !== "ESCALATE");
      const latest = reports[0], state = evidenceState(pir, inTime);
      const row = {
        pir,
        closed,
        shots,
        reports,
        latest,
        state,
        weight: weightOf(pir),
        counted: !!latest || closed,
        satisfied: state.satisfied ?? (state.state === "STRONG" ? 1 : state.state === "MODERATE" ? 0.5 : 0)
      };
      if (latest) {
        const versions = reports.map((r) => reviewReport(world2, game2, pir, r, shotsAt(game2, r.t, pir.id).filter((s) => delivered(s, r.t))));
        row.review = versions[0];
        row.versions = versions;
        const onTime = latest.action === "WITHHOLD" ? latest.t <= pir.deadline : latest.delivery.status === "delivered" && latest.delivery.at <= pir.deadline;
        row.timeliness = onTime ? 1 : 0;
        row.delivery = latest.action === "WITHHOLD" ? "Withheld" : latest.delivery.status !== "delivered" ? "Not delivered: channel down" : latest.delivery.at > pir.deadline ? "Delivered after the LTIOV" : "Delivered on time";
      } else if (closed) {
        row.review = { accuracy: 0, uncertainty: 0, sourcing: 0, distinction: 0, notes: ["No report was filed before the latest time of value."] };
        row.timeliness = 0;
        row.delivery = "No report";
      }
      rows.push(row);
    }
    const counted = rows.filter((r) => r.counted), total = counted.reduce((s, r) => s + r.weight, 0) || 1;
    const mean = (pick2) => counted.reduce((s, r) => s + r.weight * pick2(r), 0) / total;
    const all = shotsAt(game2, t);
    const rated = all.map((s) => {
      const pir = sim.pirs.find((p) => p.id === s.pir);
      return pir ? supportOf(pir, s) : { level: "none" };
    });
    const located = locatedShots(world2, game2.log.fixes, sim.pirs, t), found = all.map((s) => isRadar(s.mode) && located.has(s.id));
    const matched = (r, i) => levelRank(r.level) >= levelRank("identify") || found[i];
    const matching = all.length ? rated.reduce((s, r, i) => s + (matched(r, i) ? 1 : r.level === "detect" ? 0.5 : 0), 0) / all.length : 0;
    const share = (p) => {
      const set = counted.filter((r) => r.pir.priority === p);
      return set.length ? set.reduce((s, r) => s + r.satisfied, 0) / set.length : null;
    };
    const p1 = share(1), p2 = share(2), inversion = p1 != null && p2 != null && p2 > p1 + 0.01;
    const corroborated = counted.filter((r) => r.latest && r.latest.action !== "WITHHOLD");
    const multi = corroborated.length ? corroborated.filter((r) => new Set(r.shots.map((s) => s.asset)).size >= 2).length / corroborated.length : 0;
    const aircraft = world2.assets.filter(isAircraft).map((a) => aircraftAt(sim, a.id, t));
    const lost = aircraft.filter((a) => a.lost).length, damaged = aircraft.filter((a) => !a.lost && (a.damaged || a.phase === "repair")).length;
    const values = {
      accuracy: [mean((r) => r.review.accuracy), `${counted.filter((r) => r.review.accuracy >= 0.85).length} of ${counted.length} requirements read as the imagery supported`],
      uncertainty: [mean((r) => r.review.uncertainty), "Certainty and action against the strength of the cited imagery"],
      sourcing: [mean((r) => r.review.sourcing), "Cited imagery that bears on the question"],
      distinction: [mean((r) => r.review.distinction), "Limitations stated against limitations that applied"],
      timeliness: [mean((r) => r.timeliness), `${counted.filter((r) => r.timeliness).length} of ${counted.length} answered before the LTIOV`],
      satisfaction: [mean((r) => r.satisfied), `${counted.filter((r) => r.satisfied === 1).length} of ${counted.length} requirements held imagery sharp enough to answer`],
      matching: [matching, all.length ? `${rated.filter((r) => levelRank(r.level) >= levelRank("identify")).length} of ${all.length} exposures identified the activity` + (found.some(Boolean) ? `; ${found.filter((f, i) => f && levelRank(rated[i].level) < levelRank("identify")).length} radar exposures fixed a subject under way` : "") : "No imagery taken"],
      strategy: [counted.length ? 0.5 * (inversion ? 0 : 1) + 0.5 * multi : 0, (inversion ? "A priority two requirement was served better than priority one. " : "Priority one served first. ") + `${Math.round(multi * 100)}% of answers had a second source`],
      preservation: [all.length || lost || damaged ? Math.max(0, 1 - (lost + 0.5 * damaged) / aircraft.length) : 0, `${lost} lost, ${damaged} mission-killed of ${aircraft.length} aircraft`]
    };
    const components = FRAMEWORK.map((c) => ({ ...c, rate: values[c.key][0], points: Math.round(values[c.key][0] * c.weight * 10) / 10, detail: values[c.key][1] }));
    const sum = (group) => Math.round(components.filter((c) => !group || c.group === group).reduce((s, c) => s + c.points, 0) * 10) / 10;
    const score = Math.round(sum());
    return {
      score,
      band: score >= 85 ? "Highly defensible" : score >= 70 ? "Defensible" : score >= 50 ? "Partly defensible" : "Needs work",
      tradecraft: sum("Analytic tradecraft"),
      collection: sum("Collection management"),
      components,
      requirements: rows,
      pending: issued.length - counted.length,
      aircraft: { lost, damaged, total: aircraft.length }
    };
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
  var unit6 = (v) => Math.max(0, Math.min(1, v));
  var smooth2 = (v) => {
    const t = unit6(v);
    return t * t * (3 - 2 * t);
  };
  var arrive = (s) => 1 - (1 - smooth2(s)) ** 2;
  var kindOf = (source, mode, profile = null) => isSatellite(source) || profile ? searchKind(source, profile, mode) : isRadar(mode) ? "radar" : "turret";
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
    const start = bearing(a, b);
    if (!after) return start;
    const turn4 = (bearing(b, c) - start + 540) % 360 - 180;
    return (start + Math.max(0, Math.min(1, leg - i)) * turn4 + 360) % 360;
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
  function steerLimit(source, mode, profile = null) {
    return AIM.steer[kindOf(source, mode, profile)];
  }
  function clampSteer(source, mode, pan, profile = null) {
    const limit = steerLimit(source, mode, profile), d = Math.hypot(pan.x, pan.z);
    return d <= limit ? { x: pan.x, z: pan.z } : { x: pan.x * limit / d, z: pan.z * limit / d };
  }
  function lookFrom(world2, source, from2, mode, point, t, profile = null) {
    const a = lookAngles(point, from2), hours = t / 3600;
    const sun = sunElevation(point.lat, point.lon, Date.parse(world2.epoch) + t * 1e3), low = sun < (world2.meta.rules?.eo_min_sun_degrees ?? 10);
    let gsd;
    if (isSatellite(source)) {
      mode = source.sensor;
      gsd = mode === "EO" ? source.gsd / Math.sin(Math.max(AIM.floor, a.elevation) * Math.PI / 180) ** 1.3 : source.gsd;
    } else {
      const sensor = sensorFor(source, mode) || profile && sensorFor(source, standardMode(world2, profile, point, t));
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
  function steeredLook(world2, source, from2, base, pir, pan, t, profile = null) {
    const cue = subjectPoint(pir, t);
    if (!pan || !pan.x && !pan.z) return { ...base, at: { lat: cue.lat, lon: cue.lon } };
    const at = toGeo(cue, pan.x, pan.z);
    const here = lookFrom(world2, source, from2, base.mode, at, t, profile), keep = isRadar(base.mode) ? { gsd: base.gsd, tier: base.tier, niirs: base.niirs } : {};
    return { ...base, ...here, ...keep, at };
  }
  function sightOf(world2, sim, source, t, { selected = null, pan = { x: 0, z: 0 }, field = null, size = { width: 1920, height: 1200 }, mode: wanted = null, gaze = null, feed = null } = {}) {
    const orbital = isSatellite(source), available = targetsFor(world2, sim, source, t, wanted);
    const targets = feed === "range" ? available.filter((x) => t < x.pir.deadline) : available;
    const aim = orbital ? satelliteAim(world2, sim, source, t, selected, new Set(targets.map((x) => x.pir.id))) : aircraftAim(world2, sim, source, t, selected, targets);
    if (!aim) return { ok: false, orbital, targets, aim: null };
    if (gaze && !orbital) {
      const free = freeSight(world2, sim, source, t, aim, targets, gaze, size, wanted);
      if (free) return free;
    }
    const profile = aim.profile || null, chosen = aim.cue && aim.weight >= 1 ? targets.find((x) => x.pir.id === aim.cue.id) || null : null;
    const mode = orbital ? source.sensor : chosen ? chosen.look.mode : null;
    let steer = clampSteer(source, mode || wanted || profile?.mode, pan, profile);
    if (!orbital && chosen && feed === "range") {
      steer = clampAircraftPan(source, aim.from, chosen.look.mode, aim.cueAt, steer);
    }
    let look, at;
    if (chosen) {
      look = steeredLook(world2, source, aim.from, chosen.look, chosen.pir, steer, t, profile);
      at = look.at;
    } else {
      at = steer.x || steer.z ? toGeo(aim.point, steer.x, steer.z) : aim.point;
      look = { ...lookFrom(world2, source, aim.from, wanted, at, t, profile), dazzle: 0, jam: 0, ccd: false };
    }
    const kind = kindOf(source, look.mode, profile), shape = Math.min(4, 3 * size.width / size.height);
    const estimate3 = aim.cue?.aim ? aim.cue.aim(t) : null;
    const site = aim.cue ? Math.max(aim.cue.extent_m * shape / 4, estimate3 ? Math.min(AIM.wide[kind], AIM.cover * estimate3.radiusKm * 1e3 * Math.max(1, size.width / size.height)) : 0) : 0;
    const away = aim.cue ? km(aim.point, aim.cueAt) * 1e3 : Infinity;
    const self = aim.cue ? site * (AIM.idle[kind] / site) ** smooth2(away / (0.45 * AIM.idle[kind])) : AIM.idle[kind];
    const narrowest = Math.min(look.gsd / 3 * size.width, AIM.wide[kind]), shown = Math.max(narrowest, Math.min(AIM.wide[kind], field ?? self));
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
        // A stand-off orbit can cover all headings while its bearing from
        // the target changes only a few degrees. The display follows the
        // route tangent, independent of the antenna's look direction.
        radarTrack: !orbital && isRadar(look.mode) ? aim.heading : void 0,
        flare: chosen && look.dazzle ? { ...aim.cueAt } : null,
        // camouflage is laid against the eye and the camera; a radar sees through it
        scenes: world2.pirs.map((pir) => ({ pir, ccd: !isRadar(look.mode) && fx.ccd.has(pir.sector) && !!pir.deceivable }))
      }
    };
  }
  var FREE = { twilight: -6, ahead: 26 };
  var turretOf = (source, mode = null) => isSatellite(source) ? null : mode && !isRadar(mode) && sensorFor(source, mode) || sensorFor(source, "EO") || sensorFor(source, "IR") || null;
  var canGaze = (source) => !!turretOf(source);
  function lensOf(sensor, width) {
    const ifov = sensor.gsd / ((sensor.ref_km || 15) * 1e3);
    return { ifov, narrowest: Math.min(LIMITS.wide, ifov / 3 * width * 180 / Math.PI), widest: LIMITS.wide };
  }
  function freeSight(world2, sim, source, t, aim, targets, gaze, size, wanted) {
    const standing = wanted || aim.profile?.mode;
    if (!standing || isRadar(standing) || !canGaze(source)) return null;
    const from2 = aim.from, sunHere = sunElevation(from2.lat, from2.lon, Date.parse(world2.epoch) + t * 1e3), profile = aim.profile;
    const day = sunHere > FREE.twilight, mode = wanted || (day && sensorFor(source, "EO") ? "EO" : sensorFor(source, "IR") ? "IR" : "EO");
    const lens = lensOf(turretOf(source, mode), size.width), clamp3 = (v, a, b) => Math.max(a, Math.min(b, v));
    if (gaze.locked) gaze = { ...gaze, yaw: aim.heading, pitch: 0 };
    const free = { lat: from2.lat, lon: from2.lon, alt: from2.alt * 1e3, yaw: (gaze.yaw % 360 + 360) % 360, pitch: clamp3(gaze.pitch, LIMITS.down, LIMITS.up), fov: clamp3(gaze.fov, lens.narrowest, lens.widest), ifov: lens.ifov };
    const at = anchorOf(free), base = lookFrom(world2, source, from2, mode, at, t, profile), fx = effectsAt(sim, t);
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
        own: source.id,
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
      radarTrack: shot.radarTrack,
      extent: shot.extent,
      zoom: shot.crop.zoom,
      cropX: shot.crop.x || 0,
      cropY: shot.crop.y || 0,
      scenes: world2.pirs.map((p) => ({ pir: p, ccd: p.id === pir.id ? !!done.ccd : !radar2 && fx.ccd.has(p.sector) && !!p.deceivable }))
    };
  }
  var refOf = (pir, shot) => shot.ref || { lat: pir.lat, lon: pir.lon };
  function exposureOf(world2, sim, source, t, sight2, size, visible) {
    const offer = (x) => {
      const ref = subjectPoint(x.pir, t), own = x.pir.id === sight2.chosen.pir.id, offset = own ? sight2.steer : toLocal(ref, sight2.at);
      const look = own ? sight2.look : sightOf(world2, sim, source, t, { selected: x.pir.id, pan: offset, field: sight2.field, size, mode: sight2.mode, feed: sight2.feed }).look, frame = exposureFrame(sight2, x.pir);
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

  // src/feed-access.js
  var INITIAL_CLIMB_SECONDS = 60;
  function localFlight(flight, t) {
    if (!flight?.drawn) return false;
    if (flight.ground || flight.phase === "final") return true;
    if (flight.phase === "climb") return t < flight.movement?.lift + INITIAL_CLIMB_SECONDS;
    return flight.phase === "descent" && flight.movement?.down - t <= FLIGHT.initialClimb;
  }
  function aircraftAccess(world2, source, at, pir, t, reach) {
    if (!at?.airborne || at.damaged || at.lost || t < pir.issued || t >= pir.deadline || km(at, aimPoint(pir, t)) > reach) return null;
    const target = { ...pir, isar_target: pir.isar_identifies };
    const through = (mode) => aircraftLook(world2, source, at, at.profile, target, t, mode);
    const usual = through(null);
    let best = usual.ok ? usual : null;
    if (!best || best.dark || best.mode === "ISAR" && !target.isar_target) {
      for (const sensor of sensorsOf(source)) {
        if (sensor.mode === usual.mode) continue;
        const other = through(sensor.mode);
        if (other.ok && !other.dark && (!best || best.dark || other.gsd < best.gsd)) best = other;
      }
    }
    if (best && severe(world2.weather, at.lat, at.lon, t / 3600)) return { ok: false, reason: "weather" };
    return best;
  }
  function feedAccess(world2, sim, source, t, preferred = null, candidates3 = null) {
    const at = isSatellite(source) ? null : aircraftAt(sim, source.id, t);
    const result = (state, live, pir = null, mode = null) => ({ state, live, pir, mode, at });
    if (isSatellite(source)) return result("satellite", true);
    if (!at || at.lost) return result("lost", false);
    if (at.damaged) return result("damaged", false);
    if (localFlight(flightAt(world2, sim, source, t), t)) return result("airfield", true);
    if (at.airborne && at.alt > 0.05) {
      const reach = longestReach(source);
      const rank = (p) => p.id === preferred ? 0 : p.id === at.pir ? 1 : 2;
      const targets = candidates3 ? candidates3.slice() : targetsAt(sim, t);
      for (const p of targets.sort((a, b) => rank(a) - rank(b))) {
        const access = aircraftAccess(world2, source, at, p, t, reach);
        if (access?.reason === "weather") return { ...result("transit", false), weather: true };
        if (access?.ok) return { ...result("range", true, p.id, access.mode), dark: !!access.dark };
      }
    }
    return result("transit", false);
  }

  // src/evidence.js
  var CLOUD_ALT = 1700;
  var TILE = 512;
  var CLOUD_LAYERS = [[5200, 0.956, 0.292, 0.4], [8300, 0.616, 0.788, 0.33], [37e3, 0.423, -0.906, 0.27]];
  var COVER_STEP = 16e3;
  var COVER_NODES = 12;
  var COVER_SECONDS = 120;
  var RAD11 = Math.PI / 180;
  var unit7 = (v) => Math.max(0, Math.min(1, v));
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
    const threshold = (cover) => cover < 0.012 ? 2 : sorted[Math.min(sorted.length - 1, Math.floor((1 - unit7(cover)) * sorted.length))] ?? 2;
    const sample = (x, z, d) => CLOUD_LAYERS.reduce((sum, [size, c, sn, share], i) => sum + share * read2((c * x + sn * z) / size + d[i][0], (-sn * x + c * z) / size + d[i][1]), 0);
    return cloudTile = { sample, threshold };
  }
  function pose2(look) {
    if (isRadar(look.mode)) return {
      azimuth: 0,
      elevation: 90,
      plan: true,
      lean: 0,
      bearing: 0,
      track: !look.orbital && Number.isFinite(look.radarTrack) ? look.radarTrack : 0
    };
    if (look.orbital) return { azimuth: 0, elevation: 90, plan: true, lean: 1 / Math.tan(Math.max(20, look.elevation) * RAD11), bearing: look.azimuth };
    return { azimuth: look.azimuth, elevation: Math.max(4, look.elevation), plan: false, lean: 0, bearing: look.azimuth };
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
    const p = pose2(view), a = p.azimuth * RAD11, e = p.elevation * RAD11;
    const track = (p.track || 0) * RAD11, c = Math.cos(track), s = Math.sin(track);
    const d = view.extent * 30, scale = groundScale(view.extent, crop);
    return (x, z) => {
      x -= aim.x;
      z -= aim.z;
      const along2 = x * Math.sin(a) - z * Math.cos(a);
      const factor = (p.plan ? 1 : d / (d - along2 * Math.cos(e))) / scale;
      const right = p.plan ? x * c + z * s : -x * Math.cos(a) - z * Math.sin(a);
      const up = p.plan ? x * s - z * c : -along2 * Math.sin(e);
      return { x: 0.5 + right * factor / crop.width, y: 0.5 - up * factor / crop.height };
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
      heading: (degrees, name) => ((degrees - named(name).yaw * 180 / Math.PI) % 360 + 360) % 360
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
  var unit8 = (v) => Math.max(0, Math.min(1, v));
  var ease = (v) => {
    const t = unit8(v);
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
    const pose3 = (d, span2) => {
      const a = at(d - span2 / 2), b = at(d + span2 / 2), here = at(d);
      return { u: here[0], v: here[1], heading: Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6 ? Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD13 : null };
    };
    return { length: run.at(-1), at, pose: pose3 };
  }
  var laid2 = /* @__PURE__ */ new WeakMap();
  function plan(sortie, spot) {
    let bySpot = laid2.get(sortie);
    if (!bySpot) laid2.set(sortie, bySpot = /* @__PURE__ */ new Map());
    const key = spot.join();
    if (bySpot.has(key)) return bySpot.get(key);
    const F = FIELD, air = AIRFRAMES2[sortie.slots.length] || AIRFRAMES2[2], [su, sv] = spot;
    const start = F.lineUp + LINE_UP2;
    const lane = sv < 0 ? -40 : F.lane;
    const out = path([[su, sv], [su, lane], [F.throats[0], lane], [F.throats[0], F.taxiway], [F.lineUp, F.taxiway], [F.lineUp, F.runway - 12], [start - 16, F.runway], [start, F.runway]]);
    const rollTime = air.unstick / air.push, rollLength = air.unstick ** 2 / (2 * air.push), liftOff = start + rollLength;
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
    const lag = wing ? WING_TRAIL + (WING_DELAY - WING_TRAIL) * Math.max(1 - ease(sinceUp / 90), 1 - ease(toGo / 150)) : 0, at = t - (t < sortie.off + late ? late : lag);
    if (at < sortie.off) {
      const taxi2 = ease((at - sortie.taxi) / (0.88 * (sortie.off - sortie.taxi)));
      const hold = wing ? 90 : 0;
      const d = (p.out.length - hold) * taxi2 + hold * ease((t - sortie.off) / WING_DELAY);
      return { phase: "taxi", ...p.out.pose(d, 24), y: 0 };
    }
    if (at < air0) {
      const s2 = at - sortie.off, d = 0.5 * p.air.push * s2 * s2;
      return { phase: "roll", u: FIELD.lineUp + LINE_UP2 + d, v: FIELD.runway, y: 0, heading: 0 };
    }
    if (at < sortie.on) {
      const d = p.flown(at - air0), left = p.flight.length - d;
      const slope = Math.min(left, GLIDE_FROM) * GLIDE, y = Math.min(sortie.alt_m * ease(d / p.climbOver), slope + (sortie.alt_m - GLIDE_FROM * GLIDE) * ease((left - GLIDE_FROM) / p.descendOver));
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
        const pose3 = sortiePose(sortie, wing, t, spot);
        if (pose3.phase !== "parked") return { slot, sortie: sortie.n, ...pose3 };
      }
      return { slot, sortie: null, phase: "parked", u: spot[0], v: spot[1], y: 0, heading: null };
    });
  }
  var STANDS2 = Array.from({ length: 8 }, (_, i) => [-150 + i % 4 * 100, -80 + Math.floor(i / 4) * 80]);

  // src/sortie-attitude.js
  var RAD14 = Math.PI / 180;
  function smooth3(x, start, end) {
    const u = Math.max(0, Math.min(1, (x - start) / (end - start)));
    return u * u * (3 - 2 * u);
  }
  function sortieAttitude(a, spot, sortie, t) {
    if (!sortie || !["roll", "air", "landing"].includes(a.phase)) return { pitch: 0, bank: 0, gear: 1 };
    const count = sortie.slots.length, jet = count === 2, wing = sortie.slots.indexOf(a.slot);
    const air = AIRFRAMES2[count], delay = wing * WING_DELAY;
    const lift = sortie.off + air.unstick / air.push + delay, touch = sortie.on + delay;
    const rotation = (jet ? 8 : 6) * RAD14, flare = rotation / 2;
    if (a.phase === "roll") return { pitch: rotation * smooth3(t - lift, jet ? -3.5 : -4, 0), bank: 0, gear: 1 };
    if (a.phase === "landing") return { pitch: flare * (1 - smooth3(t - touch, 0, 4)), bank: 0, gear: 1 };
    const second = Math.floor(t), fraction = t - second;
    let prev = sortiePose(sortie, wing, second - 6, spot);
    let rise = 0, distance2 = 0, turn4 = 0, weight = 0;
    for (let i = -5; i <= 7; i++) {
      const next = sortiePose(sortie, wing, second + i, spot);
      const delta = (next.heading - prev.heading) * RAD14;
      const offset = Math.abs(i - 0.5 - fraction);
      const w = Math.max(0, 1 - (offset / 6) ** 2) ** 3;
      turn4 += w * Math.atan2(Math.sin(delta), Math.cos(delta));
      weight += w;
      const duration = Math.min(1, 6.5 - offset);
      rise += duration * (next.y - prev.y);
      distance2 += duration * Math.hypot(next.u - prev.u, next.v - prev.v);
      prev = next;
    }
    const limit = (jet ? 35 : 25) * RAD14;
    const bank = Math.max(-limit, Math.min(limit, Math.atan(distance2 / 12 * (turn4 / weight) / 9.81))) * smooth3(a.y, 20, 100);
    const slope = Math.atan2(rise, distance2);
    const pitch = Math.min((jet ? 13 : 8) * RAD14, slope + 2 * RAD14);
    if (t < (lift + touch) / 2) {
      const up = smooth3(a.y, 3, 18);
      return { pitch: rotation + (pitch - rotation) * up, bank, gear: 1 - up };
    }
    const final = smooth3(t - touch, -6, -1);
    return { pitch: pitch + (flare - pitch) * final, bank, gear: 1 - smooth3(a.y, 150, 300) };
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
  var smooth4 = (u) => clamp2(u) ** 2 * (3 - 2 * clamp2(u));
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
        if (large) heading = lying + ((heading - lying + 540) % 360 - 180) * smooth4((distance2 - 32) / 150);
        const turn4 = (first2.course - heading + 540) % 360 - 180;
        heading = (heading + turn4 * smooth4(1 - (length - distance2) / 45) + 360) % 360;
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
  function turn3(degrees, x, z) {
    const c = Math.cos(degrees * rad), s = Math.sin(degrees * rad);
    return [x * c - z * s, x * s + z * c];
  }
  function reef([x, z], station = false) {
    const [u, v] = turn3(REAL_BEARING + 90, x, z + 40);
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
      for (const [kind, x, z, finish] of rows) object(kind, ...turn3(angle, x, z), heading ?? drawn, { kn, ...finish });
      anchor(...turn3(angle, area[0], area[1]), area[2]);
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
          for (let i = 0; i < 10; i++) object("pen", ...turn3(angle, (p.of ? -432 : -620) + i * 96, (p.of ? 351 : 330) - i * 78), 51 + angle);
          for (const [x, z] of p.of ? [[588, -449], [658, -379]] : [[400, -470], [470, -400]]) object("workboat", ...turn3(angle, x, z), 52 + angle);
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
          const pose3 = active ? sortieAttitude(a, stand, sortie, t) : {};
          object(
            active ? "fighter" : benign ? "decoy" : "uav",
            ...reef([a.u, a.v]),
            (REAL_BEARING + 180 - yaw / rad + 360) % 360,
            { alt: a.y, phase: a.phase, ...pose3 }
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
            const pose3 = path2.at(t);
            object(path2.kind, pose3.x, pose3.z, pose3.heading, { kn: pose3.kn });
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

  // camera.js
  function dimensions(req) {
    return { width: req.width > 0 ? req.width : 1920, height: req.height > 0 ? req.height : 1080 };
  }
  function sight(game2, source, p, t, req) {
    const { world: world2, sim } = game2, access = feedAccess(world2, sim, source, t, p?.id);
    const orbital = isSatellite(source);
    const unavailable = orbital && satelliteStatus(world2, sim, source, t);
    const mode = req.mode && carries(source, req.mode) ? req.mode : access.mode;
    const selected = access.pir ?? p?.id;
    const base = {
      asset: source.id,
      pir: selected,
      mode: mode || modesOf(source)[0],
      orbital,
      state: access.state,
      live: access.live && !unavailable?.down,
      ok: false,
      objects: []
    };
    if (!base.live || access.state === "airfield") {
      return { base: { ...base, reason: unavailable?.why || (access.weather ? "weather" : access.state) } };
    }
    const read2 = (wanted) => sightOf(world2, sim, source, t, {
      selected,
      feed: access.state,
      mode: wanted,
      pan: req.pan || { x: req.x || 0, z: req.z || 0 },
      field: req.field > 0 ? req.field : null,
      size: dimensions(req),
      gaze: req.gaze || null
    });
    let view = read2(mode);
    if (access.state === "range" && !req.gaze) {
      const modes = () => {
        const pir = view.chosen?.pir || view.aim?.cue;
        return modeOptions(
          world2,
          source,
          access.at,
          access.at.profile,
          pir && { ...pir, isar_target: pir.isar_identifies },
          t
        );
      };
      let options = modes();
      if (mode !== access.mode && (!view.chosen || options.some((o) => o.mode === mode && !o.ok))) {
        view = read2(access.mode);
        options = modes();
      }
      base.sensors = options;
    }
    return { base, view };
  }
  function scene(world2, view, p, t, ref, sim) {
    const truth = truthAt(world2, p, t), { x: dx, z: dz } = toLocal(ref, truth);
    const { x: panX, z: panZ } = toLocal(ref, view.at);
    const [originX, originZ] = SUBJECT[p.key] || [0, 0];
    const { objects } = layout(world2, p, t, !!view.ccd);
    const neighbors = withParts(world2, world2.pirs).filter((n) => n.id !== p.id && afloat(world2, n, t) && km(truthAt(world2, n, t), view.at) <= 70).map((n) => {
      const { x, z } = toLocal(ref, truthAt(world2, n, t));
      const ccd = !!view.scenes?.find((s) => s.pir.id === n.id)?.ccd;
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
      ...toLocal(ref, a),
      heading: a.course,
      kn: a.kn
    }));
    return {
      pir: p.id,
      scene: p.key,
      variant: p.variant,
      deck: deckUniforms(world2, view, t),
      dx,
      dz,
      panX,
      panZ,
      originX,
      originZ,
      neighbors,
      ref: { lat: ref.lat, lon: ref.lon },
      moving: !!p.aim,
      part: p.of ? "moving" : p.parts ? "fixed" : null,
      extent: p.extent_m,
      objects: objects.map((o) => ({ ...o, x: o.x + dx, z: o.z + dz })),
      traffic,
      redShips,
      redAir
    };
  }
  function camera2(game2, source, p, t, req) {
    const { base, view: s } = sight(game2, source, p, t, req);
    if (!s?.ok) return base;
    const { look, view, at, chosen } = s;
    const reason = !chosen && p ? lookAt(game2.world, game2.sim, source, p, t, req.mode || null) : null;
    return {
      ...base,
      ok: !!chosen,
      reason: chosen ? null : reason?.detail || reason?.reason || "No cue",
      targets: s.targets.map((x) => x.pir.id),
      lat: at.lat,
      lon: at.lon,
      mode: look.mode,
      gsd: look.gsd,
      previewGsd: look.commercial || s.orbital && !source.national ? Math.max(look.gsd * 5, 2.6) : look.gsd,
      cloud: look.cloud,
      cflos: look.cflos,
      dark: !!look.dark,
      azimuth: look.azimuth,
      elevation: look.elevation,
      slantKm: look.slantKm,
      radarTrack: view.radarTrack,
      jam: look.jam,
      dazzle: look.dazzle,
      ccd: !!look.ccd,
      commercial: !!look.commercial,
      latency: look.latency || 0,
      sun: look.sun,
      niirs: look.niirs,
      field: s.field,
      narrowest: s.narrowest,
      widest: s.widest,
      free: view.free,
      pan: s.steer,
      ...chosen ? scene(game2.world, view, chosen.pir, t, subjectPoint(chosen.pir, t), game2.sim) : {}
    };
  }
  function replayShot(game2, shot) {
    const view = viewOfShot(game2.world, game2.sim, shot), p = game2.sim.pirs.find((p2) => p2.id === shot.pir);
    return {
      ...shot,
      ...scene(game2.world, view, p, shot.t, refOf(p, shot), game2.sim),
      field: fieldOf2(shot.extent, shot.crop),
      lat: view.at.lat,
      lon: view.at.lon,
      ccd: shot.fx?.ccd,
      dazzle: shot.fx?.dazzle,
      jam: shot.fx?.jam
    };
  }
  function capture(game2, source, p, t, req) {
    const { base, view: s } = sight(game2, source, p, t, req);
    if (!s?.chosen || s.chosen.pir.id !== p.id || req.mode && req.mode !== s.look.mode)
      return { ok: false, why: base.reason || "No access through this sensor at this time." };
    const { world: world2, sim } = game2, live = dimensions(req), size = { width: 1920, height: Math.round(1920 * live.height / live.width) };
    const frame = frameFor(world2, s.at);
    const visible = (v, target) => {
      if (!afloat(world2, target, t) || km(truthAt(world2, target, t), v.at) > 70) return 0;
      const ccd = !!v.scenes?.find((x) => x.pir.id === target.id)?.ccd;
      return evidenceShown(world2, v, t, size, target, layout(world2, target, t, ccd).evidence, frame);
    };
    const taken = exposureOf(world2, sim, source, t, s, size, visible);
    const { pir, look, seen } = taken;
    const bumped = !!look.commercial && roll(world2.seed, "bump:" + source.id + ":" + pir.key + ":" + (look.pass?.key ?? look.pass?.drawStart ?? look.pass?.start)) < (source.bump_risk || 0);
    const record = {
      t,
      asset: source.id,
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
    if (taken.view.radarTrack != null) record.radarTrack = taken.view.radarTrack;
    const mate = pir.parts ? sim.pirs.find((q) => pir.of ? q.id === pir.of : q.of === pir.id) : null;
    const also = mate && !bumped ? visible(taken.view, mate) : 0;
    if (also > 0) record.also = also;
    if (Math.hypot(taken.offset.x, taken.offset.z) > 0.01) record.aim = { x: Math.round(taken.offset.x * 100) / 100, z: Math.round(taken.offset.z * 100) / 100 };
    if (taken.ref) record.ref = { lat: Math.round(taken.ref.lat * 1e6) / 1e6, lon: Math.round(taken.ref.lon * 1e6) / 1e6 };
    if (!bumped) record.frame = frame.id;
    record.id = game2.nextId("IMG");
    return game2.addShot(record);
  }

  // cues.js
  function reportLate({ latest, pir }) {
    if (!latest) return false;
    if (latest.action === "WITHHOLD") return latest.t > pir.deadline;
    return latest.delivery.status === "delivered" && latest.delivery.at > pir.deadline;
  }
  function needsReport(state) {
    return state.status === "open" || state.status === "not delivered" || state.status === "in transit" && reportLate(state);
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
        return needsReport(requirementState(w, S.game, asked(pir.id), t));
      }
      if (cue.kind === "ltiov") {
        const pir = pirAt(sim(), cue.pir, t);
        return Math.abs(pir.deadline - 3600 - t) < 1 && needsReport(requirementState(w, S.game, pir.id, t));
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
        const message = !latest ? "No report filed." : reportLate(state) ? `${latest.id} will arrive after the deadline. Try a faster channel.` : `${latest.id} did not go out. Try another channel.`;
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
      const result = { title: e.title, detail: e.detail, tone: "blue", actions: [] };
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
        if (st.pir.deadline !== a.until || st.latest?.id !== a.filing || !needsReport(st)) return null;
      }
      if (a.crew && !crewNoticeActive(sim(), a.crew, t)) return null;
      const { crew, ...view } = a;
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
    function choose({ mode, t, from: from2 = t, high = from2, hold = {}, saved = {} }) {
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
        if (c) raise(c, t);
        else S.alert = null;
      } else if (mode === "auto") {
        if (t > from2 && t > high) {
          let chosen;
          for (let i = eventIndex(cues2, from2, true); i < cues2.length && cues2[i].t <= t; i++) {
            const c = cues2[i];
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
  function markLiveFix(game2, asset, pir, id, t, place2) {
    const shot = liveExposure(game2, asset, pir, t);
    if (!shot || shot.id !== id)
      return { ok: false, why: "Take an exposure and mark it here within 30 s, or use Imagery." };
    const ref = shot.ref || game2.sim.pirs.find((p) => p.id === pir);
    const centre = shot.aim ? toGeo(ref, shot.aim.x, shot.aim.z) : ref;
    if (!Number.isFinite(place2?.lat) || !Number.isFinite(place2?.lon) || km(centre, place2) * 1e3 > shot.extent * 0.7)
      return { ok: false, why: "Point outside " + id + ". Mark the fix inside the exposure." };
    return game2.markFix(shot.id, place2, t);
  }

  // bridge.js
  var game;
  var world;
  var cues;
  var pick = (source, keys) => Object.fromEntries(keys.split(" ").map((k) => [k, source[k]]));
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
    void next.sim;
    game = next;
    world = w;
    cues = watchCues(w, next);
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
    const { movement, ...pose3 } = flight || {};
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
      flight: { ...pose3, roll: movement?.roll ?? null, lift: movement?.lift ?? null, down: movement?.down ?? null }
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
  function passRows(p, t) {
    if (!p) return [];
    return world.satellites.filter(isSatellite).flatMap((a) => passesFor(world, a, p).filter((x) => x.end >= t).map((x) => ({ asset: a.id, pir: p.id, start: x.start, end: x.end, peak: x.tca, maxElevation: x.maxElevation, mode: a.sensor }))).sort((a, b) => a.start - b.start);
  }
  function eventRows(t, limit, offset = 0, full = false) {
    const events = game.sim.events, end = Math.max(0, eventIndex(events, t) - offset);
    return events.slice(Math.max(0, end - limit), end).reverse().map((e) => ({ ...full ? e : pick(e, "id t kind side severity title asset pir contact reportBy request"), text: e.detail || "" }));
  }
  function read(req, t) {
    const sim = game.sim, targets = targetsAt(sim, t);
    const p = targets.find((p2) => p2.id === req.pir) || targets[0];
    const planes = world.assets.filter(isAircraft), sats = world.satellites.filter(isSatellite);
    const nextIndex = eventIndex(sim.events, t);
    const passes = passRows(p, t);
    const scores = assess(world, game, t);
    const shots = shotsAt(game, t), reports = reportsAt(game, t);
    const aircraft = planes.map((a) => aircraftRow(a, t));
    const selected = findCollector(world, req.asset) || planes[0] || sats[0];
    const view = selected ? camera2(game, selected, p, t, req) : null;
    if (view) {
      if (view.ok && view.moving) view.liveFix = liveHint(game, selected.id, view.pir, t);
      const point = view.state === "airfield" ? aircraft.find((a) => a.id === selected.id)?.flight ?? selected.home : view;
      if (Number.isFinite(point.lat) && Number.isFinite(point.lon)) {
        const { x, y, z } = sunLocal(point.lat, point.lon, Date.parse(world.epoch) + t * 1e3);
        view.solar = { elevation: Math.asin(Math.max(-1, Math.min(1, y))) * 180 / Math.PI, azimuth: Math.atan2(x, -z) * 180 / Math.PI };
        if (view.state === "airfield") {
          view.sun = view.solar.elevation;
          view.fieldWeather = cloudFraction(world.weather, point.lat, point.lon, t / 3600);
          view.visitors = visitors(world, sim, t, selected.home.id);
          view.redAir = fieldFlyby(sim, t, selected, point);
          const modes = modesOf(selected);
          const usual = view.sun > FREE.twilight && modes.includes("EO") ? "EO" : modes.includes("IR") ? "IR" : "EO";
          view.mode = modes.includes(req.mode) && !isRadar(req.mode) ? req.mode : usual;
          view.sensors = modes.map((mode) => ({ mode, ok: !isRadar(mode), usual: mode === usual }));
        }
      }
    }
    const existing = game.log.intercepts?.findLast((c) => c.asset === selected?.id && c.t <= t && c.lossAt > t);
    const intercept = req.detectIntercept && isAircraft(selected) && (view?.live || existing) ? game.intercept(selected.id, t) : existing || null;
    if (game.sim !== sim) return read({ ...req, detectIntercept: false }, t);
    return {
      t,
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
      reports: reports.map((r) => pick(r, "id t pir action version type delivery reading certainty channel")),
      intercepts: (game.log.intercepts || []).filter((c) => c.t <= t && c.lossAt > t),
      airReports: (game.log.airReports || []).filter((c) => c.t <= t),
      plan: req.plan && p ? Object.fromEntries(planes.map((a) => [a.id, taskingOptions(world, sim, a, p, t)])) : void 0,
      camera: view
    };
  }
  function worksheet(req, t) {
    const shot = check(game.log.shots.find((s) => s.id === req.shot), "Unknown exposure.");
    check(delivered(shot, t), "Exposure has not been delivered.");
    const pir = requirementAt(shot.pir, t), spec = worksheetFor(pir, isMoving(world, pir));
    return {
      shot,
      place: spec.place,
      keys: spec.keys,
      parts: spec.parts,
      undetermined: UNDETERMINED,
      finding: shot.finding,
      observables: spec.observables.map((o) => pick(o, "id prompt level part options"))
    };
  }
  function draft(req, t) {
    const pir = requirementAt(req.draft?.pir || req.pir, t), value = { ...req.draft, pir: pir.id };
    const state = requirementState(world, game, pir.id, t);
    return {
      pir: pir.id,
      text: compose(world, game, value, t),
      problems: draftProblems(world, game, value, t),
      readings: READINGS,
      certainty: CERTAINTY,
      actions: ACTIONS,
      limits: LIMITS2,
      applicable: Array.from(applicableLimits(pir, state.held.filter((s) => value.cites?.includes(s.id)), t, state.pending.length)),
      channels: channelsAt(world, game.sim, t),
      escalation: canEscalate(world, game, pir.id, t)
    };
  }
  function action(name, args) {
    let result;
    const [a, b, c, d, more] = args;
    switch (name) {
      case "order":
        result = game.order(a, b, c, d, more || {});
        break;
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
      case "capture":
        result = capture(game, check(findCollector(world, a), "Unknown collector."), targetAt(b, d), d, { ...more, mode: c || null });
        break;
      case "updateShot": {
        check(b?.finding && Array.isArray(b.finding.answers), "A worksheet must have answers.");
        const image = check(game.log.shots.find((s) => s.id === a), "Unknown exposure.");
        check(delivered(image, b.finding.t), "Exposure has not been delivered.");
        result = game.updateShot(a, { finding: b.finding });
        break;
      }
      case "fileReport":
        result = fileReport(world, game, { ...a, pir: requirementAt(a.pir, b).id }, b);
        break;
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
    return { result, ...result.ok ? result : {} };
  }
  function dispatch(req) {
    if (req.op === "open") open(req);
    check(game, "Open a watch first.");
    const t = Math.max(0, Math.min(world.duration, req.t ?? (req.op === "worksheet" ? world.duration : 0)));
    switch (req.op) {
      case "open":
      case "read":
        return read(req, t);
      case "picture":
        return picture(world, game, t, req.details);
      case "brief":
        return pick(world, "id seed label epoch duration meta briefing speakers narratives doctrine sectors bases comms");
      case "save":
        return { save: game.log, cues: cues.snapshot(req.high ?? t) };
      case "cue":
        return cues.choose({ ...req, t });
      case "action":
        return action(req.action, req.args || []);
      case "events":
        return { events: eventRows(t, req.limit ?? 100, req.offset ?? 0, true) };
      case "worksheet":
        return worksheet(req, t);
      case "draft":
        return draft(req, t);
      case "assess":
        return assess(world, game, t);
      case "grade": {
        const shot = worksheet(req, t).shot;
        return { grade: gradeSheet(world, game, requirementAt(shot.pir, t), shot) };
      }
      case "report":
        return { report: check(reportsAt(game, t).find((r) => r.id === req.report), "Unknown report.") };
      case "shot":
        return { camera: replayShot(game, worksheet(req, t).shot) };
      case "search":
        return { crew: crewAt(game.sim, req.asset, t), search: searchAt(game.sim, req.asset, t), hold: holdAt(game.sim, req.asset, t) };
      case "fixes":
        return { fixes: fixesOn(game, req.pir, t), estimate: estimateAt(game.sim, req.pir, t) };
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
