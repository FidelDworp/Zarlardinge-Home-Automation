// ─────────────────────────────────────────────────────────────────────────────
// matterbridge-zarlar v0.10 — Zarlar Photon-knoppen, rooms, HVAC, ECO-boiler en buitenlichten in Apple Home
// v0.10 (9/12/2026): rooms met "apart" (server.js ≥ v2.15, nu de B&B) als APARTE toestellen met eigen naam,
//   zoals de buitenlichten (v0.9.1): id "<room>-thermo", "-vocht", "-mov1", "-mov2", "-co2", "-p0" … "-pN".
//   - Lampen: één toestel per lamp (namen uit /capabilities, strook = laatste), aan/uit →
//     POST /api/set/<room> {lamp, aan} (server tikt enkel als de stand verschilt). Vaste id per nummer.
//   - Thermostaat (temp + setpoint, verwarmen = Thuis), vochtigheid, beweging MOV1 (+ MOV2).
//   - CO2 (test): luchtkwaliteitssensor met CO2-waarde, enkel als deze Matterbridge dat kent.
//   - Room offline → elk toestel "geen reactie". Rooms zonder "apart" (Eetplaats): ongewijzigd.
// v0.9.1 (9/12/2026): buitenlichten als 10 APARTE toestellen i.p.v. onderdelen van één toestel:
//   Apple toont de labels van onderdelen niet (zoals HVAC, oktober). Nu toestellen met hun eigen naam:
//   id "buiten-d" … "buiten-e" ("Voordeur (D)" …) en "buiten-auto1..3" ("Auto ACCESS1" …).
//   Elk toestel "geen reactie" als zijn eigen controller offline is. Toestel "buiten" van v0.9 verdwijnt.
// v0.9 (9/12/2026): buitenlichten (ACCESS1–3) als één toestel "Buitenlicht" (server.js ≥ v2.14).
//   - Gegevens uit GET /api/access-apple (7 vaste zones, welke controller welke zone heeft).
//   - Onderdelen: 7 dimbare lampen (vaste id "Zone D" …, label "Voordeur (D)" …) en 3 schakelaars
//     "Auto A1/A2/A3" (aan = die controller op AUTO).
//   - Lamp aan/dimmen → POST /api/set/accessN {z, v:1, b} (controller naar MANUEEL voor de override-tijd);
//     uit → {z, v:0} (zone uit, controller terug naar AUTO). 400 ms verzamelen zoals de dimmers.
//   - Auto aan → {auto:1}; Auto uit doet niets (MANUEEL komt vanzelf bij aan/dimmen): springt terug.
//   - Elke 10 s /api/poll/access1..3 → lampen en Auto bijwerken. Zone van een controller die offline is:
//     uit. Toestel "geen reactie" als alle drie offline zijn. Geen bewegingssensoren (FiDel 9/12).
// v0.8.1 (25/11/2026): kamertemperatuur valt ook terug op de SCD41 (al) als DS18B20 en DHT22 geen meting hebben (ROOM v3.7.1)
// Filip Delannoy — Portal Plan §16.9 (F4a)
//
// Apple Home ──► Matterbridge (deze plugin) ──► server.js (RPi) ──► Particle ──► Photon
//
// v0.8 (3 nov 2026): ECO-boiler (ESP32 .71) als één toestel "ECO-boiler" (Portal Plan §16.13 E2,
//   server.js ≥ v2.11). Vervangt de Matter-tegels van de ECO zelf (woning "Matter Home").
//   - Gegevens uit GET /api/eco-apple (naam, online, eqMax = 25 kWh).
//   - Onderdelen: Collector (temp, /json l), Boiler boven (b), Boiler onder (g),
//     Vulling (vochtigheid % = i / eqMax × 100), Pomp (stopcontact, o).
//   - Pomp aan → POST /api/set/eco {pomp:1} (60 s geforceerd), uit → {pomp:0} (automatisch).
//   - Elke 10 s /api/poll/eco → tegels bijwerken. ECO offline → "geen reactie".
//
// v0.7 (21 okt 2026): HVAC (ESP32 .70) als één toestel "HVAC" (Portal Plan §16.12, server.js ≥ v2.10)
//   - Gegevens uit GET /api/hvac-apple (naam, online, 7 kringnamen uit de HVAC-instellingen).
//   - Onderdelen: Boiler boven/gem./onder (temperatuur, /json b/h/g), 7 kringen (stopcontact,
//     p…v), Ventilatie (ventilator %, x), ECO => SCHUUR / ECO => WONING (stopcontact, y/aa).
//   - Klikken → POST /api/set/hvac: kN 1/0 (override 10 min), vent 0-100 (minimum 3 u,
//     0 = automatisch; aan zonder % = 30 %), sch/won 1 (60 s geforceerd) / 0 (automatisch).
//   - Elke 10 s /api/poll/hvac → tegels bijwerken. HVAC offline → "geen reactie".
//   - Vaste id's ("hvac", "Kring 1" … ): de namen uit de HVAC staan in het label, zodat een
//     nieuwe kringnaam (bv. Een → BB) het toestel niet opnieuw aanmaakt.
//   - Photon-knoppen en rooms: ongewijzigd.
//
// v0.6 (17 okt 2026): elk onderdeel van een room krijgt zijn naam als Matter-label
//   (FixedLabel "name", max 16 bytes volgens Matter → langere namen worden ingekort).
//   Test: toont Apple dat label? Zo niet, dan de onderdelen één keer zelf hernoemen.
//
// v0.5 (17 okt 2026): elke room = één samengesteld toestel (keuze B), zoals de ESP32 zelf:
//   één accessoire "Eetplaats" met de functies als onderdelen. In Apple Home kies je dan zelf
//   "Toon als afzonderlijke tegels" aan/uit. Nieuwe id per room (bv. "room80"); de losse
//   tegels van v0.4 (room80-thermostaat, …) verdwijnen. Bereikbaar/onbereikbaar op het toestel.
//
// v0.4 (17 okt 2026): rooms (Portal Plan §16.11, server.js ≥ v2.9)
//   - Rooms uit GET /api/rooms-apple (vaste lijst in server.js). Per room dezelfde tegels als
//     de room nu zelf via Matter aanbiedt: thermostaat (verwarmen = Thuis, uit = Weg),
//     vochtigheid, beweging MOV1 (+ MOV2 als ingeschakeld), kleur, SW1/SW2/SW3.
//   - Elke 10 s /api/poll/roomNN → tegels bijwerken. Room offline → tegels "geen reactie".
//   - Klikken → POST /api/set/roomNN (sw1/sw2/sw3, setpoint, home, r/g/b), daarna meteen opnieuw pollen.
//   - Wijzigingen van Apple Home herkend aan context.fabric; eigen updates worden niet teruggestuurd.
//
// v0.3 (17 okt 2026):
//   - soort "kleur" → Matter extendedColorLight (server.js ≥ v2.8). Tint en verzadiging gaan als
//     {"aan","hue":0-360,"sat":0-100} naar de portal. Apple kan kleuren sturen als tint/verzadiging,
//     als XY of als kleurtemperatuur: XY wordt omgerekend naar tint, kleurtemperatuur = wit (sat 0).
//     Helderheid wordt genegeerd (de Photon kent alleen de kleuren). Zelfde verzamelvenster van 400 ms.
//
// v0.2 (17 okt 2026):
//   - soort "dimmer" → Matter dimmableLight (server.js ≥ v2.7). Aan/uit en niveau (0-100 %)
//     gaan samen naar POST /api/photon/:knop {"aan","niveau"}. Apple stuurt vaak "on" en
//     "moveToLevel" vlak na elkaar: per dimmer 400 ms verzamelen, dan één commando.
//     Het antwoord zet de schuif op het niveau van de gekozen stand (bv. 33/67/100 %).
//
// v0.1 (17 okt 2026):
//   - Haalt de knoppen op bij GET /api/knoppen van de Zarlar Portal (server.js ≥ v2.5).
//     Geen eigen lijst: server.js is de enige bron.
//   - soort "lamp" → Matter onOffLight, soort "schakelaar" → onOffPlugInUnit (stopcontact).
//   - Vaste id per knop (bv. "trap-rood") → Apple Home houdt kamer en naam bij herstart.
//   - Klik → POST /api/photon/:knop {"aan":true|false}. Het antwoord bevat de toestand
//     van de hele groep; die wordt overgenomen (standen exclusief, actieve stand springt
//     terug aan). Geen of fout antwoord → schakelaar springt terug.
//   - Portal onbereikbaar bij start → elke 10 s opnieuw, nooit registreren met een lege
//     lijst (anders verdwijnen de toestellen uit Apple Home).
//   - Portal-adres: config "portal", standaard http://192.168.0.50:3000
//     (niet localhost: dat behandelt server.js als Funnel-verkeer).
// ─────────────────────────────────────────────────────────────────────────────
import { MatterbridgeDynamicPlatform, MatterbridgeEndpoint, onOffLight, onOffPlugInUnit, dimmableLight, extendedColorLight,
         thermostat, humiditySensor, occupancySensor, bridgedNode, powerSource, temperatureSensor, fan } from 'matterbridge';
