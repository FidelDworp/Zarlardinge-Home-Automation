# Netwerkbeheer voor beginners

*Voor Maarten, van FiDel — 29 november 2026*

Een korte cursus over de netwerken van onze drie plekken: **Zarlardinge** (thuis), **de Sjalay** (Recht) en **Ysermonde** (Nieuwpoort). Wat de woorden betekenen, hoe elk netwerk in elkaar zit, welke toestellen een vast adres hebben, en wat je doet als iets onbereikbaar is.

---

## 1. De basis in tien woorden

| Woord | Wat het is | Vergelijking |
|---|---|---|
| **Router** (of modem) | Het kastje dat het internet binnenbrengt en het Wi-Fi maakt. Het verdeelt de adressen in huis. | De postbode van de straat |
| **IP-adres** | Het adres van een toestel in het netwerk, bv. `192.168.0.71`. Elk toestel heeft er één. | Het huisnummer |
| **Netwerk (subnet)** | Alle adressen met dezelfde eerste drie getallen, bv. `192.168.0.x`. Toestellen in hetzelfde netwerk zien elkaar rechtstreeks. | De straat |
| **DHCP** | De router geeft een toestel **automatisch** een vrij adres. Dat adres kan na een tijd veranderen. | De postbode kiest een huisnummer voor je |
| **Vast IP** | Je stelt **in het toestel zelf** altijd hetzelfde adres in. | Je eigen, vast huisnummer |
| **DNS** | Zoekt bij een naam (`google.com`) het adres. Meestal doet de router dat; als reserve gebruiken onze controllers ook `8.8.8.8` (Google). | Het telefoonboek |
| **mDNS (`.local`)** | Een toestel vinden op zijn naam in het eigen netwerk, bv. `http://eetplaats.local/`. Werkt ook als het adres verandert. | Roepen in de straat: "Eetplaats?" |
| **Poort** | Een "deur" op een toestel. Webpagina's gebruiken meestal poort 80. | De bel naast de voordeur |
| **Port forwarding** | De router laat bezoekers van het internet door een bepaalde poort naar één toestel binnen. | Een sleutel van de voordeur voor één kamer |
| **Tailscale** | Een privé-tunnel: met de app op je gsm of laptop zie je onze netwerken alsof je er bent, van overal. | Een geheime gang tussen de huizen |

**Setup-netwerk:** heeft een controller nog geen Wi-Fi (nieuw bord) of vindt hij de router niet, dan maakt hij zijn eigen Wi-Fi, bv. "ROOM-Eetplaats", "Vakantiehuis-Setup" of "HVAC-Setup". Daarmee verbinden en `http://192.168.4.1/` openen om de Wi-Fi in te vullen.

---

## 2. Onze drie netwerken

| | **Zarlardinge** (thuis) | **Sjalay** (Recht) | **Ysermonde** (Nieuwpoort) |
|---|---|---|---|
| Internet | Telenet (kabel) | 4G (Telenet ONE data-sim) | Telenet (kabel) |
| Router | Telenet-modem **CH8568LG**, kastje inkomhal | TP-Link Archer MR600 | Telenet-modem |
| Netwerk | **`192.168.0.x`** | **`192.168.50.x`** | nu `192.168.0.x` → wordt **`192.168.20.x`** |
| Adres router | `192.168.0.1` | `192.168.50.1` | `192.168.20.1` (na de wijziging) |
| Automatische adressen (DHCP) | hoog, ±.200 en hoger | `.100–.199` | hoog, ±.200 en hoger |
| Vaste adressen | **.50–.84** voor de schuur | **.2–.99** | **onder .100** |
| Van buitenaf | **Tailscale** (via de RPi) | **Tailscale** (via de Pi in de Sjalay) | **port forwarding** met login (geen Pi) |
| Instellingen van de router | Mijn Telenet / Telenet-app | webpagina `http://192.168.50.1/` | **Mijn Telenet** → Je thuisnetwerk → Modem → Geavanceerde instellingen |

