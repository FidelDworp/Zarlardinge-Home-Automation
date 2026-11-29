# Netwerkbeheer voor beginners

*Voor Maarten, van papa (FiDel) — 29 november 2026*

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
| Router | Telenet-modem, kastje inkomhal | TP-Link Archer MR600 | Telenet-modem |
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

- **Wachtwoorden** (Wi-Fi, routers, logins) staan **nooit** op GitHub: de repo's zijn openbaar. Papa bewaart ze apart.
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

## 6. Waar vind je wat?

| Wat | Waar |
|---|---|
| Alle vaste adressen thuis | [UITLEG_VOOR_MAARTEN.md](UITLEG_VOOR_MAARTEN.md) §2 |
| Instellingen per vakantiehuis | repo **VAKANTIEHUIZEN** → `README.md` (tabel), `docs/SJALAY.md`, `docs/YSERMONDE.md` |
| Controller vervangen | `docs/CONTROLLER_VERVANGEN.md` in **ESP32C6_ROOMS** en in **VAKANTIEHUIZEN** |
| Routers | Mijn Telenet / Telenet-app (thuis, Ysermonde), `http://192.168.50.1/` (Sjalay) |
| Tailscale | de Tailscale-app; beheer op login.tailscale.com (papa's account) |