import { OnOff, LevelControl, ColorControl, Thermostat, RelativeHumidityMeasurement, OccupancySensing,
         BridgedDeviceBasicInformation, TemperatureMeasurement, FanControl } from 'matterbridge/matter/clusters';
// v0.10: optioneel (CO2-test) — via namespace, zodat een ontbrekend type de plugin niet doet crashen
import * as MB from 'matterbridge';
import * as MC from 'matterbridge/matter/clusters';

const VERSIE  = '0.10';
const POLL_MS = 10000;   // R5: rooms elke 10 s opvragen
const PORTAL  = 'http://192.168.0.50:3000';
const wacht   = ms => new Promise(r => setTimeout(r, ms));
const naarPct = lvl => Math.max(1, Math.min(100, Math.round((lvl ?? 254) * 100 / 254)));   // Matter 1-254 → %
const naarLvl = pct => Math.max(1, Math.min(254, Math.round((pct ?? 100) * 254 / 100)));   // % → Matter 1-254
const hueGr   = h => Math.round((h ?? 0) * 360 / 254);    // Matter tint 0-254 → graden
const satPct  = s => Math.round((s ?? 0) * 100 / 254);    // Matter verzadiging 0-254 → %

// RGB (0-255) ↔ HSV (tint 0-360, verzadiging 0-100, waarde 0-100)
function rgbNaarHsv(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = Math.round(h * 60); if (h < 0) h += 360;
  return { hue: h, sat: max ? Math.round(d / max * 100) : 0, val: Math.round(max / 255 * 100) };
}
function hsvNaarRgb(h, s, v) {
  s /= 100; v /= 100;
  const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}
const kort = t => String(t).slice(0, 32);   // Matter-naam max 32 tekens
// Label: max 16 bytes (UTF-8), zonder een teken half af te knippen
function kort16(t) {
  let s = String(t).trim();
  while (Buffer.byteLength(s, 'utf8') > 16) s = s.slice(0, -1);
  return s.trim();
}

// Matter XY (0-65535) → tint (graden) en verzadiging (%), via lineair sRGB
function xyNaarHs(cx, cy) {
  const x = cx / 65535, y = Math.max(cy / 65535, 0.0001);
  const X = x / y, Z = (1 - x - y) / y;
  const rgb = [ 3.2406 * X - 1.5372 - 0.4986 * Z, -0.9689 * X + 1.8758 + 0.0415 * Z, 0.0557 * X - 0.2040 + 1.0570 * Z ]
    .map(v => Math.max(0, v));
  const [r, g, b] = rgb, max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  if (max === 0 || d === 0) return { hue: 0, sat: 0 };
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = Math.round(h * 60); if (h < 0) h += 360;
  return { hue: h, sat: Math.round(d / max * 100) };
}

export default function initializePlugin(matterbridge, log, config) {
  return new ZarlarPlatform(matterbridge, log, config);
}

export class ZarlarPlatform extends MatterbridgeDynamicPlatform {
  constructor(matterbridge, log, config) {
    super(matterbridge, log, config);
    if (typeof this.verifyMatterbridgeVersion !== 'function' || !this.verifyMatterbridgeVersion('3.10.10')) {
      throw new Error(`matterbridge-zarlar vereist Matterbridge ≥ 3.10.10 (nu ${this.matterbridge.matterbridgeVersion})`);
    }
    this.portal     = config.portal || PORTAL;
    this.toestellen = new Map();   // knop-id → MatterbridgeEndpoint
    this.dimmers    = new Set();   // knop-id's van dimmers
    this.kleuren    = new Set();   // knop-id's van kleurenlampen
    this.wachtrij   = new Map();   // dimmer/kleur-id → { aan, niveau|hue|sat, timer }
    this.rooms      = [];          // [{ id, naam, mov2, n (aantal pixels), tegels: {soort → endpoint} }]
    this.hvac       = null;        // { id, naam, toestel, tegels: {sleutel → endpoint}, online } (v0.7)
    this.eco        = null;        // { id, naam, eqMax, toestel, tegels, online } (v0.8)
    this.buiten     = null;        // { lampen: {code → endpoint}, auto: {n → endpoint}, eigenaar, wacht, bereik } (v0.9.1)
    this.pollTimer  = null;
    this.gestopt    = false;
    this.log.info(`Zarlar v${VERSIE} — portal ${this.portal}`);
  }