**Belangrijk:** elk huis heeft een **eigen netwerk** (`0`, `50`, `20`). Tailscale stuurt alles voor `192.168.0.x` naar thuis. Zou Ysermonde óók `192.168.0.x` gebruiken, dan weet je gsm daar niet of je het huisje of thuis bedoelt, en kom je niet aan de thuistoestellen. Dat was zo tot nu toe; daarom krijgt Ysermonde `20.x`.

### 2.1 Zarlardinge (thuis)

```
 Internet ── Telenet-modem (192.168.0.1) ── Wi-Fi woning + schuur
                     │
     ┌───────────────┼──────────────────────────────┐
  RPi .50        Dashboard .60      controllers .70–.84      jullie gsm's, laptops, tv
  (portaal,      (statusmatrix,     (HVAC, ECO, Energy,      (DHCP: automatisch)
  Apple Home,    logging)           rooms, ACCESS)
  Tailscale)
```

- **De Telenet-modem:** type **CH8568LG** (DOCSIS 3.1, met wifi), MAC-adres `34:2C:C4:ED:E1:52`, in het kastje in jouw inkomhal. Instellingen alleen via Mijn Telenet of de Telenet-app.
- **Eén netwerk** voor woning en schuur: alle toestellen zien elkaar rechtstreeks.
- **Vaste adressen (in de controller zelf ingesteld):** .50 RPi · .60 Dashboard · .70 HVAC · .71 ECO · .72 (gereserveerd) · .73 Smart Energy · .75 B&B · .76 Badkamer · .77 Inkom · .78 Keuken · .79 Wasplaats · .80 Eetplaats · .81 Zitplaats · .82–.84 ACCESS1–3. Volledige lijst: [UITLEG_VOOR_MAARTEN.md](UITLEG_VOOR_MAARTEN.md).
- **Niet vast (DHCP):** gsm's, laptops, tv, de Tesla-proxy (vind hem op naam: `tesla-key-esp32.local`), en je eigen toestellen.
- **Afspraak:** gebruik **nooit** een adres tussen .50 en .84 voor iets anders. Wil je zelf een toestel met een vast adres, spreek eerst een nummer af (onder .100).

### 2.2 Sjalay (Recht)

```
 Internet (4G) ── Archer MR600 (192.168.50.1) ── Wi-Fi "sjalayke"
                     │
     ┌───────────────┼───────────────────┐
  Pi .2           controller .10      Shelly-stopcontacten .11–.14
  (Tailscale)     (verwarming, boiler,  (lampen)
                  lampen, sensoren)
```

- Huurders en gasten krijgen automatisch een adres (.100–.199).
- De Pi zorgt dat het hele Sjalay-netwerk via Tailscale bereikbaar is. De controller: `http://192.168.50.10/` (ook van thuis, via Tailscale).

### 2.3 Ysermonde (Nieuwpoort)

```
 Internet ── Telenet-modem (192.168.20.1) ── Wi-Fi van het huisje
                     │
     ┌───────────────┼────────────────────┬────────────────────┐
  controller .10   Proliphix .30        HomeWizard-dongle     tv-box, gsm's
  (energie, later  (oude thermostaat)   (meterkast, DHCP)     (DHCP)
  verwarming)
```

- **Vaste adressen:** controller `192.168.20.10` (ingesteld in `/settings`), Proliphix-thermostaat `192.168.20.30` (ingesteld in zijn eigen menu "Network Settings").
- **De HomeWizard-dongle kan geen vast adres krijgen** (geen veld in de app, en de Telenet-modem kan geen adres reserveren). Hij krijgt een adres via DHCP; dat adres staat in de controller (`/settings` → HomeWizard P1 IP) en moet aangepast worden als het ooit verandert.
- **Van buitenaf:** port forwarding op de modem. De Proliphix gebruikt al poort **8081**; de controller krijgt een andere poort (bv. 8080), en **altijd met login**.

---

## 3. Vast IP of DHCP?

