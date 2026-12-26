# Overdracht — Zarlar (overkoepelend)

*Stand 23 november 2026 — Filip Delannoy (FiDel), Zarlardinge (BE)*

Dit document start een **nieuw gesprek met Claude** over het Zarlar-systeem als geheel: Dashboard, RPi-portaal, Apple Home-bridge, afspraken tussen de repo's. Elke controller-repo heeft daarnaast een eigen overdracht in `docs/` (zie §3). Wie het systeem wil leren kennen, begint bij [`README.md`](../README.md) en [`ARCHITECTUUR.md`](ARCHITECTUUR.md).

---

## 1. Werkwijze (geldt voor alle repo's)

- **Nederlands.** ESP32-C6 in de **Arduino IDE** (HVAC_WONING: klassieke ESP32).
- **Nooit een sketch of script maken zonder akkoord vooraf (GO).** Eerst een kort plan, dan code. **Eén stap per keer**, met feedback ertussen.
- **Eén stap per versie**, met **versiekop + changelog** in elke sketch, daarna een **48 u-test** (Sheet: geheugen en herstarts).
- **Alles via OTA**: updates en diagnose zonder seriële kabel.
- **`/json`-keys en bedieningsadressen niet wijzigen** zonder uitdrukkelijk akkoord: Dashboard, Portal, RPi-bridge en Google Sheets hangen ervan af.
- **Bij twijfel over IP's, namen of verschillen tussen documenten: eerst met FiDel bespreken.**
- **Terminal-commando's:** als FiDel iets op de Mac of de RPi moet uitvoeren, geeft Claude het commando kant-en-klaar om te plakken: in een codeblok, met erbij waar het moet (Terminal van de Mac; de RPi via `ssh` vanaf de Mac) en wat je ongeveer te zien krijgt. FiDel plakt de uitvoer terug als controle.
- **Docs bijwerken bij elke stap:** README, overdracht, en waar nodig het Master-document en het Portal Plan. Beknopt, geen achterhaalde info.

### GitHub

- **De repo's zijn de enige bron.** De claude.ai-projecten bevatten enkel een verwijsdocument naar de repo's en hun overdracht (project "HVAC control": `claude/START.md`, 14/12). **Werk in één gesprek tegelijk per repo**: twee gesprekken in dezelfde repo kunnen botsen.
- Claude koppelt de repo's van FidelDworp met **schrijfrechten** (`add_repo`, access `push`) en werkt docs, sketches en mappen **rechtstreeks** bij: één commit per stap, vóór het pushen `fetch` + `rebase` (FiDel commit soms zelf tussendoor).
- **Indeling van elke repo:** `README.md` in de root; **alle andere documenten in `docs/`**; sketchmap `<SketchNaam>/` (ino + `.h` + `partitions.csv`); `GoogleScript/`; `bin/` (laatste gecompileerde `.bin`); `old/`.
- **Overdracht per repo:** `docs/<NAAM>_OVERDRACHT.md`, bijgewerkt door Claude.
- **Na GO:** sketch in de repo → in de sessie compileren (§5) → `.bin` in `bin/` (vorige versie weg) → FiDel uploadt via `http://<ip>/update`.
- **Flashen: standaard twee Terminal-commando's (FiDel 26/12).** Bij elke nieuwe versie geeft Claude ze ingevuld en klaar om te plakken: (1) de `.bin` van GitHub downloaden, met `ls -l` en de exacte bestandsgrootte die eruit moet komen; (2) flashen met het IP van die controller. Daarna de teststappen.
  ```
  curl -L -o ~/Downloads/<naam>.bin https://raw.githubusercontent.com/FidelDworp/<REPO>/main/bin/<bestand>.ino.bin
  ls -l ~/Downloads/<naam>.bin
  ```
  ```
  curl -H "Expect:" --max-time 300 -F "update=@$HOME/Downloads/<naam>.bin" http://<ip>/update
  ```
- **Niet mogelijk voor Claude:** repo-beschrijving ("About") en andere instellingen, GitHub-releases, nieuwe repo's aanmaken. Dat doet FiDel.

### Lessen ESP32-C6 (11/11, uit ROOM v3.4.x — gelden voor alle sketches)