  // Lijst ophalen; blijft proberen tot het lukt (of tot shutdown)
  async haalKnoppen() {
    for (let poging = 1; !this.gestopt; poging++) {
      try {
        const r = await fetch(this.portal + '/api/knoppen', { signal: AbortSignal.timeout(5000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const lijst = await r.json();
        if (!Array.isArray(lijst) || lijst.length === 0) throw new Error('lege lijst');
        return lijst;
      } catch (e) {
        this.log.warn(`Portal niet bereikbaar (poging ${poging}): ${e.message} — opnieuw over 10 s`);
        await wacht(10000);
      }
    }
    return [];
  }

  async onStart(reason) {
    this.log.info(`Start (${reason ?? '-'})`);
    await this.ready;
    const knoppen = await this.haalKnoppen();

    for (const k of knoppen) {
      const lamp  = k.soort === 'lamp';
      const dimmr = k.soort === 'dimmer';
      const kleur = k.soort === 'kleur';
      const type  = kleur ? extendedColorLight : dimmr ? dimmableLight : lamp ? onOffLight : onOffPlugInUnit;
      const model = kleur ? 'Zarlar kleur' : dimmr ? 'Zarlar dimmer' : lamp ? 'Zarlar lamp' : 'Zarlar schakelaar';
      let dev = new MatterbridgeEndpoint(type, { id: k.id })
        .createDefaultIdentifyClusterServer()
        .createDefaultBridgedDeviceBasicInformationClusterServer(
          k.naam, 'ZARLAR-' + k.id, this.matterbridge.aggregatorVendorId,
          'Delannoy', model, 1, VERSIE)
        .createDefaultOnOffClusterServer(!!k.aan);
      if (dimmr) dev = dev.createDefaultLevelControlClusterServer(naarLvl(k.niveau));
      if (kleur) dev = dev.createDefaultLevelControlClusterServer(254)
                          .createDefaultColorControlClusterServer(undefined, undefined, Math.round((k.hue ?? 0) * 254 / 360), Math.round((k.sat ?? 0) * 254 / 100));
      dev = dev.createDefaultPowerSourceWiredClusterServer().addRequiredClusters();

      if (kleur) {
        this.kleuren.add(k.id);
        const hs = () => ({ hue: hueGr(dev.getAttribute(ColorControl, 'currentHue')), sat: satPct(dev.getAttribute(ColorControl, 'currentSaturation')) });
        dev.addCommandHandler('on',     () => this.dim(k.id, { aan: true }));
        dev.addCommandHandler('off',    () => this.dim(k.id, { aan: false }));
        dev.addCommandHandler('toggle', () => this.dim(k.id, { aan: !dev.getAttribute(OnOff, 'onOff') }));
        dev.addCommandHandler('moveToLevel',            () => {});   // helderheid: niet ondersteund
        dev.addCommandHandler('moveToLevelWithOnOff',   ({ request: { level } }) => this.dim(k.id, { aan: level > 0 }));
        dev.addCommandHandler('moveToHueAndSaturation', ({ request: { hue, saturation } }) => this.dim(k.id, { hue: hueGr(hue), sat: satPct(saturation) }));
        dev.addCommandHandler('moveToHue',              ({ request: { hue } }) => this.dim(k.id, { ...hs(), hue: hueGr(hue) }));
        dev.addCommandHandler('moveToSaturation',       ({ request: { saturation } }) => this.dim(k.id, { ...hs(), sat: satPct(saturation) }));
        dev.addCommandHandler('moveToColor',            ({ request: { colorX, colorY } }) => this.dim(k.id, xyNaarHs(colorX, colorY)));
        dev.addCommandHandler('moveToColorTemperature', () => this.dim(k.id, { hue: 0, sat: 0 }));   // wit
      } else if (dimmr) {
        this.dimmers.add(k.id);
        const lvl = () => naarPct(dev.getAttribute(LevelControl, 'currentLevel'));
        dev.addCommandHandler('on',     () => this.dim(k.id, { aan: true,  niveau: lvl() }));
        dev.addCommandHandler('off',    () => this.dim(k.id, { aan: false }));
        dev.addCommandHandler('toggle', () => this.dim(k.id, { aan: !dev.getAttribute(OnOff, 'onOff'), niveau: lvl() }));
        dev.addCommandHandler('moveToLevel',          ({ request: { level } }) => this.dim(k.id, { niveau: naarPct(level) }));
        dev.addCommandHandler('moveToLevelWithOnOff', ({ request: { level } }) => this.dim(k.id, level > 0 ? { aan: true, niveau: naarPct(level) } : { aan: false }));
      } else {
        dev.addCommandHandler('on',     () => this.klik(k.id, true));
        dev.addCommandHandler('off',    () => this.klik(k.id, false));
        dev.addCommandHandler('toggle', () => this.klik(k.id, !dev.getAttribute(OnOff, 'onOff')));
      }

      await this.registerDevice(dev);
      this.toestellen.set(k.id, dev);
    }
    this.log.info(`${this.toestellen.size} knoppen geregistreerd`);

    await this.maakRooms();
    await this.maakHvac();
    await this.maakEco();
    await this.maakBuiten();
  }

  async onConfigure() {
    await super.onConfigure();
    // Toestand van de portal overnemen (na herstart van de Pi staat alles "uit")
    try {
      const r = await fetch(this.portal + '/api/knoppen', { signal: AbortSignal.timeout(5000) });
      if (r.ok) for (const s of await r.json()) await this.zet(s);
    } catch (e) {
      this.log.warn(`Toestand niet opgehaald: ${e.message}`);
    }
    // Rooms: meteen een eerste keer, daarna elke POLL_MS
    await this.pollRooms();
    await this.pollHvac();
    await this.pollEco();
    await this.pollBuiten();
    this.pollTimer = setInterval(() => {
      this.pollBuiten().catch(e => this.log.warn(`Poll buiten: ${e.message}`));
      this.pollRooms().catch(e => this.log.warn(`Poll rooms: ${e.message}`));
      this.pollHvac().catch(e => this.log.warn(`Poll HVAC: ${e.message}`));
      this.pollEco().catch(e => this.log.warn(`Poll ECO: ${e.message}`));
    }, POLL_MS);
  }

  // Niet wachten in de command handler: Apple Home krijgt meteen antwoord,
  // het Particle-commando loopt op de achtergrond.
  klik(id, aan) {
    this.stuur(id, aan).catch(e => this.log.error(`${id}: ${e.message}`));
  }

  // Dimmer: commando's 400 ms verzamelen (Apple stuurt vaak on + moveToLevel kort na elkaar)
  dim(id, wens) {
    const dev = this.toestellen.get(id);
    const w = this.wachtrij.get(id) || { aan: dev ? !!dev.getAttribute(OnOff, 'onOff') : true };
    if (wens.aan !== undefined) w.aan = wens.aan;
    for (const veld of ['niveau', 'hue', 'sat']) {
      if (wens[veld] !== undefined) { w[veld] = wens[veld]; if (wens.aan === undefined) w.aan = true; }
    }
    clearTimeout(w.timer);
    w.timer = setTimeout(() => {
      this.wachtrij.delete(id);
      const extra = {};
      for (const veld of ['niveau', 'hue', 'sat']) if (w[veld] !== undefined) extra[veld] = w[veld];
      this.stuur(id, w.aan, extra).catch(e => this.log.error(`${id}: ${e.message}`));
    }, 400);
    this.wachtrij.set(id, w);
  }

  async stuur(id, aan, extra = {}) {
    let d = null;
    try {
      const r = await fetch(`${this.portal}/api/photon/${encodeURIComponent(id)}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ aan, ...extra }),
        signal:  AbortSignal.timeout(12000),
      });
      d = await r.json().catch(() => null);
      const info = aan && Object.keys(extra).length ? ' ' + JSON.stringify(extra) : '';
      if (r.ok) this.log.info(`${id} → ${aan ? 'aan' : 'uit'}${info}${d && d.verstuurd === false ? ' (niet verstuurd)' : ''}`);
      else      this.log.warn(`${id} → ${aan ? 'aan' : 'uit'} mislukt: ${d?.error ?? 'HTTP ' + r.status} ${d?.detail ?? ''}`);
    } catch (e) {
      this.log.warn(`${id} → portal niet bereikbaar: ${e.message}`);
    }

    await wacht(300);   // Matter eerst zijn eigen statuswijziging laten afronden
    if (d && Array.isArray(d.knoppen)) {
      for (const s of d.knoppen) await this.zet(s);
    } else {
      await this.zet({ id, aan: !aan });   // geen bruikbaar antwoord → terugspringen
    }
  }

  // Toestand { id, aan, niveau?, hue?, sat? } overnemen in Matter (alleen wat verschilt)
  async zet(s) {
    const dev = this.toestellen.get(s.id);
    if (!dev) return;
    if (dev.getAttribute(OnOff, 'onOff') !== s.aan) {
      await dev.setAttribute(OnOff, 'onOff', s.aan, this.log);
    }
    if (this.dimmers.has(s.id) && typeof s.niveau === 'number') {
      const lvl = naarLvl(s.niveau);
      if (dev.getAttribute(LevelControl, 'currentLevel') !== lvl) await dev.setAttribute(LevelControl, 'currentLevel', lvl, this.log);
    }
    if (this.kleuren.has(s.id) && typeof s.hue === 'number' && typeof s.sat === 'number') {
      const h = Math.round(s.hue * 254 / 360), sa = Math.round(s.sat * 254 / 100);
      if (dev.getAttribute(ColorControl, 'colorMode') !== ColorControl.ColorMode.CurrentHueAndCurrentSaturation)
        await dev.setAttribute(ColorControl, 'colorMode', ColorControl.ColorMode.CurrentHueAndCurrentSaturation, this.log);
      if (dev.getAttribute(ColorControl, 'currentHue') !== h)         await dev.setAttribute(ColorControl, 'currentHue', h, this.log);
      if (dev.getAttribute(ColorControl, 'currentSaturation') !== sa) await dev.setAttribute(ColorControl, 'currentSaturation', sa, this.log);
    }
  }

  // ═══ ROOMS (v0.4) ═══════════════════════════════════════════════════════════

  // Lijst ophalen bij server.js; blijft proberen (nooit registreren zonder lijst)
  async haalRooms() {
    for (let poging = 1; !this.gestopt; poging++) {
      try {
        const r = await fetch(this.portal + '/api/rooms-apple', { signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } catch (e) {
        this.log.warn(`Rooms niet opgehaald (poging ${poging}): ${e.message} — opnieuw over 10 s`);
        await wacht(10000);
      }
    }
    return [];
  }

  async maakRooms() {
    const lijst = await this.haalRooms();
    for (const room of lijst) {
      if (room.apart) { await this.maakRoomApart(room); continue; }   // v0.10
      const R = room.id, n = (room.pixels || []).length, t = {};
      const naamPixel = i => kort(room.pixels[i] || `${room.naam} pixel ${i}`);

      // Het toestel zelf: één accessoire per room, met de functies als onderdelen
      const toestel = new MatterbridgeEndpoint([bridgedNode, powerSource], { id: R })
        .createDefaultBridgedDeviceBasicInformationClusterServer(kort(room.naam), 'ZARLAR-' + R, this.matterbridge.aggregatorVendorId, 'Delannoy', 'Zarlar room', 1, VERSIE)
        .createDefaultPowerSourceWiredClusterServer()
        .addRequiredClusterServers();

      // 1. Thermostaat: temperatuur + setpoint; verwarmen = Thuis, uit = Weg
      t.thermo = toestel.addChildDeviceType('Thermostaat', thermostat)
        .createDefaultIdentifyClusterServer()
        .createDefaultHeatingThermostatClusterServer(20, 20, 10, 30)
        .addRequiredClusterServers();
      t.thermo.subscribeAttribute(Thermostat, 'occupiedHeatingSetpoint', (nw, oud, ctx) => {
        if (ctx?.fabric === undefined) return;                      // eigen update
        this.roomSet(R, { setpoint: nw / 100 });
      });
      t.thermo.subscribeAttribute(Thermostat, 'systemMode', (nw, oud, ctx) => {
        if (ctx?.fabric === undefined) return;
        this.roomSet(R, { home: nw === Thermostat.SystemMode.Off ? 0 : 1 });
      });

      // 2. Vochtigheid
      t.vocht = toestel.addChildDeviceType('Vochtigheid', humiditySensor)
        .createDefaultIdentifyClusterServer()
        .createDefaultRelativeHumidityMeasurementClusterServer(null)
        .addRequiredClusterServers();

      // 3-4. Beweging MOV1 (+ MOV2)
      t.mov1 = toestel.addChildDeviceType('Beweging 1', occupancySensor)
        .createDefaultIdentifyClusterServer()
        .createDefaultOccupancySensingClusterServer(false)
        .addRequiredClusterServers();
      if (room.mov2) {
        t.mov2 = toestel.addChildDeviceType('Beweging 2', occupancySensor)
          .createDefaultIdentifyClusterServer()
          .createDefaultOccupancySensingClusterServer(false)
          .addRequiredClusterServers();
      }

      // 5. Kleurpicker voor alle pixels (altijd aan, zoals op de room)
      t.kleur = toestel.addChildDeviceType('Kleur', extendedColorLight)
        .createDefaultIdentifyClusterServer()
        .createDefaultOnOffClusterServer(true)
        .createDefaultLevelControlClusterServer(254)
        .createDefaultColorControlClusterServer()
        .addRequiredClusterServers();
      const k = t.kleur;
      const hs = () => ({ hue: hueGr(k.getAttribute(ColorControl, 'currentHue')), sat: satPct(k.getAttribute(ColorControl, 'currentSaturation')) });
      k.addCommandHandler('on',     () => {});
      k.addCommandHandler('off',    () => this.roomAltijdAan(R));
      k.addCommandHandler('toggle', () => this.roomAltijdAan(R));
      k.addCommandHandler('moveToLevel',            ({ request: { level } }) => this.roomKleur(R, { val: naarPct(level) }));
      k.addCommandHandler('moveToLevelWithOnOff',   ({ request: { level } }) => level > 0 ? this.roomKleur(R, { val: naarPct(level) }) : this.roomAltijdAan(R));
      k.addCommandHandler('moveToHueAndSaturation', ({ request: { hue, saturation } }) => this.roomKleur(R, { hue: hueGr(hue), sat: satPct(saturation) }));
      k.addCommandHandler('moveToHue',              ({ request: { hue } }) => this.roomKleur(R, { ...hs(), hue: hueGr(hue) }));
      k.addCommandHandler('moveToSaturation',       ({ request: { saturation } }) => this.roomKleur(R, { ...hs(), sat: satPct(saturation) }));
      k.addCommandHandler('moveToColor',            ({ request: { colorX, colorY } }) => this.roomKleur(R, xyNaarHs(colorX, colorY)));
      k.addCommandHandler('moveToColorTemperature', () => this.roomKleur(R, { hue: 0, sat: 0 }));

      // 6-8. SW1 (pixel 0), SW2 (pixel 1), SW3 (pixels 2+) — onderdeelnaam = pixel-nickname
      const sw = [['sw1', 1, naamPixel(0)], ['sw2', 2, naamPixel(1)], ['sw3', 3, kort(`${room.naam} lampen`)]];
      for (const [key, nodig, naam] of sw) {
        if (n < nodig) continue;
        const d = toestel.addChildDeviceType(naam, onOffLight)
          .createDefaultIdentifyClusterServer()
          .createDefaultOnOffClusterServer(false)
          .addRequiredClusterServers();
        d.addCommandHandler('on',     () => this.roomSet(R, { [key]: 1 }));
        d.addCommandHandler('off',    () => this.roomSet(R, { [key]: 0 }));
        d.addCommandHandler('toggle', () => this.roomSet(R, { [key]: d.getAttribute(OnOff, 'onOff') ? 0 : 1 }));
        t[key] = d;
      }

      // v0.6: naam van elk onderdeel als FixedLabel "name"
      const namen = { thermo: 'Thermostaat', vocht: 'Vochtigheid', mov1: 'Beweging 1', mov2: 'Beweging 2', kleur: 'Kleur',
                      sw1: naamPixel(0), sw2: naamPixel(1), sw3: `${room.naam} lampen` };
      for (const [key, dev] of Object.entries(t)) await dev.addFixedLabel('name', kort16(namen[key]));

      await this.registerDevice(toestel);
      this.rooms.push({ id: R, naam: room.naam, mov2: !!room.mov2, n, toestel, tegels: t, kleurBusyTot: 0 });
      this.log.info(`Room ${R} (${room.naam}): 1 toestel met ${Object.keys(t).length} onderdelen geregistreerd${room.online ? '' : ' — room nu offline'}`);
    }
  }

  // ═══ ROOM MET APARTE TOESTELLEN (v0.10) ═══════════════════════════════════
  async maakRoomApart(room) {
    const R = room.id, pixels = room.pixels || [], t = {}, lampen = [];
    const nieuw = (type, sub, naam, model) => new MatterbridgeEndpoint(type, { id: `${R}-${sub}` })
      .createDefaultIdentifyClusterServer()
      .createDefaultBridgedDeviceBasicInformationClusterServer(kort(naam), `ZARLAR-${R}-${sub}`, this.matterbridge.aggregatorVendorId, 'Delannoy', model, 1, VERSIE);

    // Thermostaat: temperatuur + setpoint; verwarmen = Thuis, uit = Weg
    t.thermo = nieuw(thermostat, 'thermo', `${room.naam} thermostaat`, 'Zarlar room')
      .createDefaultHeatingThermostatClusterServer(20, 20, 10, 30)
      .createDefaultPowerSourceWiredClusterServer().addRequiredClusters();
    t.thermo.subscribeAttribute(Thermostat, 'occupiedHeatingSetpoint', (nw, oud, ctx) => {
      if (ctx?.fabric === undefined) return;
      this.roomSet(R, { setpoint: nw / 100 });
    });
    t.thermo.subscribeAttribute(Thermostat, 'systemMode', (nw, oud, ctx) => {
      if (ctx?.fabric === undefined) return;
      this.roomSet(R, { home: nw === Thermostat.SystemMode.Off ? 0 : 1 });
    });
    t.vocht = nieuw(humiditySensor, 'vocht', `${room.naam} vochtigheid`, 'Zarlar room')
      .createDefaultRelativeHumidityMeasurementClusterServer(null)
      .createDefaultPowerSourceWiredClusterServer().addRequiredClusters();
    t.mov1 = nieuw(occupancySensor, 'mov1', `${room.naam} beweging`, 'Zarlar room')
      .createDefaultOccupancySensingClusterServer(false)
      .createDefaultPowerSourceWiredClusterServer().addRequiredClusters();
    if (room.mov2) t.mov2 = nieuw(occupancySensor, 'mov2', `${room.naam} beweging 2`, 'Zarlar room')
      .createDefaultOccupancySensingClusterServer(false)
      .createDefaultPowerSourceWiredClusterServer().addRequiredClusters();

    // CO2 (test): enkel als deze Matterbridge een luchtkwaliteitssensor met CO2 kent
    try {
      if (MB.airQualitySensor) {
        let d = nieuw(MB.airQualitySensor, 'co2', `${room.naam} CO2`, 'Zarlar room');
        if (typeof d.createDefaultAirQualityClusterServer === 'function') d = d.createDefaultAirQualityClusterServer();
        if (typeof d.createDefaultCarbonDioxideConcentrationMeasurementClusterServer === 'function') {
          d = d.createDefaultCarbonDioxideConcentrationMeasurementClusterServer(null);
          t.co2 = d.createDefaultPowerSourceWiredClusterServer().addRequiredClusters();
        }
      }
    } catch (e) { this.log.warn(`${R}: CO2-sensor niet aangemaakt (${e.message})`); t.co2 = undefined; }

    // Lampen: één toestel per lamp, naam uit /capabilities
    pixels.forEach((naam, i) => {
      const d = nieuw(onOffLight, 'p' + i, naam || `${room.naam} lamp ${i}`, 'Zarlar lamp')
        .createDefaultOnOffClusterServer(false)
        .createDefaultPowerSourceWiredClusterServer().addRequiredClusters();
      d.addCommandHandler('on',     () => this.roomSet(R, { lamp: i, aan: 1 }));
      d.addCommandHandler('off',    () => this.roomSet(R, { lamp: i, aan: 0 }));
      d.addCommandHandler('toggle', () => this.roomSet(R, { lamp: i, aan: d.getAttribute(OnOff, 'onOff') ? 0 : 1 }));
      lampen.push(d);
    });

    const alle = [...Object.values(t), ...lampen];
    for (const d of alle) await this.registerDevice(d);
    this.rooms.push({ id: R, naam: room.naam, apart: true, mov2: !!room.mov2, tegels: t, lampen, alle });
    this.log.info(`Room ${R} (${room.naam}): ${alle.length} aparte toestellen (${lampen.length} lampen${t.co2 ? ', CO2' : ''})${room.online ? '' : ' — room nu offline'}`);
  }

  async pollRoomApart(room, j) {
    const online = !!(j && j.online !== false);
    if (room.online !== online) {
      room.online = online;
      for (const d of room.alle) await d.setAttribute(BridgedDeviceBasicInformation, 'reachable', online, this.log).catch(() => {});
      this.log.info(`Room ${room.id} ${online ? 'online' : 'OFFLINE — toestellen "geen reactie"'}`);
    }
    if (!online) return;
    const t = room.tegels;
    const zet = async (dev, cl, attr, v) => {
      if (dev && v !== undefined && v !== null && dev.getAttribute(cl, attr) !== v) await dev.setAttribute(cl, attr, v, this.log);
    };
    const ds = Number(j.f), dht = Number(j.e), scd = Number(j.al);
    const temp = ds > 0 ? ds : dht > 0 ? dht : scd > 0 ? scd : null;
    if (temp !== null) await zet(t.thermo, Thermostat, 'localTemperature', Math.round(temp * 100));
    if (Number(j.c) > 0) await zet(t.thermo, Thermostat, 'occupiedHeatingSetpoint', Math.round(Number(j.c) * 100));
    await zet(t.thermo, Thermostat, 'systemMode', Number(j.v) ? Thermostat.SystemMode.Heat : Thermostat.SystemMode.Off);
    const rs = t.thermo.getAttribute(Thermostat, 'thermostatRunningState');
    if (rs && !!rs.heat !== !!Number(j.b)) await t.thermo.setAttribute(Thermostat, 'thermostatRunningState', { ...rs, heat: !!Number(j.b) }, this.log);
    if (Number(j.h) > 0) await zet(t.vocht, RelativeHumidityMeasurement, 'measuredValue', Math.round(Number(j.h) * 100));
    for (const [key, veld] of [['mov1', 'y'], ['mov2', 'z']]) {
      const dev = t[key]; if (!dev) continue;
      const bezet = !!Number(j[veld]);
      const nu = dev.getAttribute(OccupancySensing, 'occupancy');
      if (!nu || !!nu.occupied !== bezet) await dev.setAttribute(OccupancySensing, 'occupancy', { occupied: bezet }, this.log);
    }
    if (t.co2 && Number(j.k) > 0 && MC.CarbonDioxideConcentrationMeasurement) {
      const ppm = Number(j.k);
      await zet(t.co2, MC.CarbonDioxideConcentrationMeasurement, 'measuredValue', ppm).catch(() => {});
      if (MC.AirQuality) {   // 1 goed … 5 zeer slecht (Matter AirQualityEnum)
        const q = ppm < 800 ? 1 : ppm < 1000 ? 2 : ppm < 1400 ? 3 : ppm < 2000 ? 4 : 5;
        await zet(t.co2, MC.AirQuality, 'airQuality', q).catch(() => {});
      }
    }
    const px = String(j.t || '').replace('P=', '');
    for (let i = 0; i < room.lampen.length; i++) await zet(room.lampen[i], OnOff, 'onOff', px[i] === '1');
  }

  // Commando naar de room (niet afwachten in Matter), daarna meteen opnieuw pollen
  roomSet(R, body) {
    (async () => {
      try {
        const r = await fetch(`${this.portal}/api/set/${R}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
        });
        if (r.ok) this.log.info(`${R} ← ${JSON.stringify(body)}`);
        else      this.log.warn(`${R} ← ${JSON.stringify(body)} mislukt: HTTP ${r.status}`);
      } catch (e) {
        this.log.warn(`${R} ← ${JSON.stringify(body)}: portal niet bereikbaar (${e.message})`);
      }
      await wacht(800);
      await this.pollRooms(R);
    })().catch(e => this.log.error(`${R}: ${e.message}`));
  }

