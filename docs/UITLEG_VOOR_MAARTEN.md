# SCHuur: hoe ze slim werkt

*Van papa (Filip, FiDel). Dit is een kopie in de repo van het Claude Doc [SCHuur: hoe ze slim werkt](https://claude.ai/artifact/N2LbdR1Zkx2U8VWciCiRHu). Het doc is de originele versie; deze kopie wordt bijgewerkt als het doc verandert.*

> **Work in progress.** De SCHuur is nog lang niet af. Veel toestellen draaien nog in een testopstelling of op de oude Photon-controllers. Ik werk dit document bij telkens als er iets verandert. Ik maak het voor jou en mama (Mireille), zodat het systeem onderhoudbaar blijft, ook als ik er niet meer zelf aan kan werken.
>
> Printen heeft dus nog niet veel zin: het doc verandert nog vaak. Laat me weten wat je nog aangepast of aangevuld wilt zien. Eens het af is, kunnen we er een boekje van maken, als je dat wilt.

Maarten, dit is de uitleg bij de slimme installatie in jouw SCHuur: welke toestellen er zijn, waar ze zitten, waarom ik het zo gebouwd heb, en wat je doet als er iets hapert. Je hoeft niets van domotica te kennen om het te lezen. De technische details staan in mijn repo’s op GitHub; de links vind je onderaan.

**Inhoud**

- [Lees dit eerst](#lees-dit-eerst)
- [Als er iets misloopt](#als-er-iets-misloopt)
- [Waarom ik dit systeem bouw](#waarom-ik-dit-systeem-bouw)
- [In het kort](#in-het-kort)
- [Waar ik fier op ben](#waar-ik-fier-op-ben)
- [De stroom in huis: 230 V en laagspanning](#de-stroom-in-huis-230-v-en-laagspanning)
- [Brandveiligheid: zo heb ik het risico klein gemaakt](#brandveiligheid-zo-heb-ik-het-risico-klein-gemaakt)
- [Licht zonder domotica: de PowerPixel overbruggen](#licht-zonder-domotica-de-powerpixel-overbruggen)
  - [Hoe een PowerPixel werkt](#hoe-een-powerpixel-werkt)
  - [De PowerQuad (Quattro): vier lampen aan één stekker](#de-powerquad-quattro-vier-lampen-aan-één-stekker)
  - [Overbruggen: de lamp aanzetten zonder controller](#overbruggen-de-lamp-aanzetten-zonder-controller)
  - [Voorstel: noodschakelaartjes op elke kast](#voorstel-noodschakelaartjes-op-elke-kast)
- [Bediening](#bediening)
  - [Google Home, eerlijk uitgelegd](#google-home-eerlijk-uitgelegd)
  - [Van buitenaf: Tailscale](#van-buitenaf-tailscale)
  - [Jouw keuze: mijn bridge of een eigen RPi](#jouw-keuze-mijn-bridge-of-een-eigen-rpi)
  - [Waarom (nog) geen Home Assistant?](#waarom-nog-geen-home-assistant)
- [De webpagina’s: alle links](#de-webpaginas-alle-links)
  - [De Portal op de Raspberry Pi: alles samen](#de-portal-op-de-raspberry-pi-alles-samen)
  - [De pagina van elke controller: rechtstreeks](#de-pagina-van-elke-controller-rechtstreeks)
- [De systemen, één per één](#de-systemen-één-per-één)
  - [HVAC: verwarming en ventilatie](#hvac-verwarming-en-ventilatie)
  - [ECO-boiler: de zonneboiler](#eco-boiler-de-zonneboiler)
  - [Smart Energy: zon, net en de Tesla](#smart-energy-zon-net-en-de-tesla)
  - [ACCESS: de buitenverlichting](#access-de-buitenverlichting)
  - [Dashboard en Raspberry Pi](#dashboard-en-raspberry-pi)
  - [De kamers (rooms)](#de-kamers-rooms)
- [Onder de motorkap](#onder-de-motorkap)
  - [Hoe de gegevens stromen](#hoe-de-gegevens-stromen)
  - [De controller zelf](#de-controller-zelf)
  - [Een nieuwe controller in gebruik nemen](#een-nieuwe-controller-in-gebruik-nemen)
  - [Waar de controller dingen onthoudt: NVS](#waar-de-controller-dingen-onthoudt-nvs)
  - [De /json: wat de controller vertelt](#de-json-wat-de-controller-vertelt)
- [Mijn eigen ontwerpen](#mijn-eigen-ontwerpen)
  - [RoomSense en Option: twee vaste stekkers per kamer](#roomsense-en-option-twee-vaste-stekkers-per-kamer)
  - [Het shield: van PhotoniX naar het Zarlar shield](#het-shield-van-photonix-naar-het-zarlar-shield)
  - [De RoomSense-box aan het plafond](#de-roomsense-box-aan-het-plafond)
- [Zelf leren en experimenteren](#zelf-leren-en-experimenteren)
- [Woordenlijst](#woordenlijst)
- [Wat nog moet gebeuren](#wat-nog-moet-gebeuren)
- [Meer lezen](#meer-lezen)

## Lees dit eerst

Heb je maar vijf minuten? Dit moet je weten. De rest van het document is uitleg, voor wie meer wil weten.

1. **In de gastenkamer werken je gewone schakelaars altijd.** Ze hangen rechtstreeks over de lamp, zonder controller of Wi-Fi. Elke lamp op een PowerPixel kan op die manier aan (zie “Licht zonder domotica”). Of de andere kamers ook zulke schakelaars krijgen, beslissen we samen.
2. **Overal lage spanning.** Lampen, schakelaars en controllers werken op 5, 12 of 24 V gelijkstroom. Daar krijg je geen schok van. De 230 V voor de verlichting blijft in de kelder, in drie metalen voedingskasten. Boven is er alleen 230 V aan de stopcontacten.
3. **Eén hoofdschakelaar zet alles af.** Die zit in de zekeringkast aan de keldertrap en voedt de drie voedingskasten. Zet hem af voor je iets opendoet.
4. **Zekeringen zoals in een auto.** Ze zitten in de verdeelkast in de badkamer en in de kasten zelf. In de gastenkamer heeft elke lichtkring er een, in de oudere kasten zitten meerdere lampen samen achter één zekering. Springt er een, vervang hem door een van dezelfde waarde, nooit zwaarder. Springt hij opnieuw, laat hem dan uit.
5. **Bijna alles herstelt zich na een herstart.** Stekker 10 seconden uit en weer in. Wat je per kast doet, staat in de tabel hieronder.

Het systeem werkt niet zoals een gewone elektrische installatie. Elke kamer heeft een eigen klein computertje, een **controller**. Wie daar niets van kent, vindt de moeilijke woorden in de **Woordenlijst** achteraan.

## Als er iets misloopt

Bijna alles herstelt zichzelf na een herstart. Elke controller onthoudt zijn instellingen, ook na een stroompanne. Je gewone schakelaars in de gastenkamer werken zolang er 12 V is.

| Waar | Wat je merkt | Wat je doet |
| --- | --- | --- |
| Kastje inkomhal (Telenet-modem) | Niets bereikbaar, geen Wi-Fi in WONing en SCHuur | Stekker van de modem 10 s uit en weer in. Wacht 5 minuten: de controllers zoeken zelf opnieuw verbinding. |
| Kelder (voedingen 5, 12, 24 V) | Alle lampen van één spanning tegelijk uit, ook met de schakelaar | Kijk de hoofdschakelaar in de zekeringkast aan de keldertrap na. Open nooit een voedingskastje zonder die eerst af te zetten. Bel Daan. |
| DC-zekeringkast badkamer | Een hele tak (richting gastenkamer of richting zuid/west) zonder licht | Kijk welke zekering gesprongen is. Vervang ze door een gelijke, niet zwaarder. Springt ze opnieuw: laten staan en Daan bellen. |
| Kast boven de gastenkamerdeur | Eén lichtkring in de gastenkamer blijft uit | Probeer de schakelaar. Werkt die ook niet: zekering van die kring nakijken. |
| Kast boven de gastenkamerdeur | Lampen reageren niet meer op Apple/Google Home of op beweging, schakelaars werken wel | De gastenkamer-controller hangt. Open `http://192.168.0.75`. Opent die niet: de 5V-zekering van de controllers 10 s eruit en terug. |
| Wandkasten van de Photon-rooms | Een oude kamer reageert niet meer | Meestal ligt het internet of de Particle Cloud plat; dat herstelt zich vanzelf. Anders de voeding van die Photon 10 s onderbreken. |
| Mijn slaapkamer (HVAC, ECO, Smart Energy) | Rode rij op het Dashboard, of een alarmmail | Stekker van dat bordje 10 s uit en terug. De echte verwarming hangt nog niet van de HVAC af. |
| Zitplaats (Dashboard en RPi) | Geen Apple Home, geen Portal, geen logging | Stekker van de RPi of het Dashboard 10 s uit en terug. Wacht 3 minuten. De kamers en de verwarming werken intussen gewoon verder. |
| Overal | Een controller is echt kapot | Je kunt hem zelf vervangen zonder te programmeren: zie [Controller vervangen](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/CONTROLLER_VERVANGEN.md). |

Twijfel je, laat alles staan en stuur me een berichtje. Ik kan van thuis uit meekijken.

**Als ik er niet ben.** Niemand anders kent dit systeem zoals ik. Zoek dan geen gewone elektricien voor de domotica, maar een van deze twee vakmensen:

- **Een elektronicus die met Arduino of ESP32 werkt.** Dat zijn mensen die microcontrollers programmeren en printjes solderen, bijvoorbeeld uit een maker-space, een technische school (elektronica-ICT) of een bedrijf in embedded elektronica of industriële automatisering. Wie een Arduino-sketch kan lezen en met een multimeter overweg kan, vindt zijn weg in mijn GitHub. Je neef Daan zou een gepaste vakman zijn die je kan helpen: hij geeft les in een technische school en leert zijn leerlingen programmeren met Arduino.
- **Een installateur van ledverlichting op lage spanning** (12 en 24 V), voor de voedingen, de drivers, de zekeringen en de bekabeling.

Voor alles op 230 V (de voedingskasten in de kelder, de zekeringkast) bel je een **erkende elektricien**. Geef de vakman deze pagina, de link naar mijn GitHub en het overdrachtsdocument van de controller in kwestie. Daarin staat alles wat hij of een AI nodig heeft.

**Wachtwoorden.** Die staan nooit in dit document. De belangrijkste zitten in mijn **IZIMI-kluis**, en via die kluis kom je aan alle andere. De rest staat op mijn MacBook, in de Apple-sleutelhanger of in Google Wachtwoorden.

**Reserveonderdelen.** ESP32’s, PowerPixels, zekeringen en andere onderdelen liggen in mijn werkplaats, in gelabelde schuifjes. Ik toon je waar alles ligt.

## Waarom ik dit systeem bouw

Ik begon eraan in 2014. Ik wilde in ons eigen huis een voorbeeld maken van een **gedistribueerd** domoticasysteem: een eigen controller in elke kamer, in plaats van één centrale doos die alles doet.

Toen waren bijna alle domoticasystemen centraal en “proprietary”. Eén fabrikant levert alles en sluit je in: je zit eraan vast. Een voorbeeld is het huis van Sven, je neef. Daar stuurde één Windows-module het hele huis, met alle problemen van dien.

Dat ik het systeem op lage gelijkspanning bouwde, komt uit mijn eigen werk. Met mijn eerste vennootschap deed ik jarenlang de elektrische installaties op boten: op onze eigen boot van 35 voet, en op die van vrienden en kennissen. Ik integreerde er ook de boot-elektronica: batterijen, laders, regelaars, omvormers naar 230 V, plotters, AIS-zenders (transponders) en -ontvangers, vooruitkijkende sonars, fishfinders, weerstations en ontvangers. Ik was onder meer dealer van Garmin en Digital Yacht. Ik werkte ook aan campers en caravans, die dezelfde voedingstechniek op lage gelijkspanning gebruiken. En daarvoor werkte ik 36 jaar in automotive engineering bij Honda Motor Co., Ltd., ook met die techniek.

Na gesprekken met veel domoticaspecialisten zag ik er brood in. Bij een reorganisatie werd ik onverwacht ontslagen bij Honda, en ik kreeg drie jaar uitbetaald. Die tijd wilde ik gebruiken om er mijn tweede carrière van te maken. Commercieel is het niet gelukt, om de redenen die je leest bij “Mijn eigen ontwerpen”. Maar het systeem draaide wel.

Hoe ik bij de elektronica kwam (van mijn achtste, over Honda, tot MackX en [TecMate](https://tecmate.com)) vertel ik in **[Mijn verhaal](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/MIJN_VERHAAL.md)**. Wat ik daarna ontwierp, staat in **[Mijn eigen ontwerpen](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/MIJN_ONTWERPEN.md)**.

Ik bleef het altijd verbeteren. Pas toen ik met hulp van AI begon te programmeren en te scripten, zag ik plots veel klaarder. Sindsdien hoef ik alleen nog architect en manager te spelen, en heb ik als het ware een heel bedrijf van specialisten tot mijn dienst.

Waarom ik zo vasthoudend ben? Ik ben nu 70 en ik voel dat mijn geheugen wat achteruitgaat. Daarom blijf ik nieuwe dingen leren, om mijn brein jonger te houden dan het eigenlijk is. Andere mensen spelen woordspelletjes of maken puzzels. Voor mij is dit een gezonde passie. **Ik blijf ons systeem polijsten tot het perfect draait, ook zonder mij.**

## In het kort

*Image: Elektrische leidingen op het dak van de schuur*

*De leidingen op het dak van de schuur: waar de controllers, de bewegingsmelders en de ledlampen van het buitenlicht zitten (zones N, E, W), en welke kabels erheen lopen. Blauw is laagspanning (5, 12 of 24 V), rood 230 V en paars 400 V. Ook de zonnepanelen en de zonnecollector staan erop.*

Elke kamer en elke installatie heeft een eigen klein computertje, een **controller**. Die meet, regelt en heeft een eigen webpagina. Twee centrale toestellen halen de gegevens van alle controllers op: het **Dashboard** en de **Raspberry Pi**. Alles hangt aan hetzelfde netwerk als jouw WONing.

| Toestel | Waar | Wat het doet | IP-adres | Stand |
| --- | --- | --- | --- | --- |
| Telenet-modem | Kastje in jouw inkomhal (WONing) | Internet en Wi-Fi voor WONing en SCHuur samen | 192.168.0.1 | Draait |
| Raspberry Pi (RPi) | Zitplaats | De Portal (webpagina’s), de Apple Home-bridge en de energiebeslissingen | 192.168.0.50 (Portal op :3000) | Draait |
| Dashboard | Zitplaats | Bord van 16 × 16 lampjes: één rij per controller. Logt alles elke 5 minuten in Google Sheets | 192.168.0.60 | Draait |
| S-HVAC | In de kelder, op de muur bij de zitplaats, naast de boiler van 300 liter van de warmtepomp van de SCHuur | Stuurt nog de echte verwarming, en kiest of de ECO-warmte naar de SCHuur of de WONing gaat. Wordt vervangen door HVAC | via de cloud (later 192.168.0.70) | Photon |
| S-OUTSIDE | Op de muur naast de dressing, naast de controller R3-INKOM | Meet het zonlicht (lux) en zegt aan alle Photon-rooms of het dag of nacht is | via de cloud (192.168.0.72 gereserveerd) | Photon |
| HVAC | Mijn slaapkamer, op een testbord | Verwarmingskringen en ventilatie. De echte verwarming stuurt nog de oude Photon S-HVAC | 192.168.0.70 | Test |
| ECO-boiler | Mijn slaapkamer, op een bordje | Zonneboiler van 490 liter: pomp van de zonnecollector en warmte in de boiler | 192.168.0.71 | Draait |
| Smart Energy | Mijn slaapkamer, op een bordje | Zonnepanelen, net, stroomprijs en het laden van de Tesla. Meet nog in simulatie | 192.168.0.73 | Test |
| Tesla-bridge | Wasplaats, naast de lader | Praat via Bluetooth met de Tesla, op bevel van Smart Energy | wisselt; vind hem als tesla-key-esp32.local | Draait |
| R2-BADK | iTroniX SparkBoX in de wandkast op de westmuur van de slaapkamer, naast de deur van de badkamer | Licht en sensoren van de badkamer. Bedient ook de leeslampjes boven ons bed, de pixelstrips rond de slaapkamer, de strips onder het bed en de PixelMatrixes in de westplint | via de cloud (later 192.168.0.76) | Photon |
| R3-INKOM | Wandkast op de oostmuur, bovenaan de trap bij de dressing | Licht en sensoren van de inkom: de spanlampen van de inkom, de RGB-strips onder de traptreden, de spanlampen van de dressing, de infrarood-lichtsluis die de kleerkasten beveiligt, en de elektrische weerstand van de ECO-boiler (nog niet geactiveerd) | via de cloud (later 192.168.0.77) | Photon |
| R4-KEUK | Wandkast in de bureau/dressing, rechts van het westraam, achter de lange planken | Licht en sensoren van de keuken | via de cloud (later 192.168.0.78) | Photon |
| R5-WASPL | Wandkast in de bureau/dressing, rechts van het westraam, achter de korte planken (kant van de trap) | Licht en sensoren van de wasplaats | via de cloud (later 192.168.0.79) | Photon |
| R6-EETPL | Wandkast in de bureau/dressing, links van het westraam | Licht en sensoren van de eetplaats | via de cloud (later 192.168.0.80) | Photon |
| R7-ZITPL | In de tv-muur, links van de kachel | Muurspots en de RGB-strips achter de tv, met relais, en de sensoren van de zitplaats. Wordt vervangen door PowerPixels met de nieuwe controller | via de cloud (later 192.168.0.81) | Photon |
| ROOM gastenkamer | Kast boven de ingangsdeur van de gastenkamer | Licht, verwarmingsvraag, ventilatie en sensoren van de gastenkamer | 192.168.0.75 | Draait |
| ROOM Eetplaats (testbord) | Eetplaats, op de bank aan de eettafel | Testbord met alle sensoren; hier probeer ik nieuwe versies eerst uit. De echte Eetplaats-controller is nog de Photon R6-EETPL | 192.168.0.80 | Test |
| R8-ACCESS | In mijn slaapkamer | Buitenlicht met bewegingsmelders, muren zuid en west, ook het terraslicht. Geeft de toestand van de muren door aan het Dashboard. Wordt vervangen door ACCESS1 | via de cloud | Photon |
| ACCESS1 | Komt in de houten wand op de westmuur, achter de zithoek van de dressing, in de plaats van R8-ACCESS | Buitenlicht met bewegingsmelders, muren zuid en west. Nu doet de Photon R8-ACCESS in de slaapkamer dat | 192.168.0.82 | Gepland |
| ACCESS2 | Noordwesthoek van de gastenkamer | Buitenlicht met bewegingsmelder, muur noord | 192.168.0.83 | Gepland |
| ACCESS3 | Kast boven de ingangsdeur van de gastenkamer | Buitenlicht met bewegingsmelders, muur oost | 192.168.0.84 | Draait |

In het Claude Doc zijn de rijen van de oude Photons roze en die van de nieuwe ESP32-controllers groen; hier zie je het aan de kolom Stand. Per groep (systemen, kamers, buitenlicht) staat eerst de Photon en daarna de ESP32 die hem vervangt.

De namen van de oude Photons volgen een vaste regel: **S-** staat voor een **systeem** (zoals S-HVAC, S-ECO-boiler en S-OUTSIDE), **R-** voor een **room**, een kamer (zoals R2-BADK en R3-INKOM). Bij de nieuwe ESP32-controllers hou ik die regel waarschijnlijk niet aan.

*Image: Mijn Photons in de Particle-app*

*Zo zie je de oude Photons in de app van Particle: de kamers R2 tot R8, en de systemen S-ECO-boiler, S-HVAC en S-OUTSIDE.*

**Draait** = werkt echt. **Test** = werkt, maar nog in een testopstelling. **Gepland** = nog te bouwen of te plaatsen. **Photon** = draait nog op de oude controller en wordt vervangen door een ESP32-C6.

De adressen 192.168.0.50 tot .84 zijn voor de SCHuur gereserveerd. Geef je eigen toestellen geen vast adres in dat bereik. Thuis open je elke controller gewoon in je browser, bv. `http://192.168.0.71`.

## Waar ik fier op ben

De SCHuur is geen systeem uit een doos. Ik heb het stap voor stap zelf ontworpen, met een paar keuzes waar ik nog altijd achter sta.

Ik zet ze in de volgorde die jij belangrijk vindt: eerst **veiligheid**, dan **eenvoud**, dan **wat het kost**, en als laatste **mijn eigen uitvindingen**.

- **Geen 230 V aan de lampen.** De verlichting en de controllers werken op 5, 12 en 24 V gelijkstroom, uit drie voedingen in de kelder. Dat is veilig om aan te raken, ook voor onze gasten.
- **Faalveilige schakelaars.** Jouw gewone schakelaars in de gastenkamer hangen parallel over de lampuitgang. Werkt de controller of de Wi-Fi niet, dan doet de schakelaar het nog altijd. Elke lamp op een PowerPixel kan zo overbrugd worden (zie verder).
- **Brandveilig gemonteerd.** De elektronica zit op Trespa, de stroomverdeling op aluminium, met autozekeringen (zie het volgende hoofdstuk).
- **Elke controller werkt ook alleen.** Valt het netwerk, de RPi of het Dashboard uit, dan blijft elke kamer gewoon regelen.
- **Lokaal, zonder cloud.** Alles draait in huis: de controllers, het Dashboard en de Raspberry Pi. Geen fabrikant kan zijn dienst stopzetten en zo je licht of verwarming uitschakelen. Dat heb ik geleerd van de Aqara-hub en de Particle Cloud.
- **Eén ROOM-sketch voor alle kamers.** Wat per kamer verschilt (naam, lampen, sensoren), stel je in op de pagina `/settings`. Zo moet er maar één programma onderhouden worden, in plaats van een variant per kamer zoals in de Photon-tijd.
- **Updates zonder kabel.** Een nieuwe versie zet je via de browser op `/update` van de controller. Je hoeft de kast niet open te doen.
- **Apple Home op je gsm.** Een Matter-bridge op de RPi zet de lampen en sensoren in Apple Home. Dezelfde bridge kan ook in Google Home (zie Bediening).
- **Van overal bereikbaar met Tailscale.** Een privé-tunnel, zonder poorten open te zetten in de router.
- **Alles wordt gelogd.** Het Dashboard schrijft elke 5 minuten alle meetwaarden in Google Sheets. Wordt een kamer te koud, te vochtig of te benauwd, of zwijgt een controller, dan komt er een mail.
- **Alles staat op GitHub.** Elke controller heeft een eigen repo met uitleg, schema’s, foto’s en een overdrachtsdocument. Zo kan iemand anders, of een AI zoals Gemini of Claude, verder zonder dat alles in mijn hoofd zit.
- **Goedkoop.** Een ESP32-C6 kost een paar euro, veel minder dan een Photon of een merkcontroller. De rest zijn gewone onderdelen: UTP-kabel, ledstrips, autozekeringen en voedingen. Mijn printen laat ik maken bij JLCPCB in Shenzhen, voor een paar euro per stuk. Er is geen licentie en geen abonnement: Tailscale, GitHub en Google Sheets zijn gratis voor gebruik thuis.
- **PowerPixels, mijn eigen uitvinding.** Een printje dat je aanstuurt zoals een gewoon ledje in een ledstrip, maar dat zware lampen of kleurenstrips schakelt en dimt. Je hangt ze achter elkaar aan één datadraad, zodat die ene draad een hele reeks lichtkringen stuurt. Toen ik de PowerPixel bedacht, had niemand zoiets gemaakt. Daar ben ik nog altijd fier op (zie “Hoe een PowerPixel werkt”).
- **Het Zarlar shield, ook mijn ontwerp.** Eén print voor alle controllers: de kamers, HVAC, ECO-boiler, Smart Energy en het Dashboard. Er zitten de voeding, een zekering en vaste stekkers op voor sensoren en lampen, en een 3D-geprint kapje erover. Een ESP32 van een paar euro erop, en de controller is klaar (zie “Het shield”).
- **De RoomSenseboX en de OptioniX, ook van mij.** De RoomSenseboX bundelt alle sensoren van een kamer (temperatuur, vocht, beweging, licht) op één ronde print aan het plafond, in een elegant 3D-geprint jasje in zwart of wit. De OptioniX (rond, onder hetzelfde kapje) en de ConnectiX verbinden op dezelfde eenvoudige manier alle andere sensoren en toestellen die een kamer zich kan wensen. Telkens volstaat één UTP-kabel naar de controller (zie “RoomSense en Option” en “De RoomSense-box aan het plafond”).

## De stroom in huis: 230 V en laagspanning

Ik weet dat je de gelijkstroom (5, 12 en 24 V) niet vertrouwt. Dat begrijp ik, en daarom zet ik hier eerlijk de voor- en nadelen op een rij.

**Waarom ik het zo deed**

- **Veel veiliger voor gasten en kinderen.** Aan een lamp, een schakelaar of een draad in de gastenkamer staat nergens 230 V.
- **Ledlampen werken van nature op gelijkstroom.** Een 230V-ledlamp heeft een ingebouwde voeding. Daarin gaat energie verloren als warmte, en meestal maakt ze de lamp ook moeilijk of niet dimbaar. Hier zit die voeding centraal in de kelder in plaats van in elke lamp. Zo zijn alle leds makkelijk en zuinig te dimmen.
- **Dimmen en schakelen is eenvoudig, en veel goedkoper** met een PowerPixel. Er komt geen duur gekeurd 230V-relais of -dimmer per lamp aan te pas.
- **Licht, ook bij een stroompanne.** Ledlampen op laagspanning verbruiken weinig. Komt er ooit een periode met blackouts, dan kunnen we de verlichting eenvoudig en lang uit een thuisbatterij voeden, zonder omvormer naar 230 V. Dat kan omdat de 230V-kring voor de ZLVS een aparte kring is, die alleen de drie voedingen in de kelder voedt: de batterij komt dan gewoon in de plaats van die voedingen.
- **Minder adapters in de stopcontacten.** De toestellen op laagspanning krijgen hun stroom uit de centrale voedingen. Daardoor steken er veel minder losse adapters in de stopcontacten.

**Waar je op moet letten**

- **Lage spanning betekent hoge stroom.** Daarom lopen er dikke leidingen (kabels met meerdere aders samen, ongeveer 30 mm²) van de kelder naar de DC-zekeringkast in de badkamer, en zitten er zekeringen in de verdeelkast en in de kasten. Een kortsluiting op 12 V geeft geen schok, maar kan wel een draad heet maken. De zekeringen en de brandveilige montage (Trespa en aluminium) zijn er precies daarvoor.
- **Spanningsval:** op een lange kabel zakt 12 V merkbaar. Dat meet ik nog na, met alle lampen aan.
- **Eén plaats voor alle voeding.** Valt de 12V-voeding in de kelder uit, dan valt alle verlichting op 12 V uit, ook via de gewone schakelaars. Een reservevoeding is dus belangrijk.
- **⚠️ Groen-geel is hier de min, niet de aarding.** De dikke leidingen zijn restkabel van de zonnepanelen: **zwart = plus**, **groen-geel = min**. Dat is niet volgens het AREI, maar ze zitten vast in het gebouw. Aan elke kast worden ze vervangen door rood en zwart, en krijgt elk groen-geel uiteinde een label “DC − (min), GEEN aarding”. Maak zo’n draad nooit los en gebruik hem nooit als aarding.
- **Eerst afzetten.** De drie voedingen in de kelder krijgen 230 V via één lijn met een hoofdschakelaar in de zekeringkast aan de keldertrap. Zet die eerst af voor je een voedingskastje opent. Die lijn zit achter een verliesstroomschakelaar van 30 mA. Op de dikke kabels zelf zit geen aparte zekering: de voedingen begrenzen hun stroom zelf, onder wat de samengevoegde aders van 6 mm² aankunnen.

**Van de kelder tot aan de lamp.** Zo loopt de laagspanning (ZLVS) door het huis:

1. **Voeding in de kelder.** Drie voedingen zetten 230 V om, via een automaat van 20 A (C20): 24 V (6,5 A, 150 W), 12 V (16,7 A, 200 W) en 5 V (20 A, 100 W). Elke voeding heeft haar eigen rij klemmen, met een zekering per uitgang.
2. **Dikke kabels naar boven.** Drie kabels van ongeveer 19 m lopen naar de verdeelkast in de westwand van de badkamer: een 12G2,5 voor de 24 V en twee keer 5G6 voor de 12 V en de 5 V. Er zijn telkens meerdere aders samen gebruikt (ongeveer 30 mm²), zodat de draden niet warm worden en de spanning onderweg weinig zakt. Op 5 V gaat er toch een paar tienden volt verloren.
3. **Verdeelkast in de badkamer.** Daar komt elke spanning op een eigen klemmenstrook, met één autozekering per spanning: 15 A voor 5 V, 20 A voor 12 V en 10 A voor 24 V (nagekeken op 27 december 2026; op de oude tekening staan nog draadjes van 0,75 mm²). Alle minnen (GND) komen samen op een gemeenschappelijke strook.
4. **Power Boxen.** Van daaruit gaat een 2G6-kabel naar een Power Box voor 24 V en een voor 12 V. Elke Power Box heeft weer 7 uitgangen met elk een zekering van 0,5 mm², voor de controllers en lampen in de buurt.

Het doel is dat elke draad, van de kelder tot aan de lamp, een zekering heeft die past bij zijn dikte. Dat is nog niet overal zo: in de verdeelkast zit er één zekering per spanning, voor alle kamers samen. De leiding naar de zitplaats (living) heeft sinds 27 december 2026 als eerste haar eigen zekeringen. De tekening van dit alles staat hieronder, bij de foto van de verdeelkast in “Brandveiligheid”. Daarna volgen de details: de PowerPixels, de bediening, de systemen en de elektronica.

**Alle verlichting in de SCHuur werkt op zeer lage veiligheidsspanning (ZLVS).** Boven is er geen 230 V, behalve de leidingen naar de stopcontacten. De enige lampen op 230 V zijn de staande lampen in de slimme Eve-stopcontacten. Lichtkringen terug naar 230 V brengen is dus niet de bedoeling. Wil je later een kamer vereenvoudigen, dan doe je dat op dezelfde laagspanning: gewone schakelaars over OUT en GND van de PowerPixels (zie “Licht zonder domotica”). De controller blijft dan alleen meten en de verwarming vragen.

## Brandveiligheid: zo heb ik het risico klein gemaakt

Ik weet dat je bang bent voor brand. Dat neem ik ernstig. Ik heb 36 jaar bij Honda in de automotive engineering gewerkt, en in een auto zit precies hetzelfde: veel elektronica op 12 V, dicht bij elkaar, en het mag nooit vuur vatten. Die manier van werken heb ik hier toegepast.

| Maatregel | Wat het doet |
| --- | --- |
| **Aluminium kast rond elke installatie**, geplooid uit één plaat | Metaal brandt niet. Gaat er binnenin toch iets mis, dan blijft het in de kast en raakt het het hout van de wand niet. |
| **Alles gemonteerd op een Trespa-plaat** | Een harde, brandvertragende plaat in plaats van hout of karton. De printjes, drivers en klemmen zitten erop vast. |
| **Een zekering per lichtkring, en voor de controllers** | Autozekeringen, zoals in elke wagen, berekend op 1,25 à 1,5 keer de stroom van die kring (minstens 2 A). Bij een kortsluiting of een te zware lamp springt de zekering lang voor een draad warm kan worden. Zo is het in de gastenkamer. In de oudere kasten zitten meerdere lampen samen achter één zekering. |
| **Lage spanning, beperkte stroom per kring** | Elke lichtkring trekt maar enkele ampère. Er is geen enkele plaats waar alle stroom samen door één dun draadje loopt. |
| **Geen 230 V aan de verlichting** | Boven is er alleen 230 V aan de stopcontacten. De 230 V voor de verlichting blijft in de kelder, in drie metalen voedingskastjes, achter één hoofdschakelaar in de zekeringkast aan de keldertrap. |
| **Elke draad gelabeld en nagemeten** | Voor het opstarten meet ik elke kring op kortsluiting, ook tegen de aluminium plaat. Na een uur branden voel ik of er iets warm wordt en trek ik de klemmen na. |

Zekeringen uit de autotechniek zijn goedkoop, betrouwbaar en makkelijk te vervangen. Springt er een, vervang ze dan door een van **dezelfde waarde**, nooit zwaarder. Springt ze opnieuw, laat ze dan uit en zoek de oorzaak.

### Hoe elke kast in elkaar zit

Ik heb alle details zo secuur mogelijk gedaan, met één bedoeling: dat het zo veilig is, en voor mijn erfgenamen zo gemakkelijk mogelijk. Dit kun je in de kasten van de keuken en de eetplaats zelf nakijken (foto’s van 27 december 2026):

- **Je vindt de juiste kast.** De naam staat op het aluminium en in potlood op de plank. In dit document staan bij die twee kasten ook de schroeven aangeduid.
- **Alles heeft een naam.** Op het metaal en de plaat staat wat elke klem, zekering en kabel is, en bij elke PowerPixel welke lamp eraan hangt.
- **Vaste indeling.** Elektronica op een Trespa-plaat, aluminium erachter en eronder. De voedingen, de zekeringen, de min en de +12 V hebben elk hun eigen plaats.
- **Zekeringen achter een deksel**, apart voor 5 V en 12 V, met gewone autozekeringen die je overal koopt.
- **Alleen lage spanning.** In deze kasten zit 5, 12 en 24 V, geen 230 V.
- **Vervangen zonder solderen.** De controller zit in een voet, de sensoren zitten met een netwerkstekker (RJ45) vast, de PowerPixels klikken in elkaar.
- **Voorbereid op later.** Er liggen reservekabels klaar, met hun naam erop.
- **Een tekening en foto’s per controller**, verderop in dit document.

**Wat nog beter moet**, eerlijk is eerlijk: groen-geel is als min gebruikt en moet een label krijgen, in de keuken en de eetplaats zitten alle 12V-lampen samen achter één zekering, en enkele losse uiteinden moeten nog vast of afgedekt worden.

### Waarom er ook zekeringen in de min zitten

In vijf kasten, ook die van de keuken, zit een zekering in de **plus én in de min**. Dat is niet fout: elke draad is dan beveiligd, en bij een voeding die nergens aan de aarde ligt wordt het vaker zo gedaan. Er is wel een nadeel. Springt alleen de zekering in de **min**, dan gaan de lampen uit maar staat er nog altijd spanning op. Omdat de minnen van 5 V en 12 V in de kast samenkomen, kan de stroom dan ook een andere weg terug zoeken, langs de controller.

Onthoud daarom:

1. Iets defect? Kijk altijd **beide** zekeringen na, plus en min.
2. Zekeringen uithalen: **eerst de plus**, dan de min. Terugsteken: eerst de min, dan de plus.
3. Ga er nooit van uit dat een kast spanningsloos is omdat de lampen uit zijn. Zet de automaat “ZLVS” aan de keldertrap af, of meet het.

Mogelijk is het beter om in de min een vaste verbinding te zetten en enkel de plus te beveiligen. Dat leggen we eerst voor aan de keurder.

### Wat ik leerde bij het openen van de kasten

Op 27 december 2026 heb ik vier kasten geopend en gemeten. Dit zijn de lessen:

1. **Meet altijd twee keer:** met alle lampen uit en met alle lampen aan. In de keuken zakte de 5 V van 4,63 naar 4,34 V. Voor een ESP32 moet er minstens 4,7 V staan.
2. **Lampen uit is niet hetzelfde als geen spanning.** In de keuken blijft een klem van 12 V onder spanning, ook zonder de zekeringen van die kast.
3. **De dunste draad na de zekering bepaalt de zekering**, niet de lamp. Is de draad te dun, neem dan een kleinere zekering of een dikkere draad.
4. **Lees het getal op de zekering zelf**, niet enkel de kleur of het label.
5. **Zet op elk deksel** waar de kring naartoe gaat, de spanning en de ampère. Zet ook “LEEG” bij een lege plaats.
6. **Plus en min moeten even dik zijn.** Er loopt dezelfde stroom door.

| Soepele draad, blank koper | Doorsnede | Zekering, hoogstens |
| --- | --- | --- |
| ongeveer 1,1 mm | 0,75 mm² | 5 A |
| ongeveer 1,3 mm | 1 mm² | 7,5 A |
| ongeveer 1,6 mm | 1,5 mm² | 10 A |
| ongeveer 2,1 mm | 2,5 mm² | 15 A |

**Een draad op een zekeringblok zetten:** automaat “ZLVS” af, 7 mm strippen, een blauwe vrouwelijke vlakstekker krimpen met de krimptang, er stevig aan trekken, een hoesje erover. Eerst de spanning meten, dan pas de zekering insteken. In een schroefklem komt een adereindhuls. Aftakklemmen die door de mantel snijden, zijn enkel goed voor één klein lampje.

**Zo ziet dat eruit in de praktijk.** Hieronder de montageplaat van de gastenkamerkast, voor ze in haar aluminium kast ging. Meer foto’s van de kasten, open en op hun plaats, staan bij elk systeem verderop: de gastenkamerkast op tafel met haar geplooide aluminium plaat (bij de gastenkamer), en de kast van de Wasplaats en ACCESS in de houten wand.

*Image: Trespa-montageplaat van de gastenkamer-kast*

*De witte Trespa-plaat van de gastenkamerkast, nog op tafel. Links de klemmen met zekeringen voor 5, 12 en 24 V, daarna de controllers van ACCESS3 en de gastenkamer (onder de blauwe kapjes) en de PowerPixels. Daarboven de bedradingstekening. Niets zit op hout: alles op Trespa, en die plaat gaat in een aluminium kast.*

*Image: De open aluminium kast van de gastenkamer met de Trespa-plaat*

*Dezelfde plaat, nu in haar aluminium kast, die open op tafel ligt. Achteraan zie je het geplooide aluminium, onderaan de witte Trespa-plaat waar alles op vastzit. Op het aluminium zitten de autozekeringen in hun houders (geel en rood) en de verdeelstrips voor GND en +V. Elke draad heeft een label. Dicht hangt de kast boven de ingangsdeur van de gastenkamer.*

*Image: 3 voedingskasten in de SCH kelder*

*De drie voedingskasten in de kelder van de SCHuur. Op de deuren staat wat erin gaat en eruit komt: 230 V (16 A) in, en 5 V (70 A), 12 V (13 A) en 24 V (6,5 A) gelijkstroom uit. Die opschriften zijn ouder: de 230 V komt nu van een automaat van 20 A, en de 5V-voeding van 70 A is vervangen door een van 20 A.*

*Image: Eén van de 3 voedingskasten in de SCH kelder*

*Eén voedingskast open: de voeding (rechts) en twee verdeelstrips, in een metalen kast.*

*Image: Verdeelkast met fuses in de badkamer W wand*

*De verdeelkast in de westwand van de badkamer. Hier komen de dikke leidingen uit de kelder toe, en zitten de zekeringen voor 5, 12 en 24 V.*

![De open verdeelkast in de badkamer, 27 december 2026](fotos/album/verdeelkast_badkamer_open.jpg)

*De verdeelkast open (27 december 2026). Links komen 5, 12 en 24 V uit de kelder toe, met meerdere aders samen. In het midden de zekeringen, met label: 5 V (15 A), een lege plaats, 12 V (20 A) en 24 V (10 A). Rechts, na de zekeringen, vertrekken de kabels en de rode draden naar de kamers. Onderaan de twee strips van de min.*

*Vooraan links het zekeringblokje van de zitplaats (ZITPL, de kast beneden in de living): 5 V en 12 V, elk 10 A. De vijfaderige kabel naar beneden is 2,5 mm². Bruin is de plus van 5 V, **blauw de plus van 12 V**, en de twee zwarte draden zijn de min, doorverbonden met een klemmetje. De groen-gele draad was niet gebruikt en is afgeknipt.*

![Het tweede zekeringblokje, rechts van de verdeelkast](fotos/album/verdeelkast_badkamer_blokje_rechts.jpg)

*Het tweede zekeringblokje, rechts van de verdeelkast. Van links naar rechts: de spots van de badkamer (24 V, 3 A; op de foto staat nog 2 A), het terras (24 V, 2 A), zolder, bed en audio samen (12 V, 3 A) en de controller van de badkamer, BADK (5 V, 3 A). Het staat op het deksel en op het hout. Elke kring heeft hier haar eigen zekering. Op de draden zelf hangt tape met de naam: “24V SPOTS”, “BADK AUDIO 12V” en “ZOLDERS, 3 m ledstrip, 12 V, 3,4 A max”.*

*Image: Voeding en verdeling van de laagspanning (ZLVS)*

*De laagspanning van de SCHuur in één tekening. Links de drie voedingen in de kelder (24, 12 en 5 V), in het midden de verdeelkast hierboven (in de westwand van de badkamer, aan de kant van de slaapkamer), rechts twee Power Boxen. Bij de dikke kabels zijn telkens meerdere aders samen op één klem gezet, zoals je op de foto ziet. Rood is plus, zwart is min (GND). De stippellijntjes zijn de zekeringen.*

*Image: Voorbereiding bedrading op muur*

*De bedrading op de muur, in voorbereiding.*

*Image: De bedradingskast in voorbereiding*

*Een bedradingskast in voorbereiding.*

## Licht zonder domotica: de PowerPixel overbruggen

Dit is het belangrijkste hoofdstuk voor wie de domotica niet vertrouwt: **elke lamp die via een PowerPixel brandt, kun je ook zonder controller, zonder Wi-Fi en zonder software aanzetten.** Je verbindt gewoon twee klemmen met elkaar. Zo werken jouw schakelaars in de gastenkamer nu al.

### Hoe een PowerPixel werkt

Een PowerPixel is een printje dat ik zelf ontworpen heb. Voor de controller lijkt het een gewoon ledje in een ledstrip: hij stuurt er een kleur naartoe over één datadraad. Maar in plaats van een ledje zitten er drie zware schakelaars op (MOSFET’s), die een lamp tot enkele ampère aan of uit zetten, of dimmen.

**Drie kanalen: rood, groen en blauw.** Een ledje in een ledstrip zijn eigenlijk drie ledjes in één: rood, groen en blauw (RGB). Het chipje dat ze stuurt, een **WS2811**, krijgt van de controller drie getallen van 0 tot 255, één per kleur. Elke kleur dimt het apart, door ze heel snel aan en uit te zetten (PWM). Door de drie te mengen krijg je elke kleur.

Op een PowerPixel zit hetzelfde chipje, maar elke uitgang stuurt een eigen MOSFET. Een PowerPixel heeft dus **drie kanalen, R, G en B**, die elk apart schakelen en dimmen. Tussen het chipje en elke MOSFET zit nog een optocoupler (PC817): een lichtje en een lichtsensor in één behuizing. Zo blijven de datadraad en de stroom van de lampen elektrisch gescheiden.

- **Een RGB-strip:** het rood, groen en blauw van de strip komen elk op hun eigen kanaal. Op de pagina `/settings` kies je de kleur.
- **Een gewone witte lamp:** dan verbind ik de drie kanalen met elkaar (zie hieronder) en kies ik in `/settings` de kleur wit. De hoogste van de drie waarden bepaalt hoe fel de lamp brandt.

**Hoeveel stroom per kanaal?** De MOSFET is een **NCE30H12K**. Volgens de fabrikant kan hij tot 30 V en 120 A aan, en als hij aan staat heeft hij maar ongeveer 3 milliohm weerstand. Bij 4 A wordt hij dus amper warm: 4 × 4 × 0,003 = ongeveer 0,05 W. De grens ligt dus niet bij de MOSFET, maar bij het **koper op de print**. Op de PowerPiXel-TRIO v4.0 is de smalste baan van een kanaal, die van de MOSFET naar de OUT-klem, ongeveer **2 mm** breed. De baan naar GND is ongeveer 3 mm breed. Het koper is de standaarddikte van JLCPCB: 35 µm (1 oz). Volgens de gangbare rekenregel voor prints (IPC-2221) kan zo’n baan van 2 mm ongeveer **4 A** dragen als ze 10 °C warmer mag worden, en ongeveer 5 A bij 20 °C. Ik reken dus op **4 A per kanaal**. Daarom zit er op elke lichtkring een zekering op maat.

*Image: De print van de PowerPiXel-TRIO v4.0*

*De print van de PowerPiXel-TRIO v4.0 (EasyEDA). Bovenaan de datadraad (PiXel-line) met het chipje (IC) en de drie optocouplers (OC-R, OC-G, OC-B). Onderaan de drie MOSFET’s (QR, QG, QB), elk met een brede koperbaan naar zijn OUT- en GND-klem. Rood is koper aan de bovenkant, blauw aan de onderkant.*

**Meer stroom: kanalen parallel met brugjes.** Heeft een lamp meer stroom nodig, dan soldeer ik **brugjes** tussen de OUT-punten van de kanalen. Dan verdeelt de stroom zich over twee of drie MOSFET’s en koperbanen: met twee kanalen ongeveer **8 A**, met alle drie ongeveer **12 A**. Het brugje, de draad naar de lamp en de GND-draad moeten dan wel de hele stroom aankunnen, en de zekering past zich daaraan aan. In de gastenkamer blijft alles ruim binnen de grens: de badkamer trekt 4 A, verdeeld over drie kanalen, dus ongeveer 1,3 A per kanaal.

*Image: De brugjes op de PowerPixels van de gastenkamer*

*De PowerPixels van de gastenkamer van dichtbij. De witte draadjes zijn de brugjes: ze verbinden de OUT-punten van de drie kanalen, zodat de drie MOSFET’s (de zwarte blokjes met een metalen lip) samen één lamp schakelen. De kleinere zwarte chipjes eronder zijn de optocouplers.*

**Waarom ik er fier op ben.** Toen ik de PowerPixel bedacht, had niemand zoiets gemaakt. Adresseerbare ledstrips bestonden al, maar niemand gebruikte dat slimme dataprotocol om zware lampen te schakelen en te dimmen. Ik wel.

**Daisy-chainen: één draad voor alle lampen.** (Daisy-chainen betekent letterlijk “aan elkaar rijgen als een madeliefjesketting”. Denk aan een trein: de locomotief, de controller, trekt alleen de eerste wagon, en elke wagon hangt aan de vorige. De controller stuurt een rij pakjes met getallen mee. Elke PowerPixel neemt het eerste pakje voor zichzelf en geeft de rest door aan de volgende wagon. Zo heeft geen enkele lamp een eigen draad naar de controller nodig.) Elke PowerPixel heeft een ingang (IN) en een uitgang (OUT), met elk drie draden: GND, data en +5 V. Je hangt ze achter elkaar, als de kralen van een ketting: de OUT van de ene in de IN van de volgende. Zo gaat het:

1. De controller stuurt over de datadraad een lange reeks getallen: drie per pixel (rood, groen, blauw), voor alle pixels na elkaar.
2. De eerste PowerPixel houdt de eerste drie getallen voor zichzelf en stuurt de rest door naar zijn OUT.
3. De tweede doet hetzelfde met de volgende drie, enzovoort, tot de laatste.
4. Elke pixel maakt het signaal ook opnieuw mooi en sterk voor hij het doorgeeft. Daarom mag de ketting lang zijn.

De voordelen:

- **Één datadraad** stuurt een hele reeks lichtkringen. Er loopt geen aparte stuurdraad per lamp van de controller naar de kast.
- **Elke lamp apart** aan, uit en dimbaar, met één pin van de controller.
- **Gewone ledjes en PowerPixels door elkaar** op dezelfde ketting. In de gastenkamer hangt na de vijf PowerPixels nog een strook van 11 gewone ledjes rond het podium.
- **Uitbreiden is eenvoudig:** een lichtkring erbij is een PowerPixel achteraan de ketting erbij, en een regel in `/settings`.
- **Bekende software:** voor de controller is het een gewone ledstrip, dus de gekende bibliotheken voor ledstrips werken meteen.
- **Veilig gescheiden:** dankzij de optocouplers komt de stroom van de lampen nooit op de datadraad of bij de controller.
- **Goedkoop:** een PowerPixel kost een fractie van een gekeurd relais of een dimmer per lamp.

**Het schema, van links naar rechts.** Zo loopt het signaal door de PowerPixel:

*Image: Het schema van de PowerPiXel-TRIO*

*Het schema van de PowerPiXel-TRIO (rev 5.0, december 2020, getekend in EasyEDA).*

1. **IN (links onderaan):** GND, data (DI) en +5 V komen binnen. De +5 V voedt het chipje via een weerstand van 150 ohm en een condensator van 100 nF, die storingen opvangt.
2. **De WS2811 (midden):** leest zijn drie getallen en zet zijn drie uitgangen (OUTR, OUTG, OUTB) aan en uit, zo snel dat het een dimniveau wordt. Wat hij niet nodig heeft, gaat via DO en een weerstand van 33 ohm naar **OUT (rechts onderaan)**, naar de volgende pixel. GND en +5 V lopen gewoon door.
3. **De optocouplers PC817:** elke uitgang van de WS2811 laat het lichtje in een PC817 branden, met een vaste stroom van 18,5 mA. Aan de andere kant ziet een transistor dat licht. Tussen beide is er geen elektrische verbinding.
4. **De MOSFET’s NCE30H12K (rechts):** de transistor van de PC817 zet de 10 à 12 V van de lampvoeding (+5-12V) via een weerstand van 1 kOhm op de gate van de MOSFET, en die gaat open. Een weerstand van 10 kOhm trekt de gate terug naar nul, zodat de MOSFET zeker uit gaat. Per kanaal brandt dan ook een indicatieledje (rood, groen of blauw) met een weerstand van 470 ohm.
5. **De uitgangen OUT-R, OUT-G en OUT-B,** elk met een eigen PGND. Daartussen hangt de lamp, met haar plus aan de +12 V.

Let op de **twee massa’s**: GND is de massa van het signaal (de controller), PGND de massa van de lampvoeding. Ze zijn bewust niet met elkaar verbonden. Daarom kan een kortsluiting of een stroomstoot bij de lampen de controller niet bereiken.

De lamp hangt zo:

```
 +12 V ──── LAMP ──── OUT ┐
                          │  PowerPixel: verbindt OUT met GND
                          │  als de controller "aan" zegt
   min (GND) ──────────────┘
```

- De **plus** (+12 V) gaat altijd rechtstreeks naar de lamp, via de zekering van die kring.
- De PowerPixel zit aan de **min-kant**. Als de controller “aan” zegt, verbindt hij **OUT met GND** en brandt de lamp.
- Een klein ledje op de print toont of het kanaal aan staat.

*Image: PowerPixel\_4.0 geleverd uit China*

*PowerPixel 4.0, zoals ze uit China geleverd worden.*

*Image: WS2811S = Addresseerbare pixel IC voor PowerPiXel*

*Het hart van elke PowerPixel: een WS2811S, hetzelfde chipje als in een adresseerbare ledstrip. Daarom denkt de controller dat hij gewoon een ledje aanstuurt.*

*Image: Eerste PowerpiXel-TRIO experiment*

*Zo begon het: mijn eerste proef met een PowerPixel met drie kanalen (TRIO).*

*Image: FadePiXel & PowerPiXel QUATTRO experiment*

*Proeven met de FadePiXel en de PowerPiXel QUATTRO, met vier kanalen.*

*Image: Eerste generatie PowerPiXel met zware MosFETs*

*De eerste generatie PowerPixels, met zware MOSFETs als schakelaar.*

### De PowerQuad (Quattro): vier lampen aan één stekker

Naast de PowerPixel tekende ik nog een tweede printje om zware lampen te schakelen: de **PowerQuad**, of kortweg de Quattro. Hij doet hetzelfde werk, maar op een andere manier. Je gebruikt hem als je vier lampen dicht bij de controller wilt schakelen en dimmen, en daarvoor vier pinnen van de controller vrij hebt.

De PowerQuad heeft dezelfde uitgangen als een PowerPixel, maar **vier kanalen** in plaats van drie. Er zit **geen WS2811-chipje** op: de controller stuurt elk kanaal rechtstreeks, met een eigen pin en een eigen PWM-signaal, via een RJ45-stekker (“4x PWM IN”). Eén gewone UTP-kabel brengt zo vier lampen onder controle.

**Eigenlijk een module met vier relais, maar dan elektronisch.** Je kent misschien de blauwe modules met vier relais, die met een klein signaal van een controller vier gewone schakelaars bedienen. De PowerQuad doet hetzelfde, maar met MOSFET’s in plaats van relais: met een heel klein stuurstroompje legt hij om het even welke stroomvoerende draad aan de massa. Er klikt niets, er slijt niets, en je kunt ook dimmen. Eén verschil moet je wel kennen: een relais kan ook 230 V wisselstroom schakelen, de PowerQuad alleen **gelijkstroom tot 30 V**, aan de min-kant van de lamp.

*Image: Een module met 8 relais en een module met 2 relais*

*Twee klassieke relaismodules: links met 8 relais, rechts met 2. De controller stuurt ze via de pinnen IN1, IN2 enzovoort. De goede relaismodules, zoals de grote hier, gebruiken per kanaal dezelfde optocouplers (PC817, de kleine zwarte chipjes) als mijn PowerPixels en de PowerQuad. Het verschil zit in de schakelaar zelf: hier een relais dat klikt, op de PowerQuad een MOSFET.*

*Image: De PowerQuad v1.0*

*De PowerQuad v1.0: vier geschakelde uitgangen op één print (OUT-1 tot OUT-4, elk met zijn GND).*

*Image: Het schema van de PowerQuad*

*Het schema van de PowerQuad (rev 1.0, december 2020, EasyEDA).*

Zo werkt hij:

1. **RJ45 (links):** één ader brengt VCC, één ader de signaalmassa (SGND), en vier aders komen van vier PWM-pinnen van de controller.
2. **De optocouplers PC817:** het lichtje in elke PC817 hangt tussen VCC en een PWM-pin, met een weerstand van 220 ohm. Trekt de controller zijn pin laag, dan loopt er stroom en gaat het lichtje aan. Volgens de notitie op het schema is dat 23 mA bij 5 V.
3. **De uitgang** is precies dezelfde als bij de PowerPixel: per kanaal een **NCE30H12K**, met 1 kOhm naar de gate, 10 kOhm naar PGND en een indicatieledje (CH1 tot CH4). De vier uitgangen heten O-1 tot O-4, elk met een eigen PGND.
4. Ook hier zijn de signaalmassa (SGND) en de massa van de lampen (PGND) gescheiden.

**Het verschil met de PowerPixel.** Een PowerPixel hangt in een ketting aan één datadraad, dus je kunt er veel achter elkaar hangen. Een PowerQuad heeft vier pinnen van de controller nodig, maar is eenvoudiger: er zit geen chipje tussen. Wil je dimmen, dan stuurt de controller een PWM-signaal. Wil je niet dimmen, dan volstaat zelfs een **gewone pin die aan of uit staat**: dan kan elke controller hem sturen, ook een die geen PWM kan.

**Stroom per kanaal.** De print is op dezelfde manier getekend. Ik heb ze nagemeten: de koperbaan van elke MOSFET naar zijn OUT- en GND-klem is ongeveer 3 mm breed, en wordt ongeveer 2 mm aan de soldeerpunten van de klem. Met hetzelfde koper (35 µm) kom je dus op dezelfde grens als bij de PowerPixel: **ongeveer 4 A per kanaal**. Met brugjes tussen de uitgangen ongeveer 8 A voor twee kanalen, 12 A voor drie en 16 A voor alle vier, als de draden en de zekering dat ook aankunnen.

**Aan een ESP32: VCC op 3,3 V.** Het schema rekent met 5 V op VCC, zoals bij de Photon. Een pin van de ESP32 verdraagt geen 5 V, dus aan een ESP32 zet je **3,3 V op VCC**. Er loopt dan ongeveer 9 mA door het lichtje van de optocoupler, en dat is genoeg: op 3,3 V werken de optocouplers en de MOSFET’s perfect, dat heb ik getest.

*Image: De print van de PowerQuad v1.0*

*De print van de PowerQuad v1.0. Bovenaan de RJ45 voor de vier PWM-signalen, in het midden de vier optocouplers (OC-1 tot OC-4), onderaan de vier MOSFET’s (Q1 tot Q4) met hun brede koperbanen naar OUT en GND.*

### Overbruggen: de lamp aanzetten zonder controller

Wat de PowerPixel doet, kan elk contact doen: **verbind OUT met GND, en de lamp brandt op volle kracht.** Daar is geen controller, geen Wi-Fi en geen software voor nodig. Alleen de 12V-voeding en de zekering van die kring moeten in orde zijn.

Zo kun je:

- **een lamp testen:** een draadje tussen OUT en GND. Brandt de lamp, dan zijn lamp, kabel en zekering goed en ligt het probleem bij de PowerPixel of de controller.
- **een gewone schakelaar plaatsen:** parallel over OUT en GND. Dat is wat er in de gastenkamer gebeurt met jouw schakelaars S1, S2 en S3.
- **een ander toestel laten schakelen:** elk toestel met een droog contact (een relais) mag erover, bv. een tijdschakelaar of een slimme relaismodule die rechtstreeks in Google Home zit.

Goed om te weten:

- Het is altijd **of-of**: de lamp brandt als de controller óf de schakelaar aan staat. Staat de schakelaar aan, dan kan de controller de lamp niet uitzetten of dimmen.
- De controller **ziet niet** dat een lamp via de schakelaar brandt. Het ledje op de PowerPixel brandt wel.
- Het contact moet de stroom van de kring aankunnen: tot 5 A voor de badkamer van de gastenkamer. Een gewone lichtschakelaar kan dat ruim.
- Het blijft 12 V: geen gevaar voor een schok. Verbind wel nooit OUT met **+12 V**: dat is een kortsluiting en de zekering springt.

### Voorstel: noodschakelaartjes op elke kast

Nu hebben alleen de drie lampen van de gastenkamer met een schakelaar zo’n uitweg. **Dat wil ik met jou bespreken:** zetten we nu systematisch bij elke kast een **rij schakelaartjes**, één over OUT en GND van elke PowerPixel, met een label per lichtkring? Daar zouden we een printje met de nodige gaten voor kunnen laten maken. De PowerPixel heeft al een aansluiting voor zo’n schakelaar. Dan kan iedereen in geval van nood elke lamp aanzetten, ook als er in die kamer geen muurschakelaar is en de gsm niets doet. Of doen we dat (nog) niet?

**Welk schakelaartje:** een **miniatuur-tuimelschakelaar** (toggle), zoals hieronder. Die kan ongeveer 5 A bij 28 V gelijkstroom aan, ruim genoeg voor een lichtkring. Elk schakelaartje komt in een gat van ongeveer 6 mm, en ik zet er 8 naast elkaar in een aluminium strip, met een label per lichtkring. Ik heb er een reeks van in voorraad.

*Image: Miniatuur-tuimelschakelaar met schroefdraad om in een plaat te monteren*

*Een miniatuur-tuimelschakelaar zoals bij [McMaster-Carr](https://mcmaster.com/products/miniature-toggle-switches). Met de schroefdraad en de moer zet je hem vast in een geboorde alu-strip.*

*Image: Miniatuur-tuimelschakelaar van E-Switch met moeren en sluitringen*

*Een gelijkaardig type van [E-Switch](https://e-switch.com/product-catalog/power-rated), met de moeren en sluitringen voor de montage.*

Staat zo’n schakelaartje op “aan”, dan brandt de lamp voluit en kan de controller ze niet uitzetten. Daarom krijgt de strip een duidelijk label: **normaal alle schakelaars UIT**.

## Bediening

Je bedient de SCHuur op vier manieren. Je gewone schakelaars blijven daarnaast altijd werken.

| Manier | Waar | Wat je ermee doet | Stand |
| --- | --- | --- | --- |
| De pagina van een controller | `http://192.168.0.75` (gastenkamer), `.70` (HVAC), enz. | Alles zien en instellen voor die ene kamer of installatie. Instellingen via `/settings` | Werkt |
| De Portal op de RPi | `http://192.168.0.50:3000` | Alle controllers samen op mooie pagina’s, met grafieken van energie en stroomprijzen | Werkt |
| Apple Home | De Woning-app op mijn iPhone | Lampen, thermostaat, vocht, beweging en CO2 van de gastenkamer, plus de buitenlichten | Werkt, gastenkamer sinds 9/12 |
| Google Home | De Google Home-app op jouw Android | Hetzelfde als Apple Home, via dezelfde bridge | Nog te koppelen en te testen |

### Google Home, eerlijk uitgelegd

Ik weet dat je liever Google gebruikt dan Apple. Daarom heb ik veel werk gestoken in **Matter**: een standaard die Apple, Google, Amazon en Samsung samen afspraken. Op de RPi draait **Matterbridge**, een programma dat onze controllers vertaalt naar Matter.

- **Eén bridge, twee apps.** Een Matter-toestel mag aan meerdere apps tegelijk gekoppeld zijn. Dezelfde bridge die in mijn Apple Home zit, kan dus ook in jouw Google Home. Niets hoeft dubbel gebouwd te worden.
- **Je hebt een Google-hub nodig.** Google laat Matter-toestellen alleen werken via een hub in huis die Matter kent, bv. een Nest Mini (2e generatie), een Nest Hub of een Google TV Streamer. Die hub moet op hetzelfde netwerk als de SCHuur.
- **Koppelen gaat zo:** ik maak een koppelcode aan op de bridge, jij kiest in Google Home *Toestel toevoegen → Matter* en tikt die code in.
- **Wat (nog) niet zeker is:** Google Home toont niet elk soort Matter-toestel even mooi als Apple Home. Een lamp en een thermostaat wel; een CO2-meter of iets ongewoons soms niet of maar half. Ik heb het nog niet met Google getest. Dat doen we samen.
- **Altijd een uitweg.** Wat Google Home niet toont, zie je wel op de Portal of op de pagina van de controller, in elke browser.

### Van buitenaf: Tailscale

Thuis zit je op hetzelfde netwerk en open je alles rechtstreeks. Onderweg gebruik je **Tailscale**: een privé-tunnel waarmee je gsm of laptop doet alsof hij thuis op de Wi-Fi zit. Installeer de app (Android, Windows en ChromeOS) en ik geef je toegang tot mijn Tailscale-netwerk.

### Jouw keuze: mijn bridge of een eigen RPi

Een bridge leest alleen de `/json` van de controllers en vertaalt die naar Matter. Twee bridges mogen dezelfde controller dus tegelijk uitlezen. Je kunt kiezen, en later wisselen zonder iets aan de controllers te veranderen.

|  | A. De bridge in de SCHuur gebruiken | B. Een eigen RPi 3B+ met Matterbridge |
| --- | --- | --- |
| Starten | Meteen: ik geef je een koppelcode | Matterbridge installeren en een uitgeklede kopie van mijn plugin |
| Wat je ziet | Wat in mijn bridge zit (eventueel alleen jouw deel) | Alleen jouw eigen toestellen |
| Afhankelijk van | Mijn RPi: herstart die, dan is het bij jou ook even weg | Niets: volledig onafhankelijk |
| Onderhoud | Ik | Jij (met hulp) |
| Kost | Niets | Een RPi 3B+, goedkoop en ruim genoeg |

**Mijn voorstel:** begin met A, dan werkt het meteen en zie je hoe Matter werkt. Stap over naar B als je meer eigen toestellen hebt of zelf wilt sleutelen.

### Waarom (nog) geen Home Assistant?

Je hoort vaak: “koop een Raspberry Pi 5 en installeer Home Assistant”. Dat is een sterk programma, maar voor jou is het nu een omweg:

- **Het werk is al gedaan.** De Matterbridge draait en is getest met Apple Home. Google Home is een extra koppeling, geen nieuw systeem.
- **Geen tweede systeem om te onderhouden.** Home Assistant is een volledig apart systeem met eigen updates en back-ups. En om in Google Home te komen, heeft het zelf ook weer een Matter-bridge nodig.
- **Kostprijs.** Een RPi 5 met voeding, behuizing en SSD kost al gauw 200 à 250 euro. Voor een Matter-bridge volstaat een RPi 3B+.
- **Doorgroeien kan altijd.** Wil je later veel toestellen van andere merken combineren, of camera’s, dan kijken we samen opnieuw.

## De webpagina’s: alle links

Elk toestel heeft een eigen webpagina. Je hebt geen app nodig: een browser op je gsm, MacBook of Chromebook volstaat. Thuis werken alle links hieronder meteen. Van buitenaf gaat het via Tailscale (zie Bediening), en de Portal vraagt dan een login.

*Image: Schema van de SCHuur: jij, de Raspberry Pi en het Dashboard, en daaronder alle controllers, elk apart bereikbaar*

*Alles vormt één geheel: de Raspberry Pi en het Dashboard lezen alle controllers uit (grijze lijnen). Maar elke controller heeft ook zijn eigen pagina, die je rechtstreeks opent (blauwe stippellijn). Valt de RPi of het Dashboard uit, dan werkt alles eronder gewoon verder.*

### De Portal op de Raspberry Pi: alles samen

Begin hier. De Portal haalt de gegevens van alle controllers op en toont ze samen.

| Pagina | Link | Wat je ziet |
| --- | --- | --- |
| Startpagina | <http://192.168.0.50:3000> | Overzicht van alle controllers, met een tegel per systeem en per kamer |
| Verwarming (HVAC) | [/hvac.html](http://192.168.0.50:3000/hvac.html) | Kringen, pompen, ventilatie |
| Zonneboiler (ECO) | [/eco.html](http://192.168.0.50:3000/eco.html) | Temperaturen in de boiler, collector, pomp |
| Energie en stroomprijs | [/epex-grafiek.html](http://192.168.0.50:3000/epex-grafiek.html) | Stroomprijzen voor 48 uur, zon, net en de kost per dag |
| Energie-matrix | [/12x4\_matrix.html](http://192.168.0.50:3000/12x4_matrix.html) | Het lampjesbord van Smart Energy, op je scherm |
| Verlichting | [/verlichting.html](http://192.168.0.50:3000/verlichting.html) | Alle lampen van de kamers samen |
| Buitenlicht (ACCESS) | [/access.html](http://192.168.0.50:3000/access.html) | De buitenlichten en bewegingsmelders per muur |
| Een kamer | via een tegel op de startpagina | Temperatuur, vocht, CO2, lampen van die kamer |
| Dashboard-matrix | [/matrix.html](http://192.168.0.50:3000/matrix.html) | Het 16 × 16 lampjesbord, op je scherm |
| Matter-bridge | <http://192.168.0.50:8283> | De koppeling met Apple Home en Google Home: koppelcode, gekoppelde apps, log |

### De pagina van elke controller: rechtstreeks

Werkt de Portal niet, dan open je de controller zelf. Elke controller heeft dezelfde soort pagina’s:

- **`/`** de gewone pagina, om te kijken en te bedienen;
- **`/settings`** de instellingen (alleen aanpassen als je weet wat je doet);
- **`/json`** alle meetwaarden als tekst (zie de Terminal-oefeningen in het leertraject);
- **`/update`** een nieuwe versie opladen.

| Controller | Gewone pagina | Extra |
| --- | --- | --- |
| Dashboard | <http://192.168.0.60> |  |
| HVAC | <http://192.168.0.70> | [/settings](http://192.168.0.70/settings) |
| ECO-boiler | <http://192.168.0.71> | [/charts](http://192.168.0.71/charts): grafieken van het laatste uur |
| Smart Energy | <http://192.168.0.73> | [/tesla](http://192.168.0.73/tesla): de Tesla laden of stoppen |
| ROOM gastenkamer | <http://192.168.0.75> | [/advanced](http://192.168.0.75/advanced): alle lampen, verwarming en ventilatie in detail |
| ROOM Eetplaats (testbord) | <http://192.168.0.80> of [eetplaats.local](http://eetplaats.local) | [/advanced](http://192.168.0.80/advanced) |
| ACCESS3 (buitenlicht oost) | <http://192.168.0.84> |  |

De andere kamers (.76 tot .79 en .81) en ACCESS1 en 2 krijgen hun pagina zodra ze op een ESP32-C6 draaien. Tot dan zie je ze alleen op de Portal.

**Tip:** zet de Portal en de pagina van de gastenkamer als bladwijzer op je gsm, of als icoon op je startscherm.

## De systemen, één per één

### HVAC: verwarming en ventilatie

De HVAC-controller is de **uitvoerder** van de verwarming. Hij vraagt elke 10 seconden aan elke kamer wat ze nodig heeft, en aan de ECO-boiler hoeveel warmte er in de boiler zit. Dan zet hij de juiste relais aan of uit.

- **7 verwarmingskringen**, elk met een eigen relais. Een kring gaat aan als de kamer erom vraagt, of als een gewone muurthermostaat erom vraagt.
- **2 pompen:** één voor de SCHuur en één voor de WONing.
- **Ventilatie:** de Begetube-unit krijgt een snelheid via een PWM-signaal, dat een AnaBoX omzet naar 0–10 V. Net zoals bij jouw ventilatie thuis.

**Stand:** testopstelling op een bord in mijn slaapkamer. De **echte verwarming wordt nog gestuurd door de oude Photon S-HVAC**. Pas als de nieuwe controller weken zonder fouten draait, neemt hij het over.

*Image: Beide huidige kastjes voor S-HVAC met Photon*

*De twee huidige kastjes van S-HVAC in de kelder, nog met de Photon: links de relaiskast, rechts de controller.*

*Image: HVAC testopstelling (opvolger voor in kelder)*

*De HVAC-testopstelling op het Zarlar shield met de ESP32-C6. Die komt later in de plaats van de Photon in de kelder.*

*Image: AnaBoX zoals voor 0-10V ventilatieunit*

*Het schema van de AnaBoX v2.0: die maakt van het PWM-signaal van de controller 0 tot 10 V voor de ventilatie-unit.*

*Image: Demo bordje voor maarten voor de ventilatie 0-10V DC regeling*

*Een demobordje voor jou, Maarten: een ESP32 met een AnaBoX om de 0-10 V-regeling van de ventilatie te leren kennen.*

*Image: S-HVAC relaismodule kast in kelder SCHuur*

*Van dichtbij: de relaiskast van S-HVAC in de kelder van de SCHuur.*

![De relaiskast van S-HVAC, open](fotos/album/s_hvac_relaiskast_open.jpg)

*De relaiskast van S-HVAC, open (28 december 2026). De ledjes van de pomp, de badkamer, de eetplaats en de gastenkamer branden: die drie kamers vragen warmte.*

| Relais | Etiket | Bedient |
| --- | --- | --- |
| IN1 | PUMP | pomp van de vloerverwarming |
| IN2 | BK | badkamer |
| IN3 | ZP | zitplaats |
| IN4 | EP | eetplaats |
| IN5 | KK | keuken |
| IN6 | IK | inkom |
| IN7 | WP | wasplaats |
| IN8 | BB | gastenkamer |
| Klein printje | ECO-WON, ECO-SCH | pompen die de warmte van de ECO-boiler naar de WONing of de SCHuur sturen |

**De pomp volgt vanzelf.** Elk van de zeven kringen stuurt via een diode ook het relais van de pomp. Staat er één kring aan, dan draait de pomp mee.

**Blijft een kamer koud?** Kijk naar haar ledje:

- **Ledje uit:** de vraag om warmte komt niet aan. Kijk naar de thermostaat, de controller van die kamer of de berichten op de HVAC-pagina van de portal.
- **Ledje aan:** de vraag komt aan. Zoek het dan bij de kring, de pomp of de boiler.

**Let op:** in deze kast staat **230 V**. Kijk enkel naar de ledjes en raak niets aan zolang de stroom op staat.

*Image: S-HVAC Photon controller kastje in de kelder*

*Het kastje met de Photon van S-HVAC, ook in de kelder.*

*Image: S-HVAC Photon Thermostaat en Ventilatieaansluitingen*

*De aansluitingen voor de thermostaten en de ventilatie op S-HVAC.*

*Image: IO-eXboX assembled (2017)*

*De IO-eXboX (2017): een print met extra in- en uitgangen.*

*Image: IO-eXboX IO expander gebruikt in S-HVAC*

*De IO-eXboX in S-HVAC. Zo krijgt de Photon genoeg uitgangen voor alle kringen en pompen.*

*Image: Bedradingsschema HVAC*

*Het bedradingsschema van de HVAC in de Photon-tijd. Bovenaan de kelder: de thermostaten en CO2-sensoren van de kamers, de IO-eXboX met zijn MCP23017 (I2C-adres 0x20) en de relais van de verwarmingskringen en pompen. Daaronder de DS18B20-temperatuursensoren op de T-Bus (boilers, ventilatie, voedingen) en de controller in de living met zijn PowerPixels. Onderaan de controller van de ECO-boiler. Rechts de lijst van alle 16 in- en uitgangen van de IO-eXboX.*

*Image: HVAC-regelaar in de kelder, vereenvoudigd*

*Een eenvoudigere tekening van dezelfde HVAC in de kelder. Links de kabels van de thermostaten en temperatuursensoren, in het midden de IO-expander (MCP23017 op de I2C-bus) en de controller op zijn PhotoniX shield, rechts het relaisbord. Rechtsonder staat in gewone woorden wat elk deel doet.*

*Image: Relaisbord van de HVAC*

*Een detail: de IO-expander (box 2) en het relaisbord (box 1) in de kelder. Elk relais schakelt een kring of een pomp: de 8-relaismodule voor de verwarming, de 4-relaismodule voor de ventilatiekleppen en de pompen van de ECO-boiler. De 230 V komt binnen via een stekker.*

*Image: Bégétube Ventilatieunit control module aansluitingen in kelder*

*De aansluitingen op de stuurmodule van de Bégétube-ventilatie in de kelder. Hier komt de 0-10 V van de AnaBoX toe.*

*Image: Eerste AnaBoX PCB (2017)*

*De eerste print van de AnaBoX (2017).*

*Image: Nieuwe HVAC kastjes met Zarlar shield*

*De nieuwe HVAC-kastjes met het Zarlar shield. Die komen in de plaats van de Photon-kastjes hierboven.*

### ECO-boiler: de zonneboiler

Een boiler van 490 liter krijgt warmte van de zonnecollector op het dak en van de twee houtkachels.

- De controller meet de collector op het dak en 6 lagen in de boiler. Daaruit berekent hij hoeveel energie (kWh) er in de boiler zit.
- Is de collector warmer dan de onderkant van de boiler, dan zet hij de pomp aan, sneller naarmate het verschil groter is. ‘s Nachts en zonder winst blijft de pomp uit.
- **Veiligheid:** wordt de collector 90 °C of heter, dan draait de pomp altijd op volle kracht, wat er ook gebeurt.
- De houtkachels hebben hun eigen pompen; die hangen niet aan deze controller.

**Stand:** draait echt, sinds begin 2026.

*Image: 40A SSR module voor ECO boiler bediening (R-INKOM)*

*De 40 A SSR (halfgeleiderrelais) die de ECO-boiler zou schakelen. Hij hangt bij R-INKOM, maar is nooit in gebruik genomen: de boiler schakelt met zijn eigen thermostaat.*

*Image: Eerste ECO-boiler controller (OEG)*

*Mijn eerste controller voor de ECO-boiler.*

*Image: PT1000 sensor TC opamp test (2015)*

*Een PT1000 is een temperatuursensor die hoge temperaturen aankan. Hier een eerste proef met zo’n sensor en een versterker (2015).*

*Image: MAX31865 omzetter voor PT1000 sensor (S-ECO controller)*

*Vandaag doet dit printje (MAX31865) dat werk: het zet de PT1000 om naar een temperatuur voor de ECO-controller.*

*Image: Schema ECO-boiler en SOLAR-controller*

*Het schema van de Photon-controller bovenop de ECO-boiler (500 l). Hij meet de boiler op 5 hoogtes met 6 DS18B20’s op de T-Bus, en de zonnecollector op het dak met de PT1000 via de MAX31865. Is de collector warmer dan de onderkant van de boiler, dan zet hij de pomp aan, en met een PWM-signaal regelt hij hoe snel ze draait. Die 3,3 V is te weinig voor de pomp (minstens 4 V), daarom zit er een AnaBoX tussen die de spanning 3,3 keer versterkt. Een goede wifi-antenne is hier heel belangrijk.*

*Image: ECO Energie-Synergie*

*Het grote plaatje (2019): hoe zonnepanelen, de zonnecollector, de houtkachel en de elektrische weerstand samen de 500 l-boiler opwarmen, en hoe die warmte naar het sanitair water en de vloerverwarming gaat.*

### Smart Energy: zon, net en de Tesla

Onze zonnepanelen leveren gemiddeld bijna 12.000 kWh per jaar, voor WONing en SCHuur samen. Smart Energy moet ervoor zorgen dat we die stroom zo slim mogelijk zelf gebruiken.

- **Meten:** pulsen (S0) van de zonne-installatie en het net, en later de **P1-poort** van de digitale meter in jouw WONing, via een HomeWizard P1-dongle.
- **Prijzen:** de dynamische stroomprijzen (EPEX), per kwartier.
- **Sturen:** de Tesla laden als de zon schijnt of de stroom goedkoop is. Dat gaat via de **Tesla-bridge**, een apart bordje in de wasplaats dat via Bluetooth met de auto praat.

**Stand:** de controller draait, maar de meting staat **in simulatie**. Zolang de oude teller terugdraait, is het net een gratis batterij. Met de digitale meter (gepland rond 2028) wordt slim verbruik echt geld waard: dan schakel ik over naar echte metingen. Meer: [Smart Energy voor Maarten](https://github.com/FidelDworp/ESP32C6_Smart-Energy/blob/main/docs/Smart_Energy_Zarlardinge_Maarten.md).

### ACCESS: de buitenverlichting

Rond het huis hangen buitenlichten met bewegingsmelders. Drie ACCESS-controllers krijgen elk een stuk van de muren, met dezelfde sketch.

Het buitenlicht is in zones verdeeld, telkens een paar lampen met een eigen bewegingsmelder:

| Zone | Waar | Wie stuurt het | Stand |
| --- | --- | --- | --- |
| W1 + D | Veldzijde en voordeur | ACCESS | in gebruik |
| W3 + W4 | Veldzijde | ACCESS | in gebruik |
| S1 + S2 | Tuinzijde (terras) | ACCESS | in gebruik |
| N1 + N2 | Straatzijde | ACCESS | bedraad, nog niet in de sketch |
| E1 + E2 | Binnenplaats | wordt de gastenkamer-controller | gaat over naar de gastenkamer |

Op de ESP32 kan elke zone dimmen, met de Photon kon dat alleen aan of uit. De drivers van de lampen verwachten een stuursignaal van 5 V, dus daar zit een klein chipje tussen dat 3,3 V omzet naar 5 V. Een bewegingsmelder doet het licht van zijn zone 30 seconden aan.

| Controller | Muren | Lichten | Stand |
| --- | --- | --- | --- |
| ACCESS1 | West en zuid | Voordeur, veldkant, terras | Nog te plaatsen, in de houten wand op de westmuur achter de zithoek van de dressing. Nu doet de oude Photon R8-ACCESS in mijn slaapkamer dat |
| ACCESS2 | Noord | Buitenlicht noord van de gastenkamer | Nog te bouwen |
| ACCESS3 | Oost | N2, E1, E2 boven en naast de gastenkamerdeur | Werkt, in de gastenkamerkast |

De lichten zijn ledjes op 24 V, elk paar met een eigen driver van 300 mA die de controller kan dimmen. Bij ACCESS3 werkte op 18/11 alleen E2 goed: N2 gaf geen licht en E1 hapert. Dat moeten we samen herstellen, met een ladder.

#### De deursloten

De drie deuren met een elektrisch slot hangen **niet** aan ACCESS. Ze hebben hun eigen kant-en-klare module van **Athom**, een Chinees merk: een bordje met **twee relais en een ingebouwde ESP32**. Zo’n module zie je op de foto’s hieronder.

| Module | Relais 1 | Relais 2 |
| --- | --- | --- |
| Aan de voordeur | voordeur | niet gebruikt |
| Aan de achterdeur | achterdeur | bovendeur (gastenkamer) |

**Deurcontacten** (die zeggen of een deur open of dicht is) zijn er nog niet. Voor de vier deuren liggen enkel de datakabels klaar. De magneetjes en reed-schakelaars zijn in voorraad. Later kunnen ze op ACCESS1 (schuifdeur en voordeur) en ACCESS3 (achterdeur en bovendeur).

Werkt zo’n module niet, of is de stroom weg, dan sta je nooit opgesloten:

- **Naar buiten gaan kan altijd.**
- **Binnenkomen** doe je met de gewone sleutel.

Dat geldt voor alle drie de deuren.

Het zijn **winkelsloten**. Verzet je het palletje in het slot (de **winkelstand**), dan gaat de deur niet op slot. Staat het palletje in de andere stand, dan blijft de grendel dicht.

*Image: SCHuur toegangscontrole module aan de achterdeur. 2e relais is nu Bovendeur (gastenkamer)*

*De module voor de toegang aan de achterdeur. Het tweede relais stuurt nu de bovendeur van de gastenkamer.*

*Image: 300 mA stroommodule voor 24 LEDs in serie*

*Een driver van 300 mA, zoals die van het buitenlicht. Hij stuurt 24 ledjes in serie.*

*Image: Een ESP32 based dual relay module gebruikt voor SCHuur toegangscontrole*

*Zo’n ESP32-module met twee relais gebruik ik voor de toegangscontrole van de SCHuur.*

*Image: Voorraad gekochte ESP32 based relay modules*

*Een voorraad van die relaismodules, zodat er altijd een reserve is.*

### Dashboard en Raspberry Pi

**Het Dashboard** (in de zitplaats) is een ESP32 met een bord van 16 × 16 lampjes. Elke rij is een controller, elke kleur een toestand: groen is goed, rood is een probleem. Elke 5 minuten schrijft het van alle controllers een rij in een **Google Sheet**. Die Sheets sturen een mail als iets misloopt, bv. een kamer die te koud of te vochtig wordt, of een controller die niets meer stuurt.

**De Raspberry Pi** (ook in de zitplaats) is een kleine Linux-computer. Hij doet drie dingen:

1. de **Portal** op poort 3000: alle controllers op mooie pagina’s;
2. de **Matter-bridge** naar Apple Home en (straks) Google Home;
3. de **energiebeslissingen**: hij geeft Smart Energy de opdracht om de Tesla te laden.

Valt de RPi uit, dan werken alle controllers gewoon verder. Alleen Apple Home en de Portal zijn dan weg.

*Image: Zarlar matrix met controller op achterkant*

*De Zarlar MATRIX: elk lichtje toont een waarde van een controller, met de legende eronder. De controller zit op de achterkant.*

*Image: Experiment voor een status strip wat later de Matrix werd*

*Zo begon de matrix: een proef met een statusstrip.*

*Image: MatriXpiXel pcb (2017)*

*De print van de MatriXpiXel (2017).*

*Image: 16x16 matrix met addresseerbare pixels*

*Een matrix van 16 × 16 adresseerbare pixels, zoals in het Dashboard.*

*Image: Twee RPi aangekocht jan 2018*

*Mijn eerste twee Raspberry Pi’s, gekocht in januari 2018.*

*Image: Experimenten met RPi april 2018*

*Proeven met de Raspberry Pi in april 2018.*

### De kamers (rooms)

Elke kamer heeft een **ROOM-controller**. Allemaal draaien ze dezelfde sketch, en doen ze hetzelfde:

- **meten:** temperatuur, vocht, CO2, beweging en licht;
- **verwarming vragen** aan de HVAC als het te koud is, en ventilatie vragen als de lucht te benauwd wordt;
- **vocht bewaken:** dreigt er condens, dan vraagt de kamer net genoeg warmte om dat te voorkomen;
- **licht schakelen:** elke lamp heeft een eigen modus: met de hand, op beweging, of als nachtlampje.

*Image: Recentste CO2 sensor*

*De nieuwste CO2-sensor. Wordt de lucht te benauwd, dan vraagt de kamer ventilatie.*

*Image: Voorraad CO2 sensors voor SCHuur*

*Een voorraad CO2-sensors, één voor elke kamer van de SCHuur.*

#### Waarom ik met Photons begon, en ze nu vervang

Eind 2015, elf jaar geleden, bouwde ik mijn eerste kamers met de **Particle Photon**: een klein Wi-Fi-bordje met een gratis cloud erbij. Je kon het meteen van overal bedienen, zonder iets aan je router te doen. Dat was toen ideaal.

*Image: SparkBoX experiments (2014)*

*Mijn eerste proeven met de SparkBoX (2014).*

*Image: Particle Spark Core-Relay shield (2016)*

*De Spark Core, de voorganger van de Photon, op een shield met relais (2016).*

Na jaren kwamen de nadelen boven:

- **Afhankelijk van de cloud:** alles loopt via de servers van Particle. Stopt Particle of verandert het de regels, dan ligt alles stil. De Photon is intussen een verouderd toestel.
- **Een eigen sketch per kamer:** elke Photon kreeg zijn eigen variant. Eén fout verbeteren betekende acht keer hetzelfde doen.
- **Weinig geheugen en weinig pinnen** voor wat ik nu wil: CO2, meer lampen, Apple en Google Home.

De ESP32-C6 is goedkoper, heeft meer geheugen, werkt helemaal lokaal, en draait één sketch voor alle kamers. Daarom vervang ik de Photons één voor één. Tot dan haalt het Dashboard de gegevens van de Photons op via een tussenstation (een Cloudflare Worker), zodat ze toch mee gelogd worden.

#### Gastenkamer (192.168.0.75): de eerste nieuwe kamer

De gastenkamer is de eerste kamer die van de Photon naar de ESP32-C6 overging. De controller zit in de **kast boven de ingangsdeur**, onder het dak, op dezelfde plaat als ACCESS3. Hij draait sinds half december.

| Nr | Lichtkring (12 V) | Jouw schakelaar | Modus | Zekering |
| --- | --- | --- | --- | --- |
| 0 | Mansardelampjes | — | met de hand | 2 A |
| 1 | Badkamer: glasdallen en WC | S3, in de badkamer | met de hand | 5 A |
| 2 | Tafelspot | S2, aan de ingangsdeur | met de hand | 2 A |
| 3 | Bedlampjes en ledstrip onder de vloermat | — | nachtlampje | 2 A |
| 4 | Spanlampen (5 spots op spandraad) | S1, aan de ingangsdeur | op beweging | 4 A |
| strook | 11 gekleurde ledjes rond het podium | — | instelbaar | — |

- Elke lichtkring hangt aan een eigen **PowerPixel** en een eigen zekering.
- **Jouw drie schakelaars blijven werken**, ook zonder controller. Eén nadeel: de controller ziet niet dat een lamp via de schakelaar aan staat.
- In de gastenkamer meten een bewegingsmelder in de kamer, een tweede aan de trap, een CO2-sensor en een gewone thermostaat mee.
- **Nog open:** de ledstrip onder de vloermat is te fel en krijgt een weerstand; de 5 V zakte op 9/12 even weg bij het schakelen (te meten); en we moeten nog beslissen wat er met de lijnen voor de douche en het leeslampje in de mansarde gebeurt.

*Image: De gastenkamer-kast op haar plaats boven de ingangsdeur*

*De kast boven de ingangsdeur van de gastenkamer, onder het dak. Rechtsboven komen 5, 12 en 24 V binnen uit de kelder; links vertrekken de kabels naar de lichtkringen en het buitenlicht.*

*Image: De bedradingskast van de gastenkamer en ACCESS3 op tafel, met de tekening ervoor*

*Dezelfde kast op tafel, voor de montage. Bovenaan op het aluminium: de zekeringen, één per lichtkring, allemaal gelabeld. Onderaan op de Trespa-plaat, van links naar rechts: de drivers van het buitenlicht, ACCESS3 (blauw), de vijf PowerPixels en de gastenkamer-controller. Ervoor ligt het schema.*

*Image: Bedradingsschema gastenkamer en ACCESS3*

*Het bedradingsschema van deze kast (december 2026). Bovenaan staan de stappen om veilig te monteren en op te starten, en de pinnen van de RoomSense- en Option-stekker van ACCESS3. Rechtsboven: waar de buitenlichten en bewegingsmelders rond het huis hangen. Onderaan de kast zelf: links de drivers van het buitenlicht en ACCESS3, rechts de vijf PowerPixels (0 tot 4) met de schakelaars erover, en de gastenkamer-controller. In het midden de zekeringen voor 5, 12 en 24 V.*

*Image: De vijf PowerPixels van de gastenkamer*

*De vijf PowerPixels, elk voor één lichtkring. Aan de witte klemmetjes hangen jouw drie schakelaars.*

Alles in detail, met het schema en de foto’s: [BANDB](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/BANDB.md).

#### De andere kamers (nog op Photon)

| Kamer | IP (later) | Waar zit de controller |
| --- | --- | --- |
| Badkamer | 192.168.0.76 | iTroniX SparkBoX in de wandkast op de westmuur van de slaapkamer, naast de deur van de badkamer |
| Inkom | 192.168.0.77 | Wandkast op de oostmuur, bovenaan de trap bij de dressing |
| Keuken | 192.168.0.78 | Wandkast in de bureau/dressing, rechts van het westraam, achter de lange planken |
| Wasplaats | 192.168.0.79 | Wandkast in de bureau/dressing, rechts van het westraam, achter de korte planken (kant van de trap) |
| Zitplaats | 192.168.0.81 | In de tv-muur, links van de kachel. Stuurt de muurspots en de RGB-strips achter de tv nog met relais; dat worden PowerPixels met de nieuwe controller |
| Eetplaats (testbord) | 192.168.0.80 | Op de bank aan de eettafel; al op ESP32-C6, met alle sensoren om nieuwe versies te testen. De echte Eetplaats-controller is nog een Photon, in de wandkast in de bureau/dressing, links van het westraam |

Ze krijgen een voor een de nieuwe controller, met dezelfde sketch als de gastenkamer. Welke lampen en sensoren er per kamer aan hangen, staat in [aansluitingen](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/aansluitingen.md).

#### Wat er per kamer aangesloten wordt

Elke kamer krijgt dezelfde basis. Wat verschilt, zet je aan in `/settings`.

| Kamer | Temperatuur en vocht | Beweging | Licht | CO2 | Thermostaat | Lampen |
| --- | --- | --- | --- | --- | --- | --- |
| Gastenkamer | ✅ | 2: in de kamer en bovenaan de trap | ✅ | ✅ | eigen contact | 5 PowerPixels + 12 ledjes rond het podium |
| Badkamer | ✅ | 1 | ✅ | ✅ | eigen contact | PowerPixels |
| Inkom | ✅ | 3: in de inkom, het toilet en de vestiaire | ✅ | — | eigen contact | PowerPixels |
| Keuken | ✅ | 1 | ✅ | — | via HVAC | PowerPixels |
| Wasplaats | ✅ | 3: in de wasplaats en 2 in het plafond | ✅ | — | eigen contact | 2 ControlPiXels + 24 V-modules |
| Eetplaats | ✅ | 1 | ✅ | — | via HVAC | PowerPixels |
| Zitplaats | ✅ | 1 | ✅ | ✅ (tv-wand) | via HVAC | 2 PowerPixels (muurspots, tv) + 12 klokpixels |

- **Temperatuur en vocht:** een DS18B20 en een DHT22 in de RoomSenseboX.
- **CO2:** de nieuwe SCD41 op de I2C-bus. Hij komt in drie kamers.
- **Thermostaat “via HVAC”:** in de keuken, de eetplaats en de zitplaats is de thermostaat rechtstreeks met de HVAC bedraad. In de andere kamers leest de controller het contact en stuurt hij een bericht naar de HVAC. Draait zo’n kamer al op ESP32, dan stuurt de Raspberry Pi dat bericht. Aan- en uitzetten doe je per kamer op de HVAC-pagina van de portal.

**Wat verandert bij de overstap.** Een ESP32-pin mag nooit meer dan 3,3 V zien (een Photon verdroeg 5 V). Daarom vervang ik de oude bewegingsmelders in de kamers door een AM312, die op 3,3 V werkt. De oude CO2-meter (via PWM), de stofsensor en de alarm-LDR in de kast verdwijnen. De volledige tabel, pin per pin, staat in [aansluitingen](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/aansluitingen.md) en in de Excel [Zarlar\_Photon\_inventaris\_v3](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/Zarlar_Photon_inventaris_v3.xlsx).

#### Zo ziet het eruit in de andere kamers

*Image: Eerste ontwerp van SparkBoX-150W shield (2016)*

*Het eerste ontwerp van de SparkBoX-150W (2016): het shield waar de Photon van een kamer op zit.*

*Image: Addresseerbare strips voor op muur voorbereid*

*Adresseerbare strips, klaar om op de muur te hangen.*

![Een lat met adresseerbare leds, van dichtbij](fotos/album/pixelstrip_lat_detail.jpg)

*Eén van de 16 latten, met elk 29 leds die apart van kleur kunnen veranderen. Elke led geeft het signaal door aan de volgende, dus de richting telt: de rode pijl op het deksel wijst van ingang naar uitgang. Aan de ingang is geel de data, aan de uitgang wit. Rood is +5 V, zwart is de min.*

![Een lat op haar plaats, boven de bruine betonplank](fotos/album/pixelstrip_lat_boven_betonplex.jpg)

*Hier komen ze, op de muur bij de bruine betonplank, in de slaapkamer en de eetplaats. Samen trekken ze op vol wit 28 A, te veel voor de voeding. Daarom begrenst de controller hen op 6 A per kamer, komt hun 5 V rechtstreeks uit de kelder, en sluit ik die om de twee latten opnieuw aan op rood en zwart.*

##### Badkamer en slaapkamer (R2-BADK)

![De gesloten SparkBoX van de badkamer](fotos/album/badkamer_sparkbox_gesloten.jpg)

*De SparkBoX van de badkamer, dicht (27 december 2026). Door het deksel zie je links de controller en rechts de PowerPixel.*

![Het deksel van de SparkBoX met de twee schroefjes](fotos/album/badkamer_sparkbox_deksel.jpg)

*Openen: het plexiglas deksel zit met twee kleine schroefjes vast, aan de bovenkant. Draai ze los met de hand en neem het deksel weg.*

![De open SparkBoX van de badkamer](fotos/album/badkamer_sparkbox_open.jpg)

*De SparkBoX open. Links de Photon op zijn shield, met de netwerkkabels RS (RoomSense, blauw) en OP (Option, wit). De derde aansluiting, I²C, is vrij. Rechtsboven de PowerPixel, met het zwarte stekkertje van de R-, G- en B-draad naar de lampen. In het midden de antenne. Op het gele kaartje staat welke draad van de plafondsensoren waar hoort.*

*Image: SparkBoX met R-BADK photon controller*

*De SparkBoX met de Photon van R-BADK.*

*Image: Bedradingsschema BADK en SLAK*

*Het bedradingsschema van de badkamer en de slaapkamer. Links de kast boven het bad met de zekeringen en de SparkBoX van BADK. In het plafond van de badkamer hangen 17 leds op drie drivers, en de RoomSense-box. Rechts de kast boven het bed met de PowerPixel voor de leeslampjes, de bewegingsmelders in de dakrand en de drivers van het buitenlicht aan het terras en de veldzijde.*

*Image: Uitleg badkamerverlichting, blad 1*

*Image: Uitleg badkamerverlichting, blad 2*

*Image: Uitleg badkamerverlichting, blad 3*

*Mijn uitleg van de badkamerverlichting. Drie groepen van 6 leds in het plafond, elk in serie, met een stroommodule van 700 mA die ook dimt op het PWM-signaal van de PowerPixel. De modules krijgen 24 V uit de kast boven het bad (zekering 3 A). Belangrijk voor als de controller het niet doet: trek het stekkertje met de R-, G- en B-draad uit de PowerPixel in het houten kastje naast het bed, en alle drie de groepen gaan aan. Leg je die drie draden samen op GND (de min), met een schakelaar of een relais, dan gaan ze uit. Boven het badkamerraam kan een plank los (8 Torx 10-schroeven) om bij de kabels te komen. De badkamerspots werken op 700 mA, de buitenspots op 300 mA: verwissel de drivers nooit. Er liggen reservedrivers van 700 mA klaar. Op hun kastje staat nog “AC 100-240V”, maar ze werken op 24 V gelijkstroom: sluit ze nooit aan op 230 V.*

*Image: Verlichtingsdetail in slaapkamer (R-BADK)*

*Een detail van de verlichting in de slaapkamer (R-BADK).*

*Image: RGB strips onder ons Zwevend bed (nog niet op R-BADK controller)*

*RGB-strips onder ons zwevend bed. Die hangen nog niet aan de controller van R-BADK.*

*Image: RGB matrices in de West plint (nog niet op R-BADK controller)*

*RGB-matrices in de westplint. Ook die hangen nog niet aan de controller van R-BADK.*

*Image: Een RGB matriX in de West plint (voorkant)*

*Eén RGB-matrix uit de westplint, langs voren…*

*Image: Een RGB matriX in de West plint (achterkant)*

*…en langs achteren.*

##### Inkom, dressing en trap (R3-INKOM)

*Image: SSRs boven aan R-INKOM in meterkast*

*De SSR’s (halfgeleiderrelais) bovenaan bij R-INKOM, in de meterkast. Ze zijn nooit in gebruik genomen.*

*Image: Bedradingsschema INKOM en OUTSIDE*

*Het bedradingsschema van de inkom, boven op het palier aan de trap. Links de Photon S-OUTSIDE met de lichtsensor onder het dakraam, rechts de controller van de inkom met zijn RoomSense-box, de thermostaat, de zekeringen (1, 5 en 10 A) en de SSR’s.*

*Image: Dressing verlichting op verdieping*

*De verlichting van de dressing op de verdieping.*

*Image: RGB strips voor traptreden*

*RGB-strips voor de traptreden.*

*Image: RGB strips voor traptreden voorbereid met edge connectors*

*De strips voor de traptreden, met stekkers op de rand van de print (edge connectors).*

##### Keuken (R4-KEUK)

*Image: PowerPixels voor R-KEUKEN*

*De PowerPixels voor R-KEUKEN.*

*Image: Bedradingsschema KEUK*

*Het bedradingsschema van de keuken: de controller met zijn PowerPixels en zekeringen op Trespa, de voedingen van 5, 12 en 24 V, en de UTP-kabel die via het raam naar het terras gaat (bewegingsmelders en lampen aan de zuid- en westkant).*

**Zekeringen, afgelezen op 27 december 2026:** 2 × 2 A voor 5 V en 2 × 5 A voor 12 V, telkens één in de plus en één in de min. Op de tekening staat voor 12 V nog 10 A: 5 A is juist.

**Gepland in de keuken** (staat nog niet op de tekening):

- **Oude eiken kast met de penduleklok (oostmuur):** licht in de ruimte van de slinger en een strip bovenop de kast. Dit hangt aan “klok”, kanaal R van PowerPixel 0.
- **Kookeiland:** een strip onder de zitplaatsen met de twee krukken. De kabel ligt er, maar is in de kast nog niet aangesloten. Het middelste kanaal (G) van PowerPixel 0 is ervoor vrij. Nu hangt er voorlopig een strip met een eigen controller en voeding.
- **Apart bedienen:** de drie kanalen van één PowerPixel gaan samen aan. Wil je klok, eiland en raam elk apart, dan krijgt elke lamp best haar eigen PowerPixel.
- **Wachtkabel:** de grijze kabel “TRANSFER 4A” onder de vensterbank ligt klaar tussen de linkse en de rechtse kast. Aan beide kanten is er niets op aangesloten.

![Kast R-KEUKEN, met de vier schroeven genummerd in rode cirkels en de inhoud](fotos/album/kast_rechts_raam_keuken.jpg)

*De kast van R-KEUKEN, in de bureau/dressing rechts van het westraam, achter de twee onderste lange planken. Openen doe je met een torx-schroevendraaier: eerst schroef 1, 2 en 3 (onderste plank), dan 4 (de plank erboven). De nummers staan ook met potlood op de planken. De schroeven in het raampaneel links mogen blijven zitten.*

![Plank met KEUK in potlood](fotos/album/plank_keuken.jpg)

*Op de plank staat in potlood bij welke controller ze hoort: KEUK.*

![De open kast van de keuken](fotos/album/kast_keuken_open.jpg)

*De open kast van de keuken (27 december 2026). Links de controller, rechts de zekeringen en de klemmen waar 5, 12 en 24 V binnenkomen. Op het aluminium staat overal wat het is.*

![Controller en PowerPixels van de keuken](fotos/album/kast_keuken_controller.jpg)

*Links in de kast: het printje van de kabel van het terras, de Photon op zijn PhotoniX shield (R = RoomSense, O = Option), en de twee PowerPixels. Nummer 0 stuurt de klok en het raam, het middelste kanaal is vrij. Nummer 1 stuurt de spots en de raamstrip. Het groene klemmenblok is de min (GND), niet de aarding.*

![Zekeringen en klemmen van de keuken](fotos/album/kast_keuken_zekeringen.jpg)

*Rechts in de kast: het zekeringblok met 5 V en 12 V, de klemmen met de voedingen, en het blauwe blok voor +12 V met de klemmen naar de lampen en de camera. De groen-gele draden zijn hier de min, niet de aarding.*

##### Wasplaats (R5-WASPL) en ACCESS

*Image: R-WASPLAATS & S-ACCESS kast*

*De kast van R-WASPLAATS en S-ACCESS.*

![Kast van R-WASPLAATS en ACCESS, met de planken ervoor](fotos/album/kast_rechts_raam_waspl_access.jpg)

*De plaats van de kasten rechts van het westraam, achter de zithoek. Achter de lange planken naast het raam zit de keuken, achter de korte planken aan de kant van de trap zitten R-WASPLAATS en ACCESS.*

![Kast van de wasplaats en ACCESS, met de vier schroeven genummerd](fotos/album/kast_waspl_access_schroeven.jpg)

*Openen met een torx-schroevendraaier: eerst schroef 1, 2 en 3 (onderste korte plank), dan 4 (de plank erboven). Schuif die bovenste plank naar links uit. Op de foto steken ze al een stukje uit. Links, waar de planken weg zijn, zie je de kast van de keuken.*

![De open kast van de wasplaats en ACCESS](fotos/album/kast_waspl_access_open.jpg)

*De open kast (27 december 2026), de meest ingewikkelde van het huis. Links de zekeringen. Op het bruine bord rechts daarvan ACCESS, met de drivers van het buitenlicht. Op de witte plank vooraan de wasplaats. Rechts komen de kabels van buiten, de wasplaats, de wc en de keuken toe.*

![De zekeringen van de wasplaats en ACCESS](fotos/album/kast_waspl_access_zekeringen.jpg)

*De zekeringen, van boven naar beneden: 24 V plus, 24 V min, 5 V plus, 5 V min. De 24 V dient voor de lampen van de wasplaats, de vestiaire en wc en het buitenlicht, de 5 V voor de twee controllers. Nagekeken op 27 december 2026: 2 × 3 A voor 24 V (dat was 10 A) en 2 × 2 A voor 5 V (dat was 3 A, vervangen op 29 december).*

![De controller van de wasplaats](fotos/album/kast_waspl_controller.jpg)

*De controller van de wasplaats, met twee ControlPiXels: 0 voor de wasplaats, 1 voor de vestiaire en de wc. R is de kabel van de sensoren, O die van de opties. Op het gele briefje staat dat de thermostaat een extra weerstand van 10 kΩ nodig heeft.*

![De controller van ACCESS](fotos/album/kast_access_controller.jpg)

*De controller van ACCESS (R8). Bovenaan het klemmenbordje RS KEUK: daar passeert de kabel van de sensoren van de keuken. Rechts de twee drivers van 300 mA voor het buitenlicht: DN + W2 en DS + W3.*

![De ACCESS-controller van dichtbij](fotos/album/kast_access_shield.jpg)

*ACCESS van dichtbij. RS (sensoren) en OP (opties) gaan elk met een korte kabel naar hun klemmenbordje. Op het kaartje staat wat elke klem is: MOV is een bewegingsmelder, PWM het dimsignaal van een lamp.*

![Klemmenbordje OP ACCESS](fotos/album/kast_access_op_terras.jpg)

*Het klemmenbordje OP ACCESS. De gele kabel komt van het terras, via het raam.*

![Klemmenbordjes RS KEUK en MOV W1](fotos/album/kast_access_rs_keuken_melders.jpg)

*Boven: RS KEUK, met de kabel van de sensoren van de keuken en de kleur van elke draad. Onder: de PIReX, die de bewegingsmelders aan de westkant samenvoegt tot één signaal.*

![De drivers en klemmen van het buitenlicht](fotos/album/kast_access_drivers.jpg)

*De twee drivers van 300 mA en de klemmen van het buitenlicht: W2, DN, DS en W3. Onderaan de klem van de camera (12 V). Op de kastjes staat nog “AC 100-240V”, maar ze werken op 24 V gelijkstroom.*

![De lintkabel voor deuren en poort](fotos/album/kast_access_lintkabel_deuren.jpg)

*De lintkabel van de geplande bediening van deuren en poort, met de betekenis van elke draad: Sense is een deurcontact, Lock een slot, Gate de poort. Die bediening is nooit in gebruik genomen: de sloten hangen nu aan de modules van Athom. De lintkabel en het bordje erachter (de I2C-expander) zijn weggenomen op 28 december 2026.*

![De klemmenbordjes van de wasplaats](fotos/album/kast_waspl_klemmen.jpg)

*De klemmenbordjes van de wasplaats: R voor de sensoren, O voor de opties. De losse draden erboven horen bij de ACCESS-kabel.*

*Image: Bedradingsschema WASPL en ACCESS*

*Het bedradingsschema van die kast, rechts van het raam tegen de trapleuning. Bovenaan op multiplex: de ACCESS-controller met de drivers en bewegingsmelders van het buitenlicht (waar ACCESS1 komt). Onderaan op Trespa: de Photon WASPL met twee ControlPiXels (wasplaats en WC-vestiaire; zonder MOSFET’s, ze sturen met PWM de 300 mA-modules van de 24 V-lampen), de zekeringen en de klemmen naar de keuken.*

**Verschillen tussen de tekening en de kast** (27 december 2026):

- De zekeringen zitten omgekeerd: in de kast staat 24 V bovenaan en 5 V onderaan.
- De drivers voor N1 en W1 staan op de tekening, maar zijn in de kast niet te zien.
- Van de bewegingsmelders zit W3 aangesloten. De stekker van W1 heeft een los uiteinde en de plaats van DN is leeg.
- De dikke ACCESS-kabel (deuren en poort) en de gekleurde lintkabel zijn niet verbonden, want de sloten hangen nu aan de Athom-modules. De lintkabel is weggenomen, de ACCESS-kabel blijft liggen als reserve voor deurcontacten. De blote uiteinden moeten nog geïsoleerd worden.
- De kabel “16-TOUCH TRAP” staat niet op de tekening.
- Op het plannetje van het huis staat 350 mA bij het buitenlicht. De drivers zijn 300 mA.

*Image: Verlichtingsplan van de wasplaats*

*Het verlichtingsplan van de wasplaats (2020): waar elke ledspot zit, welke PWM-module (driver) hem stuurt, de ledstrip onder het werkblad, de thermostaat en de bewegingsmelder. Samen 53 W, ongeveer 2,2 A op 24 V.*

##### Eetplaats en buro (R6-EETPL)

*Image: Bedradingsschema EETPL en buro*

*Het bedradingsschema van de eetplaats en het buro, links van het raam. Een ConnectiX in de kast naast het bureau verdeelt de UTP-kabels: naar de RoomSense-box van de eetplaats, naar de pixels in het plafond van de living, en via de kasten rond het bed naar de badkamer en het terras.*

![Kast R-EETPLAATS, met de vijf schroeven in rode cirkels en de inhoud](fotos/album/kast_links_raam_eetplaats.jpg)

*De kast van R-EETPLAATS, in de bureau/dressing links van het westraam. Openen doe je met een torx-schroevendraaier (schroeven in de rode cirkels). Maak eerst de onderste plank los, trek ze rechts naar je toe en schuif ze dan naar rechts uit. De radio ligt er los op: leg ze zolang veilig op het printertafeltje.*

![Kast van de eetplaats zonder de onderste plank](fotos/album/kast_eetplaats_open.jpg)

*Dezelfde kast zonder de onderste plank. Op het aluminium staat EETPL.*

![Plank met EETPL in potlood](fotos/album/plank_eetplaats.jpg)

*Ook op de plank van deze kast staat het in potlood: EETPL.*

![Controller van de eetplaats](fotos/album/kast_eetplaats_controller.jpg)

*Links in de kast: de Photon van de eetplaats met zijn antenne, de PowerPixels en het groene klemmenblok voor de min (GND).*

![ConnectiX met de kabel van het terras](fotos/album/kast_eetplaats_connectix_terras.jpg)

*Rechts in de kast: het klemmenblok voor +12 V, en de ConnectiX met de kabel van het terras (via badkamer en slaapkamer), die langs het raam verder loopt naar ACCESS.*

##### Buro en dressing: de radio

In de planken voor de kast van de eetplaats zit een gewone autoradio op 12 V (type M-11: FM, mp3, USB en AUX), met twee luidsprekers tegen het gebint. De radio boven ons bad is identiek, dus deze uitleg geldt voor allebei. De 12 V voor deze radio komt uit de kast van de eetplaats.

| Draad van de radio | Waarvoor |
| --- | --- |
| Zwart (in de witte klem) | Min (GND) |
| Rood en geel, samen in de witte klem | +12 V. Geel houdt het geheugen (zenders, klok) vast, rood zet de radio aan |
| Wit en wit/zwart | Linkse luidspreker, + en − |
| Grijs en grijs/zwart | Rechtse luidspreker, + en − |
| Groen, paars en blauw | Niet gebruikt, afgeknipt |

De zekering van de radio is het blauwe steekzekeringetje naast de zwarte stekker. Leg de min van een luidspreker nooit aan GND: dat kan de versterker in de radio stukmaken.

![Voorkant van de autoradio M-11](fotos/album/radio_voorkant.jpg)

*De radio, uit de planken gehaald.*

![Achterkant van de radio met de aansluitingen](fotos/album/radio_aansluiting.jpg)

*De aansluiting achteraan: 12 V via de witte klem, en de twee luidsprekerkabels rechts daarvan.*

![De twee luidsprekers op het gebint](fotos/album/radio_luidsprekers.jpg)

*De twee luidsprekers, links en rechts op het gebint.*

##### Zitplaats (R7-ZITPL)

*Image: SparkBoX ingebouwd voor de R-ZITPLAATS*

*De SparkBoX, ingebouwd voor R-ZITPLAATS.*

*Image: Voorbereiding in R-Zitpl kast*

*De kast van R-ZITPLAATS in voorbereiding.*

*Image: Huidige R-Zitplaats controller*

*De controller van R-ZITPLAATS zoals hij nu is, in de tv-muur.*

*Image: Bedradingsschema R7-ZITPL*

*Het schema van de controller van de zitplaats. De Photon op zijn PhotoniX shield stuurt drie dingen: de muurklok met 12 Neopixel-ledjes (rood voor de seconden, blauw voor de minuten, wit voor de uren; dat programma maakte ik in 2019 met en voor Leon), en via een relaismodule met optocouplers de twee muurspots en de ledstrip achter de tv. Ik nam een module met optocouplers omdat de Photon maar 3,3 V geeft en gewone relaismodules 5 V verwachten. De kabels voor een RoomSense-box in het plafond liggen al klaar.*

## Onder de motorkap

### Hoe de gegevens stromen

1. **Een controller meet en regelt zelf.** De gastenkamer-controller leest zijn sensoren en beslist of hij warmte vraagt. Daar is geen netwerk voor nodig.
2. **Hij zet zijn toestand klaar op `/json`**, een webadres met al zijn meetwaarden in een kort tekstformaat. Probeer maar eens `http://192.168.0.71/json`.
3. **Het Dashboard haalt alle `/json` op**, kleurt zijn lampjes en schrijft elke 5 minuten een rij in Google Sheets.
4. **De RPi haalt dezelfde `/json` op** voor de Portal en voor Apple Home. Een knop in Apple Home wordt een opdracht van de RPi aan de controller.
5. **Van buitenhuis** gaat alles via Tailscale naar de RPi.

De controllers sturen zelf niets naar het internet. Een beveiligde verbinding naar Google vraagt veel geheugen en gaf herstarts. Om dezelfde reden draait Matter alleen op de RPi en niet op de controllers.

### De controller zelf

Overal hetzelfde bordje: een **ESP32-C6**, op een eigen print, het **Zarlar shield**. Dat shield heeft de voeding (5 V, met zekering) en stekkers voor de sensoren en de lampen. Elke controller heeft een vast IP-adres, onthoudt zijn instellingen na een stroompanne, en krijgt nieuwe software via de browser.

### Een nieuwe controller in gebruik nemen

> **Je staat er niet alleen voor.** Dit lijkt de eerste keer veel, maar het is telkens hetzelfde. Ik ben altijd bereid om het samen met jou te doen, tot je het onder de knie hebt. Bel me gewoon, of kom langs, en we zetten er samen een controller op.

Elke nieuwe of vervangen controller doorloopt dezelfde stappen. Je hoeft niets te programmeren: de sketch is overal dezelfde, en alles wat per kamer verschilt is een **instelling**.

1. **Firmware erop.** Een gloednieuwe ESP32 is leeg. De eerste keer zet je het programma er met een **USB-kabel** op; daarna gaat elke nieuwe versie via Wi-Fi (OTA). De eenvoudigste manier: open in Chrome de webpagina van Espressif (de maker van de ESP32), kies het bestand `…_VOLLEDIG.bin` uit de map `bin/` van de repo en klik op Program. Je hoeft niets te installeren, en het duurt een minuut. Er zijn nog andere manieren, zie hieronder.
2. **De controller maakt zijn eigen Wi-Fi.** Hij kent jouw Wi-Fi nog niet, dus wordt hij zelf een klein Wi-Fi-netwerk: een **access point** (AP). Op je gsm verschijnt een open netwerk met een naam als **ROOM-Testroom**. Verbind daarmee.
3. **Wi-Fi invullen.** Er opent vanzelf een pagina van de controller (zoals de inlogpagina van Wi-Fi in een hotel). Gebeurt dat niet, surf dan naar `http://192.168.4.1/settings`. Vul de naam van de kamer en de naam en het wachtwoord van je thuis-Wi-Fi in, en klik **Opslaan & Reboot**.
4. **De controller hangt nu aan je Wi-Fi.** Zet je gsm terug op je thuis-Wi-Fi en surf naar `http://<kamernaam>.local/settings`, bv. `http://eetplaats.local/settings`.
5. **Instellen: met de hand of met een configbestand.**
   - **Met de hand:** op `/settings` vul je alles in: het vaste IP-adres, hoeveel lampen er hangen en hoe ze heten, welke sensoren er zijn, hoe warm de kamer moet zijn, enzovoort. Elke instelling staat er met uitleg bij. Dat doe je voor een nieuwe kamer.
   - **Met een configbestand:** dat is een klein tekstbestand (`.json`) met **alle instellingen van één kamer**, als een back-up. Je maakt het op `/settings` met **Configuratie bewaren → Downloaden**, en ik bewaar het in de map `bin/` van de repo. Gaat een controller kapot, dan zet je met **Terugzetten** dat bestand op de nieuwe, en die weet meteen alles terug, ook zijn vaste IP-adres. Wachtwoorden en de Wi-Fi-naam staan er niet in, die blijven geheim.
6. **Nakijken.** De startpagina toont temperatuur en lampen, het Dashboard toont de kamer weer, en de lampen reageren in Apple Home.

**Andere manieren om de firmware erop te zetten.** Kies wat je het liefst doet; het resultaat is hetzelfde.

- **De webpagina van Espressif** (hierboven): het eenvoudigst. Neem het bestand dat eindigt op `_VOLLEDIG.bin`, en laat het adres op `0x0` staan.
- **De Terminal:** met het programma `esptool` van Espressif zet je hetzelfde bestand erop met één commando. Handig als je de Terminal al kent; Gemini helpt je het commando te typen.
- **Via Wi-Fi (OTA):** alleen voor een controller die al draait. Dan gebruik je het gewone `.bin`-bestand (zonder `_VOLLEDIG`) op de pagina `/update`, of met `curl` (zie de Terminal-oefeningen in het leertraject). Een `_VOLLEDIG`-bestand weigert de controller hier, zodat hij niet stuk kan.
- **Zelf compileren in de Arduino IDE:** je opent de sketch, en de IDE maakt er zelf een `.bin` van en zet die erop. Dat heb je pas nodig als je de sketch wilt veranderen. Het werkt alleen als alles juist staat: het bord **ESP32C6 Dev Module**, **16 MB** flash, de eigen partitietabel, **USB CDC On Boot = Disabled**, en de juiste bibliotheken in de juiste versie. Staat één ding fout, dan krijg je foutmeldingen of een controller die vreemd doet. De juiste instellingen staan in [TECHNIEK](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/TECHNIEK.md), hoofdstuk 1. Begin daarom met een kant-en-klaar `.bin`-bestand, en compileer pas zelf als je de rest kent.

Heeft je ESP32-C6-bordje **twee USB-C-aansluitingen**, steek de kabel dan altijd in de poort met **UART**, niet in de poort met **USB**. (De poort “UART” gaat via een apart chipje naar de ESP32 en laat al zijn pinnen vrij. De poort “USB” gebruikt rechtstreeks twee pinnen van de ESP32, GPIO12 en GPIO13, en die zijn op mijn shield al voor iets anders in gebruik. Via die poort zou het uploaden mislukken, en zie je geen meldingen van de controller.) Een bordje met maar één aansluiting heeft die keuze niet: dan steek je de kabel gewoon daarin.

Het volledige stappenplan, met wat je doet als iets niet lukt, staat in [Controller vervangen](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/CONTROLLER_VERVANGEN.md). **Belangrijk:** de nieuwe controller krijgt **hetzelfde IP-adres** als de oude. Dan werken het Dashboard, de Portal en Apple Home meteen verder, zonder iets opnieuw te koppelen.

### Waar de controller dingen onthoudt: NVS

Een ESP32 heeft twee soorten geheugen. Het **werkgeheugen** (RAM) is snel, maar wordt leeg als de stroom uitvalt, net als bij een pc. Daarom heeft hij ook een stukje **flashgeheugen** dat alles bewaart zonder stroom, zoals een USB-stick. Een deel daarvan heet **NVS** (Non-Volatile Storage, “geheugen dat niet vervliegt”).

NVS werkt als een klein kaartenbakje: elke instelling heeft een **naam** (een sleutel) en een **waarde**, bijvoorbeeld `room_name = Eetplaats` of `setpoint = 20.5`. Daar staat alles in wat je op `/settings` invult:

- de naam van de kamer, het Wi-Fi-netwerk en het wachtwoord, en het vaste IP-adres;
- de lampen: hoeveel, hun namen, kleuren en vermogen, en hoe ze reageren op beweging;
- de sensoren: welke er aan staan, en welke DS18B20 de kamertemperatuur meet;
- de regeling: de gewenste temperatuur, de ventilatie, het nachtlampje;
- tellers die een herstart moeten overleven, zoals het verbruik in kWh.

Zo onthoudt een controller zijn instellingen na een stroompanne. En als je een **nieuwe versie** van de sketch op de controller zet, blijft de NVS gewoon staan: alleen het programma verandert, de instellingen niet. Het **configbestand** van daarnet is eigenlijk een afdruk van die NVS (zonder de wachtwoorden), die je op een nieuwe controller kunt terugzetten.

### De /json: wat de controller vertelt

**JSON** (spreek uit: “djee-son”) is een eenvoudige manier om gegevens als tekst op te schrijven, die zowel mensen als computers kunnen lezen. Het zijn paren van **naam** en **waarde** tussen accolades, gescheiden door komma’s. Bijvoorbeeld:

```
{"a":86400,"f":20.4,"c":21.0,"b":1,"h":55,"k":640,"m":80,"o":0,"t":"P=01001","pw":12.5}
```

Elke controller zet op het adres `/json` op elk moment zo’n regel klaar met al zijn meetwaarden en toestanden. In dit voorbeeld: de controller draait al een dag (`a` = 86400 seconden), het is 20,4 °C (`f`), gevraagd is 21 °C (`c`), dus hij vraagt warmte (`b` = 1). De lucht is 55 % vochtig (`h`), er is 640 ppm CO2 (`k`), het is licht (`m` = 80) en geen nacht (`o` = 0). Van de vijf lampen brandt de tweede en de vijfde (`t`), samen 12,5 W (`pw`).

De namen zijn bewust kort (één of twee letters), zodat de regel klein blijft. De volledige lijst van alle sleutels staat in [TECHNIEK](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/TECHNIEK.md), hoofdstuk 5.

**Wie leest de /json?**

- **Het Dashboard** haalt van elke controller de `/json` op, kleurt zijn lampjes (groen, oranje, rood) en schrijft elke 5 minuten een rij in Google Sheets. Zo zie je achteraf hoe warm, vochtig of benauwd het waar was.
- **De Raspberry Pi** gebruikt dezelfde `/json` voor de Portal en voor Apple Home: de temperatuur en de lampen die je op je gsm ziet, komen hier vandaan.
- **Jij**: surf naar bv. `http://192.168.0.71/json`, of haal hem op met `curl` in de Terminal (zie de oefeningen in het leertraject).

**De logboeken in Google Sheets.** Er is één Sheet per soort controller. Voor de kamers is dat **“R-ROOMS Log”**. Alle kamers schrijven daar in hetzelfde tabblad “Data”: elke 5 minuten komt er per kamer één rij bij, onderaan, met de tijd in kolom A, de naam van de kamer in kolom C en daarna alle metingen, in dezelfde volgorde als de `/json` (bv. kolom Q = CO2). Een klein programma in de Sheet (een Apps Script) ontvangt die rijen van het Dashboard en zet ze op hun plaats. De kamer zelf schrijft niets: een nieuwe kamer verschijnt pas als ze op het Dashboard als actief staat.

- **Eén kamer bekijken:** bovenaan, in cel **C1**, staat een keuzelijst. Kies je “ALL”, dan zie je alle kamers door elkaar. Kies je een kamer, dan verbergt de filter alle andere rijen. Er wordt niets gewist: zet C1 terug op ALL en alles is er weer.
- **Grafieken:** op andere tabbladen staan grafieken die de gefilterde rijen tonen, bv. het tabblad “CO2-Vent” met de CO2 en de ventilatie. Kies je in C1 een kamer, dan tonen de grafieken alleen die kamer. Belangrijk: in de grafiek moet “Verborgen en gefilterde gegevens weergeven” **uit** staan, anders tekent hij toch alle kamers.
- **Een vaste grafiek per kamer:** maak een nieuw tabblad, zet in A1 een formule zoals `=QUERY(Data!A3:Q; "select A, Q where C = 'Eetplaats'"; 0)` (die haalt de tijd en de CO2 van de Eetplaats op) en maak daarop een lijndiagram. Die grafiek hangt niet af van de keuze in C1.
- **Waarschuwingsmails:** de Sheet kijkt elke 10 minuten na of er iets mis is, en stuurt dan een mail. Bijvoorbeeld als een kamer al een half uur niets meer stuurt, als het er kouder wordt dan 10 °C, als het vocht boven 80 % gaat of als de CO2 een half uur boven 2000 ppm blijft. Als het weer goed is, komt er een herstelmail.

In de Sheet staat een eigen menu **“Rooms”**. Met “Installeren / herstellen” zet je de koppen, de opmaak en de filter weer goed, zonder gegevens te verliezen.

Omdat al die toestellen op de namen in de `/json` rekenen, is dat een **contract**: een sleutel verandert nooit zomaar van betekenis. Een nieuwe meting krijgt een nieuwe sleutel.

## Mijn eigen ontwerpen

Naast de PowerPixel heb ik nog meer zelf ontworpen: de vaste stekkers **RoomSense** en **Option**, het **shield** waar elke controller op zit, en de **RoomSense-box** aan het plafond. Ze dragen allemaal mijn merknaam **iTroniX**. Je hoeft ze niet te begrijpen om het huis te gebruiken, maar ze verklaren waarom alles zo eenvoudig in te pluggen is.

Hier staat wat je voor de SCHuur nodig hebt. Het volledige verhaal, met hoe alles gegroeid is, de optionele printen ConnectiX en OptioniX, hoe je een print ontwerpt en laat maken, en de lijst van al mijn ontwerpen, staat in **[Mijn eigen ontwerpen](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/MIJN_ONTWERPEN.md)**.

### RoomSense en Option: twee vaste stekkers per kamer

Elke kamercontroller heeft twee **RJ45-bussen**, dezelfde als voor een netwerkkabel. Er gaat geen netwerk over, wel 8 gewone draden: voeding (5 V en 3,3 V), massa en de signalen van de sensoren. Een gewone UTP-kabel vind je overal, de stekker past maar op één manier en je hoeft niets te solderen.

**Wat is een UTP-kabel?** Het is de gewone netwerkkabel die je ook achter je router of computer ziet. UTP staat voor “Unshielded Twisted Pair”: binnenin zitten 8 dunne koperdraadjes, twee aan twee in elkaar gedraaid (4 paartjes, elk met een eigen kleur). Aan elk uiteinde zit een **RJ45-stekker** met 8 contactjes. Ik gebruik die kabel niet voor internet, maar als een handig bundeltje van 8 draden: elke draad krijgt een vaste taak (zie de tabel hieronder). Je koopt hem kant-en-klaar in elke lengte, voor weinig geld.

| Stekker | Taak | Wat erop zit |
| --- | --- | --- |
| RoomSense | De vaste sensoren die elke kamer heeft | Temperatuur (1 tot 6 DS18B20-sensoren), beweging (PIR), temperatuur en vocht (DHT22), licht (LDR), plus 2 vrije pinnen |
| Option | Extra’s die niet elke kamer nodig heeft | Contact van een gewone thermostaat, een tweede bewegingsmelder, een analoge ingang en een vrije pin |

Waarom RJ45? Het was de meest praktische standaardstekker om meerdere sensoren en toestellen aan te sluiten op vaste pinnen die er geschikt voor zijn. Twee stekkers, omdat de vaste sensoren en de extra’s zo apart blijven. En omdat **elke kamer dezelfde pinnen op dezelfde plaats** heeft, draait één en dezelfde sketch in alle kamers. In `/settings` zet je alleen aan wat er in die kamer echt aangesloten is. Een kapotte sensor vervang je door de stekker eruit te trekken, en de vrije pinnen laten ruimte voor later.

Zo zijn de 8 aders verdeeld (stand van de ROOM-sketch; GP = vrije pin):

| Pin | RoomSense | ESP32 | Option | ESP32 |
| --- | --- | --- | --- | --- |
| 1 | Temperatuursensoren (DS18B20-bus) | IO3 | Voeding 5 V | — |
| 2 | Bewegingsmelder 1 (PIR) | IO5 | Thermostaatcontact | IO10 |
| 3 | Temperatuur en vocht (DHT22) | IO6 | GP3: analoge ingang | IO2 |
| 4 | GP1: vrije pin | IO12 | GP4: vrije pin | IO18 |
| 5 | GP2: vrije pin | IO7 | Bewegingsmelder 2 (PIR) | IO19 |
| 6 | Lichtsensor (LDR) | IO1 | Pixel-line (zelfde pin, dus niet vrij) | IO4 |
| 7 | Massa (GND) | — | Massa (GND) | — |
| 8 | Voeding 3,3 V | — | Voeding 3,3 V | — |

Eén regel is heilig: **een ESP32-pin ziet nooit meer dan 3,3 V**. De voeding van een sensor mag 5 V zijn, het signaal niet.

*Image: Roomsense en Option connectors op de Zarlar shield*

*De RoomSense- (RS) en Option-bus (OP) op het Zarlar shield, met daaronder de I2C-aansluiting.*

### Het shield: van PhotoniX naar het Zarlar shield

Een controllerbordje alleen is te kwetsbaar om in een kast te hangen. Daarom zit het op een **shield**: een print van mij met de voeding, de zekering, de stekkers en de beveiliging.

- **PhotoniX** was mijn eerste shield, voor de Particle Photon. Daarop zaten al RoomSense en de Options. Het draait nog in de kamers met een Photon.
- **Het Zarlar shield** (nu v2.0) is de opvolger voor de ESP32-C6. Wat er anders is:
  - **Eén shield voor alle controllers**: kamers, HVAC, ECO-boiler, Smart Energy en het Dashboard. Elke controller gebruikt alleen de stekkers die hij nodig heeft.
  - Meer aansluitingen: naast RoomSense en Option ook een T-bus voor temperatuursensoren, de pixel-line, I2C, SPI, een relais- en een PWM-uitgang.
  - 5 V voeding via een **zelfherstellende zekering** (500 mA).
  - De ESP32 heeft geen cloud nodig en kost amper 2,5 euro per stuk.
  - Een **3D-geprint kapje** met het iTroniX-logo klikt erover. Alle kabels komen langs de zijkant naar buiten en de antenne steekt door het dak, zodat het Wi-Fi-signaal niet gehinderd wordt.

*Image: Een ESP32C6 op de Zarlar shield*

*Een ESP32-C6 op het Zarlar shield.*

*Image: Zarlar ESP32 shield met kapje*

*Het Zarlar shield in zijn 3D-geprint kapje.*

#### De laatste versie: ESP32-C6 Zarlar shield v2.0

De laatste versie is **v2.0 van maart 2026**, nog getekend in Eagle (de versie van Autodesk). Hierop zie je alles van hierboven terug:

- de ESP32-C6-devkit in het midden;
- de RJ45-bussen RoomSense en Optional rechts;
- de aansluitingen voor de pixel-line, de T-BUS (DS18B20), I2C, de seriële poort (UART) en een strook met extra pinnen (SPI) links;
- onderaan de voeding: 5 V op de schroefklem, beveiligd met een zelfherstellende zekering (PTC) van 500 mA. Ernaast is plaats voorzien voor een kleine omvormer van 6–23 V naar 5 V. Zonder die omvormer mag er enkel 5 V op de klem. Met omvormer moet eerst het baantje “CUT if regulator” doorgesneden worden, anders komt de volle spanning op de ESP32.

*Image: Het schema van het ESP32-C6 Zarlar shield v2.0*

*Het schema: welke pin met welke pin verbonden is. Rechtsboven de twee RJ45-bussen met hun 8 pinnen, rechtsonder de ESP32-C6.*

#### Drie bussen op het shield: T-Bus, PiXel-bus en I2C

Een **bus** is één draad (of een paar draden) waar je meerdere toestellen tegelijk aan hangt. De controller spreekt elk toestel aan met zijn eigen adres of plaats in de rij. Zo heb je veel sensoren of lampen met weinig pinnen. Op het shield zitten drie bussen, elk met de juiste weerstand erbij, zodat je er gewoon een toestel op kan steken.

| Bus | Pin van de ESP32-C6 | Draden | Weerstand op het shield | Waarvoor |
| --- | --- | --- | --- | --- |
| **T-Bus** (1-Wire) | GPIO3 | 3V3, GND, data | **4,7 kΩ pull-up** (R3) naar 3,3 V | Temperatuursensoren DS18B20. Ook op pin 1 van de RoomSense-stekker. |
| **PiXel-bus** | GPIO4 | 5V, 5V, data, GND | **33 Ω in serie** (R5) in de datadraad | PowerPixels, gewone ledstrips (WS2811/WS2812, NeoPixels). Ook op pin 6 van de Option-stekker. |
| **I2C** | SDA = GPIO13, SCL = GPIO11 | 5V, 3V3, GND, SDA, SCL | **twee keer 4,7 kΩ pull-up** (R1, R2) naar 3,3 V | Mijn lichtsensor TSL2561 en mijn nieuwe CO2-sensor SCD41, OLED-schermpjes, I/O-uitbreiding (MCP23017) en veel andere modules. |

*Image: Het schema van de drie bussen op het shield v2.0*

*Uit het schema van het shield v2.0: bovenaan de PiXel-lijn met R5 (33 Ω) in de datadraad, onderaan de DS18B20-stekker met R3 (4,7 kΩ) en de I2C-stekker met R1 en R2 (4,7 kΩ), alle drie naar 3,3 V.*

**De T-Bus (1-Wire).** Eén datadraad voor een hele reeks DS18B20-temperatuursensoren. Elke DS18B20 heeft een eigen, vast serienummer van 64 bits, dat de controller als adres gebruikt (de scanner in stap 5 van het leertraject zoekt die nummers op). De draad wordt nooit hoog gestuurd: de sensoren trekken hem alleen naar de massa. De **pull-up van 4,7 kΩ** trekt hem in rust naar 3,3 V. Zonder die weerstand werkt de bus niet.

**De PiXel-bus.** Die ken je al van de PowerPixels: de data gaat van pixel naar pixel, en elke pixel neemt zijn eigen getallen en geeft de rest door. De **weerstand van 33 Ω** in de datadraad dempt de echo’s (“ringing”) op een lange kabel en beschermt de pin van de ESP32. De pixels krijgen hun 5 V van de voeding, niet van de ESP32.

**De I2C-bus.** I2C (spreek uit: “I-kwadraat-C”) is een afspraak, een **protocol**, waarmee chips met elkaar praten over **twee draden**:

- **SCL** (klok): de controller geeft de maat aan, tik per tik.
- **SDA** (data): op elke tik gaat er één bit over, heen of terug.

De controller is de **baas**. Elk toestel op de bus heeft een vast **adres** van 7 bits (bijvoorbeeld 0x39 voor de TSL2561 of 0x3C voor een OLED-schermpje). De controller roept eerst een adres, en alleen dat toestel antwoordt. Zo kan je tientallen toestellen aan dezelfde twee draden hangen, zolang ze een ander adres hebben. Net als bij de T-Bus trekken de toestellen de draden alleen naar de massa, dus zijn er **twee pull-ups van 4,7 kΩ** nodig, op SDA en op SCL. Die zitten al op het shield. Veel modules hebben er zelf ook: met een of twee modules is dat geen probleem, hang je er veel aan, dan haal je die op de modules best weg. I2C is bedoeld voor korte afstanden, binnen een kast of een behuizing: een halve meter tot een meter.

I2C is erg populair: bijna elke moderne sensor heeft het. In de Arduino IDE gebruik je de bibliotheek `Wire`, en met een **I2C-scanner** (een klein voorbeeldsketchje) zie je meteen welke adressen er op de bus antwoorden. Dat is een goede eerste oefening als je een nieuwe module aansluit.

**Mijn I2C-sensoren.** Nu hangen er twee soorten aan de I2C-bus: de **TSL2561**, die meet hoeveel daglicht er buiten is (in lux, adres 0x39), en mijn nieuwe CO2-sensor, de **GY-SCD41** (een module met de SCD41 van Sensirion, adres 0x62). Die meet hoe muf de lucht is, en meet ook temperatuur en vocht. Op de foto hieronder zie je op het printje van de CO2-sensor de vier aansluitingen van I2C staan: **SDA, SCL, GND en VCC**. Meer is er niet nodig: vier draadjes naar de I2C-stekker van het shield, en de sensor praat mee.

*Image: Recentste CO2 sensor*

*De GY-SCD41: links de stekker met SDA, SCL, GND en VCC, rechts de sensor zelf in zijn metalen huisje. Vier draadjes, en hij hangt aan de I2C-bus.*

**Waar komt de TSL2561?** Dat laat ik nog open. Vroeger zat hij op de Photon S-OUTSIDE, die de waarde naar alle andere Photons stuurde. Alle controllers hebben die waarde nodig: de kamers om te weten of het dag of nacht is, en ACCESS voor het buitenlicht. Elke ROOM- en ACCESS-controller kan de sensor uitlezen en de waarde aan de andere doorgeven. Welke het wordt, hangt af van welke controller het best bij een raam zit, waar de sensor altijd de hemel kan zien. Eén aandachtspunt: op het testbord was een defecte TSL2561 verdacht van herstarts, dus eerst testen met een nieuwe. Een alternatief op dezelfde I2C-bus is de TSL2584.

### De RoomSense-box aan het plafond

De sensoren van een kamer zitten samen op één ronde print van 72 mm: de **RoomSenseboX**. Die schroef je plat tegen het plafond of de muur, en een UTP-kabel brengt alles naar de controller. Op de muur kan, maar meestal vind ik het plafond de beste plaats. In ons huis kon ik de kabels in de vloer van de verdieping voorbereiden, zodat elke box op de plek hangt die voor alle sensoren samen het gunstigst is.

Daarover komt een **3D-geprint kapje** van 80 mm, in **zwart of wit** naargelang het plafond. Het klikt op de rand van de print, zonder schroeven. In het kapje zit:

- bovenaan een plateau met een gat waar de lens van de bewegingsmelder doorsteekt;
- een gaatje voor de lichtsensor;
- twee roosters boven de temperatuur- en vochtsensoren, zodat ze de lucht van de kamer meten en niet de warmte in het kapje;
- een tunnel voor de RJ45-stekker, zodat die erin kan blijven zitten.

Sinds oktober 2026 gebruik ik een kleine bewegingsmelder op 3,3 V (AM312) in plaats van de grote van 5 V. Die zit naast de RJ45-stekker, en daarom is de kegel van het nieuwe kapje scheef. Ik tekende het kapje in **OpenSCAD**, samen met een AI: alle maten staan als getallen in een tekstbestand, dus een aanpassing is snel gedaan. Het printen laat ik doen bij een 3D-printer in de buurt.

*Image: RoomsenseboX met nieuwe PIR sensor*

*De RoomSenseboX met de nieuwe PIR-sensor.*

*Image: Roomsense en wit kapje*

*De RoomSense-print in een wit kapje.*

## Zelf leren en experimenteren

Wil je zelf leren werken met de ESP32, op je eigen tafel en los van alles wat hier draait? Daarvoor heb ik een apart leertraject gemaakt: **[Zelf leren en experimenteren](https://github.com/FidelDworp/ESP32C6_Experiments/blob/main/docs/LEERTRAJECT_MAARTEN.md)**, in mijn repo met experimenten.

Je vindt er: experimenten in vier trappen (van een knipperend ledje tot een kleine controller zoals de mijne, met de oefenprojecten van Leon), de Terminal op je MacBook, mijn repo’s op GitHub, software op een controller zetten, hoe ik met Claude samenwerk, werken met de Google Sheets en hun scripts, hulp van Gemini, de gouden veiligheidsregels en zelf iets ontwerpen. Ik help je altijd graag op weg.

## Woordenlijst

| Woord | Voluit | Betekenis |
| --- | --- | --- |
| ESP32 | – | Klein computertje met Wi-Fi |
| Controller | – | Een ESP32 met zijn programma, die één installatie of kamer regelt |
| Sketch | – | Een programma voor de ESP32 (`.ino`-bestand) |
| Arduino IDE | Integrated Development Environment | Het programma waarmee je sketches schrijft en uploadt |
| Pin / GPIO | General Purpose Input/Output | Een aansluiting op de ESP32 (in of uit) |
| Shield | – | De print waar de ESP32 op steekt, met voeding en stekkers |
| PowerPixel | – | Mijn printje dat een lamp schakelt en dimt, aangestuurd zoals een ledje in een ledstrip |
| PWM | Pulse Width Modulation (pulsbreedtemodulatie) | Snel aan en uit schakelen om “half aan” te maken |
| OTA | Over The Air | Een nieuwe sketch uploaden via Wi-Fi |
| `/json` | JavaScript Object Notation | Webadres van een controller met al zijn meetwaarden |
| `.bin`-bestand | binary (binair bestand) | Een gecompileerde sketch, klaar om op een controller te zetten |
| IP-adres | Internet Protocol | Het huisnummer van een toestel in het netwerk, bv. 192.168.0.71 |
| mDNS / `.local` | multicast Domain Name System | Een naam in plaats van een nummer, bv. `pwmtest.local` |
| NVS | Non-Volatile Storage (niet-vluchtig geheugen) | Het geheugen van de controller dat zijn instellingen bewaart, ook zonder stroom |
| JSON | JavaScript Object Notation | Gegevens als tekst, in paren van naam en waarde, leesbaar voor mens en computer |
| Access point (AP) | Access Point | Een eigen klein Wi-Fi-netwerk dat een nieuwe controller maakt, zodat je hem je thuis-Wi-Fi kunt geven |
| Configbestand | configuratiebestand | Een back-up van alle instellingen van één kamer, zonder wachtwoorden |
| Terminal | – | Venster waarin je commando’s typt in plaats van te klikken |
| ssh | Secure Shell | Commando om op een ander toestel te werken, bv. de RPi |
| Repo | repository | Een online map op GitHub met alle bestanden en de geschiedenis van een project |
| Fork | – | Je eigen kopie van een repo op GitHub |
| Matter | – | Gemeenschappelijke standaard waarmee toestellen in Apple Home, Google Home en andere apps verschijnen |
| Matterbridge | – | Programma op de RPi dat mijn controllers naar Matter vertaalt |
| Google-hub | – | Een Google-toestel (Nest Mini, Nest Hub, Google TV Streamer) dat Matter-toestellen voor Google Home bedient |
| Tailscale | – | Privé-tunnel om van buitenaf aan de toestellen thuis te kunnen |
| Volt (V) | – | De spanning, de “druk” op de stroom. 230 V is het stopcontact, 5 tot 24 V is lage spanning, veilig om aan te raken |
| Ampère (A) | – | Hoeveel stroom er loopt. Hoe meer ampère, hoe dikker de draad moet zijn |
| Watt (W) | – | Het vermogen: volt maal ampère. Een lamp van 12 V en 2 A is 24 W |
| Gelijkstroom (DC) | Direct Current | Stroom die altijd in dezelfde richting loopt, met een plus en een min, zoals uit een batterij |
| Zekering | – | Een smeltdraadje dat doorbrandt als er te veel stroom loopt, voor de draad warm wordt |
| Voeding | – | Een kastje dat 230 V omzet naar 5, 12 of 24 V gelijkstroom |
| Driver (ledmodule) | – | Een kastje dat een vaste stroom naar ledjes stuurt, bv. 300 mA |
| OUT en GND | Output en Ground (uitgang en massa) | De twee klemmen van een lampuitgang. Verbind je ze, dan brandt de lamp |
| MOSFET | Metal-Oxide-Semiconductor Field-Effect Transistor | Een elektronische schakelaar zonder bewegende delen, die met een klein signaal een grote stroom schakelt |
| Optocoupler | – | Een chipje dat een signaal met licht doorgeeft, zodat de controller en de lamp elektrisch gescheiden blijven |
| Relais | – | Een schakelaar die door een elektromagneet omgezet wordt. Je hoort hem klikken |
| Trespa | – | Een harde, brandvertragende plaat waarop de printjes gemonteerd zijn |
| Photon | – | Het oude controllertje van Particle, dat nu vervangen wordt door de ESP32-C6 |
| Raspberry Pi (RPi) | – | Een kleine computer, die de Portal en de Apple Home-bridge draait |
| Portal | – | De webpagina op de RPi met alle controllers samen |
| Dashboard | – | Het bord met 16 × 16 lampjes, dat alle controllers bewaakt en alles bijhoudt in Google Sheets |
| Sensor | – | Een onderdeel dat iets meet: temperatuur, vocht, licht, beweging of CO2 |
| PIR | Passive InfraRed (passief infrarood) | Een bewegingsmelder |
| LDR | Light Dependent Resistor | Een lichtgevoelige weerstand, die meet hoe licht het in een kamer is |
| DS18B20 / DHT22 | typenummers; DHT = Digital Humidity and Temperature | Sensoren voor temperatuur, en bij de DHT22 ook vocht |
| CO2 | koolstofdioxide | Een gas dat we uitademen. Hoe meer CO2, hoe muffer de lucht |
| UTP-kabel / RJ45 | Unshielded Twisted Pair / Registered Jack 45 | Een netwerkkabel met 8 draadjes, en de stekker die erop zit |
| Bus | – | Een draad of een paar draden waar meerdere toestellen samen aan hangen |
| I2C | Inter-Integrated Circuit | Een bus met twee draden waarop sensoren met elk een eigen adres praten |
| Pull-up | – | Een weerstand die een draad in rust naar 3,3 V trekt |
| Print (PCB) | Printed Circuit Board | Een plaatje met koperbaantjes waarop de onderdelen gesoldeerd zijn |
| AREI | Algemeen Reglement op de Elektrische Installaties | De Belgische regels voor elektrische installaties |

## Wat nog moet gebeuren

- [ ] **Noodschakelaartjes plaatsen** op elke kast, één per PowerPixel, met een label per lichtkring.
- [ ] **Google Home koppelen** aan de Matter-bridge en samen testen wat goed werkt (een Google-hub op ons netwerk nodig).
- [ ] **Gastenkamer afwerken:** weerstand voor de ledstrip onder de mat, de 5 V nameten onder last, beslissen over de douche en het leeslampje in de mansarde.
- [ ] **Buitenlicht ACCESS3 herstellen** (N2 en E1), samen, met de ladder.
- [ ] **ACCESS1 plaatsen** en de Photon R8-ACCESS uitzetten; **ACCESS2 bouwen**.
- [ ] **De andere kamers ombouwen** van Photon naar ESP32-C6: Badkamer, Inkom, Keuken, Wasplaats, Zitplaats en Eetplaats.
- [ ] **Keuken, oude eiken klokkast (oostmuur):** de ruimte van de slinger verlichten, en een strip bovenop de kast.
- [ ] **Keuken, kookeiland:** de strip onder de zitplaatsen aansluiten in de kast, in de plaats van de losse strip met eigen controller en voeding (misschien).
- [ ] **Keuken, losse klem “12V 4A”:** hier staat altijd spanning op (11,7 V gemeten), ook zonder de zekeringen van de keuken. Waarschijnlijk hangt ze achter het aluminium aan de 6 mm²-kabel. Afdekken, en een zekering voorzien vlak bij die aftakking vóór ze gebruikt wordt.
- [ ] **Keuken, linkerhoek: twee ongebruikte kabels achter het paneel.** De wachtkabel “TRANSFER 4A” (nergens aangesloten, de bruine draad heeft bloot koper) en de draad “12V 4A” (altijd onder spanning, zonder eigen zekering) uit het alu paneel halen, elke ader apart isoleren, een etiketje eraan en erachter laten liggen. Vooraf: automaat “ZLVS” af. De “12V 4A” liefst aan de aftakking losmaken, dan ligt er achter het paneel geen draad onder spanning.
- [ ] **Verdeelkast badkamer:** de rode draden op de rechterstrips zitten na de zekeringen (15, 20 en 10 A). De zitplaats heeft nu een eigen zekeringblokje (5 V en 12 V, elk 10 A). Nog te doen: de drie dunne rode draden (5, 12 en 24 V) en hun min vervangen door dikkere, enkel van de strip tot aan het zekeringblokje rechts. De 12 V eerst. Daarna de zekering van zolder, bed en audio nakijken: de ledstrip op de zolders (3 m) trekt op vol vermogen 3,4 A, en er zit 3 A in.
- [ ] **5 V per kast:** elke kast krijgt een eigen omvormertje dat uit 24 V of 12 V de 5 V voor de controllers maakt. Eerst de kast van de wasplaats en ACCESS (één voor beide), dan de keuken. Die twee krijgen 12 V van de rail in de keukenkast, elk via een eigen zekering van 2 A: zo blijven ze koeler dan op 24 V. De 5 V uit de kelder dient dan enkel nog voor de pixelstrips. Zo zakken de controllers niet mee als er lampen of strips branden.

    **Waarom twee zekeringen?** Een zekering beschermt enkel wat erna komt.

    - **2 A in de 5V-lijn (zit er al):** beschermt de draad van het printje naar de controller, en de controller zelf.
    - **2 A in de 12V-lijn (nieuw, één per printje):** beschermt de draad van de 12V-klem naar het printje, en het printje. Zonder die zekering is daar enkel de 20 A van de verdeelkast in de badkamer. Bij een kortsluiting kan een dunne draad dan gloeien.

    **Stappen voor de keuken en de wasplaats/ACCESS** (beide printjes hangen al in de keukenkast):

    1. Automaat “ZLVS” aan de keldertrap af. Haal de 5V-zekeringen van de drie controllers eruit.
    2. 12V-klem keuken → nieuwe zekering van 2 A, vlak bij de klem → IN+ van het printje. Dat twee keer, met draad van minstens 0,75 mm².
    3. IN− en OUT− van beide printjes → GND-klem in de keukenkast.
    4. Haal de rode draad die nu van de 5V-klem (kelder) naar de 5V-zekering loopt van die klem los, en zet hem op OUT+ van het juiste printje. Dat voor de keuken en voor de wasplaats/ACCESS. De zwarte draden blijven zitten. De 5V-klem zelf blijft voor de pixelstrips: nooit samen met OUT+ op één klem.
    5. Kijk na of de min van de wasplaats van dezelfde GND-klem komt. Zo niet: de twee min-klemmen verbinden met 2,5 mm².
    6. Automaat aan. Meet eerst OUT+ van elk printje: ongeveer 5,06 V. Pas dan de 5V-zekeringen terug insteken.
    7. Alle lampen aan en 5 V meten op elke controller: tussen 4,9 en 5,1 V. Voel na een uur of de printjes niet te heet worden.

- [ ] **Kast beneden in de living:** nakijken welke zekeringen er zitten, hoe dik de draden zijn en hoeveel volt er op de controller staat.
- [ ] **Kast wasplaats en ACCESS:** de 16 draden van de ACCESS-kabel elk in een eigen klem zetten en nummeren (niet afknippen), en de stekker W1 isoleren.
- [ ] **Zekeringen in de min:** met de keurder bespreken of ze blijven of een vaste verbinding worden.
- [ ] **HVAC in gebruik nemen**, zodat de Photon S-HVAC kan verdwijnen.
- [ ] **Smart Energy op echte metingen** zetten zodra de digitale meter er is.
- [ ] **Noodkaarten per kast**, reserveonderdelen en een lijst van de accounts (zonder wachtwoorden), zoals in het [overnameplan](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/OVERNAME_PLAN.md).
- [ ] **Plattegrond van het huis** toevoegen, met alle kasten, de drie voedingskasten, de DC-zekeringkast in de badkamer en de hoofdschakelaar aan de keldertrap.
- [ ] **Groen-geel als min (AREI) bespreken:** samen bekijken wat haalbaar is, bijvoorbeeld de delen rond de DC-zekeringkast in de badkamer vervangen.
- [ ] **Toegang tot de IZIMI-kluis regelen** voor Maarten en mama.
- [ ] **De schuifjes met reserveonderdelen** in de werkplaats samen overlopen.
- [ ] **De 12V-voeding nakijken:** 13 A (sticker op de kast) of 16,7 A / 200 W (ZLVS-tekening)?
- [ ] **Doorsnede van de dikke kabels nakijken:** 5G6 of 12G2,5, en hoeveel aders samen (6 of ongeveer 30 mm²)?
- [ ] **Zekeringen in ampère:** op de tekening staan draaddiktes (0,5 en 0,75 mm²). Per zekering de waarde in A opzoeken en in het doc zetten. Al nagekeken: verdeelkast badkamer (15, 20 en 10 A), keuken (2 A en 5 A) en wasplaats/ACCESS (2 A voor 5 V en 3 A voor 24 V).
- [ ] **Spanningsval op de 5V-tak meten:** hoeveel stroom trekt die echt? Bij 20 A en 19 m zakt de spanning al ongeveer 0,45 V (9 %). Gemeten in de keuken op 27 december 2026: lampen uit 4,63 V en 11,36 V, alle keukenlampen aan 4,34 V en 10,63 V. De 5 V is er dus te laag voor een ESP32. Eetplaats 4,57 V en badkamer 4,64 V (Photon, die kan daartegen). Het verlies zit dus waarschijnlijk al vóór de kasten: in de verdeelkast van de badkamer staat 4,79 V, 11,71 V en 23,7 V. Nog te meten in de kelder.
- [ ] **Zijn de metalen kasten van de voedingen in de kelder geaard?**
- [ ] **Type en merk van de drie voedingen noteren**, en nakijken of ze een veilige scheiding hebben (SELV).
- [ ] **Alle stromen meten met de stroomtang (UNI-T UT210E), januari 2027.** Kast per kast: eerst alles uit, dan elke lampengroep apart op vol vermogen, dan alles aan. Telkens op één plusdraad, stand DC, vooraf op ZERO drukken. Daarna de totalen van 5, 12 en 24 V in de verdeelkast van de badkamer. Met die cijfers kiezen we de zekeringen (ongeveer een kwart boven de gemeten stroom, maar nooit meer dan de draad aankan) en het vermogen van de voedingen (ongeveer 30 % reserve).
- [ ] **Voedingen van 12 V en 5 V vervangen voor de keuring**, als er in de kelder merkloze hangen en na het meten van de stromen. Goede keuze: Mean Well HRP-200-12 (12 V, 16,7 A) en HRP-150-5 (5 V, 26 A), samen ongeveer €110 à €150 zonder btw, bij een erkende verdeler (RS, Farnell, TME). Voor 24 V liggen er twee TDK-Lambda LS100-24 klaar (elk 4,5 A).
- [ ] **Samen beslissen** of we bij elke kast een rij schakelaartjes zetten (een printje met gaten, een schakelaar over OUT en GND per PowerPixel), en of de kamers die nu nog op een Photon draaien gewone muurschakelaars krijgen, zoals in de gastenkamer.
- [ ] **Stroombegrenzing van de voedingen nakijken** (vooral de 5 V): blijft die onder wat de samengevoegde aders van 6 mm² aankunnen? Op de dikke kabels zit geen aparte zekering.
- [ ] **Voorstellingsvideo voor de keurder maken** (idee van 1 januari 2027), om een vriendelijke keurder te vinden die meedenkt. Eerst een draaiboek schrijven: scènes, wat filmen, wat zeggen. Verhaallijn:
    1. Het principe: in de verlichting nergens 230 V, alleen 24, 12 en 5 V DC.
    2. De bron: drie voedingen in metalen kasten in de kelder, één hoofdschakelaar aan de keldertrap.
    3. De verdeling: de stijgleidingen van 6 mm² naar de DC-zekeringkast in de badkamer.
    4. De kasten: elektronica op Trespa en voeding op gebogen aluminium, bewust gekozen tegen brandrisico.
    5. Eerlijk over de zwakke punten en wat we eraan doen: groen-geel als min, de nieuwe merkvoedingen, de spanningsval op 5 V.
    6. Kort het systeem in gebruik tonen.

    Beelden: eerst zoeken in het eigen archief (Inventory-lijst van de YouTube-video's, kopieën op de Intenso-schijf), daarna de ontbrekende shots gericht filmen met een opnamelijst. Claude kan bruikbare fragmenten opzoeken in de bestanden en een ruwe montage maken met ffmpeg. Pas doen na het meten van de stromen en het vervangen van de voedingen, zodat de video de eindtoestand toont.

## Meer lezen

Alles staat openbaar op [github.com/FidelDworp](https://github.com/FidelDworp). Je hebt geen account nodig om te lezen. Wil je een AI zoals Gemini om hulp vragen, geef dan het overdrachtsdocument van die controller mee: dan weet hij waar het over gaat.

| Wat | Document |
| --- | --- |
| Dit document, als kopie in de repo | [UITLEG\_VOOR\_MAARTEN](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/UITLEG_VOOR_MAARTEN.md) |
| Het netwerk, vaste adressen, een eigen router | [NETWERK\_VOOR\_BEGINNERS](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/NETWERK_VOOR_BEGINNERS.md) |
| Hoe het geheel in elkaar zit | [ARCHITECTUUR](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/ARCHITECTUUR.md) |
| Nieuwe software op een controller of de RPi zetten | [DEPLOY](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/DEPLOY.md) |
| Alle technische details | [Master-document](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/Zarlar_Master_Overnamedocument.md) |
| Plan voor de overname | [OVERNAME\_PLAN](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/OVERNAME_PLAN.md) |
| De gastenkamer in detail, met schema en foto’s | [BANDB](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/BANDB.md) |
| Wat er in elke kamer zit | [ROOM\_STANDAARD](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/ROOM_STANDAARD.md) |
| Een kapotte controller vervangen | [CONTROLLER\_VERVANGEN](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/CONTROLLER_VERVANGEN.md) |
| Verwarming en ventilatie | [ESP32C6\_HVAC](https://github.com/FidelDworp/ESP32C6_HVAC) |
| Zonneboiler | [ESP32C6\_ECO-boiler](https://github.com/FidelDworp/ESP32C6_ECO-boiler) |
| Energie en Tesla, ook de P1-meter | [ESP32C6\_Smart-Energy](https://github.com/FidelDworp/ESP32C6_Smart-Energy) |
| Buitenverlichting | [ESP32C6\_ACCESS](https://github.com/FidelDworp/ESP32C6_ACCESS) |
| Jouw eigen ventilatie in de WONing | [HVAC\_WONING](https://github.com/FidelDworp/HVAC_WONING) |