1. **Geen Adafruit-DHT-bibliotheek meer.** Die zet de interrupts uit en wacht per flank tot "160 000 lussen", zonder te stoppen bij een fout. Hapert de DHT22, dan staan de interrupts seconden uit; de C6 heeft één kern → **interrupt-watchdog-herstart** (bewezen op room80 10/11: "laatste stap: DHT22 lezen"; zelfde patroon bij ROOM v3.2 en de Sjalay). Gebruik de eigen uitlezing `dhtRead22()` uit ROOM v3.4.4 (max. 100 µs per flank, stoppen bij de eerste fout, interrupts hooguit ±5 ms uit). Dit voorkomt de herstarts; een vastgelopen sensor komt er niet door terug (daarvoor blijft een power cycle nodig).
2. **IO12/IO13 zijn de USB-datalijnen (D−/D+)** van de C6. Wie ze gebruikt (shield: IO13 = I2C SDA): compileren met **USB CDC On Boot = Disabled** en bij het opstarten de USB-functie uitschakelen (`releaseUsbPins()` uit ROOM v3.4.2). Serieel en flashen dan via de devkit-poort **"UART"**.
3. **NVS (20 KB) vol door oude Matter-resten** (`CHIP_KVS`, `esp_matter_kvs`, `chip-*`, `nimble_bond`): instellingen en diagnose worden dan stilletjes niet meer bewaard. NVS houdt altijd één pagina (126 vakjes) leeg, dus "134 vrij" kan al vol zijn. ROOM v3.4.5 toont NVS per naamruimte en heeft een knop om ongebruikte naamruimtes te wissen; neem dat over in sketches die vroeger Matter draaiden.
4. **Types (struct) bovenaan de sketch** zetten, vóór de eerste functie: de automatische prototypes van de Arduino IDE komen daar.

### Lessen stroompanne (23/11 — gelden voor alle sketches)

Na een stroompanne start de ESP32 in ±1 s, de router pas na 1–3 min. HVAC, ECO, Dashboard en S-ENERGY gingen daardoor **voorgoed** in AP-modus (geen polling, geen verwarmingssturing via de rooms, geen Sheets) tot een manuele reset. Regels sindsdien:

1. **Met opgeslagen SSID nooit definitief naar AP.** Eén poging van 20 s bij boot, daarna `wifiWatchdog()` in `loop()`: nieuwe poging elke 30 s; na **3 min** fallback-AP in **AP_STA** (STA blijft elke 60 s proberen); verbonden → AP en DNS uit, NTP/mDNS opnieuw; na **10 min** zonder netwerk én zonder iemand op de AP → `ESP.restart()`. Zuivere AP-modus alleen zonder SSID. Lokale functies (pompen, PIR, verlichting, thermostaatpinnen) blijven altijd werken.
2. **Nooit `delay()` of `ESP.restart()` in een AsyncWebServer-callback** (AsyncTCP-taak): de herstart na OTA/reboot/opslaan bleef dan uit. Callback zet `scheduleReboot()`, `loop()` herstart. OTA controleert `Update.begin/write/end` en toont de foutmelding.
3. **Versie op één plek** (`#define …_VERSION`), zichtbaar in de koptekst van de webpagina's, op de OTA-pagina en waar mogelijk in `/json` (`ver`).
4. **AP-namen (hardcoded):** `Zarlar-Setup` (Dashboard), `HVAC-Setup`, `ECO-Setup`, `ENERGY-Setup`, `ROOM-<naam>`, `ACCESS-<naam>`. Tesla-proxy (firmware 0Bu, v1.5.4): `tesla-key-esp32-setup`, herstelt zichzelf.
5. **Herstart na stroompanne:** eerst router/wifi stabiel, dan de DC-voedingen (kelder); Photons in listening mode (blauw knipperend) moeten opnieuw ingesteld worden.

### Lessen december (ACCESS, Apple Home, Sheets — gelden voor alle repo's)