  // Kleurpicker van de room: altijd aan houden
  roomAltijdAan(R) {
    const room = this.rooms.find(x => x.id === R);
    setTimeout(() => room?.tegels.kleur.setAttribute(OnOff, 'onOff', true, this.log).catch(() => {}), 300);
  }

  // Kleur: 400 ms verzamelen, dan één r/g/b naar de room
  roomKleur(R, wens) {
    const room = this.rooms.find(x => x.id === R);
    if (!room) return;
    const k = room.tegels.kleur;
    const sleutel = 'kleur:' + R;
    const w = this.wachtrij.get(sleutel) || {
      hue: hueGr(k.getAttribute(ColorControl, 'currentHue')),
      sat: satPct(k.getAttribute(ColorControl, 'currentSaturation')),
      val: naarPct(k.getAttribute(LevelControl, 'currentLevel')),
    };
    Object.assign(w, wens);
    room.kleurBusyTot = Date.now() + 5000;      // poll overschrijft de kleur even niet
    clearTimeout(w.timer);
    w.timer = setTimeout(() => {
      this.wachtrij.delete(sleutel);
      this.roomSet(R, hsvNaarRgb(w.hue, w.sat, w.val));
    }, 400);
    this.wachtrij.set(sleutel, w);
  }

  // Alle rooms (of één) opvragen en de tegels bijwerken
  async pollRooms(alleen) {
    for (const room of this.rooms) {
      if (alleen && room.id !== alleen) continue;
      const t = room.tegels;
      let j = null;
      try {
        const r = await fetch(`${this.portal}/api/poll/${room.id}`, { signal: AbortSignal.timeout(5000) });
        j = r.ok ? await r.json() : null;
      } catch { j = null; }
      if (room.apart) { await this.pollRoomApart(room, j); continue; }   // v0.10

      const online = !!(j && j.online !== false);
      if (room.online !== online) {
        room.online = online;
        await room.toestel.setAttribute(BridgedDeviceBasicInformation, 'reachable', online, this.log).catch(() => {});
        this.log.info(`Room ${room.id} ${online ? 'online' : 'OFFLINE — tegels "geen reactie"'}`);
      }
      if (!online) continue;

      const zet = async (dev, cl, attr, v) => {
        if (dev && v !== undefined && v !== null && dev.getAttribute(cl, attr) !== v) await dev.setAttribute(cl, attr, v, this.log);
      };
      // ROOM v3.7.1: zelfde terugval als de room: DS18B20 (f) → DHT22 (e) → SCD41 (al); null = geen meting
      const ds = Number(j.f), dht = Number(j.e), scd = Number(j.al);
      const temp = ds > 0 ? ds : dht > 0 ? dht : scd > 0 ? scd : null;
      if (temp !== null) await zet(t.thermo, Thermostat, 'localTemperature', Math.round(temp * 100));
      if (Number(j.c) > 0) await zet(t.thermo, Thermostat, 'occupiedHeatingSetpoint', Math.round(Number(j.c) * 100));
      await zet(t.thermo, Thermostat, 'systemMode', Number(j.v) ? Thermostat.SystemMode.Heat : Thermostat.SystemMode.Off);
      const rs = t.thermo.getAttribute(Thermostat, 'thermostatRunningState');
      if (rs && !!rs.heat !== !!Number(j.b)) await t.thermo.setAttribute(Thermostat, 'thermostatRunningState', { ...rs, heat: !!Number(j.b) }, this.log);

      if (Number(j.h) > 0) await zet(t.vocht, RelativeHumidityMeasurement, 'measuredValue', Math.round(Number(j.h) * 100));

      for (const [key, veld] of [['mov1', 'y'], ['mov2', 'z']]) {
        const dev = t[key]; if (!dev) continue;
        const bezet = !!Number(j[veld]);
        const nu = dev.getAttribute(OccupancySensing, 'occupancy');
        if (!nu || !!nu.occupied !== bezet) await dev.setAttribute(OccupancySensing, 'occupancy', { occupied: bezet }, this.log);
      }

      const px = String(j.t || '').replace('P=', '');
      await zet(t.sw1, OnOff, 'onOff', px[0] === '1');
      await zet(t.sw2, OnOff, 'onOff', px[1] === '1');
      await zet(t.sw3, OnOff, 'onOff', px.slice(2).includes('1'));

      if (Date.now() > room.kleurBusyTot && j.q !== undefined) {
        const { hue, sat, val } = rgbNaarHsv(Number(j.q), Number(j.r), Number(j.s));
        await zet(t.kleur, ColorControl, 'colorMode', ColorControl.ColorMode.CurrentHueAndCurrentSaturation);
        await zet(t.kleur, ColorControl, 'currentHue', Math.round(hue * 254 / 360));
        await zet(t.kleur, ColorControl, 'currentSaturation', Math.round(sat * 254 / 100));
        if (val > 0) await zet(t.kleur, LevelControl, 'currentLevel', naarLvl(val));
        await zet(t.kleur, OnOff, 'onOff', true);
      }
    }
  }

