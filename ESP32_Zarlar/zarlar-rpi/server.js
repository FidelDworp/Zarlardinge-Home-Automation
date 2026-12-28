// ─────────────────────────────────────────────────────────────────────────────
// Zarlar Dashboard Server v2.17 — Raspberry Pi
// Node.js + Express — draait op poort 3000
//
// v2.17 (28 dec 2026): THERMOSTAATBERICHTEN voor de Photon S-HVAC (FiDel 28/12). Kamers op ESP32 hebben geen
//   Particle-verbinding meer; de RPi leest elke minuut hun /json en stuurt dezelfde events als de oude Photon:
//   "Status-HEAT:<Photon-naam>" met "(No )Tstat heat demand" (/json b) en "(No )Tout heat demand (Humidity)"
//   (kamer kouder dan dauwpunt + 2 °C, zoals de Photon). Per kamer aan/uit op /hvac.html, bewaard in tstat-brug.json; standaard enkel R1-BandB aan.
//   GET /api/tstat-brug · POST /api/tstat-brug/:photon {aan: true|false}. Weg zodra de ESP32-HVAC overneemt.
// v2.16 (16 dec 2026): ACCESS ≥ v0.3.10: {auto:1} → /set_zone?auto=1 (v=0 zet de controller niet meer
//   op AUTO maar houdt de zone uit tot de override-tijd; FiDel 16/12, keuze b).
// v2.15 (9 dec 2026): B&B (room75) in Apple Home met APARTE toestellen (plugin matterbridge-zarlar ≥ v0.10)
//   - ROOMS_APPLE: room75 "B&B" met apart: true; /api/rooms-apple geeft "apart" mee.
//   - POST /api/set/roomNN {lamp: i, aan: 0|1} → lamp i (index zoals in /json t, strook = laatste)
//     aan of uit via /toggle_pixel (tik op de room, gedrag volgens de modus). Enkel tikken als de stand
//     verschilt. Uit: na de tik opnieuw lezen; brandt hij nog en staat hij nu op "altijd aan" (u = 1),
//     dan nog eens tikken (bewegingslamp die door beweging brandde → terug automatisch).
// v2.14 (9 dec 2026): buitenlichten (ACCESS1–3) in Apple Home (plugin matterbridge-zarlar ≥ v0.9)
//   - GET /api/access-apple → { id: "buiten", naam: "Buitenlicht", zones: [{code, naam}] (vast, 7),
//     ctrls: [{n, online, au, zones: [codes uit /json]}] }. De verdeling volgt de l<zone>-keys.
//   - POST /api/set/accessN {auto: 1} → controller terug naar AUTO: /set_zone v=0 op een zone die
//     uit is (anders de eerste); zelfde contract als de portal (ACCESS_STANDAARD §3.1).
//   - KNOPPEN Terras/Veldkant/Voordeur (Photon R8) blijven tot ACCESS1 geplaatst is (ACCESS v0.4).
// v2.13 (12 nov 2026): ACCESS-controllers (buitenverlichting) in de portal
//   - CONTROLLERS: access1 (.82, BURO), access2 (.83, B&B), access3 (.84, B&B).
//     /api/status, /api/poll/accessN en /api/matrix nemen ze vanzelf mee.
//   - POST /api/set/accessN {z:"D", v:1|0, b:0-100} → GET /set_zone?z=&v=[&b=] van de
//     controller (contract, ESP32C6_ACCESS/docs/ACCESS_STANDAARD.md §3.1).
//   - Nieuwe pagina public/access.html?id=1|2|3; kaarten "Buiten 1/2/3" op index.html.
//   - Apple Home (KNOPPEN) en de matrix blijven bij de Photon R8-ACCESS tot ACCESS v0.4.
// v2.12 (6 nov 2026): FIX buitenlichten in Apple Home
//   - Terras (S), Veldkant (W2) en Voordeur (W1) stuurden naar de Photon S-OUTSIDE,
//     die alleen zonlicht meet. Ze gaan nu naar R8-ACCESS (westmuur slaapkamer),
//     die de buitenlichten zuid en west echt bedient. Knop-id's ongewijzigd.
//   - R8-ACCESS toegevoegd aan PHOTON_STUUR. Sunlight-knoppen blijven op S-OUTSIDE.
// v2.11 (3 nov 2026): ECO-boiler (ESP32 .71) naar de RPi-bridge, stap E1 (Portal Plan §16.13)
//   - ECO_APPLE: één toestel "ECO-boiler" in Apple Home (collector, boiler boven/onder,
//     vulling %, pomp). Vervangt de eigen Matter-tegels van de ECO (laatste ESP32 met Matter).
//   - GET /api/eco-apple → { id, naam, online, eqMax }. eqMax = ECO_EQ_MAX_KWH (25 kWh, zoals
//     EQ_MAX_KWH in de ECO); vulling % = EQtot (/json "i") / eqMax × 100. Alleen eigen netwerk.
//   - POST /api/set/eco → GET-endpoints van de ECO (die heeft geen /set):
//       {pomp: 1} → /pump_override_on (60 s geforceerd aan)
//       {pomp: 0} → /pump_override_cancel (terug naar automatisch)
//   - Commentaar rechtgezet: de ECO heeft geen /set POST-endpoint.
//   - Geen andere wijzigingen.
//
// v2.10 (19 okt 2026): HVAC (ESP32 .70) naar de RPi-bridge, stap H1 (§16.12)
//   - HVAC_APPLE: één toestel "HVAC" in Apple Home (testopstelling; de Photon S-HVAC-knoppen blijven).
//   - GET /api/hvac-apple → { id, naam, online, kringen: [7 namen] }. Namen uit /json_settings
//     van de HVAC — ALLEEN circuits[].name wordt overgenomen (dat endpoint bevat ook het
//     WiFi-wachtwoord). Laatst gekende namen in hvac-info.json, 6 u cache.
//   - POST /api/set/hvac → GET-endpoints van de HVAC (die heeft geen /set):
//       {k1..k7: 1|0|"auto"} → /circuit_override_on|off|cancel?circuit=0..6 (override 10 min)
//       {vent: 0-100}        → /set_vent?vent=  (minimum 3 u; 0 = automatisch)
//       {sch|won: 1|0}       → /pump_sch|won_on (60 s geforceerd) of _cancel (automatisch)
//   - Geen andere wijzigingen.
//
// v2.9 (17 okt 2026): rooms naar de RPi-bridge, stap 1 (§16.11)
//   - ROOMS_APPLE: vaste lijst van rooms in Apple Home (R2), met kamernaam (R3).
//   - GET /api/rooms-apple → per room: naam, online, mov2, pixel-nicknames (LAN/Tailscale).
//     MOV2 aan/uit wordt gelezen uit het vinkje name="mov2" op /settings van de room
//     (tot de room-sketch het in /capabilities meldt, F6). Laatst gekende info bewaard in
//     room-info.json, zodat een offline room toch zijn tegels houdt.
//   - Room-proxy /api/set/roomNN:
//       sw1/sw2: niet meer blind togglen, maar de gevraagde toestand instellen
//         (SW1 = pixel 0 manueel aan / auto; SW2 idem met MOV2, anders pixel 1 aan/uit).
//       Nieuw: setpoint (→ /set_setpoint), home of hm (→ /set_home), pN (→ pixel N togglen,
//         zoals de knoppen op de room zelf). Daarmee werken de knoppen in index.html.
//
// v2.8 (17 okt 2026): meerstand-knoppen vereenvoudigen, stap 3 (§16.9)
//   - Trap (5 knoppen) → 1 kleurenlamp (soort "kleur"). Body {"aan":bool, "hue":0-360, "sat":0-100}.
//     Uit = trapoff. Verzadiging < 25 % = wit = trapon. Anders de dichtstbijzijnde tint:
//     rood (0°) = traproodon, groen (120°) = trapgroenon, blauw (240°) = trapblauwon.
//     Zonder hue/sat (gewoon aan) → laatst gekozen kleur. 26 knoppen.
//
// v2.7 (17 okt 2026): meerstand-knoppen vereenvoudigen, stap 2 (§16.9)
//   - Ramen (4 knoppen) en Klok helderheid (3 knoppen) → elk 1 dimbare lamp (soort "dimmer").
//   - Dimmer: body {"aan":bool, "niveau":0-100}. Niveau wordt in gelijke banden verdeeld over
//     de standen (bv. 3 standen: 1-33 / 34-66 / 67-100) en teruggezet op 33/67/100.
//     Uit = argUit; zonder argUit (Klok) kan de dimmer niet uit: niets versturen.
//   - 30 knoppen.
//
// v2.6 (17 okt 2026): meerstand-knoppen vereenvoudigen, stap 1 (§16.9)
//   - Zomer/Winter (2 knoppen) → 1 schakelaar "Zomertijd": aan = summer, uit = winter.
//   - HVAC Home/Out (2 knoppen) → 1 schakelaar "HVAC Home": aan = home, uit = out.
//   - Nieuw knoptype: argAan/argUit (vast argument voor aan en voor uit). 35 knoppen.
//
// v2.5 (17 okt 2026):
//   - /api/knoppen geeft per knop ook "soort": "lamp" of "schakelaar" (keuze A, §16.9).
//     Standen en ECO ⇒ SCHUUR/WONING = schakelaar (16 lampen + 21 schakelaars).
//     De Matterbridge-plugin "zarlar" maakt daarmee een lamp of een stopcontact in Apple Home.
//
// v2.4 (17 okt 2026): F4a — Photon-knoppen voor Apple Home (Portal Plan §16.9)
//   - KNOPPEN: 37 schakelaars op 8 Photons (18 aan/uit + 19 standen in 6 groepen).
//   - GET  /api/knoppen       → lijst + laatst gekozen toestand (voor de Matterbridge-plugin).
//   - POST /api/photon/:knop  body {"aan":true|false} → Particle-functie "manual" op de Photon.
//     Standen zijn onderling exclusief binnen hun groep; de actieve stand uitzetten doet niets.
//   - Toestand alleen in RAM: de Photons melden hun stand niet. Na herstart alles "uit".
//   - Beide endpoints alleen vanaf LAN en Tailscale (niet via Funnel). De plugin gebruikt
//     http://192.168.0.50:3000 (niet localhost: 127.0.0.1 = Funnel-verkeer).
//   - Particle-token in particle.json naast server.js (NIET in GitHub):
//       /home/fidel/zarlar-dashboard/particle.json → {"token":"..."}
//     Ontbreekt het → POST /api/photon/:knop antwoordt 503.
//   - Bestaande GET /api/photon/:id (sensorproxy) en PHOTON_IDS (/api/matrix) ongewijzigd.
//
// v2.3 (16 okt 2026):
//   - Login (HTTP Basic Auth) voor verkeer via Tailscale Funnel (publiek adres).
//     Funnel-verkeer komt binnen als 127.0.0.1 (tailscaled proxy).
//     LAN (192.168.0.x) en Tailscale (100.64.0.0/10) blijven zonder login.
//   - Gebruikersnaam/wachtwoord in auth.json naast server.js (NIET in GitHub):
//       /home/fidel/zarlar-dashboard/auth.json → {"user":"...","pass":"..."}
//     Ontbreekt auth.json → Funnel volledig geblokkeerd (veilig standaardgedrag).
//   - 10 foute pogingen via Funnel → 15 min blokkade.
//
// v2.2 (16 okt 2026):
//   - /api/epex: cache enkel nog geldig als ze "compleet" is.
//     Vroeger bleef de cache 26 u geldig, ook zonder de prijzen van morgen
//     → prijzen van morgen verschenen soms pas de volgende ochtend.
//     Nu: vóór 12:45 volstaat vandaag; vanaf 12:45 moet morgen erin zitten,
//     anders opnieuw ophalen (max. 1× per 10 min). Optioneel ?force=1 (max. 1×/min).
//   - Nieuw veld in respons: slots_vandaag, slots_morgen. Bestaande velden ongewijzigd.
//
// v2.1 (01 mei 2026):
//   - ROOM controller proxy in /api/set endpoint
//   - Vertaalt Matter switches (sw1/sw2/sw3) naar ROOM GET endpoints
//   - Room75-81 controllers geactiveerd
// ─────────────────────────────────────────────────────────────────────────────
const express = require('express');
const fetch   = require('node-fetch');
const fs      = require('fs');
const path    = require('path');
const app     = express();