1. **Vast IP → DNS = router + 8.8.8.8**, elke minuut nakijken (`WiFi.config(ip, gw, mask, gw, 8.8.8.8)` + `checkStaticDns()`; ROOM v3.13, ACCESS v0.3.6). Zonder dat faalt HTTPS naar Google (ACCESS: HTTP −1 na 12 s).
2. **Klok zonder SNTP** (crash met HTTP op core 3.3.12, Vakantiehuizen): tijd uit de `Date`-header van `http://www.google.com/generate_204` (ACCESS v0.3.8, met zonsopgang/-ondergang voor Zarlardinge).
3. **Zelf loggen naar Google Sheets** (zie §4): webapp-toegang **"Iedereen"**. Met "Alleen ikzelf" krijgt de controller óók 302 (aanmeldpagina) en meldt hij "OK", maar er komt geen rij. Het bewegingsvenster = het loginterval.
4. **Apple Home: aparte toestellen met eigen naam** (plugin v0.9.1, gastenkamer v0.10) wanneer onderdelen een naam nodig hebben: Apple toont de labels van onderdelen van een samengesteld toestel niet (Portal Plan, lessen F4). **Namen moeten uniek zijn in de hele bridge:** Matterbridge weigert stil een tweede toestel met een bestaande naam (Gastenkamer "Leeslampjes" botste met de Photon-knop "Leeslampjes", 9/12 → hernoemd naar "Mansardelampjes"). De bridge leest namen enkel bij het opstarten: na een naamwijziging Matterbridge herstarten. Ziet Apple Home een nieuw toestel niet: in de Woning-app de **voorkeurshub** even wisselen (bv. naar de Apple TV in de zitplaats) en terugzetten (HomePod "geel bolleke"); dan haalt Apple alles opnieuw op (FiDel 10/12). To-do (na GO): bridge v0.10.1 vult een dubbele naam vanzelf aan met de kamer, bv. "Leeslampjes (B&B)".
5. **Zwevende ingang** (sensor nog niet aangesloten) = valse beweging en lampen die blijven branden: zone zonder sensor uitschakelbaar maken met interne pull-down (ACCESS v0.3.9 "PIR: nee").
6. **Eenheden in `/json` gelijk over alle controllers** (heap in KB, zoals ROOM); bij een nieuwe sketch nakijken.
7. **DC-stijgleidingen: zwart = +, groen-geel = − (min), niet de aarding** (restkabel zonnepanelen, 6 mm²). Bij elke kast zichtbare stukken rood/zwart maken en groen-geel labelen "DC − (min), GEEN aarding". Verdeling en afspraak: [ARCHITECTUUR §5](ARCHITECTUUR.md#dc-verdeling-in-de-schuur-5-v-12-v-24-v).

### Documentatie voor Maarten (afspraak 19/12/2026)

- **Eén document voor Maarten:** het Claude Doc [SCHuur: hoe ze slim werkt](https://claude.ai/artifact/N2LbdR1Zkx2U8VWciCiRHu) is de **originele versie**. [`UITLEG_VOOR_MAARTEN.md`](UITLEG_VOOR_MAARTEN.md) is er een markdown-kopie van.
- **Na elke wijziging in het doc** de kopie bijwerken: het doc exporteren naar markdown, de beeldplaatshouders vervangen door echte links (schakelaartjes in `docs/fotos/`, gastenkamer-foto's uit `ESP32C6_ROOMS/docs/fotos/`) en pushen. Nooit alleen de kopie aanpassen.
- Technische documenten (voor FiDel en AI) blijven in hun eigen repo.

## 2. Het systeem in het kort

**Eén netwerk** achter de Telenet-router: woning en schuur zien elkaar rechtstreeks. Geen DHCP-reservering mogelijk: vaste IP's staan in de controller zelf. Bereik **.50–.84 is voor de schuur**.

| Controller | Adres | Repo | Versie (23/11) |
|---|---|---|---|
| RPi (portaal + Matter-bridge) | 192.168.0.50:3000 | deze repo, `ESP32_Zarlar/zarlar-rpi/` | server.js v2.16 (buitenlichten ACCESS1–3 en gastenkamer in Apple Home, 9/12), matterbridge-zarlar v0.10 |
| Dashboard (matrix 16×16, logging) | 192.168.0.60 | deze repo, `ESP32_Zarlar/ESP32_C6_Zarlar_Dashboard_Matrix/` | v6.6 (wifi-herstel) |
| HVAC | 192.168.0.70 | `ESP32C6_HVAC` | v2.2 (wifi-herstel, versie zichtbaar, OTA-herstart) |
| ECO-boiler | 192.168.0.71 | `ESP32C6_ECO-boiler` | v2.1 (idem) |
| S-OUTSIDE | .72 (gereserveerd) | — | alleen een idee |
| Smart Energy | 192.168.0.73 · `smart-energy.local` | `ESP32C6_Smart-Energy` | v1.31 (idem + AP `ENERGY-Setup`) |
| ROOM (Gastenkamer … Zitplaats) | .75–.81 (room80 = Eetplaats) | `ESP32C6_ROOMS` | v3.6.2 |
| ACCESS1/2/3 | .82/.83/.84 | `ESP32C6_ACCESS` | v0.3.2 (wifi-herstel); Photon R8-ACCESS nog actief |
| Photon-rooms | Particle Cloud + Cloudflare Worker | `PHOTON_ROOMS` | nog in productie, behalve de gastenkamer |

**Dashboard-matrix:** rij 0 HVAC · 1 ECO · 2 S-ENERGY · 3 ACCESS (W·Z·N·O) · 4 scheiding · 5–11 rooms · 12–15 leeg.

**Kernregels:** controllers posten zelf niets (alleen het Dashboard logt, elke 5 min) · geen Matter op de ESP32's (alleen de RPi is bridge naar Apple Home, woning "Zarlardinge") · van buitenhuis via Tailscale naar de RPi.

**Sheets:** R-ROOMS Log `1UiaexdpgpL3XjPWHNdMEbJ18_H9yp1w_VN8VBdVCpY0` · S-ECO `1nn_GBmLhS9zZhp5On_3r-LRLonetSjnHCuHZiNOc4Q0` · S-HVAC `1LL7swNRIVl2qfREHxAU7nCq9fH9zTUxa37s0IduHTXY` · ACCESS (ACCESS1–3, loggen zelf sinds v0.3.5) `1Yj3PyC-pSa7QXXIoZ4t436vczCC3Wo2fEtxHjJFttSw`. Lezen via de Google Sheets-koppeling (`get_values`); uptime staat met punten als duizendtal-scheiding.

## 3. Repo's en hun overdracht

| Repo | Overdracht |
|---|---|
| `Zarlardinge-Home-Automation` | dit document |
| `ESP32C6_ROOMS` | `docs/ROOMS_OVERDRACHT.md` |
| `ESP32C6_HVAC` | `docs/HVAC_OVERDRACHT.md` |
| `ESP32C6_ECO-boiler` | `docs/ECO_OVERDRACHT.md` |
| `ESP32C6_Smart-Energy` | `docs/ENERGY_OVERDRACHT.md` |
| `ESP32C6_ACCESS` | `docs/ACCESS_OVERDRACHT.md` · standaard: `docs/ACCESS_STANDAARD.md` |
| `VAKANTIEHUIZEN` (vroeger `SJALAY-YSERMONDE`) | `docs/OVERDRACHT.md` |
| `HVAC_WONING` | `docs/HVAC_WONING_OVERDRACHT.md` |
| `PHOTON_ROOMS` | `docs/PHOTON_OVERDRACHT.md` |
| `ESP32C6_Experiments` | `docs/EXPERIMENTS_OVERDRACHT.md` |

## 4. Open punten (deze repo)

- **Apple Home: elk element een apart toestel (FiDel 9/12).** Elke lamp, sensor of schakelaar van een room of systeem verschijnt als **apart toestel met eigen naam**, niet als onderdeel van één samengesteld toestel (Apple toont de namen van onderdelen niet). Gedaan: buitenlichten (bridge v0.9.1), gastenkamer (bridge v0.10, `apart: true` in `ROOMS_APPLE`). De bridge staat in de umbrella-repo (`matterbridge-zarlar`). **Nog om te zetten:** Eetplaats (room80: `apart: true` in `ROOMS_APPLE`), HVAC en ECO-boiler (nu samengestelde toestellen). Na het omzetten de toestellen één keer opnieuw aan een kamer toewijzen in Apple Home. Elke nieuwe room of controller meteen apart.
- **Eve Energy-stopcontacten (4×) via de RPi (FiDel 26/12, onderzocht, nog niets gebouwd).** Doel: de vier Eve Energy (model **20EBO8301**, firmware 2.1.3, HomeKit over Thread) lokaal bedienen vanuit de RPi en de rooms (zoals de Edimax in ROOM v3.26), Apple Home blijft werken, later ook Google (Maarten).
  - **Zoals ze nu zijn (HomeKit) kan het niet:** een HomeKit-toestel aanvaardt één beheerder (Apple Home); een tweede (Home Assistant e.d.) vraagt ze uit Apple Home te halen.
  - **Via Matter wel:** 20EBO8301 is Matter-gecertificeerd (CSA, firmware 3.2.1+). Bijwerken in de Eve-app (HomePod mini/Apple TV als hub). **Eenrichting:** niet terug naar HomeKit; de stekker opnieuw toevoegen in Apple Home (automatisaties opnieuw instellen). Bijwerken lukt soms pas na enkele pogingen, dicht bij een hub.
  - **Gekozen oplossing (eenvoudigst):** de RPi wordt **tweede beheerder** (Matter multi-admin: Apple Home → "koppelingsmodus aanzetten" → code). Controller = **matter.js** in Node, in of naast `server.js` (geen Home Assistant, geen extra Docker; Node ≥ 20 nodig). De Apple-hubs blijven Thread-border-router: de RPi heeft enkel de IPv6-route naar het Thread-netwerk nodig (`accept_ra = 2`, `accept_ra_rt_info_max_plen = 64` op de netwerkkaart, blijvend in `/etc/sysctl.d/`). API in `server.js`, bv. `/api/eve/<naam>/aan|uit|status`; een ROOM stuurt er een http-opdracht naartoe (ROOM: derde soort stopcontact naast Shelly en Edimax). Later Google: rechtstreeks als derde beheerder.
  - **Nog na te gaan:** vermogen en kWh uitlezen via Matter (Eve) met matter.js.
  - **Stappen (telkens na GO):** (1) inventaris RPi (IPv6-routes `fd…/64` van de Apple-hubs, `accept_ra`, Node-versie); (2) **één** stekker naar Matter, terug in Apple Home, testen; (3) RPi als tweede beheerder + testscript aan/uit en verbruik; (4) `/api/eve/...` in `server.js`, andere drie stekkers, koppeling vanuit een ROOM.
  - **Eenvoudigste alternatief:** Eve vervangen door een Shelly Plug (Wi-Fi, lokale http): werkt meteen met ROOM v3.26, zonder RPi-controller.
- **Overnamedocumentatie (17/11):** plan v0.1 in [`OVERNAME_PLAN.md`](OVERNAME_PLAN.md), wacht op de antwoorden van FiDel (§6). Eerste stap: inventaris van de technische kasten, daarna de noodkaart van de gastenkamerkast als proef met Maarten.
- **Logging: elke controller post zelf naar zijn Google Sheet (FiDel 4/12).** Keert de keuze van maart 2026 om (alles via het Dashboard). Waarom: het Dashboard toont dan alleen nog de matrix; het bewegingsvenster valt samen met het loginterval. **Patroon:** Vakantiehuizen en ACCESS v0.3.5+ (`gas_url` + loginterval in `/settings`, standaard 10 min). **Stand 9/12:** Vakantiehuizen en ACCESS loggen zelf; R-EETPL, S-HVAC en S-ECO nog via het Dashboard (om de 5 min); S-ENERGY: Sheets-URL in het Dashboard nakijken. **Volgorde:** ROOM → HVAC → S-ENERGY → ECO, elk in zijn eigen gesprek, telkens met heapmeting (HTTPS ±40–50 kB tijdens de post). **Dashboard:** per controller stoppen met posten zodra die zelf logt (anders dubbele rijen): Sheets-URL van die controller leegmaken in `/settings`; voor de ROOMs is er één gezamenlijke URL (`room_script_url`), dus alle ROOMs tegelijk omschakelen of het Dashboard aanpassen. Als alles zelf logt: Sheets-code uit het Dashboard (eigen versie).
- **Dashboard v6.4:** 48 u-test (heap) en rij 3 (buitenverlichting) in de praktijk bekijken.
- **Dashboard:** HOME/UIT-tegel via de RPi (`/home_json`, `/set_home_global`), nieuwe matrixlegende.
- **Master-document:** §4–§8 bijwerken na de 48 u-tests (o.a. Dashboard v6.1–v6.4, ROOM v3.3).
- **Master §17 Optimalisatieplan:** opruimversies + mDNS op alle controllers, statuspagina op de RPi, ROOM-uitrol.
- **Particle-token** staat leesbaar in `ESP32_Zarlar/worker-status.js` (publieke repo): bewust zo gelaten, de Photons verdwijnen.

## 5. Praktisch

Uitleg voor iedereen over deployen (ESP32 en RPi): [`DEPLOY.md`](DEPLOY.md).


- **Compileren (FiDel):** board ESP32C6 Dev Module, **Flash 16 MB**, Partition Custom (`partitions.csv` in de sketchmap), USB CDC On Boot Enabled. JavaScript altijd in een `.h`-bestand.
- **OTA:** enkel `<sketch>.ino.bin` uploaden via `http://<ip>/update` (ook het Dashboard, sinds v6.1). De partitietabel kan niet via OTA veranderen.
- **Versies in de IDE van FiDel (vast, 23/11):** core esp32 **3.3.12** · Async TCP **3.5.0** · ESP Async WebServer **3.12.1** · ArduinoJson **7.4.3** · Adafruit NeoPixel **1.15.5**. Core 4.0.0 (nieuwe hoofdversie) is **nog niet getest**: niet updaten zonder testmoment, ook geen bibliotheek-updates.
- **Claude-builds gebruiken exact die versies** (bibliotheken met `git clone --depth 1 --branch <tag>`: `v3.5.0`, `v3.12.1`, `v7.4.3`, `1.15.5`), nooit de nieuwste. Op 23/11 startte een ACCESS-build met AsyncTCP 3.6.1 + WebServer 3.13.0 na OTA niet op, terwijl dezelfde `.ino` uit de IDE wel werkte. Andere bibliotheken (DHT, MCP23017, MAX31865, OneWireNg …) eerst op de versie van de IDE zetten (FiDel: tabel "Using library … at version …" onderaan de uitvoer). **Een `.bin` voor OTA alleen als hij met deze versies gebouwd is**; anders levert Claude de `.ino` en bouwt FiDel zelf.
- **Compileren in de Claude-sessie** (werkt sinds 7/11): `arduino-cli` 1.3.1 (GitHub-release); index `package_esp32_index.json` van de GitHub-release `espressif/arduino-esp32` 3.3.12, ingekort tot `esp-rv32`, `esp-x32`, `esptool_py`, `esp32c6-libs`, `esp32-libs` en als `file://`-index gebruikt (espressif.github.io en downloads.arduino.cc zijn niet bereikbaar); `builtin`-index met de al geïnstalleerde `serial-discovery`/`mdns-discovery` (van hun GitHub-releases) zodat arduino-cli niet naar downloads.arduino.cc gaat (6/12); bibliotheken via `git clone` (ESP32Async/ESPAsyncWebServer + AsyncTCP, bblanchon/ArduinoJson, adafruit DHT + Adafruit_Sensor + NeoPixel + MCP23017 + BusIO + MAX31865, pstolarz/OneWireNg). arduino-cli herkent universal-ctags niet: `runtime.tools.ctags.path` naar een lege `ctags` en de prototypes zelf genereren met universal-ctags in een tijdelijke kopie van de sketch (nooit in de repo). FQBN ESP32-C6: `esp32:esp32:esp32c6:FlashSize=16M,PartitionScheme=custom,CDCOnBoot=cdc` (ROOM sinds v3.4.2: `CDCOnBoot=default`, zie lessen hierboven); klassieke ESP32: `esp32:esp32:esp32`. **Altijd `--output-dir` buiten de repo** (bv. `/tmp/build_<naam>`): arduino-cli maakt anders een map `build/` (±55 MB) in de sketchmap, die per vergissing mee gecommit werd (Sjalay 9–11/11, ACCESS 11/11). Elke repo krijgt een `.gitignore` met `build/`, `*.elf`, `*.map`.
- **RPi:** `ssh -t fidel@192.168.0.50 'bash ~/update.sh'` zet portaal, webpagina's én Apple Home-plugin gelijk met GitHub (v2, 7/11). Eigen bestanden vanaf de Mac: `bash ~/deploy.sh "omschrijving"` (v3: alleen gekende bestanden uit `~/Downloads`). Details: [`DEPLOY.md`](DEPLOY.md). **Gezondheid** van RPi en alle controllers (enkel lezen): `bash ~/repo/ESP32_Zarlar/zarlar-rpi/health.sh` op de RPi (ook via Termius onderweg).
- **Google Apps Script:** eerste keer webapp met toegang **"Iedereen"** (§1, lessen december). Updates: "Implementaties beheren → potlood → nieuwe versie", nooit "nieuwe implementatie" (nieuwe URL). Na kolomwijzigingen `setupHeaders()` (of menu → Installeren / herstellen) één keer uitvoeren.
