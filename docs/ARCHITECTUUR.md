# Architectuur van het Zarlar-systeem

*Bijgewerkt 17 november 2026 — Filip Delannoy (FiDel)*

Dit document legt uit hoe het geheel in elkaar zit: welke toestellen er zijn, hoe ze met elkaar praten en welke afspraken overal gelden. Details per controller (pinnen, `/json`-keys, versies) staan in het [Master-document](Zarlar_Master_Overnamedocument.md) en in de README van elke repo.

---

## 1. Het idee

- **Elke ruimte of installatie heeft een eigen klein computertje** (een ESP32-C6). Dat meet, regelt en heeft een eigen webpagina. Valt er één uit, dan werkt de rest gewoon verder.
- **Elke controller publiceert zijn toestand op één adres: `/json`.** Alles wat meer wil weten, vraagt het daar op. De controllers sturen zelf niets naar buiten.
- **Twee centrale toestellen halen die gegevens op:** het **Dashboard** (een ESP32 met een lichtgevende statusmatrix, die ook naar Google Sheets logt) en de **Raspberry Pi** (het portaal met de uitgebreide webpagina's en de koppeling met Apple Home).

### Waarom het zo gebouwd is

| Keuze | Waarom dat goed is |
|---|---|
| **Alleen laagspanning (24, 12 en 5 V DC)** in de verlichting en de controllers | Veilig bij aanraking, geschikt voor een gastenkamer. 230 V blijft binnen gekeurde toestellen |
| **Lokaal, zonder cloud** (ESP32's + RPi in huis) | Geen afhankelijkheid van een fabrikant die zijn dienst stopzet (zoals de Aqara-hub en, op termijn, de Particle Cloud) |
| **Eén standaard per soort controller** (één ROOM-sketch, [ROOM-standaard](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/ROOM_STANDAARD.md)) | Eén sketch onderhouden in plaats van een variant per kamer, zoals in de Photon-tijd |
| **Gespreid:** elke kamer of installatie regelt zichzelf | Valt één controller, het netwerk of de RPi uit, dan blijven de andere werken |
| **Faalveilig:** gewone schakelaars blijven werken zonder domotica (bv. die van Maarten in de gastenkamer, parallel over de Powerpixel) | Licht werkt ook als een controller of de wifi uitvalt |
| **Bediening via Apple Home en Google Home** (Matter-bridge op de RPi), geen eigen app | Vertrouwde apps voor iedereen in huis; niets eigens te onderhouden op de telefoon |
| **Brandveilige montage:** elektronica op Trespa, stroomverdeling op aluminium, zekeringen per kast (in de gastenkamer één per kring) | Onbrandbare of brandvertragende dragers, beperkte stroom per kring |
| **Alles gedocumenteerd in de repo's** (README, standaarden, overdracht per repo) | Iemand anders, of een AI, kan verder zonder dat alles in één hoofd zit. Zie ook het [plan voor de overnamedocumentatie](OVERNAME_PLAN.md) |

## 2. De drie lagen

```mermaid
flowchart LR
  subgraph L1["Laag 1 — controllers (ESP32-C6)"]
    HVAC["HVAC<br/>.70"]
    ECO["ECO-boiler<br/>.71"]
    SENRG["Smart Energy<br/>.73"]
    ROOM["ROOMs<br/>.75–.81"]
    PH["Photon-rooms<br/>(oud, via Cloudflare Worker)"]
  end
  subgraph L2["Laag 2 — Dashboard (ESP32-C6, .60)"]
    DASH["Statusmatrix 16×16<br/>logging"]
  end
  subgraph L3["Laag 3 — Raspberry Pi (.50)"]
    RPI["Portaal server.js<br/>Apple Home-bridge<br/>energiebeslissingen"]
  end
  HVAC & ECO & SENRG & ROOM & PH -- "/json" --> DASH
  HVAC & ECO & SENRG & ROOM -- "/json" --> RPI
  DASH -- "elke 5 min" --> GS[("Google Sheets")]
  RPI --> HOME["Apple Home<br/>(woning Zarlardinge)"]
  RPI --> TS["Tailscale<br/>(van overal)"]
  RPI -- "laadopdrachten" --> SENRG
```

| Laag | Wat | Doet |
|---|---|---|
| **1. Controllers** | ESP32-C6 op het Zarlar shield, één per installatie of kamer | Meten, lokaal regelen (ook zonder netwerk), `/json` publiceren, opdrachten uitvoeren via eigen adressen |
| **2. Dashboard** | ESP32-C6 met een matrix van 16×16 leds | Pollt alle controllers, toont hun toestand in kleur, **logt naar Google Sheets** |
| **3. Raspberry Pi** | Node.js-server op poort 3000 | Rijke webpagina's, **enige koppeling met Apple Home** (Matter-bridge), energiebeslissingen (tarieven, laden), bereikbaar van overal via Tailscale |

## 3. De toestellen

| Controller | Adres | Wat hij doet | Repo |
|---|---|---|---|
| Dashboard | 192.168.0.60 | Statusmatrix, logging naar Google Sheets | `Zarlardinge-Home-Automation` |
| Raspberry Pi | 192.168.0.50:3000 | Portaal, Apple Home, energie | `Zarlardinge-Home-Automation` (`zarlar-rpi/`) |
| HVAC | 192.168.0.70 | Verwarmingskringen, ventilatie, warmte-uitwisseling met de ECO-boiler | `ESP32C6_HVAC` |
| ECO-boiler | 192.168.0.71 | Pomp van de zonnecollector, warmte-inhoud van de boiler | `ESP32C6_ECO-boiler` |
| Smart Energy | 192.168.0.73 | Zonne-opbrengst, net, EPEX-prijzen, Tesla-laden | `ESP32C6_Smart-Energy` |
| ROOM | 192.168.0.75–81 | Per kamer: temperatuur, vocht, CO2, beweging, licht, verwarmingsvraag, verlichting | `ESP32C6_ROOMS` |
| ACCESS1–3 | 192.168.0.82–84 (gepland) | Buitenverlichting per zone; ACCESS2/3 voor de gastenkamer (noord, oost). Horen samen | `ESP32C6_ACCESS` |
| Tesla-proxy | 192.168.0.134 | BLE-verbinding met de Tesla, aangestuurd via Smart Energy | `ESP32C6_Smart-Energy` |
| S-OUTSIDE | 192.168.0.72 (gereserveerd) | Alleen een idee: buitenmetingen centraliseren | — |
| Photon-rooms | via de Particle Cloud | De oude kamercontrollers, tot ze vervangen zijn | `PHOTON_ROOMS` |

Alle controllers hebben een **vast IP-adres** in het thuisnetwerk.

## 4. Hoe de gegevens stromen

1. **Een controller meet** (bv. de ROOM leest elke paar seconden zijn temperatuursensoren) en **regelt lokaal** (bv. verwarmingsvraag aan of uit). Daar is geen netwerk voor nodig.
2. **Hij zet zijn toestand klaar op `/json`**: een kort JSON-bericht met korte sleutels (`a`, `b`, `c`…) om geheugen te sparen.
3. **Het Dashboard haalt alle `/json` op**, kleurt de matrix en stuurt **elke 5 minuten** een rij per controller naar een **Google Apps Script**, dat ze in een Google Sheet schrijft (één Sheet per type controller).
4. **De Raspberry Pi haalt dezelfde `/json` op** voor zijn webpagina's en voor **Apple Home**. Een knop in Apple Home wordt een opdracht van de RPi naar de controller (bv. `/set_home` op een ROOM).
5. **Van buitenhuis** werkt alles via **Tailscale** naar de RPi. De browser praat nooit rechtstreeks met een controller, altijd via `/api/` op de RPi.

**Waarom de controllers zelf niets naar Google sturen:** een HTTPS-verbinding vraagt veel geheugen. Op de ESP32 mislukte dat geregeld en gaf het herstarts. Sinds oktober 2026 is het een vaste regel: alleen het Dashboard logt.

**Waarom Matter niet meer op de ESP32's zit:** Matter kostte ±60 KB geheugen per controller, waardoor ze tegen de grens zaten. Sinds november 2026 doet alleen de RPi Matter (als bridge). Het grootste vrije geheugenblok steeg daardoor van ±30 KB naar ±240–250 KB.

## 5. Gemeenschappelijke hardware

- **Controller:** ESP32-C6-DevKitM-1 (32 pinnen, 16 MB flash), overal hetzelfde board.
- **Zarlar shield:** de draagprint met voeding (5 V via een zekering), connectoren en beveiliging. Belangrijkste connectoren:

| Connector | Waarvoor |
|---|---|
| RoomSense (RJ45) | Sensorbox in de kamer: DS18B20, DHT22, PIR, LDR. Elke zone met een controller heeft er een |
| Option (RJ45) | Extra's: tweede PIR, thermostaatcontact, vrije pinnen |
| T-bus | DS18B20-temperatuursensoren (één draad voor meerdere sensoren) |
| Pixel-line | Adresseerbare leds en Powerpixels (zie hieronder) |
| I2C | Sensoren zoals de SCD41 (CO2) |
| SPI, relais, PWM | Specifiek voor HVAC en ECO |

- **Powerpixel:** eigen ontwerp. Wordt aangestuurd zoals een gewone adresseerbare led, maar schakelt via MOSFET's zware verlichting of RGB-strips.
- **Gouden regel:** een ESP32-pin krijgt nooit meer dan **3,3 V**.
- **Kamers:** wat er in elke room zit (en wat bewust niet), staat in de [ROOM-standaard](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/ROOM_STANDAARD.md).

### 230 V in de schuur (stand 25/12/2026)

Afgelezen op foto's en bevestigd door Filip, behalve waar "te bevestigen" staat. Net: **3×230 V zonder nulleider**.

**Hoofdkast (kelder, aan de keldertrap)**

- Hoofddifferentieel: Schneider FREEDIF DIF440030, 40 A, 30 mA, type A, 4-polig. Op een net zonder nulleider werkt de testknop alleen als de juiste klemmen aangesloten zijn ([uitleg van Schneider](https://www.se.com/be/fr/faqs/FAQ000185274)).
- Voeding: kabel van 5 × 10 mm² uit de verdeelkast van de woning, via een tussenteller.
- Daarachter 13 automaten. De nummers komen van het eendraadschema van 2018 (kast E = hoofdkast, F = toilet inkom, G = verdieping):

| Kring | Automaat | Voedt |
|---|---|---|
| E1 | C20 | zitplaats, audio en video |
| E2 | C20 | keuken, waterverwarmer |
| E3 | C20 | keuken, ovens, frigo's en wifi |
| E4 | C20 | keuken, werkblad |
| E5 | C20 | eetplaats en zitplaats, muur |
| E6 | C20 | keuken, vaatwasser en drinkwater |
| E7 | C20 | keuken, kookeiland |
| E8 | C20 "ZLVS" | de drie voedingen van 5, 12 en 24 V, elk op een eigen stopcontact |
| E9 | C20 "HVAC" | HVAC, vloerverwarming en de boiler in de kelder |
| E10 | C20 | kelder, stopcontacten |
| E11 | C25, 3-polig | fornuis |
| E12 | C32, 3-polig | onderverdeelkast 1 (toilet inkom), kabel 5 × 6 mm² |
| E13 | C25, 3-polig | onderverdeelkast 2 (verdieping), kabel 5 × 6 mm² |

- **⚠️ In dezelfde kelderruimte** zitten volgens het plan ook twee kringen van de woning (B2.1, weerstand van de boiler van de woning, en A17.1, volgens de tekening de warmtepomp). Die blijven onder spanning als de hoofdschakelaar van de schuur uit staat.

**Onderverdeelkast 1 (toilet inkom)**

- C25, 3-polig: laadpaal.
- C20, 2-polig, telkens één kring: Gastenkamer, e-bikes en poort, inkom, werkblad, wasmachine 1, wasmachine 2.

**Onderverdeelkast 2 (verdieping)**

- Automaat C40, 3-polig, met een eigen differentieel (40 A, 30 mA, type A).
- C20 slaapkamer, dampkap keuken en dakraam (Fakro) boven de inkom; badkamer en pompen (waarde te bevestigen); C20 eco-boiler met kWh-teller (Eltako WSZ12D-32A).
- **"DOUCHE":** was bedoeld voor een doorstromer die er niet komt. Deze automaat wordt weggenomen.

**Eco-boiler, weerstand van 2 kW:** schakelt met zijn eigen thermostaat. De twee SSR's boven onderverdeelkast 2 zijn nooit in gebruik genomen: er is geen 230 V op aangesloten. Ze worden weggenomen. De controller S-ECO stuurt alleen de zonnepomp.

**Laadpaal:** Tesla Wall Connector Gen 3. Aansluiting, instelling en vermogen staan in [Tesla/README](https://github.com/FidelDworp/ESP32C6_Smart-Energy/blob/main/Tesla/README.md#de-laadpaal).

**Nog te bevestigen:** de dikte van de kabels naar de laadpaal en achter de C20 "ZLVS", en van de draad naar het dakraam. Vaste verlichting op 230 V is er niet, enkel staande lampen in slimme stopcontacten.

### DC-verdeling in de schuur (5 V, 12 V, 24 V)

- **Kelder:** drie metalen voedingskastjes (5 V, 12 V, 24 V), gevoed via één kring van 230 V met een **automaat C20 ("ZLVS")** in de hoofdkast aan de keldertrap (geen 16 A, zoals hier vroeger stond). **Eerst daar afzetten** vóór je een kastje opent.
- **Voedingen op voorraad (typeplaatjes gelezen 28/12/2026, nog niet getest):**
  - 2× **TDK-Lambda LS100-24** (24 V, 4,5 A): merk met datasheet en veiligheidsnormen (EN 60950-1 / 62368-1), klasse I (aarding verplicht). Eerste keuze voor 24 V. Niet parallel zetten: kringen verdelen.
  - **Häfele Loox 833.74.913** (12 V, 5 A, SELV, klasse II, GS-keurmerk): enkel voor een kleine, aparte ledkring.
  - **SMPS-240-A020** (12 V, 20 A) en **JC-100-5** (5 V, 20 A): merkloos, CE-teken zonder vermelde norm. Enkel als tijdelijke noodreserve.
  - **S-120-24** (24 V, 5 A): idem, en overbodig naast de Lambda's.
  - **S-300-5** (5 V, 60 A): niet gebruiken in huis; veel te sterk voor kabels zonder eigen zekering.
  - Spanningskeuze 110/220 V aan de zijkant nakijken vóór gebruik (niet nodig bij Lambda en Loox).
- **Eventuele vervanging van de 12V- en 5V-voeding (advies 28/12/2026, nog niets besteld):** pas na het lezen van de typeplaatjes in de kelder en het meten van de stromen. Kandidaten met datasheet, EN 62368-1 en netfiltering (EN 61000-3-2), zonder ventilator: **Mean Well HRP-200-12** (12 V, 16,7 A) en **HRP-150-5** (5 V, 26 A). TDK-Lambda LS200-12 kan ook, maar heeft een ventilator; LS100-5 levert maar 16 A. Mean Well LRS-200-12 niet nemen: volgens een verdeler niet conform EN 61000-3-2 voor de EU. Bij een voeding die meer levert dan de oude: eerst nagaan of de dikke kabels een zekering nodig hebben.
- **Stijgleidingen:** per spanning een dubbele leiding van **6 mm²** (te bevestigen: het kunnen ook bundels van 2,5 mm² zijn) van de kelder naar de **DC-hoofdzekeringkast in de badkamer** erboven.
- **Verdeelkast badkamer (nagekeken 27/12/2026):** links komen 5, 12 en 24 V uit de kelder toe, in het midden de zekeringen (**15 A** op 5 V, **20 A** op 12 V, **10 A** op 24 V), rechts vertrekken de leidingen naar de kamers. Ernaast twee zekeringblokjes: **zitplaats** (5 V en 12 V, elk 10 A) en **badkamer** (spots 24 V, 3 drivers van 700 mA, ±1,8 A: zekering 3 A, geplaatst 27/12; terras 24 V 2 A, drivers van 300 mA; zolder + bed + audio 12 V 3 A, controller BADK 5 V 3 A).
- **Gemeten 27/12/2026:** verdeelkast 4,79 / 11,71 / 23,7 V; controllers badkamer 4,64 V, eetplaats 4,57 V, keuken 4,63 V (lampen uit) en 4,34 V (lampen aan).
- **Beslist 28/12/2026, nog uit te voeren: 5 V per kast.** Elke kast krijgt een regelbaar printje met XL4015 (ingang 8–36 V, zonder koeling ±3 A) dat uit de 24 V of 12 V van die kast ongeveer 5,05 V maakt voor de controllers, met de bestaande 5V-zekering (2 A) erachter. De stroombegrenzing van het printje werkt niet juist met een gemeenschappelijke min: helemaal open zetten, de zekering beveiligt. De 5 V uit de kelder dient dan enkel nog voor de pixelstrips. De twee mogen nooit samen op één klem. **Keuken en wasplaats/ACCESS:** beide printjes krijgen 12 V van de rail in de keukenkast, elk via een eigen zekering van 2 A, omdat ze op 24 V warmer worden. Ze hangen sinds 29/12/2026 samen in de keukenkast (nog niet aangesloten, [foto](fotos/album/kast_keuken_omvormertjes.jpg)); naar de kast wasplaats gaat enkel de +5 V, met een gemeenschappelijke min. Valt de 12 V uit, dan vallen deze drie controllers samen uit. Dit vervangt het plan van 27/12 met één centrale omvormer in de verdeelkast.
- **Vanuit de badkamer** vertrekken de drie kabeltrossen in twee richtingen:
  1. langs de **zuidmuur naar de westmuur**, tot in de **noordwesthoek van de gastenkamer** (ACCESS2);
  2. **onder de badkamervloer naar de oostmuur**, tot **boven de buitendeur van de gastenkamer** (kast met de gastenkamer-room en ACCESS3).
- **⚠️ Kleuren:** de 6 mm²-leidingen zijn restkabel van de zonnepaneleninstallatie: **zwart = + (5, 12 of 24 V)** en **groen-geel = − (min, GND)**, **niet de aarding**. Niet conform de AREI (groen-geel is enkel voor de aarding), maar de leidingen zitten vast in het gebouw. **Afspraak:** bij elke kast de zichtbare stukken vervangen door **rood (+) en zwart (−)** via een lusterklem; elk overblijvend groen-geel uiteinde krijgt een label **"DC − (min), GEEN aarding"**. **Nooit** zo'n groen-gele ader losmaken of als aarding gebruiken.
- **Deursloten:** twee Athom-modules met 2 relais, los van ACCESS. Voordeur: relais 1 = voordeur, relais 2 vrij. Achterdeur: relais 1 = achterdeur, relais 2 = bovendeur (gastenkamer). Deurcontacten: nog niet geplaatst, enkel datakabels. De ACCESS-kabel in de kast wasplaats/ACCESS blijft als reserve; de I2C-expander met lintkabel, nooit in gebruik, is weggenomen (28/12/2026).
- **Waar de kasten zitten:** de meeste room-controllers zitten in een kast zoals die van de gastenkamer, op de muur rond de schuur, achter de beplanking. Bereikbaar door enkele planken los te schroeven en de eiken planken weg te nemen. Zolang alles stabiel werkt, is dat zelden nodig: bijna alles gebeurt via het netwerk (OTA, `/settings`, configbestand).
- **Per kast:** eigen zekeringen. In de gastenkamer één per lichtkring; in de keuken 2 × 2 A (5 V) en 2 × 5 A (12 V), telkens in plus en min. Details en schema van de gastenkamerkast: [BANDB](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/BANDB.md). Tekeningen en foto's van de verdeling volgen.

## 6. Gemeenschappelijke software

| Onderwerp | Afspraak |
|---|---|
| Ontwikkelomgeving | Arduino IDE, board "ESP32C6 Dev Module", Flash 16 MB |
| Partitietabel | `partitions.csv` naast elke sketch: twee app-delen van 6 MB, zodat OTA kan |
| Eerste keer flashen | Via USB |
| Daarna (OTA) | *Sketch → Export Compiled Binary*, enkel `<sketch>.ino.bin` uploaden op `http://<ip>/update` |
| Webpagina's | Elke controller heeft een eigen webserver. JavaScript staat in een `.h`-bestand (de IDE beschadigt JavaScript in een `.ino`) |
| `/json` | Korte sleutels, nieuwe sleutels altijd achteraan, nooit hernoemen zonder afspraak |
| Instellingen | Bewaard in NVS (het geheugen dat een herstart overleeft), aan te passen via `/settings` |
| Versies | Versiekop en changelog bovenaan elke sketch; één stap per versie; na elke flash 48 uur testen (geheugen en herstarts in de Sheet) |
| Google Sheets | Apps Script per type controller; bijwerken via "Implementaties beheren → nieuwe versie" (nooit een nieuwe implementatie, dan verandert de URL) |

## 7. Waar staat wat?

| Repo | Inhoud |
|---|---|
| [`Zarlardinge-Home-Automation`](https://github.com/FidelDworp/Zarlardinge-Home-Automation) | Dit overzicht, het Master-document, het Dashboard, het RPi-portaal |
| [`ESP32C6_ROOMS`](https://github.com/FidelDworp/ESP32C6_ROOMS) | ROOM-sketch en ROOM-standaard |
| [`ESP32C6_HVAC`](https://github.com/FidelDworp/ESP32C6_HVAC) | HVAC-controller |
| [`ESP32C6_ECO-boiler`](https://github.com/FidelDworp/ESP32C6_ECO-boiler) | ECO-boiler-controller |
| [`ESP32C6_Smart-Energy`](https://github.com/FidelDworp/ESP32C6_Smart-Energy) | Smart Energy-controller en Tesla-sturing |
| [`PHOTON_ROOMS`](https://github.com/FidelDworp/PHOTON_ROOMS) | Oude Photon-sketches (nog in gebruik) |
| [`HVAC_WONING`](https://github.com/FidelDworp/HVAC_WONING) | Ventilatie in de woning van Maarten |
| [`VAKANTIEHUIZEN`](https://github.com/FidelDworp/VAKANTIEHUIZEN) | Vakantiehuizen Sjalay (Recht) en Ysermonde (Nieuwpoort) |
| [`ESP32C6_Experiments`](https://github.com/FidelDworp/ESP32C6_Experiments) | Testsketches |

Elke controller-repo heeft dezelfde indeling: `README.md` in de root, een sketchmap met dezelfde naam als het `.ino`-bestand (met `partitions.csv`), `bin/` (laatste `.bin` voor OTA), `GoogleScript/`, `docs/` (alle andere documenten, ook de overdracht voor een nieuw gesprek met Claude) en `old/`.

## 8. Waar het naartoe gaat

- **Photons vervangen:** elke kamer krijgt een ESP32-C6 met dezelfde ROOM-sketch (eerst de gastenkamer).
- **HVAC in productie** nemen, zodat de Photon S-HVAC kan verdwijnen.
- **ACCESS-controllers** voor de buitenverlichting (ook extra controllers bij de gastenkamer).
- **mDNS** (`<naam>.local`) op alle controllers, en een statuspagina op de RPi.
- Uitwerking: Master-document §17 (optimalisatieplan) en de README van elke repo.