app.use(express.json());

// ─── v2.3: LOGIN VOOR FUNNEL-VERKEER ─────────────────────────────────────────
// Moet vóór express.static staan, zodat ook de pagina's achter de login zitten.
const crypto    = require('crypto');
const AUTH_FILE = path.join(__dirname, 'auth.json');
const AUTH_MAX_FOUT = 10, AUTH_BLOK_MS = 15 * 60 * 1000;
let authFouten = 0, authGeblokkeerdTot = 0;

function isEigenNetwerk(ip) {
  ip = String(ip || '').replace(/^::ffff:/, '');
  if (/^192\.168\.0\.\d+$/.test(ip)) return true;              // LAN
  const m = ip.match(/^100\.(\d+)\.\d+\.\d+$/);                  // Tailscale 100.64.0.0/10
  return !!m && +m[1] >= 64 && +m[1] <= 127;
}
function gelijk(a, b) {   // vergelijking in constante tijd
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

app.use((req, res, next) => {
  if (isEigenNetwerk(req.socket.remoteAddress)) return next();

  // Vanaf hier: Funnel (127.0.0.1) of onbekende afzender → login vereist
  if (Date.now() < authGeblokkeerdTot)
    return res.status(429).send('Te veel foute pogingen — probeer later opnieuw.');

  const auth = readJSON(AUTH_FILE);
  if (!auth || !auth.user || !auth.pass) {
    console.log('[AUTH] auth.json ontbreekt — publieke toegang geblokkeerd');
    return res.status(503).send('Publieke toegang niet geconfigureerd.');
  }

  const hdr = req.headers.authorization || '';
  if (hdr.startsWith('Basic ')) {
    const [u, ...rest] = Buffer.from(hdr.slice(6), 'base64').toString().split(':');
    const p = rest.join(':');
    if (gelijk(u, auth.user) && gelijk(p, auth.pass)) { authFouten = 0; return next(); }
    authFouten++;
    console.log(`[AUTH] foute login via Funnel (${authFouten}/${AUTH_MAX_FOUT})`);
    if (authFouten >= AUTH_MAX_FOUT) {
      authGeblokkeerdTot = Date.now() + AUTH_BLOK_MS; authFouten = 0;
      console.log('[AUTH] te veel fouten — Funnel 15 min geblokkeerd');
      return res.status(429).send('Te veel foute pogingen — probeer later opnieuw.');
    }
  }
  res.set('WWW-Authenticate', 'Basic realm="Zarlar", charset="UTF-8"');
  return res.status(401).send('Login vereist.');
});

app.use(express.static(path.join(__dirname, 'public')));

const SETTINGS_FILE = path.join(__dirname, 'settings.json');
const EPEX_CACHE    = path.join(__dirname, 'epex-cache.json');
const SCENES_FILE   = path.join(__dirname, 'scenes.json');
const CAPS_CACHE    = path.join(__dirname, 'controller-configs.json');
const ROOM_INFO     = path.join(__dirname, 'room-info.json');   // v2.9: laatst gekende room-info

// ── ESP32 controllers op het lokale netwerk ───────────────────────────────────
const CONTROLLERS = {
  zarlar: 'http://192.168.0.60',  // Zarlar Dashboard (bron van waarheid, matrix)
  hvac:   'http://192.168.0.70',  // HVAC
  eco:    'http://192.168.0.71',  // ECO Boiler
  senrg:  'http://192.168.0.73',  // Smart Energy
  room:   'http://192.168.0.80',  // Alias voor room80
  room1:  'http://192.168.0.80',  // Alias (backwards compatibility)
  // Room controllers (v2.1):
  room75: 'http://192.168.0.75',  // B&B
  room76: 'http://192.168.0.76',  // Badkamer
  room77: 'http://192.168.0.77',  // Inkomhal
  room78: 'http://192.168.0.78',  // Keuken
  room79: 'http://192.168.0.79',  // Wasplaats
  room80: 'http://192.168.0.80',  // Eetplaats
  room81: 'http://192.168.0.81',  // Zitplaats
  // ACCESS-controllers, buitenverlichting (v2.13):
  access1: 'http://192.168.0.82',  // BURO (zuid + west)
  access2: 'http://192.168.0.83',  // B&B (W1, N1)
  access3: 'http://192.168.0.84',  // B&B (N2, E)
};

// ── Photon controllers (via Cloudflare Worker proxy) ──────────────────────────
const PHOTON_WORKER = 'https://controllers-diagnose.filip-delannoy.workers.dev/sensor?id=';

const PHOTON_IDS = {
  'P-BandB':    '30002c000547343233323032',
  'P-Badkamer': '5600420005504b464d323520',
  'P-Inkom':    '2c0026000747343232363230',
  'P-Keuken':   '310017001647373335333438',
  'P-Waspl':    '33004f000e504b464d323520',
  'P-Eetpl':    '3c0030000a47353138383138',
  'P-Zitpl':    '200033000547373336323230',
};

// ── Rooms in Apple Home (v2.9, §16.11) ───────────────────────────────────────
// Vaste lijst: een room hier toevoegen = tegels in Apple Home. Nooit automatisch.
const ROOMS_APPLE = [
  { id: 'room80', naam: 'Eetplaats' },
  { id: 'room75', naam: 'B&B', apart: true },   // v2.15: elke lamp en sensor een apart toestel
];

// ── HVAC in Apple Home (v2.10, §16.12) ───────────────────────────────────────
// Eén toestel met boilertemperaturen, 7 kringen, ventilatie en de ECO-pompen.
const HVAC_APPLE = { id: 'hvac', naam: 'HVAC' };
const HVAC_INFO  = path.join(__dirname, 'hvac-info.json');   // laatst gekende kringnamen

// ── ECO-boiler in Apple Home (v2.11, §16.13) ─────────────────────────────────
// Eén toestel met collector, boiler boven/onder, vulling % en de pomp.
const ECO_APPLE      = { id: 'eco', naam: 'ECO-boiler' };
const ECO_EQ_MAX_KWH = 25;   // = EQ_MAX_KWH in de ECO-/settings (staat niet in /json)

// ── Standaard instellingen ────────────────────────────────────────────────────
const DEFAULT_SETTINGS = {
  vast_prijs:      28.0,
  bat_kwh:         10,
  soc_start:       50,
  solar_max_kw:    8,
  max_piek:        15,
  cap_tar:         4.517,
  abo_eur:         5.00,
  databeheer:      1.49,
  maand_kwh:       1300,
  t_fluvius:       5.23,
  t_elia:          1.10,
  t_hernieuwbaar:  0.39,
  t_heffingen:     4.94,
  t_btw_pct:       6.0,
};

// ── Hulpfunctie: bestand lezen of null ───────────────────────────────────────
function readJSON(filePath, fallback = null) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch(e) { /* corrupt of leeg */ }
  return fallback;
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ═══════════════════════════════════════════════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/settings', (req, res) => {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) writeJSON(SETTINGS_FILE, DEFAULT_SETTINGS);
    res.json(readJSON(SETTINGS_FILE, DEFAULT_SETTINGS));
  } catch(e) { res.json(DEFAULT_SETTINGS); }
});