| Kies **vast IP** als… | Kies **DHCP** als… |
|---|---|
| andere toestellen het toestel **moeten vinden** (Dashboard, RPi, Apple Home, port forwarding) | niemand het toestel hoeft te vinden (gsm, laptop, tv) |
| het een controller, thermostaat of server is | het toestel geen vast adres **kan** krijgen (HomeWizard-dongle) |
| er een port forwarding naar wijst | je iets snel wilt testen |

**Regels voor een vast IP:**
1. **Stel het in het toestel zelf in.** Telenet-modems kunnen geen adres reserveren.
2. **Kies een adres onder .100**, buiten de reeks die de router automatisch uitdeelt. Anders kan de router hetzelfde adres ook aan een ander toestel geven (gebeurd: een testcontroller op .212 botste met een Apple Watch).
3. **Hetzelfde netwerk:** de eerste drie getallen moeten die van de router zijn (thuis `192.168.0.`), het masker `255.255.255.0`, de gateway het adres van de router (eindigt op `.1`).
4. **Noteer het** (label op het toestel, en in de documentatie).

**Een toestel van netwerk veranderen** (zoals Ysermonde naar `20.x`): eerst de toestellen met een vast adres omzetten naar het **nieuwe** adres, dán pas de router. Zet je de router eerst om, dan zitten die toestellen in het oude netwerk en zijn ze onbereikbaar, tot je ter plaatse bent. Zo'n wijziging doe je dus het best ter plaatse.

---

## 4. Veilig werken

- **Wachtwoorden** (Wi-Fi, routers, logins) staan **nooit** op GitHub: de repo's zijn openbaar. Ik bewaar ze apart.
- **Port forwarding** alleen naar een toestel **met login**, en liefst met een ongewone poort (8080, 8081…). Thuis en in de Sjalay gebruiken we in de plaats daarvan Tailscale: veiliger, er staat niets open.
- **Geen poort 80 openzetten** naar het internet.
- **Toestellen van huurders** zitten op hetzelfde Wi-Fi. Daarom vragen de controllers van de vakantiehuizen een login voor alles behalve de gewone bediening (lampen, temperatuur).

---

## 5. Als iets onbereikbaar is

1. **Zit je op het juiste netwerk?** Thuis: Wi-Fi van thuis, of Tailscale aan. In Ysermonde (zolang het nog `0.x` is): Tailscale werkt daar niet naar thuis; gebruik mobiele data.
2. **Probeer de naam én het adres:** `http://eetplaats.local/` en `http://192.168.0.80/`. Werkt de naam niet maar het adres wel (of omgekeerd), dan is het toestel er wel.
3. **Kijk in de lijst van de router** (Mijn Telenet → Verbonden toestellen, of de pagina van de MR600): staat het toestel erbij, met welk adres?
4. **Na een stroompanne:** de router heeft 1–3 minuten nodig, de controllers starten in 1 seconde. De controllers proberen vanzelf opnieuw. Wacht 5 minuten.
5. **Ziet je gsm een setup-netwerk** ("ROOM-…", "Vakantiehuis-Setup", "…-Setup")? Dan vindt die controller de router niet: verkeerd Wi-Fi-wachtwoord, of de router is nog niet klaar.
6. **Tailscale doet raar:** Tailscale-app afsluiten en opnieuw openen; helpt dat niet, de VPN-instelling in de iPhone verwijderen en Tailscale opnieuw laten toevoegen.
7. **Een controller is echt kapot?** Volg het stappenplan *Controller vervangen* in de repo van die controller (ESP32C6_ROOMS of VAKANTIEHUIZEN, `docs/CONTROLLER_VERVANGEN.md`).

---

## 6. Een eigen router voor de woning

Je wilt je eigen netwerk kunnen beheren: het wifi-wachtwoord veranderen, een extra netwerk aanmaken (bv. voor gasten), zien welke toestellen verbonden zijn. Dat kan, maar **niet op de Telenet-modem**. Die kan heel weinig: geen extra netwerken, geen vaste adressen uitdelen (DHCP-reservering), en inloggen gaat via mijn Telenet-account met itsme.