  // ═══ HVAC (v0.7, Portal Plan §16.12) ═══════════════════════════════════════

  // Gegevens ophalen bij server.js; blijft proberen (nooit registreren zonder gegevens)
  async haalHvac() {
    for (let poging = 1; !this.gestopt; poging++) {
      try {
        const r = await fetch(this.portal + '/api/hvac-apple', { signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } catch (e) {
        this.log.warn(`HVAC niet opgehaald (poging ${poging}): ${e.message} — opnieuw over 10 s`);
        await wacht(10000);
      }
    }
    return null;
  }

  async maakHvac() {
    const h = await this.haalHvac();
    if (!h) return;
    const H = h.id, t = {}, namen = {};
    const kringen = Array.isArray(h.kringen) ? h.kringen : [];

    const toestel = new MatterbridgeEndpoint([bridgedNode, powerSource], { id: H })
      .createDefaultBridgedDeviceBasicInformationClusterServer(kort(h.naam), 'ZARLAR-' + H, this.matterbridge.aggregatorVendorId, 'Delannoy', 'Zarlar HVAC', 1, VERSIE)
      .createDefaultPowerSourceWiredClusterServer()
      .addRequiredClusterServers();

    // 1-3. Boilertemperaturen (B-H1: boven, gemiddeld, onder)
    for (const [key, naam] of [['tBoven', 'Boiler boven'], ['tGem', 'Boiler gem.'], ['tOnder', 'Boiler onder']]) {
      t[key] = toestel.addChildDeviceType(naam, temperatureSensor)
        .createDefaultIdentifyClusterServer()
        .createDefaultTemperatureMeasurementClusterServer(null)
        .addRequiredClusterServers();
      namen[key] = naam;
    }

    // 4-10. Kringen 1-7: vaste id "Kring N", naam uit de HVAC-instellingen in het label (B-H2)
    for (let k = 1; k <= 7; k++) {
      const key = 'k' + k;
      const d = toestel.addChildDeviceType(`Kring ${k}`, onOffPlugInUnit)
        .createDefaultIdentifyClusterServer()
        .createDefaultOnOffClusterServer(false)
        .addRequiredClusterServers();
      d.addCommandHandler('on',     () => this.hvacSet({ [key]: 1 }));
      d.addCommandHandler('off',    () => this.hvacSet({ [key]: 0 }));
      d.addCommandHandler('toggle', () => this.hvacSet({ [key]: d.getAttribute(OnOff, 'onOff') ? 0 : 1 }));
      t[key] = d;
      namen[key] = kringen[k - 1] || `Kring ${k}`;
    }

    // 11. Ventilatie: ventilator Uit/Hoog met percentage (zoals de ESP32 nu)
    t.vent = toestel.addChildDeviceType('Ventilatie', fan)
      .createDefaultIdentifyClusterServer()
      .createBaseFanControlClusterServer(FanControl.FanMode.Off, FanControl.FanModeSequence.OffHigh, 0, 0)
      .addRequiredClusterServers();
    t.vent.subscribeAttribute(FanControl, 'percentSetting', (nw, oud, ctx) => {
      if (ctx?.fabric === undefined) return;                       // eigen update
      this.hvacVent({ pct: nw, oud: oud ?? 0 });
    });
    t.vent.subscribeAttribute(FanControl, 'fanMode', (nw, oud, ctx) => {
      if (ctx?.fabric === undefined) return;
      this.hvacVent({ mode: nw });
    });
    namen.vent = 'Ventilatie';

    // 12-13. ECO-pompen: aan = 60 s geforceerd, uit = terug naar automatisch
    for (const [key, naam] of [['sch', 'ECO => SCHUUR'], ['won', 'ECO => WONING']]) {
      const d = toestel.addChildDeviceType(naam, onOffPlugInUnit)
        .createDefaultIdentifyClusterServer()
        .createDefaultOnOffClusterServer(false)
        .addRequiredClusterServers();
      d.addCommandHandler('on',     () => this.hvacSet({ [key]: 1 }));
      d.addCommandHandler('off',    () => this.hvacSet({ [key]: 0 }));
      d.addCommandHandler('toggle', () => this.hvacSet({ [key]: d.getAttribute(OnOff, 'onOff') ? 0 : 1 }));
      t[key] = d;
      namen[key] = naam;
    }

    for (const [key, dev] of Object.entries(t)) await dev.addFixedLabel('name', kort16(namen[key]));

    await this.registerDevice(toestel);
    this.hvac = { id: H, naam: h.naam, toestel, tegels: t, online: undefined, ventWacht: null };
    this.log.info(`HVAC (${h.naam}): 1 toestel met ${Object.keys(t).length} onderdelen geregistreerd${h.online ? '' : ' — HVAC nu offline'}`);
  }

  // Commando naar de HVAC (niet afwachten in Matter), daarna meteen opnieuw pollen
  hvacSet(body) {
    const H = this.hvac?.id || 'hvac';
    (async () => {
      try {
        const r = await fetch(`${this.portal}/api/set/${H}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
        });
        if (r.ok) this.log.info(`${H} ← ${JSON.stringify(body)}`);
        else      this.log.warn(`${H} ← ${JSON.stringify(body)} mislukt: HTTP ${r.status}`);
      } catch (e) {
        this.log.warn(`${H} ← ${JSON.stringify(body)}: portal niet bereikbaar (${e.message})`);
      }
      await wacht(800);
      await this.pollHvac();
    })().catch(e => this.log.error(`${H}: ${e.message}`));
  }

  // Ventilatie: Apple stuurt modus en percentage vaak vlak na elkaar → 400 ms verzamelen
  hvacVent(wens) {
    const hv = this.hvac;
    if (!hv) return;
    const w = hv.ventWacht || { begin: Number(hv.tegels.vent.getAttribute(FanControl, 'percentCurrent')) || 0 };
    if (wens.pct !== undefined) w.pct = wens.pct;
    if (wens.mode !== undefined) w.mode = wens.mode;
    clearTimeout(w.timer);
    w.timer = setTimeout(() => {
      hv.ventWacht = null;
      let pct;
      if (w.mode === FanControl.FanMode.Off) pct = 0;
      else if (typeof w.pct === 'number') pct = w.pct;
      else pct = 0;                                                 // null = automatisch
      // Aan zonder eigen percentage (van uit naar Hoog = 100 %) → 30 %, zoals de ESP32
      if (w.mode !== undefined && w.mode !== FanControl.FanMode.Off && w.begin === 0 && (pct === 0 || pct === 100)) pct = 30;
      this.hvacSet({ vent: Math.max(0, Math.min(100, Math.round(pct))) });
    }, 400);
    hv.ventWacht = w;
  }

  // HVAC opvragen en de tegels bijwerken
  async pollHvac() {
    const hv = this.hvac;
    if (!hv) return;
    if (hv.ventWacht) return;                                       // gebruiker is de ventilatie aan het instellen
    const t = hv.tegels;
    let j = null;
    try {
      const r = await fetch(`${this.portal}/api/poll/${hv.id}`, { signal: AbortSignal.timeout(5000) });
      j = r.ok ? await r.json() : null;
    } catch { j = null; }

    const online = !!(j && j.online !== false);
    if (hv.online !== online) {
      hv.online = online;
      await hv.toestel.setAttribute(BridgedDeviceBasicInformation, 'reachable', online, this.log).catch(() => {});
      this.log.info(`HVAC ${online ? 'online' : 'OFFLINE — tegels "geen reactie"'}`);
    }
    if (!online) return;

    const zet = async (dev, cl, attr, v) => {
      if (dev && v !== undefined && v !== null && dev.getAttribute(cl, attr) !== v) await dev.setAttribute(cl, attr, v, this.log);
    };

    // Temperaturen (°C → 1/100 °C); sensorfout (−127) niet tonen
    for (const [key, veld] of [['tBoven', 'b'], ['tGem', 'h'], ['tOnder', 'g']]) {
      const v = Number(j[veld]);
      if (Number.isFinite(v) && v > -50) await zet(t[key], TemperatureMeasurement, 'measuredValue', Math.round(v * 100));
    }

    // Kringen p…v
    const velden = ['p', 'q', 'r', 's', 't', 'u', 'v'];
    for (let k = 1; k <= 7; k++) await zet(t['k' + k], OnOff, 'onOff', !!Number(j[velden[k - 1]]));

    // Ventilatie: werkelijk percentage (max van kamers en minimum)
    const x = Math.max(0, Math.min(100, Math.round(Number(j.x) || 0)));
    await zet(t.vent, FanControl, 'percentSetting', x);
    await zet(t.vent, FanControl, 'percentCurrent', x);

    // ECO-pompen
    await zet(t.sch, OnOff, 'onOff', !!Number(j.y));
    await zet(t.won, OnOff, 'onOff', !!Number(j.aa));
  }

  // ═══ ECO-boiler (v0.8, Portal Plan §16.13) ═════════════════════════════════

  async haalEco() {
    for (let poging = 1; !this.gestopt; poging++) {
      try {
        const r = await fetch(this.portal + '/api/eco-apple', { signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } catch (e) {
        this.log.warn(`ECO niet opgehaald (poging ${poging}): ${e.message} — opnieuw over 10 s`);
        await wacht(10000);
      }
    }
    return null;
  }

  async maakEco() {
    const e = await this.haalEco();
    if (!e) return;
    const E = e.id, t = {}, namen = {};

    const toestel = new MatterbridgeEndpoint([bridgedNode, powerSource], { id: E })
      .createDefaultBridgedDeviceBasicInformationClusterServer(kort(e.naam), 'ZARLAR-' + E, this.matterbridge.aggregatorVendorId, 'Delannoy', 'Zarlar ECO-boiler', 1, VERSIE)
      .createDefaultPowerSourceWiredClusterServer()
      .addRequiredClusterServers();

    // 1-3. Temperaturen
    for (const [key, naam] of [['tSun', 'Collector'], ['tBoven', 'Boiler boven'], ['tOnder', 'Boiler onder']]) {
      t[key] = toestel.addChildDeviceType(naam, temperatureSensor)
        .createDefaultIdentifyClusterServer()
        .createDefaultTemperatureMeasurementClusterServer(null)
        .addRequiredClusterServers();
      namen[key] = naam;
    }

    // 4. Vulling: opgeslagen energie als % van eqMax (zoals de ECO nu via Matter)
    t.vulling = toestel.addChildDeviceType('Vulling', humiditySensor)
      .createDefaultIdentifyClusterServer()
      .createDefaultRelativeHumidityMeasurementClusterServer(null)
      .addRequiredClusterServers();
    namen.vulling = 'Vulling';

    // 5. Pomp: aan = 60 s geforceerd, uit = terug naar automatisch
    const p = toestel.addChildDeviceType('Pomp', onOffPlugInUnit)
      .createDefaultIdentifyClusterServer()
      .createDefaultOnOffClusterServer(false)
      .addRequiredClusterServers();
    p.addCommandHandler('on',     () => this.ecoSet({ pomp: 1 }));
    p.addCommandHandler('off',    () => this.ecoSet({ pomp: 0 }));
    p.addCommandHandler('toggle', () => this.ecoSet({ pomp: p.getAttribute(OnOff, 'onOff') ? 0 : 1 }));
    t.pomp = p;
    namen.pomp = 'Pomp';

    for (const [key, dev] of Object.entries(t)) await dev.addFixedLabel('name', kort16(namen[key]));

    await this.registerDevice(toestel);
    this.eco = { id: E, naam: e.naam, eqMax: Number(e.eqMax) > 0 ? Number(e.eqMax) : 25, toestel, tegels: t, online: undefined };
    this.log.info(`ECO (${e.naam}): 1 toestel met ${Object.keys(t).length} onderdelen geregistreerd${e.online ? '' : ' — ECO nu offline'}`);
  }

  // Commando naar de ECO (niet afwachten in Matter), daarna meteen opnieuw pollen
  ecoSet(body) {
    const E = this.eco?.id || 'eco';
    (async () => {
      try {
        const r = await fetch(`${this.portal}/api/set/${E}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
        });
        if (r.ok) this.log.info(`${E} ← ${JSON.stringify(body)}`);
        else      this.log.warn(`${E} ← ${JSON.stringify(body)} mislukt: HTTP ${r.status}`);
      } catch (e) {
        this.log.warn(`${E} ← ${JSON.stringify(body)}: portal niet bereikbaar (${e.message})`);
      }
      await wacht(800);
      await this.pollEco();
    })().catch(e => this.log.error(`${E}: ${e.message}`));
  }

  // ECO opvragen en de tegels bijwerken
  async pollEco() {
    const ec = this.eco;
    if (!ec) return;
    const t = ec.tegels;
    let j = null;
    try {
      const r = await fetch(`${this.portal}/api/poll/${ec.id}`, { signal: AbortSignal.timeout(5000) });
      j = r.ok ? await r.json() : null;
    } catch { j = null; }

    const online = !!(j && j.online !== false);
    if (ec.online !== online) {
      ec.online = online;
      await ec.toestel.setAttribute(BridgedDeviceBasicInformation, 'reachable', online, this.log).catch(() => {});
      this.log.info(`ECO ${online ? 'online' : 'OFFLINE — tegels "geen reactie"'}`);
    }
    if (!online) return;

    const zet = async (dev, cl, attr, v) => {
      if (dev && v !== undefined && v !== null && dev.getAttribute(cl, attr) !== v) await dev.setAttribute(cl, attr, v, this.log);
    };

    // Temperaturen (°C → 1/100 °C); sensorfout (−127) niet tonen
    for (const [key, veld] of [['tSun', 'l'], ['tBoven', 'b'], ['tOnder', 'g']]) {
      const v = Number(j[veld]);
      if (Number.isFinite(v) && v > -50) await zet(t[key], TemperatureMeasurement, 'measuredValue', Math.round(v * 100));
    }

    // Vulling: EQtot / eqMax, begrensd 0-100 % (Matter: 1/100 %)
    const q = Number(j.i);
    if (Number.isFinite(q)) {
      const pct = Math.max(0, Math.min(100, q / ec.eqMax * 100));
      await zet(t.vulling, RelativeHumidityMeasurement, 'measuredValue', Math.round(pct * 100));
    }

    // Pomp: relais
    await zet(t.pomp, OnOff, 'onOff', !!Number(j.o));
  }

  // ═══ BUITENLICHTEN ACCESS1–3 (v0.9) ═════════════════════════════════════════

  async haalBuiten() {
    for (let poging = 1; !this.gestopt; poging++) {
      try {
        const r = await fetch(this.portal + '/api/access-apple', { signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } catch (e) {
        this.log.warn(`Buitenlicht niet opgehaald (poging ${poging}): ${e.message} — opnieuw over 10 s`);
        await wacht(10000);
      }
    }
    return null;
  }

  async maakBuiten() {
    const b = await this.haalBuiten();
    if (!b || !Array.isArray(b.zones)) return;
    const lampen = {}, auto = {};
    // Geplande verdeling (ACCESS_STANDAARD); /json van de controllers overschrijft ze
    const eigenaar = { D: 1, W4: 1, S: 1, W1: 2, N1: 2, N2: 3, E: 3 };
    for (const c of b.ctrls || []) for (const z of c.zones || []) eigenaar[z] = c.n;
    const nieuw = (type, id, naam, model) => new MatterbridgeEndpoint(type, { id })
      .createDefaultIdentifyClusterServer()
      .createDefaultBridgedDeviceBasicInformationClusterServer(kort(naam), 'ZARLAR-' + id, this.matterbridge.aggregatorVendorId, 'Delannoy', model, 1, VERSIE)
      .createDefaultOnOffClusterServer(false);

    // 7 zones: aparte dimbare lampen met hun eigen naam (v0.9.1)
    for (const z of b.zones) {
      const d = nieuw(dimmableLight, 'buiten-' + z.code.toLowerCase(), `${z.naam} (${z.code})`, 'Zarlar buitenlicht')
        .createDefaultLevelControlClusterServer(254)
        .createDefaultPowerSourceWiredClusterServer().addRequiredClusters();
      const lvl = () => naarPct(d.getAttribute(LevelControl, 'currentLevel'));
      d.addCommandHandler('on',     () => this.buitenDim(z.code, { aan: true,  niveau: lvl() }));
      d.addCommandHandler('off',    () => this.buitenDim(z.code, { aan: false }));
      d.addCommandHandler('toggle', () => this.buitenDim(z.code, { aan: !d.getAttribute(OnOff, 'onOff'), niveau: lvl() }));
      d.addCommandHandler('moveToLevel',          ({ request: { level } }) => this.buitenDim(z.code, { aan: true, niveau: naarPct(level) }));
      d.addCommandHandler('moveToLevelWithOnOff', ({ request: { level } }) => this.buitenDim(z.code, level > 0 ? { aan: true, niveau: naarPct(level) } : { aan: false }));
      await this.registerDevice(d);
      lampen[z.code] = d;
    }
    // 3 schakelaars "Auto ACCESSn"
    for (const n of [1, 2, 3]) {
      const d = nieuw(onOffPlugInUnit, 'buiten-auto' + n, `Auto ACCESS${n}`, 'Zarlar ACCESS auto')
        .createDefaultPowerSourceWiredClusterServer().addRequiredClusters();
      d.addCommandHandler('on',     () => this.buitenAuto(n, true));
      d.addCommandHandler('off',    () => this.buitenAuto(n, false));
      d.addCommandHandler('toggle', () => this.buitenAuto(n, !d.getAttribute(OnOff, 'onOff')));
      await this.registerDevice(d);
      auto[n] = d;
    }

    this.buiten = { lampen, auto, eigenaar, wacht: new Map(), bereik: new Map() };   // bereik: endpoint → laatst gezet
    const aantal = (b.ctrls || []).filter(c => c.online).length;
    this.log.info(`Buitenlicht: ${b.zones.length} lampen en 3 Auto-schakelaars als aparte toestellen geregistreerd — ${aantal}/3 ACCESS online`);
  }

  // Lamp: 400 ms verzamelen (Apple stuurt vaak on + moveToLevel kort na elkaar), dan één commando
  buitenDim(code, wens) {
    const bu = this.buiten;
    if (!bu) return;
    const w = bu.wacht.get(code) || {};
    if (wens.aan !== undefined) w.aan = wens.aan;
    if (wens.niveau !== undefined) w.niveau = wens.niveau;
    clearTimeout(w.timer);
    w.timer = setTimeout(() => {
      bu.wacht.delete(code);
      const body = w.aan ? { z: code, v: 1, b: w.niveau ?? 100 } : { z: code, v: 0 };
      this.buitenSet(bu.eigenaar[code], body);
    }, 400);
    bu.wacht.set(code, w);
  }

  buitenAuto(n, aan) {
    if (aan) this.buitenSet(n, { auto: 1 });
    else (async () => { await wacht(800); await this.pollBuiten(); })().catch(() => {});   // MANUEEL kan niet zo: terugspringen
  }

  buitenSet(n, body) {
    (async () => {
      const C = 'access' + n;
      try {
        const r = await fetch(`${this.portal}/api/set/${C}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
        });
        if (r.ok) this.log.info(`${C} ← ${JSON.stringify(body)}`);
        else      this.log.warn(`${C} ← ${JSON.stringify(body)} mislukt: HTTP ${r.status}`);
      } catch (e) {
        this.log.warn(`${C} ← ${JSON.stringify(body)}: portal niet bereikbaar (${e.message})`);
      }
      await wacht(800);
      await this.pollBuiten();
    })().catch(e => this.log.error(`buiten: ${e.message}`));
  }

  async pollBuiten() {
    const bu = this.buiten;
    if (!bu || bu.wacht.size) return;                               // gebruiker is aan het dimmen
    const data = await Promise.all([1, 2, 3].map(async n => {
      try {
        const r = await fetch(`${this.portal}/api/poll/access${n}`, { signal: AbortSignal.timeout(5000) });
        const j = r.ok ? await r.json() : null;
        return j && j.online !== false ? j : null;
      } catch { return null; }
    }));
    // Bereikbaar per toestel: volgt zijn eigen controller (v0.9.1)
    const bereik = async (dev, ok, naam) => {
      if (bu.bereik.get(dev) === ok) return;
      bu.bereik.set(dev, ok);
      await dev.setAttribute(BridgedDeviceBasicInformation, 'reachable', ok, this.log).catch(() => {});
      this.log.info(`${naam} ${ok ? 'bereikbaar' : '"geen reactie" (controller offline)'}`);
    };
    data.forEach((j, i) => {                                        // werkelijke verdeling volgens /json
      if (j) for (const k of Object.keys(j)) if (/^l[a-z0-9]{1,3}$/.test(k) && k !== 'lux' && k !== 'lb') bu.eigenaar[k.slice(1).toUpperCase()] = i + 1;
    });
    for (const [code, d] of Object.entries(bu.lampen)) await bereik(d, !!data[(bu.eigenaar[code] || 0) - 1], `Zone ${code}`);
    for (const n of [1, 2, 3]) await bereik(bu.auto[n], !!data[n - 1], `Auto ACCESS${n}`);

    const zet = async (dev, cl, attr, v) => {
      if (dev && v !== undefined && v !== null && dev.getAttribute(cl, attr) !== v) await dev.setAttribute(cl, attr, v, this.log);
    };
    for (const [code, d] of Object.entries(bu.lampen)) {
      const j = data[(bu.eigenaar[code] || 0) - 1];
      if (!j) continue;                                             // offline: "geen reactie", toestand laten staan
      const pct = Math.max(0, Math.min(100, parseInt(j['l' + code.toLowerCase()]) || 0));
      await zet(d, OnOff, 'onOff', pct > 0);
      if (pct > 0) await zet(d, LevelControl, 'currentLevel', naarLvl(pct));
    }
    for (const n of [1, 2, 3]) if (data[n - 1]) await zet(bu.auto[n], OnOff, 'onOff', !!data[n - 1].au);
  }

  async onShutdown(reason) {
    this.gestopt = true;
    clearInterval(this.pollTimer);
    clearTimeout(this.hvac?.ventWacht?.timer);
    for (const w of (this.buiten?.wacht?.values() ?? [])) clearTimeout(w.timer);
    for (const w of this.wachtrij.values()) clearTimeout(w.timer);
    await super.onShutdown(reason);
    this.log.info(`Stop (${reason ?? '-'})`);
    if (this.config.unregisterOnShutdown) await this.unregisterAllDevices();
  }
}