app.post('/api/settings', (req, res) => {
  try {
    let current = { ...DEFAULT_SETTINGS, ...readJSON(SETTINGS_FILE, {}) };
    writeJSON(SETTINGS_FILE, { ...current, ...req.body });
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════════════════════════════════════
// EPEX DATA (server-side fetch, geen CORS-proxy nodig)
// ═══════════════════════════════════════════════════════════════════════════════

// v2.2: slimme cache — zie header. Responsformaat ongewijzigd (+ slots_vandaag/slots_morgen).
const EPEX_REFETCH_MS   = 10 * 60 * 1000;  // max. 1 fetch per 10 min zolang morgen ontbreekt
const EPEX_FORCE_MS     = 60 * 1000;       // ?force=1: max. 1 fetch per minuut
const EPEX_PUBLICATIE_H = 12, EPEX_PUBLICATIE_M = 45;  // EPEX publiceert normaal ±12:55–13:05
let   epexLaatsteFetch  = 0;               // millis van laatste poging bij energy-charts

function epexDagStart(offsetDagen) {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + offsetDagen);
  return Math.floor(d.getTime() / 1000);
}
function epexSlotsOpDag(cache, offsetDagen) {
  if (!cache || !Array.isArray(cache.unix_seconds)) return 0;
  const van = epexDagStart(offsetDagen), tot = epexDagStart(offsetDagen + 1);
  return cache.unix_seconds.filter(s => s >= van && s < tot).length;
}
function epexNaPublicatie() {
  const n = new Date();
  return n.getHours() > EPEX_PUBLICATIE_H ||
        (n.getHours() === EPEX_PUBLICATIE_H && n.getMinutes() >= EPEX_PUBLICATIE_M);
}
function epexMetTellers(cache, bron) {
  return { ...cache, bron,
           slots_vandaag: epexSlotsOpDag(cache, 0),
           slots_morgen:  epexSlotsOpDag(cache, 1) };
}

app.get('/api/epex', async (req, res) => {
  const cache       = readJSON(EPEX_CACHE);
  const heeftVandaag = epexSlotsOpDag(cache, 0) >= 23;   // ≥23: werkt voor uur- én kwartierdata (DST-dag 23 u)
  const heeftMorgen  = epexSlotsOpDag(cache, 1) >= 23;
  const force        = req.query.force === '1';
  const sindsFetch   = Date.now() - epexLaatsteFetch;

  // 1) Cache compleet genoeg? → teruggeven
  const cacheGeldig = heeftVandaag && (heeftMorgen || !epexNaPublicatie());
  if (cacheGeldig && !(force && sindsFetch >= EPEX_FORCE_MS))
    return res.json(epexMetTellers(cache, 'cache'));

  // 2) Niet compleet, maar recent nog geprobeerd → cache teruggeven (energy-charts niet overspoelen)
  const wachttijd = force ? EPEX_FORCE_MS : EPEX_REFETCH_MS;
  if (heeftVandaag && sindsFetch < wachttijd)
    return res.json(epexMetTellers(cache, 'cache'));

  // 3) Ophalen bij energy-charts
  epexLaatsteFetch = Date.now();
  try {
    const nu     = new Date();
    const morgen = new Date(nu); morgen.setDate(nu.getDate() + 1);
    const fmt    = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

    async function haalDag(datum) {
      const url = `https://api.energy-charts.info/price?bzn=BE&start=${datum}&end=${datum}`;
      const r   = await fetch(url, { timeout: 10000 });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    }

    const [dV, dM] = await Promise.allSettled([haalDag(fmt(nu)), haalDag(fmt(morgen))]);
    const vandaag  = dV.status === 'fulfilled' ? dV.value : null;
    const morgenD  = dM.status === 'fulfilled' ? dM.value : null;

    if (!vandaag || !vandaag.price?.length) throw new Error('Geen EPEX data');

    const result = {
      unix_seconds: [...(vandaag.unix_seconds||[]), ...(morgenD?.unix_seconds||[])],
      price:        [...(vandaag.price||[]),        ...(morgenD?.price||[])],
      ts:           Date.now(),
      bron:         'live',
      morgen_beschikbaar: !!morgenD?.price?.length,
    };
    writeJSON(EPEX_CACHE, result);
    const uit = epexMetTellers(result, 'live');
    console.log(`[EPEX] fetch ${force ? '(force) ' : ''}OK — vandaag ${uit.slots_vandaag} slots, morgen ${uit.slots_morgen} slots`);
    res.json(uit);

  } catch(e) {
    console.log(`[EPEX] fetch mislukt: ${e.message}`);
    if (cache) return res.json(epexMetTellers(cache, 'cache_fallback'));
    res.status(503).json({ error: 'EPEX niet beschikbaar', detail: e.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// POLL ESP32 CONTROLLER  →  /json
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/poll/:controller', async (req, res) => {
  const baseUrl = CONTROLLERS[req.params.controller];
  if (!baseUrl) return res.status(404).json({ error: 'Onbekende controller', beschikbaar: Object.keys(CONTROLLERS) });
  try {
    const r    = await fetch(baseUrl + '/json', { timeout: 3000 });
    const data = await r.json();
    res.json({ ...data, online: true, ts: Date.now() });
  } catch(e) {
    res.status(503).json({ online: false, error: 'Controller offline', detail: e.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// PHOTON PROXY  →  /api/photon/:id
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/photon/:id', async (req, res) => {
  try {
    const r    = await fetch(PHOTON_WORKER + req.params.id, { timeout: 4000 });
    const data = await r.json();
    res.json(data);
  } catch(e) {
    res.status(503).json({ error: 'Photon niet bereikbaar', detail: e.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// PHOTON KNOPPEN (v2.4)  →  GET /api/knoppen, POST /api/photon/:knop
// Apple Home → Matterbridge (plugin "zarlar") → hier → Particle Cloud → Photon
// Portal Plan §16.9. Vervangt Full_Particle_Bridge_Compliant.ino (HomeSpan).
// ═══════════════════════════════════════════════════════════════════════════════

const PARTICLE_FILE = path.join(__dirname, 'particle.json');

// Photons die we aansturen (namen en ID's zoals in console.particle.io, 17/10/2026)
const PHOTON_STUUR = {
  'R7-ZITPL':  '200033000547373336323230',
  'R2-BADK':   '5600420005504b464d323520',
  'R3-INKOM':  '2c0026000747343232363230',
  'R4-KEUK':   '310017001647373335333438',
  'R5-WASPL':  '33004f000e504b464d323520',
  'R6-EETPL':  '3c0030000a47353138383138',
  'S-OUTSIDE': '3e003f001447343338333633',
  'R8-ACCESS': '30002d000747353138383138',
  'S-HVAC':    '290044000147353138383138',
};

// Aan/uit-knop: tag   → args = tag + 'on' / tag + 'off'
// Stand-knop:   groep → args = arg; binnen een groep is maar één stand "aan"
// Twee-standen-knop (v2.6): argAan/argUit → args = argAan bij aan, argUit bij uit
// Dimmer (v2.7): niveaus (laag→hoog) + optioneel argUit; toestand = { aan, niveau }
// Kleur (v2.8): kleuren [{arg, hue|null=wit}] + argUit; toestand = { aan, kleur (index) }
// soort (v2.5): standaard 'lamp' voor aan/uit en 'schakelaar' voor standen; anders expliciet.
const KNOPPEN = [
  // R7-ZITPL
  { id: 'muurspots',    naam: 'Muurspots',         photon: 'R7-ZITPL',  tag: 'muurspots' },
  { id: 'tvback',       naam: 'TV Backlight',      photon: 'R7-ZITPL',  tag: 'tvback' },
  { id: 'kloktijd',     naam: 'Zomertijd',         photon: 'R7-ZITPL',  argAan: 'summer', argUit: 'winter', soort: 'schakelaar' },
  { id: 'klok-helderheid', naam: 'Klok helderheid', photon: 'R7-ZITPL', soort: 'dimmer', niveaus: ['l', 'm', 'h'] },
  // R2-BADK
  { id: 'badkamer',     naam: 'Badkamerlicht',     photon: 'R2-BADK',   tag: 'badkamer' },
  { id: 'leeslampjes',  naam: 'Leeslampjes',       photon: 'R2-BADK',   tag: 'leeslampjes' },
  // R3-INKOM
  { id: 'inkom',        naam: 'Inkom',             photon: 'R3-INKOM',  tag: 'inkom' },
  { id: 'dressing',     naam: 'Dressing',          photon: 'R3-INKOM',  tag: 'dressing' },
  { id: 'trap',         naam: 'Trap',              photon: 'R3-INKOM',  soort: 'kleur', argUit: 'trapoff',
    kleuren: [ { arg: 'trapon', hue: null }, { arg: 'traproodon', hue: 0 }, { arg: 'trapgroenon', hue: 120 }, { arg: 'trapblauwon', hue: 240 } ] },
  // R4-KEUK
  { id: 'spots',        naam: 'Keuken Spots',      photon: 'R4-KEUK',   tag: 'spots' },
  // R5-WASPL
  { id: 'wasplaats',    naam: 'Wasplaats',         photon: 'R5-WASPL',  tag: 'wasplaats' },
  { id: 'toilet',       naam: 'Toilet/Vestiaire',  photon: 'R5-WASPL',  tag: 'toilet' },
  // R6-EETPL (ook Buro en Bed: Slaapkamer is geen aparte controller)
  { id: 'tafel',        naam: 'Tafel',             photon: 'R6-EETPL',  tag: 'tafel' },
  { id: 'bib',          naam: 'Bib',               photon: 'R6-EETPL',  tag: 'bib' },
  { id: 'buro',         naam: 'Buro',              photon: 'R6-EETPL',  tag: 'buro' },
  { id: 'bed',          naam: 'Bed',               photon: 'R6-EETPL',  tag: 'bed' },
  { id: 'ramen',        naam: 'Ramen',             photon: 'R6-EETPL',  soort: 'dimmer', argUit: 'ramenlowoff', niveaus: ['ramenlowon', 'ramenmedon', 'ramenhion'] },
  // R8-ACCESS (buitenlichten zuid en west) — v2.12: was ten onrechte S-OUTSIDE
  { id: 'terras',       naam: 'Terras',            photon: 'R8-ACCESS', tag: 'S' },
  { id: 'veldkant',     naam: 'Veldkant',          photon: 'R8-ACCESS', tag: 'W2' },
  { id: 'voordeur',     naam: 'Voordeur',          photon: 'R8-ACCESS', tag: 'W1' },
  // S-OUTSIDE (alleen zonlicht)
  { id: 'sun-auto',     naam: 'Sunlight auto',     photon: 'S-OUTSIDE', groep: 'sunlight',       arg: 'auto' },
  { id: 'sun-dag',      naam: 'Sunlight dag',      photon: 'S-OUTSIDE', groep: 'sunlight',       arg: 'day' },
  { id: 'sun-nacht',    naam: 'Sunlight nacht',    photon: 'S-OUTSIDE', groep: 'sunlight',       arg: 'night' },
  // S-HVAC
  { id: 'eco-schuur',   naam: 'ECO => SCHUUR',     photon: 'S-HVAC',    tag: 'sch', soort: 'schakelaar' },
  { id: 'eco-woning',   naam: 'ECO => WONING',     photon: 'S-HVAC',    tag: 'won', soort: 'schakelaar' },
  { id: 'hvac-mode',    naam: 'HVAC Home',         photon: 'S-HVAC',    argAan: 'home',   argUit: 'out',    soort: 'schakelaar' },
];

// Laatst gestuurde toestand per knop (alleen RAM; Photons melden niets terug)
// Dimmer: { aan, niveau }; andere knoppen: true/false
const knopStaat = {};

// Dimmer: niveau 1-100 → index van de stand, en het afgeronde niveau van die stand
function dimStand(k, niveau) {
  const n   = k.niveaus.length;
  const idx = Math.min(n - 1, Math.max(0, Math.ceil(niveau * n / 100) - 1));
  return { idx, niveau: Math.round((idx + 1) * 100 / n) };
}

// Kleur: hue 0-360 / sat 0-100 → index in k.kleuren (wit bij lage verzadiging, anders dichtste tint)
function kiesKleur(k, hue, sat) {
  if (sat < 25) return Math.max(0, k.kleuren.findIndex(c => c.hue === null));
  let best = -1, afstand = 999;
  k.kleuren.forEach((c, i) => {
    if (c.hue === null) return;
    const d = Math.min(Math.abs(hue - c.hue), 360 - Math.abs(hue - c.hue));
    if (d < afstand) { afstand = d; best = i; }
  });
  return best;
}

function knopToestand(k) {
  const t = { id: k.id, naam: k.naam, photon: k.photon, groep: k.groep || null,
             soort: k.soort || (k.groep ? 'schakelaar' : 'lamp') };
  if (k.niveaus) {
    const st = knopStaat[k.id] || { aan: false, niveau: 100 };
    return { ...t, aan: !!st.aan, niveau: st.niveau };
  }
  if (k.kleuren) {
    const st = knopStaat[k.id] || { aan: false, kleur: 0 };
    const c  = k.kleuren[st.kleur];
    return { ...t, aan: !!st.aan, hue: c.hue ?? 0, sat: c.hue === null ? 0 : 100 };
  }
  return { ...t, aan: !!knopStaat[k.id] };
}

app.get('/api/knoppen', (req, res) => {
  if (!isEigenNetwerk(req.socket.remoteAddress))
    return res.status(403).json({ error: 'Alleen vanaf eigen netwerk' });
  res.json(KNOPPEN.map(knopToestand));
});

app.post('/api/photon/:knop', async (req, res) => {
  if (!isEigenNetwerk(req.socket.remoteAddress))
    return res.status(403).json({ error: 'Alleen vanaf eigen netwerk' });

  const k = KNOPPEN.find(x => x.id === req.params.knop);
  if (!k) return res.status(404).json({ error: 'Onbekende knop', beschikbaar: KNOPPEN.map(x => x.id) });

  const aan = req.body ? req.body.aan : undefined;
  if (typeof aan !== 'boolean') return res.status(400).json({ error: 'Body {"aan":true} of {"aan":false} verwacht' });

  const leden = k.groep ? KNOPPEN.filter(x => x.groep === k.groep) : [k];

  // Stand uitzetten kan niet: kies een andere stand. Niets versturen.
  if (k.groep && !aan) return res.json({ ok: true, verstuurd: false, knoppen: leden.map(knopToestand) });

  // Dimmer (v2.7): gevraagd niveau → stand
  let dim = null;
  if (k.niveaus) {
    const vorig = knopStaat[k.id] || { aan: false, niveau: 100 };
    let niveau  = typeof req.body.niveau === 'number' ? Math.round(req.body.niveau) : vorig.niveau;
    niveau      = Math.max(1, Math.min(100, niveau || 1));
    if (!aan && !k.argUit) return res.json({ ok: true, verstuurd: false, knoppen: [knopToestand(k)] });
    dim = aan ? { aan: true, ...dimStand(k, niveau) } : { aan: false, niveau: vorig.niveau };
  }

  // Kleur (v2.8): gevraagde tint → kleur
  let kleur = null;
  if (k.kleuren) {
    const vorig = knopStaat[k.id] || { aan: false, kleur: 0 };
    const hue = req.body.hue, sat = req.body.sat;
    const idx = (typeof hue === 'number' || typeof sat === 'number')
      ? kiesKleur(k, ((Math.round(hue ?? 0) % 360) + 360) % 360, Math.round(sat ?? 100))
      : vorig.kleur;
    kleur = { aan, kleur: aan ? idx : vorig.kleur };
  }

  const token = (readJSON(PARTICLE_FILE) || {}).token;
  if (!token) {
    console.log('[KNOP] particle.json ontbreekt — commando geweigerd');
    return res.status(503).json({ error: 'Particle-token niet geconfigureerd (particle.json)' });
  }

  const arg = kleur    ? (kleur.aan ? k.kleuren[kleur.kleur].arg : k.argUit)
            : dim      ? (dim.aan ? k.niveaus[dim.idx] : k.argUit)
            : k.groep  ? k.arg
            : k.argAan ? (aan ? k.argAan : k.argUit)
            : k.tag + (aan ? 'on' : 'off');
  try {
    const r = await fetch(`https://api.particle.io/v1/devices/${PHOTON_STUUR[k.photon]}/manual`, {
      method:  'POST',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    'args=' + encodeURIComponent(arg),
      timeout: 8000,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error_description || d.error || `HTTP ${r.status}`);

    if (kleur)        knopStaat[k.id] = kleur;
    else if (dim)     knopStaat[k.id] = { aan: dim.aan, niveau: dim.niveau };
    else if (k.groep) leden.forEach(x => { knopStaat[x.id] = (x.id === k.id); });
    else              knopStaat[k.id] = aan;

    console.log(`[KNOP] ${k.naam} → ${k.photon} manual(${arg}) OK (return ${d.return_value})`);
    res.json({ ok: true, verstuurd: true, return_value: d.return_value, knoppen: leden.map(knopToestand) });
  } catch(e) {
    console.log(`[KNOP] ${k.naam} → ${k.photon} manual(${arg}) mislukt: ${e.message}`);
    res.status(502).json({ ok: false, error: 'Particle-commando mislukt', detail: e.message, knoppen: leden.map(knopToestand) });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// THERMOSTAATBERICHTEN (v2.17)  →  GET /api/tstat-brug, POST /api/tstat-brug/:photon
// ESP32-kamer (/json) → hier → Particle Cloud → Photon S-HVAC (eventDecoder)
// ═══════════════════════════════════════════════════════════════════════════════

const BRUG_FILE    = path.join(__dirname, 'tstat-brug.json');   // { "R1-BandB": true, ... }
const BRUG_KAMERS  = [                                          // photon = exacte naam in de S-HVAC-sketch
  { photon: 'R1-BandB', naam: 'Gastenkamer', room: 'room75', standaard: true },
  { photon: 'R2-BADK',  naam: 'Badkamer',    room: 'room76', standaard: false },
  { photon: 'R3-INKOM', naam: 'Inkom',       room: 'room77', standaard: false },
  { photon: 'R5-WASPL', naam: 'Wasplaats',   room: 'room79', standaard: false },
];
const BRUG_INTERVAL_MS = 60 * 1000;       // Photon: 63 s
const BRUG_STIL_MS     = 5 * 60 * 1000;   // zo lang geen antwoord van de kamer → "geen vraag" sturen
const brugStand = {};                     // per photon: { gezien, tekst, tekst2, ts, fout }
let   brugBezig = false;

function brugAan(k) {
  const v = (readJSON(BRUG_FILE) || {})[k.photon];
  return typeof v === 'boolean' ? v : k.standaard;
}

// Condensgevaar zoals de Photon: kamertemperatuur < dauwpunt + 2 °C (uit pas boven + 2,5 °C, tegen pendelen)
function brugCondens(j, was) {
  const t = [j.f, j.e, j.al || null].find(x => typeof x === 'number');
  if (t === undefined || typeof j.i !== 'number' || !(j.h > 0)) return false;   // geen temperatuur of vocht
  return t < j.i + (was ? 2.5 : 2.0);
}

async function brugStuur(k, vraag, condens) {
  const token = (readJSON(PARTICLE_FILE) || {}).token;
  if (!token) throw new Error('Particle-token ontbreekt (particle.json)');
  const teksten = [
    vraag   ? 'Tstat heat demand'           : 'No Tstat heat demand',
    condens ? 'Tout heat demand (Humidity)' : 'No Tout heat demand (Humidity)',
  ];
  for (const data of teksten) {
    const r = await fetch('https://api.particle.io/v1/devices/events', {
      method:  'POST',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/x-www-form-urlencoded' },
      body:    new URLSearchParams({ name: 'Status-HEAT:' + k.photon, data, private: 'true', ttl: '60' }).toString(),
      timeout: 8000,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || d.ok === false) throw new Error('Particle: ' + (d.error_description || d.error || `HTTP ${r.status}`));
  }
  const st = brugStand[k.photon];
  if (st.tekst !== teksten[0] || st.tekst2 !== teksten[1])
    console.log(`[TSTAT] ${k.photon}: ${teksten[0]} · ${teksten[1]}`);
  st.tekst = teksten[0]; st.tekst2 = teksten[1]; st.ts = Date.now();
}

async function brugKamer(k) {
  const st = brugStand[k.photon] = brugStand[k.photon] || { gezien: Date.now() };
  let j = null, fout = null;
  try {
    j = await (await fetch(CONTROLLERS[k.room] + '/json', { timeout: 4000 })).json();
    if (![0, 1].includes(j.b)) throw new Error('geen verwarmingsvraag in /json');
    st.gezien = Date.now();
  } catch(e) { j = null; fout = 'Kamer antwoordt niet: ' + e.message; }
  if (!brugAan(k)) return;                // intussen uitgezet
  try {
    if (j) { st.condens = brugCondens(j, st.condens); await brugStuur(k, j.b === 1, st.condens); }
    else if (Date.now() - st.gezien >= BRUG_STIL_MS) await brugStuur(k, false, false);
  } catch(e) { fout = e.message; }
  if (fout && fout !== st.fout) console.log(`[TSTAT] ${k.photon}: ${fout}`);
  st.fout = fout;
}

async function brugRonde() {
  if (brugBezig) return;
  brugBezig = true;
  try { for (const k of BRUG_KAMERS) if (brugAan(k)) await brugKamer(k); }
  catch(e) { console.log('[TSTAT] fout: ' + e.message); }
  finally { brugBezig = false; }
}
setInterval(brugRonde, BRUG_INTERVAL_MS);
setTimeout(brugRonde, 5000);

function brugToestand(k) {
  const st = brugStand[k.photon] || {};
  return { photon: k.photon, naam: k.naam, room: k.room, aan: brugAan(k),
           tekst: st.tekst || null, tekst2: st.tekst2 || null, ts: st.ts || null, fout: st.fout || null };
}

app.get('/api/tstat-brug', (req, res) => res.json(BRUG_KAMERS.map(brugToestand)));

app.post('/api/tstat-brug/:photon', async (req, res) => {
  const k = BRUG_KAMERS.find(x => x.photon === req.params.photon);
  if (!k) return res.status(404).json({ error: 'Onbekende kamer', beschikbaar: BRUG_KAMERS.map(x => x.photon) });
  if (typeof req.body.aan !== 'boolean') return res.status(400).json({ error: 'aan: true of false verplicht' });
  const was = brugAan(k);
  try { writeJSON(BRUG_FILE, { ...(readJSON(BRUG_FILE) || {}), [k.photon]: req.body.aan }); }
  catch(e) { return res.status(500).json({ error: 'Bewaren mislukt', detail: e.message }); }
  console.log(`[TSTAT] ${k.photon} ${req.body.aan ? 'AAN' : 'UIT'}`);
  const st = brugStand[k.photon] = brugStand[k.photon] || { gezien: Date.now() };
  if (req.body.aan) {
    if (!was) st.gezien = Date.now();
    await brugKamer(k);
  } else if (was) {                       // S-HVAC onthoudt het laatste bericht: kring niet aan laten staan
    try { await brugStuur(k, false, false); st.fout = null; } catch(e) { st.fout = e.message; }
  }
  res.json(brugToestand(k));
});

// ═══════════════════════════════════════════════════════════════════════════════
// MATRIX DATA  →  /api/matrix
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/matrix', async (req, res) => {
  const result = {};

  // ESP32 controllers parallel ophalen
  const esp32Keys = Object.entries(CONTROLLERS);
  await Promise.all(esp32Keys.map(async ([naam, url]) => {
    try {
      const r = await fetch(url + '/json', { timeout: 2000 });
      result[naam] = { ...(await r.json()), online: true };
    } catch {
      result[naam] = { online: false };
    }
  }));

  // Photons parallel ophalen
  await Promise.all(Object.entries(PHOTON_IDS).map(async ([naam, id]) => {
    try {
      const r    = await fetch(PHOTON_WORKER + id, { timeout: 4000 });
      const data = await r.json();
      result[naam] = { ...data, online: data.online === 1 || data['online'] === true };
    } catch {
      result[naam] = { online: false };
    }
  }));

  result._ts = Date.now();
  res.json(result);
});

// ═══════════════════════════════════════════════════════════════════════════════
// CAPABILITIES  →  /api/capabilities/:naam
// Haalt /capabilities op van controller, cachet in controller-configs.json
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/capabilities/:controller', async (req, res) => {
  const naam    = req.params.controller;
  const baseUrl = CONTROLLERS[naam];
  if (!baseUrl) return res.status(404).json({ error: 'Onbekende controller' });

  const force = req.query.refresh === '1';

  // Cache ophalen (6 uur geldig, tenzij force refresh)
  const cache = readJSON(CAPS_CACHE, {});
  if (!force && cache[naam] && (Date.now() - (cache[naam]._ts || 0)) < 6 * 3600000) {
    return res.json({ ...cache[naam], bron: 'cache' });
  }

  try {
    const r    = await fetch(baseUrl + '/capabilities', { timeout: 3000 });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    cache[naam] = { ...data, _ts: Date.now() };
    writeJSON(CAPS_CACHE, cache);
    res.json({ ...data, bron: 'live' });
  } catch(e) {
    // Geef cache terug als fallback, ook als verlopen
    if (cache[naam]) return res.json({ ...cache[naam], bron: 'cache_fallback' });
    res.status(503).json({ error: 'Capabilities niet beschikbaar', detail: e.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// ROOMS IN APPLE HOME (v2.9)  →  GET /api/rooms-apple
// Per room: naam, online, mov2, pixel-nicknames. Info 6 u in cache; laatst gekende
// waarden in room-info.json, zodat een room die offline is toch zijn tegels houdt.
// ═══════════════════════════════════════════════════════════════════════════════

const ROOM_INFO_MS = 6 * 3600000;
const roomInfoMem  = {};

async function roomInfo(naam) {
  const baseUrl = CONTROLLERS[naam];
  const mem = roomInfoMem[naam];
  if (mem && Date.now() - mem._ts < ROOM_INFO_MS) return mem;

  const bewaard = readJSON(ROOM_INFO, {});
  let info = bewaard[naam] || { mov2: true, pixels: [] };   // standaard zoals de room-sketch
  let gelukt = false;
  try {
    // MOV2: vinkje name="mov2" op /settings (tot de room-sketch het in /capabilities meldt)
    const html = await (await fetch(baseUrl + '/settings', { timeout: 3000 })).text();
    const m = html.match(/name="mov2"(\s*checked)?/);
    const caps = await (await fetch(baseUrl + '/capabilities', { timeout: 3000 })).json();
    info = {
      mov2:   m ? !!m[1] : (typeof caps.mov2 === 'boolean' ? caps.mov2 : info.mov2),
      pixels: Array.isArray(caps.pixels) ? caps.pixels : info.pixels,
    };
    if (typeof caps.mov2 === 'boolean') info.mov2 = caps.mov2;   // F6: /capabilities heeft voorrang
    bewaard[naam] = info;
    writeJSON(ROOM_INFO, bewaard);
    gelukt = true;
  } catch(e) {
    console.log(`[ROOMS] ${naam}: info niet gelezen (${e.message}) — laatst gekende waarden`);
  }
  // Gelukt → 6 u geldig; mislukt → na 1 min opnieuw proberen
  roomInfoMem[naam] = { ...info, _ts: gelukt ? Date.now() : Date.now() - ROOM_INFO_MS + 60000 };
  return roomInfoMem[naam];
}

app.get('/api/rooms-apple', async (req, res) => {
  if (!isEigenNetwerk(req.socket.remoteAddress))
    return res.status(403).json({ error: 'Alleen vanaf eigen netwerk' });
  const lijst = await Promise.all(ROOMS_APPLE.map(async r => {
    let online = false;
    try { online = (await fetch(CONTROLLERS[r.id] + '/json', { timeout: 2000 })).ok; } catch {}
    const info = await roomInfo(r.id);
    return { id: r.id, naam: r.naam, online, mov2: info.mov2, pixels: info.pixels, apart: !!r.apart };
  }));
  res.json(lijst);
});

// ═══════════════════════════════════════════════════════════════════════════════
// HVAC IN APPLE HOME (v2.10)  →  GET /api/hvac-apple
// Kringnamen uit /json_settings van de HVAC (alleen circuits[].name). 6 u in cache;
// laatst gekende namen in hvac-info.json, zodat een offline HVAC zijn namen houdt.
// ═══════════════════════════════════════════════════════════════════════════════

const HVAC_KRINGEN = 7;   // vaste relais op de MCP23017 (pin 0-6)
let hvacInfoMem = null;

async function hvacInfo() {
  if (hvacInfoMem && Date.now() - hvacInfoMem._ts < ROOM_INFO_MS) return hvacInfoMem;

  const standaard = Array.from({ length: HVAC_KRINGEN }, (_, i) => `Kring ${i + 1}`);
  let kringen = (readJSON(HVAC_INFO, {}).kringen) || standaard;
  let gelukt = false;
  try {
    const s = await (await fetch(CONTROLLERS[HVAC_APPLE.id] + '/json_settings', { timeout: 3000 })).json();
    if (Array.isArray(s.circuits)) {
      kringen = standaard.map((std, i) => {
        const n = s.circuits[i] && typeof s.circuits[i].name === 'string' ? s.circuits[i].name.trim() : '';
        return n || std;
      });
      writeJSON(HVAC_INFO, { kringen });   // bewust enkel de namen bewaren
      gelukt = true;
    }
  } catch(e) {
    console.log(`[HVAC] kringnamen niet gelezen (${e.message}) — laatst gekende namen`);
  }
  // Gelukt → 6 u geldig; mislukt → na 1 min opnieuw proberen
  hvacInfoMem = { kringen, _ts: gelukt ? Date.now() : Date.now() - ROOM_INFO_MS + 60000 };
  return hvacInfoMem;
}

app.get('/api/hvac-apple', async (req, res) => {
  if (!isEigenNetwerk(req.socket.remoteAddress))
    return res.status(403).json({ error: 'Alleen vanaf eigen netwerk' });
  let online = false;
  try { online = (await fetch(CONTROLLERS[HVAC_APPLE.id] + '/json', { timeout: 2000 })).ok; } catch {}
  const info = await hvacInfo();
  res.json({ id: HVAC_APPLE.id, naam: HVAC_APPLE.naam, online, kringen: info.kringen });
});

// ═══════════════════════════════════════════════════════════════════════════════
// BUITENLICHTEN IN APPLE HOME (v2.14)  →  GET /api/access-apple
// Vaste lijst van de 7 zones (zelfde namen als access.html en landing.h); welke controller
// welke zone heeft, volgt uit de l<zone>-keys van zijn /json.
// ═══════════════════════════════════════════════════════════════════════════════

const ACCESS_APPLE = { id: 'buiten', naam: 'Buitenlicht' };
const ACCESS_ZONES = [
  { code: 'D',  naam: 'Voordeur' },     { code: 'W4', naam: 'Veldkant' },   { code: 'S',  naam: 'Terras' },
  { code: 'W1', naam: 'Parking' },      { code: 'N1', naam: 'Puntgevel R' }, { code: 'N2', naam: 'Puntgevel L' },
  { code: 'E',  naam: 'Binnenplaats' },
];
function accessZones(j) {   // zonecodes uit /json (l<zone>, behalve lux en lb)
  return Object.keys(j || {}).filter(k => /^l[a-z0-9]{1,3}$/.test(k) && k !== 'lux' && k !== 'lb').map(k => k.slice(1).toUpperCase());
}

app.get('/api/access-apple', async (req, res) => {
  if (!isEigenNetwerk(req.socket.remoteAddress))
    return res.status(403).json({ error: 'Alleen vanaf eigen netwerk' });
  const ctrls = await Promise.all([1, 2, 3].map(async n => {
    try {
      const j = await (await fetch(CONTROLLERS['access' + n] + '/json', { timeout: 2000 })).json();
      return { n, online: true, au: j.au ? 1 : 0, zones: accessZones(j) };
    } catch { return { n, online: false, au: 0, zones: [] }; }
  }));
  res.json({ ...ACCESS_APPLE, zones: ACCESS_ZONES, ctrls });
});

// ═══════════════════════════════════════════════════════════════════════════════
// ECO IN APPLE HOME (v2.11)  →  GET /api/eco-apple
// Vaste definitie; eqMax laat de plugin de vulling in % berekenen.
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/eco-apple', async (req, res) => {
  if (!isEigenNetwerk(req.socket.remoteAddress))
    return res.status(403).json({ error: 'Alleen vanaf eigen netwerk' });
  let online = false;
  try { online = (await fetch(CONTROLLERS[ECO_APPLE.id] + '/json', { timeout: 2000 })).ok; } catch {}
  res.json({ id: ECO_APPLE.id, naam: ECO_APPLE.naam, online, eqMax: ECO_EQ_MAX_KWH });
});

// ═══════════════════════════════════════════════════════════════════════════════
// STUUR COMMANDO NAAR CONTROLLER  →  /set
// v2.1: ROOM controllers proxy (sw1/sw2/sw3 → GET endpoints)
// ═══════════════════════════════════════════════════════════════════════════════

app.post('/api/set/:controller', async (req, res) => {
  const naam    = req.params.controller;
  const baseUrl = CONTROLLERS[naam];
  if (!baseUrl) return res.status(404).json({ error: 'Onbekende controller' });
  
  const body = req.body;
  
  // ─── ROOM CONTROLLER PROXY (v2.1) ──────────────────────────────────────────
  // ROOM heeft geen /set POST endpoint, alleen GET endpoints:
  //   /toggle_mov?idx=N, /toggle_pixel?idx=N, /setcolor?r=R&g=G&b=B
  // Vertaal Matter switch types (sw1, sw2, sw3, r/g/b) naar deze endpoints
  
  if (naam.startsWith('room')) {
    try {
      const results = [];
      const get = async url => { const r = await fetch(url, { timeout: 3000 }); return r.ok; };

      // v2.9: toestand één keer lezen als een schakelaar gevraagd wordt
      let json = null;
      const leesJson = async () => {
        if (!json) json = await (await fetch(`${baseUrl}/json`, { timeout: 3000 })).json();
        return json;
      };
      const pixelOn   = async i => ((await leesJson()).t || '').replace('P=', '')[i] === '1';
      const pixelMode = async i => ((await leesJson()).u || '')[i] === '1';

      // SW1: pixel 0 — aan = manueel aan, uit = auto (zoals de Matter-tegel van de room)
      if (body.sw1 !== undefined) {
        const doel = !!Number(body.sw1);
        const nu   = await pixelMode(0);
        if (nu !== doel) results.push({ sw1: await get(`${baseUrl}/toggle_pixel_mode?idx=0`) });
        else             results.push({ sw1: true, ongewijzigd: true });
      }

      // SW2: pixel 1 — met MOV2 zoals SW1, zonder MOV2 gewoon aan/uit
      if (body.sw2 !== undefined) {
        const doel = !!Number(body.sw2);
        const mov2 = (await roomInfo(naam)).mov2;
        const nu   = mov2 ? await pixelMode(1) : await pixelOn(1);
        if (nu !== doel) results.push({ sw2: await get(`${baseUrl}/${mov2 ? 'toggle_pixel_mode' : 'toggle_pixel'}?idx=1`) });
        else             results.push({ sw2: true, ongewijzigd: true });
      }

      // SW3: Pixels 2+ (AAN/UIT, niet toggle)
      if (body.sw3 !== undefined) {
        const targetState = Number(body.sw3) === 1; // true = AAN, false = UIT
        const pixelStr = ((await leesJson()).t || '').replace('P=', '');
        let toggled = 0;
        // Toggle alleen pixels die niet in gewenste state zijn
        for (let i = 2; i < pixelStr.length; i++) {
          const currentState = pixelStr[i] === '1';
          if (currentState !== targetState) {
            await fetch(`${baseUrl}/toggle_pixel?idx=${i}`, { timeout: 3000 });
            toggled++;
          }
        }
        results.push({ sw3: true, pixels: pixelStr.length - 2, toggled });
      }

      // v2.15: lamp i aan/uit (Apple Home, aparte toestellen) — enkel tikken als de stand verschilt
      if (body.lamp !== undefined && body.aan !== undefined) {
        const i = Math.max(0, Math.min(29, Number(body.lamp) | 0));
        const doel = !!Number(body.aan);
        const lees = async () => {
          const j = await (await fetch(`${baseUrl}/json`, { timeout: 3000 })).json();
          return { t: String(j.t || '').replace('P=', '')[i] === '1', u: String(j.u || '')[i] === '1' };
        };
        let st = await lees(), tikken = 0;
        if (st.t !== doel) {
          await get(`${baseUrl}/toggle_pixel?idx=${i}`); tikken++;
          if (!doel) {
            await new Promise(r => setTimeout(r, 300));
            st = await lees();
            if (st.t && st.u) { await get(`${baseUrl}/toggle_pixel?idx=${i}`); tikken++; }   // bewegingslamp: terug automatisch
          }
        }
        results.push({ lamp: i, aan: doel, tikken });
      }

      // v2.9: pN = pixel N togglen (knoppen in index.html), zoals op de room zelf:
      //       pixel 0 (en pixel 1 met MOV2) wisselen manueel/auto, de andere aan/uit
      for (const key of Object.keys(body)) {
        const m = key.match(/^p(\d+)$/);
        if (!m) continue;
        const i = Number(m[1]);
        const modus = i === 0 || (i === 1 && (await roomInfo(naam)).mov2);
        results.push({ [key]: await get(`${baseUrl}/${modus ? 'toggle_pixel_mode' : 'toggle_pixel'}?idx=${i}`) });
      }

      // v2.9: setpoint (°C, 10–30 zoals de Matter-thermostaat van de room)
      if (body.setpoint !== undefined) {
        const sp = Math.max(10, Math.min(30, Math.round(Number(body.setpoint))));
        results.push({ setpoint: await get(`${baseUrl}/set_setpoint?setpoint=${sp}`), waarde: sp });
      }

      // v2.9: Thuis/Weg — "home" (plugin) of "hm" (index.html), 1 = Thuis, 0 = Weg
      const home = body.home !== undefined ? body.home : body.hm;
      if (home !== undefined) {
        const v = Number(home) ? 1 : 0;
        results.push({ home: await get(`${baseUrl}/set_home?v=${v}`), waarde: v });
      }

      // RGB Color (alle pixels)
      if (body.r !== undefined && body.g !== undefined && body.b !== undefined) {
        const url = `${baseUrl}/setcolor?r=${body.r}&g=${body.g}&b=${body.b}`;
        const resp = await fetch(url, { timeout: 3000 });
        results.push({ color: resp.ok, rgb: [body.r, body.g, body.b] });
      }

      return res.json({ ok: true, controller: naam, results });

    } catch(e) {
      return res.status(503).json({ error: 'ROOM commando mislukt', detail: e.message });
    }
  }
  
  // ─── HVAC PROXY (v2.10, §16.12) ────────────────────────────────────────────
  // De HVAC heeft geen /set POST endpoint, alleen GET endpoints.
  if (naam === 'hvac') {
    try {
      const results = [];
      const get = async url => { const r = await fetch(url, { timeout: 3000 }); return r.ok; };

      // Kringen k1..k7: 1 = override aan, 0 = override uit (10 min), "auto" = override opheffen
      for (let k = 1; k <= HVAC_KRINGEN; k++) {
        const v = body['k' + k];
        if (v === undefined) continue;
        const ep = v === 'auto' ? 'circuit_override_cancel'
                 : Number(v)     ? 'circuit_override_on'
                 :                 'circuit_override_off';
        results.push({ ['k' + k]: await get(`${baseUrl}/${ep}?circuit=${k - 1}`), actie: ep });
      }

      // Ventilatie 0-100 %: > 0 = minimum (3 u), 0 = terug naar automatisch
      if (body.vent !== undefined) {
        const pct = Math.max(0, Math.min(100, Math.round(Number(body.vent) || 0)));
        results.push({ vent: await get(`${baseUrl}/set_vent?vent=${pct}`), waarde: pct });
      }

      // ECO-pompen: 1 = 60 s geforceerd aan, 0 = terug naar automatisch
      for (const pomp of ['sch', 'won']) {
        if (body[pomp] === undefined) continue;
        const ep = Number(body[pomp]) ? `pump_${pomp}_on` : `pump_${pomp}_cancel`;
        results.push({ [pomp]: await get(`${baseUrl}/${ep}`), actie: ep });
      }

      if (!results.length) return res.status(400).json({ error: 'Geen geldig HVAC-commando', verwacht: 'k1..k7, vent, sch, won' });
      return res.json({ ok: true, controller: naam, results });

    } catch(e) {
      return res.status(503).json({ error: 'HVAC commando mislukt', detail: e.message });
    }
  }

  // ─── ECO PROXY (v2.11, §16.13) ─────────────────────────────────────────────
  // De ECO heeft geen /set POST endpoint, alleen GET endpoints.
  if (naam === 'eco') {
    try {
      if (body.pomp === undefined)
        return res.status(400).json({ error: 'Geen geldig ECO-commando', verwacht: 'pomp' });
      const ep = Number(body.pomp) ? 'pump_override_on' : 'pump_override_cancel';
      const r  = await fetch(`${baseUrl}/${ep}`, { timeout: 3000 });
      return res.json({ ok: true, controller: naam, results: [{ pomp: r.ok, actie: ep }] });
    } catch(e) {
      return res.status(503).json({ error: 'ECO commando mislukt', detail: e.message });
    }
  }

  // ─── ACCESS-CONTROLLERS (v2.13) ────────────────────────────────────────────
  // {z: zonecode, v: 1 (manueel aan) | 0 (uit, terug naar AUTO), b: 0-100 (optioneel)}
  if (naam.startsWith('access')) {
    // v2.16: {auto:1} → alle zones van deze controller terug naar AUTO (ACCESS ≥ v0.3.10)
    if (req.body && parseInt(req.body.auto) === 1) {
      try {
        const r = await fetch(`${baseUrl}/set_zone?auto=1`, { timeout: 3000 });
        return res.status(r.ok ? 200 : r.status).json({ ok: r.ok });
      } catch(e) {
        return res.status(503).json({ error: 'ACCESS commando mislukt', detail: e.message });
      }
    }
    const { z, v, b } = req.body || {};
    const vv = parseInt(v);
    if (typeof z !== 'string' || !/^[A-Za-z0-9]{1,3}$/.test(z) || (vv !== 0 && vv !== 1))
      return res.status(400).json({ error: 'Verwacht {z: zonecode, v: 1|0, b: 0-100}' });
    let url = `${baseUrl}/set_zone?z=${encodeURIComponent(z)}&v=${vv}`;
    const bb = parseInt(b);
    if (vv === 1 && !isNaN(bb)) url += `&b=${Math.max(0, Math.min(100, bb))}`;
    try {
      const r = await fetch(url, { timeout: 3000 });
      return res.status(r.ok ? 200 : r.status).json({ ok: r.ok });
    } catch(e) {
      return res.status(503).json({ error: 'ACCESS commando mislukt', detail: e.message });
    }
  }

  // ─── ANDERE CONTROLLERS (origineel gedrag) ─────────────────────────────────
  // Controllers met een eigen /set POST endpoint (HVAC, ECO en ROOM hebben hierboven een eigen tak)
  try {
    const r = await fetch(baseUrl + '/set', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(req.body),
      timeout: 3000,
    });
    res.json(await r.json());
  } catch(e) {
    res.status(503).json({ error: 'Commando mislukt', detail: e.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// STATUS ALLE CONTROLLERS
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/status', async (req, res) => {
  const resultaten = {};
  await Promise.all(Object.entries(CONTROLLERS).map(async ([naam, url]) => {
    // Sla dubbele aliases over (room1 = room)
    if (naam === 'room1' || naam === 'room') return;
    try {
      const r = await fetch(url + '/json', { timeout: 2000 });
      const d = await r.json();
      resultaten[naam] = { online: true, ip: url.replace('http://',''), ts: Date.now(), ...d };
    } catch {
      resultaten[naam] = { online: false, ip: url.replace('http://',''), ts: Date.now() };
    }
  }));
  res.json(resultaten);
});

// ═══════════════════════════════════════════════════════════════════════════════
// SCENES — lezen / schrijven / uitvoeren
// ═══════════════════════════════════════════════════════════════════════════════

// Alle scenes ophalen
app.get('/api/scenes', (req, res) => {
  res.json(readJSON(SCENES_FILE, []));
});

// Scene toevoegen of bijwerken (op basis van naam)
app.post('/api/scenes', (req, res) => {
  try {
    const scenes = readJSON(SCENES_FILE, []);
    const nieuw  = req.body;
    if (!nieuw.naam) return res.status(400).json({ error: 'naam verplicht' });

    const idx = scenes.findIndex(s => s.naam === nieuw.naam);
    if (idx >= 0) scenes[idx] = nieuw;
    else          scenes.push(nieuw);

    writeJSON(SCENES_FILE, scenes);
    res.json({ ok: true, scenes });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Scene verwijderen
app.delete('/api/scenes/:naam', (req, res) => {
  try {
    const scenes  = readJSON(SCENES_FILE, []);
    const gefilterd = scenes.filter(s => s.naam !== req.params.naam);
    writeJSON(SCENES_FILE, gefilterd);
    res.json({ ok: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Scene uitvoeren
app.post('/api/scenes/:naam/run', async (req, res) => {
  const scenes = readJSON(SCENES_FILE, []);
  const scene  = scenes.find(s => s.naam === req.params.naam);
  if (!scene) return res.status(404).json({ error: 'Scene niet gevonden' });

  const resultaten = [];
  for (const actie of (scene.acties || [])) {
    const baseUrl = CONTROLLERS[actie.controller];
    if (!baseUrl) {
      resultaten.push({ controller: actie.controller, ok: false, error: 'Onbekende controller' });
      continue;
    }
    try {
      const body = { [actie.key]: actie.waarde };
      const r    = await fetch(baseUrl + '/set', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
        timeout: 3000,
      });
      resultaten.push({ controller: actie.controller, key: actie.key, ok: r.ok });
    } catch(e) {
      resultaten.push({ controller: actie.controller, key: actie.key, ok: false, error: e.message });
    }
  }

  // Scene-uitvoering loggen
  scene.laatste_uitvoering = new Date().toISOString();
  const idx = scenes.findIndex(s => s.naam === scene.naam);
  if (idx >= 0) { scenes[idx] = scene; writeJSON(SCENES_FILE, scenes); }

  const succes = resultaten.filter(r => r.ok).length;
  res.json({ ok: succes > 0, scene: scene.naam, acties: resultaten.length, succes });
});

// ═══════════════════════════════════════════════════════════════════════════════
// CONTROLLERS OVERZICHT (voor portal navigatie)
// ═══════════════════════════════════════════════════════════════════════════════

app.get('/api/controllers', (req, res) => {
  const lijst = Object.entries(CONTROLLERS)
    .filter(([naam]) => naam !== 'room1')  // geen aliases
    .map(([naam, url]) => ({ naam, ip: url.replace('http://','') }));
  res.json(lijst);
});

// ═══════════════════════════════════════════════════════════════════════════════
// START
// ═══════════════════════════════════════════════════════════════════════════════

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✓ Zarlar Portal v2.17 draait op http://192.168.0.50:${PORT}`);
  console.log(`  Knoppen:     ${KNOPPEN.length} op ${Object.keys(PHOTON_STUUR).length} Photons — token ${fs.existsSync(PARTICLE_FILE) ? 'aanwezig' : 'ONTBREEKT (particle.json)'}`);
  console.log(`  Controllers: ${Object.keys(CONTROLLERS).filter(k=>k!=='room1').join(', ')}`);
  console.log(`  Settings:    ${SETTINGS_FILE}`);
  console.log(`  Scenes:      ${SCENES_FILE}`);
  console.log(`  Caps cache:  ${CAPS_CACHE}`);
});