De oplossing is dezelfde als in de schuur: **een eigen router achter de Telenet-modem.** Daarop ben jij de baas.

### 6.1 Hoe het eruitziet

```
 Internet ── Telenet-modem (192.168.0.1, kastje inkomhal)
                │
                ├── kabel ── Asus in de schuur ── mijn netwerk 192.168.0.x
                │                                       + gedeelde controllers
                │
                └── kabel ── JOUW ROUTER ── jouw netwerk 192.168.10.x
                                │                  jouw wifi, jouw wachtwoord
                                └── gsm's, laptops, tv, Céline, de meisjes
```

- **Mijn netwerk** (`192.168.0.x`) blijft zoals het is. Daar staan de controllers van de schuur en de **gedeelde controllers**: de ECO-boiler, Smart Energy in jouw inkomhal en de HVAC in de kelder.
- **Jouw netwerk** (`192.168.10.x`) is nieuw en helemaal van jou. Wat je daar verandert, kan mijn netwerk niet storen. En omgekeerd.

Vergelijk het met een appartementsgebouw: de Telenet-modem is de voordeur van het gebouw, jouw router is de voordeur van jouw appartement. Binnen kies je zelf de sloten en wie een sleutel krijgt.

### 6.2 Wat jij op je eigen router kunt

| Wat | Kan het? |
|---|---|
| Wifi-naam en wachtwoord veranderen | ja |
| Een extra netwerk aanmaken (gasten, kinderen) | ja, bij de meeste routers ("gastnetwerk") |
| Zien welke toestellen verbonden zijn | ja |
| Een toestel altijd hetzelfde adres geven (DHCP-reservering) | ja, dat kan de Telenet-modem niet |
| Ouderlijk toezicht, schema's voor de kinderen | bij veel routers wel (kijk na bij aankoop) |
| Inloggen | met een eigen wachtwoord, via een webpagina of een app; geen itsme nodig |

### 6.3 Wat heb je nodig?

- **Een router die "routermodus" kent** (bijna elke gewone router: Asus, TP-Link, Netgear…). Let op: een *mesh-systeem* of *repeater* zet je **wel** in routermodus, niet in "access point" of "bridge".
- **Een netwerkkabel** van de Telenet-modem naar je router. De modem staat in jouw inkomhal, dus dat is kort.
- Is er geen vrije poort meer op de modem? Dan een kleine **switch** (±15 euro) in het kastje.

### 6.4 Instellen, stap voor stap

Ik help je hierbij; we doen het de eerste keer samen.

1. **Kabel:** van een vrije poort van de Telenet-modem naar de poort **WAN** (of "Internet") van jouw router.
2. **WAN-kant** (de kant naar de Telenet-modem): vast adres **`192.168.0.3`**, masker `255.255.255.0`, gateway `192.168.0.1`, DNS `192.168.0.1`. Zo weet ik altijd welk toestel jouw router is.
3. **LAN-kant** (jouw eigen netwerk): routeradres **`192.168.10.1`**. DHCP aan, bv. van `.100` tot `.250`.
4. **Wifi:** een eigen naam en wachtwoord. Kies een **ander wifikanaal** dan de Telenet-modem, dan storen ze elkaar minder.
5. **Toestellen overzetten:** gsm's, laptops en tv verbinden met jouw nieuwe wifi.
6. **Testen:** open vanop je gsm (op jouw wifi) `http://192.168.0.71` (ECO-boiler). Zie je de pagina, dan werkt alles.

**Waarom `10`?** Thuis is `0`, de Sjalay is `50`, Ysermonde wordt `20` (zie §2). Met `10` zie je meteen aan het adres dat een toestel op jouw netwerk zit, en het botst nergens mee.

### 6.5 Wat blijft op mijn netwerk?

Sommige toestellen staan in jouw huis maar moeten **op mijn netwerk** blijven, omdat het Dashboard en de RPi ze uitlezen:

| Toestel | Adres | Waar |
|---|---|---|
| ECO-boiler-controller | `192.168.0.71` | boiler boven bij jou |
| Smart Energy | `192.168.0.73` | kastje in jouw inkomhal |
| HVAC | `192.168.0.70` | kelder van de schuur |

Die blijven verbonden met de **wifi van de Telenet-modem**. Zet die wifi dus **niet** uit, ook al gebruik je hem zelf niet meer.

Twee twijfelgevallen, die beslissen we samen:

- **Jouw ventilatiecontroller** (`pwmtest.local`): wil je hem later in het Dashboard of in Google Home via mijn bridge, laat hem dan op mijn netwerk (een vast adres tussen `.85` en `.99`, eerst afspreken).
- **Een Google-hub** (Nest Mini, Nest Hub): wil je mijn Matter-bridge gebruiken (zie [UITLEG_VOOR_MAARTEN.md](UITLEG_VOOR_MAARTEN.md) §3), dan moet de hub op mijn netwerk. Met een eigen RPi (optie B) mag alles op jouw netwerk.

### 6.6 Wat werkt over de grens, en wat niet?

Jouw router laat alles **naar buiten** door, maar niets **naar binnen**. Dat is goed: zo is jouw netwerk beschermd.

| Van jouw netwerk naar mijn netwerk | Werkt? |
|---|---|
| Een controller openen op adres, bv. `http://192.168.0.73` | ja |
| Het portaal `http://192.168.0.50:3000` | ja |
| Een controller openen op naam, bv. `http://eetplaats.local/` | **nee**: namen met `.local` gaan niet door een router. Gebruik het adres. |

| Van mijn netwerk naar jouw netwerk | Werkt? |
|---|---|
| Het Dashboard of de RPi leest een toestel van jou | **nee** (daarom blijven de gedeelde controllers op mijn netwerk) |

**Van buitenaf** (Tailscale) kom je zoals nu aan alles op mijn netwerk. Aan je eigen toestellen thuis kom je van buitenaf pas als je zelf een Tailscale-toestel in je netwerk zet (bv. een eigen RPi). Dat is voor later.

### 6.7 En de Telenet-modem zelf?

Die heb je na deze stap bijna nooit meer nodig. Toch moet iemand er in nood aan kunnen, ook als ik er niet ben. Daarvoor zoeken we een oplossing met Telenet: een **wachtwoord-login** naast itsme, veilig bewaard, of het abonnement op **jouw naam**. Dat wachtwoord komt nooit in deze repo.

**Opgelet:** de netwerken `20` en `50` uit dit document zijn **Ysermonde en de Sjalay**, niet thuis. Thuis bestaan (na deze stap) alleen `192.168.0.x` (mijn netwerk) en `192.168.10.x` (jouw netwerk).

### 6.8 Afspraken

1. Op **jouw** netwerk (`10.x`) beslis jij alles. Je hoeft niets te vragen.
2. Op **mijn** netwerk (`0.x`): geen vaste adressen gebruiken zonder afspraak. `.50–.84` is voor de schuur, `.2` en `.3` voor de Asus en jouw router.
3. De **wifi van de Telenet-modem** blijft aan, want de gedeelde controllers hangen eraan.
4. Verander je iets aan **jouw router** dat mij raakt (het WAN-adres `.3`, de kabel), zeg het even.

---

## 7. Waar vind je wat?

| Wat | Waar |
|---|---|
| Alle vaste adressen thuis | [UITLEG_VOOR_MAARTEN.md](UITLEG_VOOR_MAARTEN.md) §2 |
| Instellingen per vakantiehuis | repo **VAKANTIEHUIZEN** → `README.md` (tabel), `docs/SJALAY.md`, `docs/YSERMONDE.md` |
| Controller vervangen | `docs/CONTROLLER_VERVANGEN.md` in **ESP32C6_ROOMS** en in **VAKANTIEHUIZEN** |
| Routers | Mijn Telenet / Telenet-app (thuis, Ysermonde), `http://192.168.50.1/` (Sjalay) |
| Tailscale | de Tailscale-app; beheer op login.tailscale.com (mijn account) |
