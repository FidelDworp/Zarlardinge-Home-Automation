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
  - [Twee optionele printen op de Option-kabel](#twee-optionele-printen-op-de-option-kabel)
  - [Van tekenprogramma naar print uit China](#van-tekenprogramma-naar-print-uit-china)
  - [Al mijn ontwerpen](#al-mijn-ontwerpen)
- [Zelf leren en experimenteren](#zelf-leren-en-experimenteren)
  - [De bouwstenen](#de-bouwstenen)
  - [Wat je nodig hebt](#wat-je-nodig-hebt)
  - [Experimenten, van eenvoudig naar moeilijker](#experimenten-van-eenvoudig-naar-moeilijker)
  - [Je eigen ventilatie als voorbeeld](#je-eigen-ventilatie-als-voorbeeld)
  - [De Terminal op je MacBook](#de-terminal-op-je-macbook)
  - [Mijn repo’s op GitHub](#mijn-repos-op-github)
  - [Software op een controller zetten](#software-op-een-controller-zetten)
  - [Op je MacBook, Windows-pc, Chromebook of Android](#op-je-macbook-windows-pc-chromebook-of-android)
  - [Hoe ik met Claude samenwerk](#hoe-ik-met-claude-samenwerk)
  - [Werken met de Google Sheets](#werken-met-de-google-sheets)
  - [Hulp van AI: Gemini](#hulp-van-ai-gemini)
  - [Veiligheid: de gouden regels](#veiligheid-de-gouden-regels)
  - [Zelf iets ontwerpen](#zelf-iets-ontwerpen)
  - [Woordenlijst](#woordenlijst)
- [Wat nog moet gebeuren](#wat-nog-moet-gebeuren)
- [Meer lezen](#meer-lezen)

## Lees dit eerst

Heb je maar vijf minuten? Dit moet je weten. De rest van het document is uitleg, voor wie meer wil weten.

1. **In de B&B werken je gewone schakelaars altijd.** Ze hangen rechtstreeks over de lamp, zonder controller of Wi-Fi. Elke lamp op een PowerPixel kan op die manier aan (zie “Licht zonder domotica”). Of de andere kamers ook zulke schakelaars krijgen, beslissen we samen.
2. **Overal lage spanning.** Lampen, schakelaars en controllers werken op 5, 12 of 24 V gelijkstroom. Daar krijg je geen schok van. De 230 V blijft in de kelder, in drie metalen voedingskasten.
3. **Eén hoofdschakelaar zet alles af.** Die zit in de zekeringkast aan de keldertrap en voedt de drie voedingskasten. Zet hem af voor je iets opendoet.
4. **Zekeringen zoals in een auto.** Elke lichtkring heeft er een, in de DC-zekeringkast in de badkamer en in de kasten zelf. Springt er een, vervang hem door een van dezelfde waarde, nooit zwaarder. Springt hij opnieuw, laat hem dan uit.
5. **Bijna alles herstelt zich na een herstart.** Stekker 10 seconden uit en weer in. Wat je per kast doet, staat in de tabel hieronder.

Het systeem werkt niet zoals een gewone elektrische installatie. Elke kamer heeft een eigen klein computertje, een **controller**. Wie daar niets van kent, vindt de moeilijke woorden in de **Woordenlijst** achteraan.

## Als er iets misloopt

Bijna alles herstelt zichzelf na een herstart. Elke controller onthoudt zijn instellingen, ook na een stroompanne. Je gewone schakelaars in de B&B werken zolang er 12 V is.

| Waar | Wat je merkt | Wat je doet |
| --- | --- | --- |
| Kastje inkomhal (Telenet-modem) | Niets bereikbaar, geen Wi-Fi in WONing en SCHuur | Stekker van de modem 10 s uit en weer in. Wacht 5 minuten: de controllers zoeken zelf opnieuw verbinding. |
| Kelder (voedingen 5, 12, 24 V) | Alle lampen van één spanning tegelijk uit, ook met de schakelaar | Kijk de hoofdschakelaar in de zekeringkast aan de keldertrap na. Open nooit een voedingskastje zonder die eerst af te zetten. Bel Daan. |
| DC-zekeringkast badkamer | Een hele tak (richting B&B of richting zuid/west) zonder licht | Kijk welke zekering gesprongen is. Vervang ze door een gelijke, niet zwaarder. Springt ze opnieuw: laten staan en Daan bellen. |
| Kast boven de B&B-deur | Eén lichtkring in de B&B blijft uit | Probeer de schakelaar. Werkt die ook niet: zekering van die kring nakijken. |
| Kast boven de B&B-deur | Lampen reageren niet meer op Apple/Google Home of op beweging, schakelaars werken wel | De B&B-controller hangt. Open `http://192.168.0.75`. Opent die niet: de 5V-zekering van de controllers 10 s eruit en terug. |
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

Na gesprekken met veel domoticaspecialisten zag ik er brood in. Bij een reorganisatie werd ik onverwacht ontslagen bij Honda, en ik kreeg drie jaar uitbetaald. Die tijd wilde ik gebruiken om er mijn tweede carrière van te maken. Commercieel is het niet gelukt, om de redenen die je leest bij “Mijn eigen ontwerpen”. Maar het systeem draaide wel.

![TecMate verkoopt al mijn Diagnose en Service electronics uitvindingen (2014)](fotos/album/tecmate_verkoopt_al_mijn_diagnose_en_service_electronics_uitvindingen.jpg)

*Wat ik vóór de domotica uitvond: TecMate verkocht al mijn toestellen voor diagnose en service (2014).*

![iTroniX ontwerpen voor boot-electronica](fotos/album/itronix_ontwerpen_voor_boot_electronica.jpg)

*Onder de naam iTroniX ontwierp ik ook elektronica voor boten.*

Ik bleef het altijd verbeteren. Pas toen ik met hulp van AI begon te programmeren en te scripten, zag ik plots veel klaarder. Sindsdien hoef ik alleen nog architect en manager te spelen, en heb ik als het ware een heel bedrijf van specialisten tot mijn dienst.

Waarom ik zo vasthoudend ben? Ik ben nu 70 en ik voel dat mijn geheugen wat achteruitgaat. Daarom blijf ik nieuwe dingen leren, om mijn brein jonger te houden dan het eigenlijk is. Andere mensen spelen woordspelletjes of maken puzzels. Voor mij is dit een gezonde passie. **Ik blijf ons systeem polijsten tot het perfect draait, ook zonder mij.**

## In het kort

![Elektrische leidingen op het dak van de schuur](fotos/dak_leidingen.jpg)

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
| R4-KEUK | Wandkast in de bureau/dressing, westmuur (naast de slaapkamer) | Licht en sensoren van de keuken | via de cloud (later 192.168.0.78) | Photon |
| R5-WASPL | Wandkast in de bureau/dressing, westmuur (naast de slaapkamer) | Licht en sensoren van de wasplaats | via de cloud (later 192.168.0.79) | Photon |
| R6-EETPL | Wandkast op de westmuur | Licht en sensoren van de eetplaats | via de cloud (later 192.168.0.80) | Photon |
| R7-ZITPL | In de tv-muur, links van de kachel | Muurspots en de RGB-strips achter de tv, met relais, en de sensoren van de zitplaats. Wordt vervangen door PowerPixels met de nieuwe controller | via de cloud (later 192.168.0.81) | Photon |
| ROOM B&B | Kast boven de ingangsdeur van de B&B | Licht, verwarmingsvraag, ventilatie en sensoren van de B&B | 192.168.0.75 | Draait |
| ROOM Eetplaats (testbord) | Eetplaats, op de bank aan de eettafel | Testbord met alle sensoren; hier probeer ik nieuwe versies eerst uit. De echte Eetplaats-controller is nog de Photon R6-EETPL | 192.168.0.80 | Test |
| R8-ACCESS | In mijn slaapkamer | Buitenlicht met bewegingsmelders, muren zuid en west, ook het terraslicht. Geeft de toestand van de muren door aan het Dashboard. Wordt vervangen door ACCESS1 | via de cloud | Photon |
| ACCESS1 | Komt in de houten wand op de westmuur, achter de zithoek van de dressing, in de plaats van R8-ACCESS | Buitenlicht met bewegingsmelders, muren zuid en west. Nu doet de Photon R8-ACCESS in de slaapkamer dat | 192.168.0.82 | Gepland |
| ACCESS2 | Noordwesthoek van de B&B | Buitenlicht met bewegingsmelder, muur noord | 192.168.0.83 | Gepland |
| ACCESS3 | Kast boven de ingangsdeur van de B&B | Buitenlicht met bewegingsmelders, muur oost | 192.168.0.84 | Draait |

In het Claude Doc zijn de rijen van de oude Photons roze en die van de nieuwe ESP32-controllers groen; hier zie je het aan de kolom Stand. Per groep (systemen, kamers, buitenlicht) staat eerst de Photon en daarna de ESP32 die hem vervangt.

De namen van de oude Photons volgen een vaste regel: **S-** staat voor een **systeem** (zoals S-HVAC, S-ECO-boiler en S-OUTSIDE), **R-** voor een **room**, een kamer (zoals R2-BADK en R3-INKOM). Bij de nieuwe ESP32-controllers hou ik die regel waarschijnlijk niet aan.

![Mijn Photons in de Particle-app](fotos/particle_app_photons.jpg)

*Zo zie je de oude Photons in de app van Particle: de kamers R2 tot R8, en de systemen S-ECO-boiler, S-HVAC en S-OUTSIDE.*

**Draait** = werkt echt. **Test** = werkt, maar nog in een testopstelling. **Gepland** = nog te bouwen of te plaatsen. **Photon** = draait nog op de oude controller en wordt vervangen door een ESP32-C6.

De adressen 192.168.0.50 tot .84 zijn voor de SCHuur gereserveerd. Geef je eigen toestellen geen vast adres in dat bereik. Thuis open je elke controller gewoon in je browser, bv. `http://192.168.0.71`.

## Waar ik fier op ben

De SCHuur is geen systeem uit een doos. Ik heb het stap voor stap zelf ontworpen, met een paar keuzes waar ik nog altijd achter sta.

Ik zet ze in de volgorde die jij belangrijk vindt: eerst **veiligheid**, dan **eenvoud**, dan **wat het kost**, en als laatste **mijn eigen uitvindingen**.

- **Geen 230 V aan de lampen.** De verlichting en de controllers werken op 5, 12 en 24 V gelijkstroom, uit drie voedingen in de kelder. Dat is veilig om aan te raken, ook voor gasten in de B&B.
- **Faalveilige schakelaars.** Jouw gewone schakelaars in de B&B hangen parallel over de lampuitgang. Werkt de controller of de Wi-Fi niet, dan doet de schakelaar het nog altijd. Elke lamp op een PowerPixel kan zo overbrugd worden (zie verder).
- **Brandveilig gemonteerd.** De elektronica zit op Trespa, de stroomverdeling op aluminium, met een zekering per lichtkring (zie het volgende hoofdstuk).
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

- **Veel veiliger voor gasten en kinderen.** Aan een lamp, een schakelaar of een draad in de B&B staat nergens 230 V.
- **Ledlampen werken van nature op gelijkstroom.** Een 230V-ledlamp heeft een ingebouwde voeding. Daarin gaat energie verloren als warmte, en meestal maakt ze de lamp ook moeilijk of niet dimbaar. Hier zit die voeding centraal in de kelder in plaats van in elke lamp. Zo zijn alle leds makkelijk en zuinig te dimmen.
- **Dimmen en schakelen is eenvoudig, en veel goedkoper** met een PowerPixel. Er komt geen duur gekeurd 230V-relais of -dimmer per lamp aan te pas.

**Waar je op moet letten**

- **Lage spanning betekent hoge stroom.** Daarom lopen er dikke leidingen (kabels met meerdere aders samen, ongeveer 30 mm²) van de kelder naar de DC-zekeringkast in de badkamer, en zit er op elke lichtkring een zekering. Een kortsluiting op 12 V geeft geen schok, maar kan wel een draad heet maken. De zekeringen en de brandveilige montage (Trespa en aluminium) zijn er precies daarvoor.
- **Spanningsval:** op een lange kabel zakt 12 V merkbaar. Dat meet ik nog na, met alle lampen aan.
- **Eén plaats voor alle voeding.** Valt de 12V-voeding in de kelder uit, dan valt alle verlichting op 12 V uit, ook via de gewone schakelaars. Een reservevoeding is dus belangrijk.
- **⚠️ Groen-geel is hier de min, niet de aarding.** De dikke leidingen zijn restkabel van de zonnepanelen: **zwart = plus**, **groen-geel = min**. Dat is niet volgens het AREI, maar ze zitten vast in het gebouw. Aan elke kast worden ze vervangen door rood en zwart, en krijgt elk groen-geel uiteinde een label “DC − (min), GEEN aarding”. Maak zo’n draad nooit los en gebruik hem nooit als aarding.
- **Eerst afzetten.** De drie voedingen in de kelder krijgen 230 V via één lijn met een hoofdschakelaar in de zekeringkast aan de keldertrap. Zet die eerst af voor je een voedingskastje opent. Die lijn zit achter een verliesstroomschakelaar van 30 mA. Op de dikke kabels zelf zit geen aparte zekering: de voedingen begrenzen hun stroom zelf, onder wat de samengevoegde aders van 6 mm² aankunnen.

**Van de kelder tot aan de lamp.** Zo loopt de laagspanning (ZLVS) door het huis:

1. **Voeding in de kelder.** Drie voedingen zetten 230 V (16 A) om: 24 V (6,5 A, 150 W), 12 V (16,7 A, 200 W) en 5 V (70 A, 350 W). Elke voeding heeft haar eigen rij klemmen, met een zekering per uitgang.
2. **Dikke kabels naar boven.** Drie kabels van ongeveer 19 m lopen naar de verdeelkast in de westwand van de badkamer: een 12G2,5 voor de 24 V en twee keer 5G6 voor de 12 V en de 5 V. Er zijn telkens meerdere aders samen gebruikt (ongeveer 30 mm²), zodat de draden niet warm worden en de spanning onderweg bijna niet zakt.
3. **Verdeelkast in de badkamer.** Daar komt elke spanning op een eigen klemmenstrook, met kleine zekeringen (0,75 mm²-draadjes) per vertrek. Alle minnen (GND) komen samen op een gemeenschappelijke strook.
4. **Power Boxen.** Van daaruit gaat een 2G6-kabel naar een Power Box voor 24 V en een voor 12 V. Elke Power Box heeft weer 7 uitgangen met elk een zekering van 0,5 mm², voor de controllers en lampen in de buurt.

Zo heeft elke draad, van de kelder tot aan de lamp, zijn eigen zekering die past bij zijn dikte. De tekening van dit alles staat hieronder, bij de foto van de verdeelkast in “Brandveiligheid”. Daarna volgen de details: de PowerPixels, de bediening, de systemen en de elektronica.

Wil je later een deel vereenvoudigen, bv. een kamer terug met gewone 230V-lampen en schakelaars, dan kan dat per kamer. De controller blijft dan alleen meten en de verwarming vragen.

## Brandveiligheid: zo heb ik het risico klein gemaakt

Ik weet dat je bang bent voor brand. Dat neem ik ernstig. Ik heb 36 jaar bij Honda in de automotive engineering gewerkt, en in een auto zit precies hetzelfde: veel elektronica op 12 V, dicht bij elkaar, en het mag nooit vuur vatten. Die manier van werken heb ik hier toegepast.

| Maatregel | Wat het doet |
| --- | --- |
| **Aluminium kast rond elke installatie**, geplooid uit één plaat | Metaal brandt niet. Gaat er binnenin toch iets mis, dan blijft het in de kast en raakt het het hout van de wand niet. |
| **Alles gemonteerd op een Trespa-plaat** | Een harde, brandvertragende plaat in plaats van hout of karton. De printjes, drivers en klemmen zitten erop vast. |
| **Een zekering per lichtkring, en voor de controllers** | Autozekeringen, zoals in elke wagen, berekend op 1,25 à 1,5 keer de stroom van die kring (minstens 2 A). Bij een kortsluiting of een te zware lamp springt de zekering lang voor een draad warm kan worden. |
| **Lage spanning, beperkte stroom per kring** | Elke lichtkring trekt maar enkele ampère. Er is geen enkele plaats waar alle stroom samen door één dun draadje loopt. |
| **Geen 230 V in de kamers** | De 230 V blijft in de kelder, in drie metalen voedingskastjes, achter één hoofdschakelaar in de zekeringkast aan de keldertrap. |
| **Elke draad gelabeld en nagemeten** | Voor het opstarten meet ik elke kring op kortsluiting, ook tegen de aluminium plaat. Na een uur branden voel ik of er iets warm wordt en trek ik de klemmen na. |

Zekeringen uit de autotechniek zijn goedkoop, betrouwbaar en makkelijk te vervangen. Springt er een, vervang ze dan door een van **dezelfde waarde**, nooit zwaarder. Springt ze opnieuw, laat ze dan uit en zoek de oorzaak.

![3 voedingskasten in de SCH kelder](fotos/album/3_voedingskasten_in_de_sch_kelder.jpg)

*De drie voedingskasten in de kelder van de SCHuur. Op de deur staat wat erin gaat en eruit komt: 230 V (16 A) in, en 5 V (70 A), 12 V (13 A) en 24 V (6,5 A) gelijkstroom uit.*

![Eén van de 3 voedingskasten in de SCH kelder](fotos/album/een_van_de_3_voedingskasten_in_de_sch_kelder.jpg)

*Eén voedingskast open: de voeding (rechts) en twee verdeelstrips, in een metalen kast.*

![Verdeelkast met fuses in de badkamer W wand](fotos/album/verdeelkast_met_fuses_in_de_badkamer_w_wand.jpg)

*De verdeelkast in de westwand van de badkamer. Hier komen de dikke leidingen uit de kelder toe, en krijgt elke kring zijn eigen zekering.*

![Voeding en verdeling van de laagspanning (ZLVS)](fotos/zlvs_voeding_verdeling.jpg)

*De laagspanning van de SCHuur in één tekening. Links de drie voedingen in de kelder (24, 12 en 5 V), in het midden de verdeelkast hierboven (in de westwand van de badkamer, aan de kant van de slaapkamer), rechts twee Power Boxen. Bij de dikke kabels zijn telkens meerdere aders samen op één klem gezet, zoals je op de foto ziet. Rood is plus, zwart is min (GND). De stippellijntjes zijn de zekeringen.*

![Voorbereiding bedrading op muur](fotos/album/voorbereiding_bedrading_op_muur.jpg)

*De bedrading op de muur, in voorbereiding.*

![De bedradingskast in voorbereiding](fotos/album/de_bedradingskast_in_voorbereiding.jpg)

*Een bedradingskast in voorbereiding.*

## Licht zonder domotica: de PowerPixel overbruggen

Dit is het belangrijkste hoofdstuk voor wie de domotica niet vertrouwt: **elke lamp die via een PowerPixel brandt, kun je ook zonder controller, zonder Wi-Fi en zonder software aanzetten.** Je verbindt gewoon twee klemmen met elkaar. Zo werken jouw schakelaars in de B&B nu al.

### Hoe een PowerPixel werkt

Een PowerPixel is een printje dat ik zelf ontworpen heb. Voor de controller lijkt het een gewoon ledje in een ledstrip: hij stuurt er een kleur naartoe over één datadraad. Maar in plaats van een ledje zitten er drie zware schakelaars op (MOSFET’s), die een lamp tot enkele ampère aan of uit zetten, of dimmen.

**Drie kanalen: rood, groen en blauw.** Een ledje in een ledstrip zijn eigenlijk drie ledjes in één: rood, groen en blauw (RGB). Het chipje dat ze stuurt, een **WS2811**, krijgt van de controller drie getallen van 0 tot 255, één per kleur. Elke kleur dimt het apart, door ze heel snel aan en uit te zetten (PWM). Door de drie te mengen krijg je elke kleur.

Op een PowerPixel zit hetzelfde chipje, maar elke uitgang stuurt een eigen MOSFET. Een PowerPixel heeft dus **drie kanalen, R, G en B**, die elk apart schakelen en dimmen. Tussen het chipje en elke MOSFET zit nog een optocoupler (PC817): een lichtje en een lichtsensor in één behuizing. Zo blijven de datadraad en de stroom van de lampen elektrisch gescheiden.

- **Een RGB-strip:** het rood, groen en blauw van de strip komen elk op hun eigen kanaal. Op de pagina `/settings` kies je de kleur.
- **Een gewone witte lamp:** dan verbind ik de drie kanalen met elkaar (zie hieronder) en kies ik in `/settings` de kleur wit. De hoogste van de drie waarden bepaalt hoe fel de lamp brandt.

**Hoeveel stroom per kanaal?** De MOSFET is een **NCE30H12K**. Volgens de fabrikant kan hij tot 30 V en 120 A aan, en als hij aan staat heeft hij maar ongeveer 3 milliohm weerstand. Bij 4 A wordt hij dus amper warm: 4 × 4 × 0,003 = ongeveer 0,05 W. De grens ligt dus niet bij de MOSFET, maar bij het **koper op de print**. Op de PowerPiXel-TRIO v4.0 is de smalste baan van een kanaal, die van de MOSFET naar de OUT-klem, ongeveer **2 mm** breed. De baan naar GND is ongeveer 3 mm breed. Het koper is de standaarddikte van JLCPCB: 35 µm (1 oz). Volgens de gangbare rekenregel voor prints (IPC-2221) kan zo’n baan van 2 mm ongeveer **4 A** dragen als ze 10 °C warmer mag worden, en ongeveer 5 A bij 20 °C. Ik reken dus op **4 A per kanaal**. Daarom zit er op elke lichtkring een zekering op maat.

![De print van de PowerPiXel-TRIO v4.0](fotos/powerpixel_trio_print.jpg)

*De print van de PowerPiXel-TRIO v4.0 (EasyEDA). Bovenaan de datadraad (PiXel-line) met het chipje (IC) en de drie optocouplers (OC-R, OC-G, OC-B). Onderaan de drie MOSFET’s (QR, QG, QB), elk met een brede koperbaan naar zijn OUT- en GND-klem. Rood is koper aan de bovenkant, blauw aan de onderkant.*

**Meer stroom: kanalen parallel met brugjes.** Heeft een lamp meer stroom nodig, dan soldeer ik **brugjes** tussen de OUT-punten van de kanalen. Dan verdeelt de stroom zich over twee of drie MOSFET’s en koperbanen: met twee kanalen ongeveer **8 A**, met alle drie ongeveer **12 A**. Het brugje, de draad naar de lamp en de GND-draad moeten dan wel de hele stroom aankunnen, en de zekering past zich daaraan aan. In de B&B blijft alles ruim binnen de grens: de badkamer trekt 4 A, verdeeld over drie kanalen, dus ongeveer 1,3 A per kanaal.

![De brugjes op de PowerPixels van de B&B](fotos/powerpixel_brugjes_bandb.jpg)

*De PowerPixels van de B&B van dichtbij. De witte draadjes zijn de brugjes: ze verbinden de OUT-punten van de drie kanalen, zodat de drie MOSFET’s (de zwarte blokjes met een metalen lip) samen één lamp schakelen. De kleinere zwarte chipjes eronder zijn de optocouplers.*

**Waarom ik er fier op ben.** Toen ik de PowerPixel bedacht, had niemand zoiets gemaakt. Adresseerbare ledstrips bestonden al, maar niemand gebruikte dat slimme dataprotocol om zware lampen te schakelen en te dimmen. Ik wel.

**Daisy-chainen: één draad voor alle lampen.** Elke PowerPixel heeft een ingang (IN) en een uitgang (OUT), met elk drie draden: GND, data en +5 V. Je hangt ze achter elkaar, als de kralen van een ketting: de OUT van de ene in de IN van de volgende. Zo gaat het:

1. De controller stuurt over de datadraad een lange reeks getallen: drie per pixel (rood, groen, blauw), voor alle pixels na elkaar.
2. De eerste PowerPixel houdt de eerste drie getallen voor zichzelf en stuurt de rest door naar zijn OUT.
3. De tweede doet hetzelfde met de volgende drie, enzovoort, tot de laatste.
4. Elke pixel maakt het signaal ook opnieuw mooi en sterk voor hij het doorgeeft. Daarom mag de ketting lang zijn.

De voordelen:

- **Één datadraad** stuurt een hele reeks lichtkringen. Er loopt geen aparte stuurdraad per lamp van de controller naar de kast.
- **Elke lamp apart** aan, uit en dimbaar, met één pin van de controller.
- **Gewone ledjes en PowerPixels door elkaar** op dezelfde ketting. In de B&B hangt na de vijf PowerPixels nog een strook van 11 gewone ledjes rond het podium.
- **Uitbreiden is eenvoudig:** een lichtkring erbij is een PowerPixel achteraan de ketting erbij, en een regel in `/settings`.
- **Bekende software:** voor de controller is het een gewone ledstrip, dus de gekende bibliotheken voor ledstrips werken meteen.
- **Veilig gescheiden:** dankzij de optocouplers komt de stroom van de lampen nooit op de datadraad of bij de controller.
- **Goedkoop:** een PowerPixel kost een fractie van een gekeurd relais of een dimmer per lamp.

**Het schema, van links naar rechts.** Zo loopt het signaal door de PowerPixel:

![Het schema van de PowerPiXel-TRIO](fotos/powerpixel_trio_schema.png)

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

![PowerPixel_4.0 geleverd uit China](fotos/album/powerpixel_4_0_geleverd_uit_china.jpg)

*PowerPixel 4.0, zoals ze uit China geleverd worden.*

![WS2811S = Addresseerbare pixel IC voor PowerPiXel](fotos/album/ws2811s_addresseerbare_pixel_ic_voor_powerpixel.jpg)

*Het hart van elke PowerPixel: een WS2811S, hetzelfde chipje als in een adresseerbare ledstrip. Daarom denkt de controller dat hij gewoon een ledje aanstuurt.*

![Eerste PowerpiXel-TRIO experiment](fotos/album/eerste_powerpixel_trio_experiment.jpg)

*Zo begon het: mijn eerste proef met een PowerPixel met drie kanalen (TRIO).*

![FadePiXel & PowerPiXel QUATTRO experiment](fotos/album/fadepixel_powerpixel_quattro_experiment.jpg)

*Proeven met de FadePiXel en de PowerPiXel QUATTRO, met vier kanalen.*

![Eerste generatie PowerPiXel met zware MosFETs](fotos/album/eerste_generatie_powerpixel_met_zware_mosfets.jpg)

*De eerste generatie PowerPixels, met zware MOSFETs als schakelaar.*

### De PowerQuad (Quattro): vier lampen aan één stekker

Naast de PowerPixel tekende ik nog een tweede printje om zware lampen te schakelen: de **PowerQuad**, of kortweg de Quattro. Hij doet hetzelfde werk, maar op een andere manier. Je gebruikt hem als je vier lampen dicht bij de controller wilt schakelen en dimmen, en daarvoor vier pinnen van de controller vrij hebt.

De PowerQuad heeft dezelfde uitgangen als een PowerPixel, maar **vier kanalen** in plaats van drie. Er zit **geen WS2811-chipje** op: de controller stuurt elk kanaal rechtstreeks, met een eigen pin en een eigen PWM-signaal, via een RJ45-stekker (“4x PWM IN”). Eén gewone UTP-kabel brengt zo vier lampen onder controle.

**Eigenlijk een module met vier relais, maar dan elektronisch.** Je kent misschien de blauwe modules met vier relais, die met een klein signaal van een controller vier gewone schakelaars bedienen. De PowerQuad doet hetzelfde, maar met MOSFET’s in plaats van relais: met een heel klein stuurstroompje legt hij om het even welke stroomvoerende draad aan de massa. Er klikt niets, er slijt niets, en je kunt ook dimmen. Eén verschil moet je wel kennen: een relais kan ook 230 V wisselstroom schakelen, de PowerQuad alleen **gelijkstroom tot 30 V**, aan de min-kant van de lamp.

![Een module met 8 relais en een module met 2 relais](fotos/relaismodules_8_en_2.jpg)

*Twee klassieke relaismodules: links met 8 relais, rechts met 2. De controller stuurt ze via de pinnen IN1, IN2 enzovoort. De goede relaismodules, zoals de grote hier, gebruiken per kanaal dezelfde optocouplers (PC817, de kleine zwarte chipjes) als mijn PowerPixels en de PowerQuad. Het verschil zit in de schakelaar zelf: hier een relais dat klikt, op de PowerQuad een MOSFET.*

![De PowerQuad v1.0](fotos/album/de_powerquad_v1_0.jpg)

*De PowerQuad v1.0: vier geschakelde uitgangen op één print (OUT-1 tot OUT-4, elk met zijn GND).*

![Het schema van de PowerQuad](fotos/powerquad_schema.png)

*Het schema van de PowerQuad (rev 1.0, december 2020, EasyEDA).*

Zo werkt hij:

1. **RJ45 (links):** één ader brengt VCC, één ader de signaalmassa (SGND), en vier aders komen van vier PWM-pinnen van de controller.
2. **De optocouplers PC817:** het lichtje in elke PC817 hangt tussen VCC en een PWM-pin, met een weerstand van 220 ohm. Trekt de controller zijn pin laag, dan loopt er stroom en gaat het lichtje aan. Volgens de notitie op het schema is dat 23 mA bij 5 V.
3. **De uitgang** is precies dezelfde als bij de PowerPixel: per kanaal een **NCE30H12K**, met 1 kOhm naar de gate, 10 kOhm naar PGND en een indicatieledje (CH1 tot CH4). De vier uitgangen heten O-1 tot O-4, elk met een eigen PGND.
4. Ook hier zijn de signaalmassa (SGND) en de massa van de lampen (PGND) gescheiden.

**Het verschil met de PowerPixel.** Een PowerPixel hangt in een ketting aan één datadraad, dus je kunt er veel achter elkaar hangen. Een PowerQuad heeft vier pinnen van de controller nodig, maar is eenvoudiger: er zit geen chipje tussen. Wil je dimmen, dan stuurt de controller een PWM-signaal. Wil je niet dimmen, dan volstaat zelfs een **gewone pin die aan of uit staat**: dan kan elke controller hem sturen, ook een die geen PWM kan.

**Stroom per kanaal.** De print is op dezelfde manier getekend. Ik heb ze nagemeten: de koperbaan van elke MOSFET naar zijn OUT- en GND-klem is ongeveer 3 mm breed, en wordt ongeveer 2 mm aan de soldeerpunten van de klem. Met hetzelfde koper (35 µm) kom je dus op dezelfde grens als bij de PowerPixel: **ongeveer 4 A per kanaal**. Met brugjes tussen de uitgangen ongeveer 8 A voor twee kanalen, 12 A voor drie en 16 A voor alle vier, als de draden en de zekering dat ook aankunnen.

**Aan een ESP32: VCC op 3,3 V.** Het schema rekent met 5 V op VCC, zoals bij de Photon. Een pin van de ESP32 verdraagt geen 5 V, dus aan een ESP32 zet je **3,3 V op VCC**. Er loopt dan ongeveer 9 mA door het lichtje van de optocoupler, en dat is genoeg: op 3,3 V werken de optocouplers en de MOSFET’s perfect, dat heb ik getest.

![De print van de PowerQuad v1.0](fotos/powerquad_print.jpg)

*De print van de PowerQuad v1.0. Bovenaan de RJ45 voor de vier PWM-signalen, in het midden de vier optocouplers (OC-1 tot OC-4), onderaan de vier MOSFET’s (Q1 tot Q4) met hun brede koperbanen naar OUT en GND.*

### Overbruggen: de lamp aanzetten zonder controller

Wat de PowerPixel doet, kan elk contact doen: **verbind OUT met GND, en de lamp brandt op volle kracht.** Daar is geen controller, geen Wi-Fi en geen software voor nodig. Alleen de 12V-voeding en de zekering van die kring moeten in orde zijn.

Zo kun je:

- **een lamp testen:** een draadje tussen OUT en GND. Brandt de lamp, dan zijn lamp, kabel en zekering goed en ligt het probleem bij de PowerPixel of de controller.
- **een gewone schakelaar plaatsen:** parallel over OUT en GND. Dat is wat er in de B&B gebeurt met jouw schakelaars S1, S2 en S3.
- **een ander toestel laten schakelen:** elk toestel met een droog contact (een relais) mag erover, bv. een tijdschakelaar of een slimme relaismodule die rechtstreeks in Google Home zit.

Goed om te weten:

- Het is altijd **of-of**: de lamp brandt als de controller óf de schakelaar aan staat. Staat de schakelaar aan, dan kan de controller de lamp niet uitzetten of dimmen.
- De controller **ziet niet** dat een lamp via de schakelaar brandt. Het ledje op de PowerPixel brandt wel.
- Het contact moet de stroom van de kring aankunnen: tot 5 A voor de badkamer van de B&B. Een gewone lichtschakelaar kan dat ruim.
- Het blijft 12 V: geen gevaar voor een schok. Verbind wel nooit OUT met **+12 V**: dat is een kortsluiting en de zekering springt.

### Voorstel: noodschakelaartjes op elke kast

Nu hebben alleen de drie B&B-lampen met een schakelaar zo’n uitweg. **Dat wil ik met jou bespreken:** zetten we nu systematisch bij elke kast een **rij schakelaartjes**, één over OUT en GND van elke PowerPixel, met een label per lichtkring? Daar zouden we een printje met de nodige gaten voor kunnen laten maken. De PowerPixel heeft al een aansluiting voor zo’n schakelaar. Dan kan iedereen in geval van nood elke lamp aanzetten, ook als er in die kamer geen muurschakelaar is en de gsm niets doet. Of doen we dat (nog) niet?

**Welk schakelaartje:** een **miniatuur-tuimelschakelaar** (toggle), zoals hieronder. Die kan ongeveer 5 A bij 28 V gelijkstroom aan, ruim genoeg voor een lichtkring. Elk schakelaartje komt in een gat van ongeveer 6 mm, en ik zet er 8 naast elkaar in een aluminium strip, met een label per lichtkring. Ik heb er een reeks van in voorraad.

![Miniatuur-tuimelschakelaar met schroefdraad om in een plaat te monteren](fotos/toggle_mcmaster.png)

*Een miniatuur-tuimelschakelaar zoals bij [McMaster-Carr](https://mcmaster.com/products/miniature-toggle-switches). Met de schroefdraad en de moer zet je hem vast in een geboorde alu-strip.*

![Miniatuur-tuimelschakelaar van E-Switch met moeren en sluitringen](fotos/toggle_eswitch.png)

*Een gelijkaardig type van [E-Switch](https://e-switch.com/product-catalog/power-rated), met de moeren en sluitringen voor de montage.*

Staat zo’n schakelaartje op “aan”, dan brandt de lamp voluit en kan de controller ze niet uitzetten. Daarom krijgt de strip een duidelijk label: **normaal alle schakelaars UIT**.

## Bediening

Je bedient de SCHuur op vier manieren. Je gewone schakelaars blijven daarnaast altijd werken.

| Manier | Waar | Wat je ermee doet | Stand |
| --- | --- | --- | --- |
| De pagina van een controller | `http://192.168.0.75` (B&B), `.70` (HVAC), enz. | Alles zien en instellen voor die ene kamer of installatie. Instellingen via `/settings` | Werkt |
| De Portal op de RPi | `http://192.168.0.50:3000` | Alle controllers samen op mooie pagina’s, met grafieken van energie en stroomprijzen | Werkt |
| Apple Home | De Woning-app op mijn iPhone | Lampen, thermostaat, vocht, beweging en CO2 van de B&B, plus de buitenlichten | Werkt, B&B sinds 9/12 |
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

![Schema van de SCHuur: jij, de Raspberry Pi en het Dashboard, en daaronder alle controllers, elk apart bereikbaar](fotos/schuur_schema.png)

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
- **`/json`** alle meetwaarden als tekst (zie de Terminal-oefeningen);
- **`/update`** een nieuwe versie opladen.

| Controller | Gewone pagina | Extra |
| --- | --- | --- |
| Dashboard | <http://192.168.0.60> |  |
| HVAC | <http://192.168.0.70> | [/settings](http://192.168.0.70/settings) |
| ECO-boiler | <http://192.168.0.71> | [/charts](http://192.168.0.71/charts): grafieken van het laatste uur |
| Smart Energy | <http://192.168.0.73> | [/tesla](http://192.168.0.73/tesla): de Tesla laden of stoppen |
| ROOM B&B | <http://192.168.0.75> | [/advanced](http://192.168.0.75/advanced): alle lampen, verwarming en ventilatie in detail |
| ROOM Eetplaats (testbord) | <http://192.168.0.80> of [eetplaats.local](http://eetplaats.local) | [/advanced](http://192.168.0.80/advanced) |
| ACCESS3 (buitenlicht oost) | <http://192.168.0.84> |  |

De andere kamers (.76 tot .79 en .81) en ACCESS1 en 2 krijgen hun pagina zodra ze op een ESP32-C6 draaien. Tot dan zie je ze alleen op de Portal.

**Tip:** zet de Portal en de pagina van de B&B als bladwijzer op je gsm, of als icoon op je startscherm.

## De systemen, één per één

### HVAC: verwarming en ventilatie

De HVAC-controller is de **uitvoerder** van de verwarming. Hij vraagt elke 10 seconden aan elke kamer wat ze nodig heeft, en aan de ECO-boiler hoeveel warmte er in de boiler zit. Dan zet hij de juiste relais aan of uit.

- **7 verwarmingskringen**, elk met een eigen relais. Een kring gaat aan als de kamer erom vraagt, of als een gewone muurthermostaat erom vraagt.
- **2 pompen:** één voor de SCHuur en één voor de WONing.
- **Ventilatie:** de Begetube-unit krijgt een snelheid via een PWM-signaal, dat een AnaBoX omzet naar 0–10 V. Net zoals bij jouw ventilatie thuis.

**Stand:** testopstelling op een bord in mijn slaapkamer. De **echte verwarming wordt nog gestuurd door de oude Photon S-HVAC**. Pas als de nieuwe controller weken zonder fouten draait, neemt hij het over.

![Beide huidige kastjes voor S-HVAC met Photon](fotos/album/beide_huidige_kastjes_voor_s_hvac_met_photon.jpg)

*De twee huidige kastjes van S-HVAC in de kelder, nog met de Photon: links de relaiskast, rechts de controller.*

![HVAC testopstelling (opvolger voor in kelder)](fotos/album/hvac_testopstelling_opvolger_voor_in_kelder.jpg)

*De HVAC-testopstelling op het Zarlar shield met de ESP32-C6. Die komt later in de plaats van de Photon in de kelder.*

![AnaBoX zoals voor 0-10V ventilatieunit](fotos/album/anabox_zoals_voor_0_10v_ventilatieunit.jpg)

*Het schema van de AnaBoX v2.0: die maakt van het PWM-signaal van de controller 0 tot 10 V voor de ventilatie-unit.*

![Demo bordje voor maarten voor de ventilatie 0-10V DC regeling](fotos/album/demo_bordje_voor_maarten_voor_de_ventilatie_0_10v_dc_regeling.jpg)

*Een demobordje voor jou, Maarten: een ESP32 met een AnaBoX om de 0-10 V-regeling van de ventilatie te leren kennen.*

![S-HVAC relaismodule kast in kelder SCHuur](fotos/album/s_hvac_relaismodule_kast_in_kelder_schuur.jpg)

*Van dichtbij: de relaiskast van S-HVAC in de kelder van de SCHuur.*

![S-HVAC Photon controller kastje in de kelder](fotos/album/s_hvac_photon_controller_kastje_in_de_kelder.jpg)

*Het kastje met de Photon van S-HVAC, ook in de kelder.*

![S-HVAC Photon Thermostaat en Ventilatieaansluitingen](fotos/album/s_hvac_photon_thermostaat_en_ventilatieaansluitingen.jpg)

*De aansluitingen voor de thermostaten en de ventilatie op S-HVAC.*

![IO-eXboX assembled (2017)](fotos/album/io_exbox_assembled_2017.jpg)

*De IO-eXboX (2017): een print met extra in- en uitgangen.*

![IO-eXboX IO expander gebruikt in S-HVAC](fotos/album/io_exbox_io_expander_gebruikt_in_s_hvac.jpg)

*De IO-eXboX in S-HVAC. Zo krijgt de Photon genoeg uitgangen voor alle kringen en pompen.*

![Bedradingsschema HVAC](fotos/bedrading_hvac.jpg)

*Het bedradingsschema van de HVAC in de Photon-tijd. Bovenaan de kelder: de thermostaten en CO2-sensoren van de kamers, de IO-eXboX met zijn MCP23017 (I2C-adres 0x20) en de relais van de verwarmingskringen en pompen. Daaronder de DS18B20-temperatuursensoren op de T-Bus (boilers, ventilatie, voedingen) en de controller in de living met zijn PowerPixels. Onderaan de controller van de ECO-boiler. Rechts de lijst van alle 16 in- en uitgangen van de IO-eXboX.*

![HVAC-regelaar in de kelder, vereenvoudigd](fotos/hvac_regelaar_kelder.jpg)

*Een eenvoudigere tekening van dezelfde HVAC in de kelder. Links de kabels van de thermostaten en temperatuursensoren, in het midden de IO-expander (MCP23017 op de I2C-bus) en de controller op zijn PhotoniX shield, rechts het relaisbord. Rechtsonder staat in gewone woorden wat elk deel doet.*

![Relaisbord van de HVAC](fotos/hvac_relaisbord.jpg)

*Een detail: de IO-expander (box 2) en het relaisbord (box 1) in de kelder. Elk relais schakelt een kring of een pomp: de 8-relaismodule voor de verwarming, de 4-relaismodule voor de ventilatiekleppen en de pompen van de ECO-boiler. De 230 V komt binnen via een stekker.*

![Bégétube Ventilatieunit control module aansluitingen in kelder](fotos/album/begetube_ventilatieunit_control_module_aansluitingen_in_kelder.jpg)

*De aansluitingen op de stuurmodule van de Bégétube-ventilatie in de kelder. Hier komt de 0-10 V van de AnaBoX toe.*

![Eerste AnaBoX PCB (2017)](fotos/album/eerste_anabox_pcb_2017.jpg)

*De eerste print van de AnaBoX (2017).*

![Nieuwe HVAC kastjes met Zarlar shield](fotos/album/nieuwe_hvac_kastjes_met_zarlar_shield.jpg)

*De nieuwe HVAC-kastjes met het Zarlar shield. Die komen in de plaats van de Photon-kastjes hierboven.*

### ECO-boiler: de zonneboiler

Een boiler van 490 liter krijgt warmte van de zonnecollector op het dak en van de twee houtkachels.

- De controller meet de collector op het dak en 6 lagen in de boiler. Daaruit berekent hij hoeveel energie (kWh) er in de boiler zit.
- Is de collector warmer dan de onderkant van de boiler, dan zet hij de pomp aan, sneller naarmate het verschil groter is. ‘s Nachts en zonder winst blijft de pomp uit.
- **Veiligheid:** wordt de collector 90 °C of heter, dan draait de pomp altijd op volle kracht, wat er ook gebeurt.
- De houtkachels hebben hun eigen pompen; die hangen niet aan deze controller.

**Stand:** draait echt, sinds begin 2026.

![40A SSR module voor ECO boiler bediening (R-INKOM)](fotos/album/40a_ssr_module_voor_eco_boiler_bediening_r_inkom.jpg)

*De 40 A SSR (halfgeleiderrelais) die de ECO-boiler schakelt. Hij hangt bij R-INKOM.*

![Eerste ECO-boiler controller (OEG)](fotos/album/eerste_eco_boiler_controller_oeg.jpg)

*Mijn eerste controller voor de ECO-boiler.*

![PT1000 sensor TC opamp test (2015)](fotos/album/pt1000_sensor_tc_opamp_test_2015.jpg)

*Een PT1000 is een temperatuursensor die hoge temperaturen aankan. Hier een eerste proef met zo’n sensor en een versterker (2015).*

![MAX31865 omzetter voor PT1000 sensor (S-ECO controller)](fotos/album/max31865_omzetter_voor_pt1000_sensor_s_eco_controller.jpg)

*Vandaag doet dit printje (MAX31865) dat werk: het zet de PT1000 om naar een temperatuur voor de ECO-controller.*

![Schema ECO-boiler en SOLAR-controller](fotos/bedrading_eco_solar.jpg)

*Het schema van de Photon-controller bovenop de ECO-boiler (500 l). Hij meet de boiler op 5 hoogtes met 6 DS18B20’s op de T-Bus, en de zonnecollector op het dak met de PT1000 via de MAX31865. Is de collector warmer dan de onderkant van de boiler, dan zet hij de pomp aan, en met een PWM-signaal regelt hij hoe snel ze draait. Die 3,3 V is te weinig voor de pomp (minstens 4 V), daarom zit er een AnaBoX tussen die de spanning 3,3 keer versterkt. Een goede wifi-antenne is hier heel belangrijk.*

![ECO Energie-Synergie](fotos/eco_energie_synergie.jpg)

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
| E1 + E2 | Binnenplaats | wordt de B&B-controller | gaat over naar de B&B |

Op de ESP32 kan elke zone dimmen, met de Photon kon dat alleen aan of uit. De drivers van de lampen verwachten een stuursignaal van 5 V, dus daar zit een klein chipje tussen dat 3,3 V omzet naar 5 V. Een bewegingsmelder doet het licht van zijn zone 30 seconden aan.

| Controller | Muren | Lichten | Stand |
| --- | --- | --- | --- |
| ACCESS1 | West en zuid | Voordeur, veldkant, terras | Nog te plaatsen, in de houten wand op de westmuur achter de zithoek van de dressing. Nu doet de oude Photon R8-ACCESS in mijn slaapkamer dat |
| ACCESS2 | Noord | Buitenlicht noord van de B&B | Nog te bouwen |
| ACCESS3 | Oost | N2, E1, E2 boven en naast de B&B-deur | Werkt, in de B&B-kast |

De lichten zijn ledjes op 24 V, elk paar met een eigen driver van 300 mA die de controller kan dimmen. Bij ACCESS3 werkte op 18/11 alleen E2 goed: N2 gaf geen licht en E1 hapert. Dat moeten we samen herstellen, met een ladder.

![SCHuur toegangscontrole module aan de achterdeur. 2e relais is nu Bovendeur (B&B)](fotos/album/schuur_toegangscontrole_module_aan_de_achterdeur_2e_relais_is_nu_boven.jpg)

*De module voor de toegang aan de achterdeur. Het tweede relais stuurt nu de bovendeur van de B&B.*

![300 mA stroommodule voor 24 LEDs in serie](fotos/album/300_ma_stroommodule_voor_24_leds_in_serie.jpg)

*Een driver van 300 mA, zoals die van het buitenlicht. Hij stuurt 24 ledjes in serie.*

![Een ESP32 based dual relay module gebruikt voor SCHuur toegangscontrole](fotos/album/een_esp32_based_dual_relay_module_gebruikt_voor_schuur_toegangscontrol.jpg)

*Zo’n ESP32-module met twee relais gebruik ik voor de toegangscontrole van de SCHuur.*

![Voorraad gekochte ESP32 based relay modules](fotos/album/voorraad_gekochte_esp32_based_relay_modules.jpg)

*Een voorraad van die relaismodules, zodat er altijd een reserve is.*

### Dashboard en Raspberry Pi

**Het Dashboard** (in de zitplaats) is een ESP32 met een bord van 16 × 16 lampjes. Elke rij is een controller, elke kleur een toestand: groen is goed, rood is een probleem. Elke 5 minuten schrijft het van alle controllers een rij in een **Google Sheet**. Die Sheets sturen een mail als iets misloopt, bv. een kamer die te koud of te vochtig wordt, of een controller die niets meer stuurt.

**De Raspberry Pi** (ook in de zitplaats) is een kleine Linux-computer. Hij doet drie dingen:

1. de **Portal** op poort 3000: alle controllers op mooie pagina’s;
2. de **Matter-bridge** naar Apple Home en (straks) Google Home;
3. de **energiebeslissingen**: hij geeft Smart Energy de opdracht om de Tesla te laden.

Valt de RPi uit, dan werken alle controllers gewoon verder. Alleen Apple Home en de Portal zijn dan weg.

![Zarlar matrix met controller op achterkant](fotos/album/zarlar_matrix_met_controller_op_achterkant.jpg)

*De Zarlar MATRIX: elk lichtje toont een waarde van een controller, met de legende eronder. De controller zit op de achterkant.*

![Experiment voor een status strip wat later de Matrix werd](fotos/album/experiment_voor_een_status_strip_wat_later_de_matrix_werd.jpg)

*Zo begon de matrix: een proef met een statusstrip.*

![MatriXpiXel pcb (2017)](fotos/album/matrixpixel_pcb_2017.jpg)

*De print van de MatriXpiXel (2017).*

![16x16 matrix met addresseerbare pixels](fotos/album/16x16_matrix_met_addresseerbare_pixels.jpg)

*Een matrix van 16 × 16 adresseerbare pixels, zoals in het Dashboard.*

![Twee RPi aangekocht jan 2018](fotos/album/twee_rpi_aangekocht_jan_2018.jpg)

*Mijn eerste twee Raspberry Pi’s, gekocht in januari 2018.*

![Experimenten met RPi april 2018](fotos/album/experimenten_met_rpi_april_2018.jpg)

*Proeven met de Raspberry Pi in april 2018.*

### De kamers (rooms)

Elke kamer heeft een **ROOM-controller**. Allemaal draaien ze dezelfde sketch, en doen ze hetzelfde:

- **meten:** temperatuur, vocht, CO2, beweging en licht;
- **verwarming vragen** aan de HVAC als het te koud is, en ventilatie vragen als de lucht te benauwd wordt;
- **vocht bewaken:** dreigt er condens, dan vraagt de kamer net genoeg warmte om dat te voorkomen;
- **licht schakelen:** elke lamp heeft een eigen modus: met de hand, op beweging, of als nachtlampje.

![Recentste CO2 sensor](fotos/album/recentste_co2_sensor.jpg)

*De nieuwste CO2-sensor. Wordt de lucht te benauwd, dan vraagt de kamer ventilatie.*

![Voorraad CO2 sensors voor SCHuur](fotos/album/voorraad_co2_sensors_voor_schuur.jpg)

*Een voorraad CO2-sensors, één voor elke kamer van de SCHuur.*

#### Waarom ik met Photons begon, en ze nu vervang

Eind 2015, elf jaar geleden, bouwde ik mijn eerste kamers met de **Particle Photon**: een klein Wi-Fi-bordje met een gratis cloud erbij. Je kon het meteen van overal bedienen, zonder iets aan je router te doen. Dat was toen ideaal.

![SparkBoX experiments (2014)](fotos/album/sparkbox_experiments_2014.jpg)

*Mijn eerste proeven met de SparkBoX (2014).*

![Particle Spark Core-Relay shield (2016)](fotos/album/particle_spark_core_relay_shield_2016.jpg)

*De Spark Core, de voorganger van de Photon, op een shield met relais (2016).*

Na jaren kwamen de nadelen boven:

- **Afhankelijk van de cloud:** alles loopt via de servers van Particle. Stopt Particle of verandert het de regels, dan ligt alles stil. De Photon is intussen een verouderd toestel.
- **Een eigen sketch per kamer:** elke Photon kreeg zijn eigen variant. Eén fout verbeteren betekende acht keer hetzelfde doen.
- **Weinig geheugen en weinig pinnen** voor wat ik nu wil: CO2, meer lampen, Apple en Google Home.

De ESP32-C6 is goedkoper, heeft meer geheugen, werkt helemaal lokaal, en draait één sketch voor alle kamers. Daarom vervang ik de Photons één voor één. Tot dan haalt het Dashboard de gegevens van de Photons op via een tussenstation (een Cloudflare Worker), zodat ze toch mee gelogd worden.

#### B&B (192.168.0.75): de eerste nieuwe kamer

De B&B is de eerste kamer die van de Photon naar de ESP32-C6 overging. De controller zit in de **kast boven de ingangsdeur**, onder het dak, op dezelfde plaat als ACCESS3. Hij draait sinds half december.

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
- In de B&B meten een bewegingsmelder in de kamer, een tweede aan de trap, een CO2-sensor en een gewone thermostaat mee.
- **Nog open:** de ledstrip onder de vloermat is te fel en krijgt een weerstand; de 5 V zakte op 9/12 even weg bij het schakelen (te meten); en we moeten nog beslissen wat er met de lijnen voor de douche en het leeslampje in de mansarde gebeurt.

![De B&B-kast op haar plaats boven de ingangsdeur](https://raw.githubusercontent.com/FidelDworp/ESP32C6_ROOMS/main/docs/fotos/bandb_deur_2026-12-08.jpg)

*De kast boven de ingangsdeur van de B&B, onder het dak. Rechtsboven komen 5, 12 en 24 V binnen uit de kelder; links vertrekken de kabels naar de lichtkringen en het buitenlicht.*

![De bedradingskast van de B&B en ACCESS3 op tafel, met de tekening ervoor](https://raw.githubusercontent.com/FidelDworp/ESP32C6_ROOMS/main/docs/fotos/bandb_klaar_2026-12-02.jpg)

*Dezelfde kast op tafel, voor de montage. Bovenaan op het aluminium: de zekeringen, één per lichtkring, allemaal gelabeld. Onderaan op de Trespa-plaat, van links naar rechts: de drivers van het buitenlicht, ACCESS3 (blauw), de vijf PowerPixels en de B&B-controller. Ervoor ligt het schema.*

![Bedradingsschema B&B en ACCESS3](fotos/bedrading_access3_bandb.jpg)

*Het bedradingsschema van deze kast (december 2026). Bovenaan staan de stappen om veilig te monteren en op te starten, en de pinnen van de RoomSense- en Option-stekker van ACCESS3. Rechtsboven: waar de buitenlichten en bewegingsmelders rond het huis hangen. Onderaan de kast zelf: links de drivers van het buitenlicht en ACCESS3, rechts de vijf PowerPixels (0 tot 4) met de schakelaars erover, en de B&B-controller. In het midden de zekeringen voor 5, 12 en 24 V.*

![De vijf PowerPixels van de B&B](https://raw.githubusercontent.com/FidelDworp/ESP32C6_ROOMS/main/docs/fotos/bandb_powerpixels_2026-11-29.jpg)

*De vijf PowerPixels, elk voor één lichtkring. Aan de witte klemmetjes hangen jouw drie schakelaars.*

Alles in detail, met het schema en de foto’s: [BANDB](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/BANDB.md).

#### De andere kamers (nog op Photon)

| Kamer | IP (later) | Waar zit de controller |
| --- | --- | --- |
| Badkamer | 192.168.0.76 | iTroniX SparkBoX in de wandkast op de westmuur van de slaapkamer, naast de deur van de badkamer |
| Inkom | 192.168.0.77 | Wandkast op de oostmuur, bovenaan de trap bij de dressing |
| Keuken | 192.168.0.78 | Wandkast in de bureau/dressing, westmuur |
| Wasplaats | 192.168.0.79 | Zelfde wandkast als de keuken |
| Zitplaats | 192.168.0.81 | In de tv-muur, links van de kachel. Stuurt de muurspots en de RGB-strips achter de tv nog met relais; dat worden PowerPixels met de nieuwe controller |
| Eetplaats (testbord) | 192.168.0.80 | Op de bank aan de eettafel; al op ESP32-C6, met alle sensoren om nieuwe versies te testen. De echte Eetplaats-controller is nog een Photon, in een wandkast op de westmuur |

Ze krijgen een voor een de nieuwe controller, met dezelfde sketch als de B&B. Welke lampen en sensoren er per kamer aan hangen, staat in [aansluitingen](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/aansluitingen.md).

#### Wat er per kamer aangesloten wordt

Elke kamer krijgt dezelfde basis. Wat verschilt, zet je aan in `/settings`.

| Kamer | Temperatuur en vocht | Beweging | Licht | CO2 | Thermostaat | Lampen |
| --- | --- | --- | --- | --- | --- | --- |
| B&B | ✅ | 2: in de kamer en bovenaan de trap | ✅ | ✅ | eigen contact | 5 PowerPixels + 12 ledjes rond het podium |
| Badkamer | ✅ | 1 | ✅ | ✅ | eigen contact | PowerPixels |
| Inkom | ✅ | 3: in de inkom, het toilet en de vestiaire | ✅ | — | eigen contact | PowerPixels |
| Keuken | ✅ | 1 | ✅ | — | via HVAC | PowerPixels |
| Wasplaats | ✅ | 3: in de wasplaats en 2 in het plafond | ✅ | — | eigen contact | PowerPixels |
| Eetplaats | ✅ | 1 | ✅ | — | via HVAC | PowerPixels |
| Zitplaats | ✅ | 1 | ✅ | ✅ (tv-wand) | via HVAC | 2 PowerPixels (muurspots, tv) + 12 klokpixels |

- **Temperatuur en vocht:** een DS18B20 en een DHT22 in de RoomSenseboX.
- **CO2:** de nieuwe SCD41 op de I2C-bus. Hij komt in drie kamers.
- **Thermostaat “via HVAC”:** in de keuken, de eetplaats en de zitplaats is de thermostaat rechtstreeks met de HVAC bedraad. In de andere kamers leest de controller het contact en stuurt hij een bericht naar de HVAC.

**Wat verandert bij de overstap.** Een ESP32-pin mag nooit meer dan 3,3 V zien (een Photon verdroeg 5 V). Daarom vervang ik de oude bewegingsmelders in de kamers door een AM312, die op 3,3 V werkt. De oude CO2-meter (via PWM), de stofsensor en de alarm-LDR in de kast verdwijnen. De volledige tabel, pin per pin, staat in [aansluitingen](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/aansluitingen.md) en in de Excel [Zarlar\_Photon\_inventaris\_v3](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/Zarlar_Photon_inventaris_v3.xlsx).

#### Zo ziet het eruit in de andere kamers

![Eerste ontwerp van SparkBoX-150W shield (2016)](fotos/album/eerste_ontwerp_van_sparkbox_150w_shield_2016.jpg)

*Het eerste ontwerp van de SparkBoX-150W (2016): het shield waar de Photon van een kamer op zit.*

![SparkBoX met R-BADK photon controller](fotos/album/sparkbox_met_r_badk_photon_controller.jpg)

*De SparkBoX met de Photon van R-BADK.*

![Bedradingsschema BADK en SLAK](fotos/bedrading_badk_slak.jpg)

*Het bedradingsschema van de badkamer en de slaapkamer. Links de kast boven het bad met de zekeringen en de SparkBoX van BADK. In het plafond van de badkamer hangen 17 leds op drie drivers, en de RoomSense-box. Rechts de kast boven het bed met de PowerPixel voor de leeslampjes, de bewegingsmelders in de dakrand en de drivers van het buitenlicht aan het terras en de veldzijde.*

![Uitleg badkamerverlichting, blad 1](fotos/badkamer_uitleg_1.jpg)

![Uitleg badkamerverlichting, blad 2](fotos/badkamer_uitleg_2.jpg)

![Uitleg badkamerverlichting, blad 3](fotos/badkamer_uitleg_3.jpg)

*Mijn uitleg van de badkamerverlichting. Drie groepen van 6 leds in het plafond, elk in serie, met een stroommodule van 700 mA die ook dimt op het PWM-signaal van de PowerPixel. De modules krijgen 24 V uit de kast boven het bad (zekering 3 A). Belangrijk voor als de controller het niet doet: trek het stekkertje met de R-, G- en B-draad uit de PowerPixel in het houten kastje naast het bed, en alle drie de groepen gaan aan. Leg je die drie draden samen op GND (de min), met een schakelaar of een relais, dan gaan ze uit. Boven het badkamerraam kan een plank los (8 Torx 10-schroeven) om bij de kabels te komen.*

![SparkBoX ingebouwd voor de R-ZITPLAATS](fotos/album/sparkbox_ingebouwd_voor_de_r_zitplaats.jpg)

*De SparkBoX, ingebouwd voor R-ZITPLAATS.*

![Voorbereiding in R-Zitpl kast](fotos/album/voorbereiding_in_r_zitpl_kast.jpg)

*De kast van R-ZITPLAATS in voorbereiding.*

![Huidige R-Zitplaats controller](fotos/album/huidige_r_zitplaats_controller.jpg)

*De controller van R-ZITPLAATS zoals hij nu is, in de tv-muur.*

![Bedradingsschema R7-ZITPL](fotos/bedrading_zitplaats.jpg)

*Het schema van de controller van de zitplaats. De Photon op zijn PhotoniX shield stuurt drie dingen: de muurklok met 12 Neopixel-ledjes (rood voor de seconden, blauw voor de minuten, wit voor de uren; dat programma maakte ik in 2019 met en voor Leon), en via een relaismodule met optocouplers de twee muurspots en de ledstrip achter de tv. Ik nam een module met optocouplers omdat de Photon maar 3,3 V geeft en gewone relaismodules 5 V verwachten. De kabels voor een RoomSense-box in het plafond liggen al klaar.*

![PowerPixels voor R-KEUKEN](fotos/album/powerpixels_voor_r_keuken.jpg)

*De PowerPixels voor R-KEUKEN.*

![Bedradingsschema KEUK](fotos/bedrading_keuken.jpg)

*Het bedradingsschema van de keuken: de controller met zijn PowerPixels en zekeringen op Trespa, de voedingen van 5, 12 en 24 V, en de UTP-kabel die via het raam naar het terras gaat (bewegingsmelders en lampen aan de zuid- en westkant).*

![Bedradingsschema EETPL en buro](fotos/bedrading_eetplaats_buro.jpg)

*Het bedradingsschema van de eetplaats en het buro, links van het raam. Een ConnectiX in de kast naast het bureau verdeelt de UTP-kabels: naar de RoomSense-box van de eetplaats, naar de pixels in het plafond van de living, en via de kasten rond het bed naar de badkamer en het terras.*

![R-WASPLAATS & S-ACCESS kast](fotos/album/r_wasplaats_s_access_kast.jpg)

*De kast van R-WASPLAATS en S-ACCESS.*

![Bedradingsschema WASPL en ACCESS](fotos/bedrading_access1_waspl.jpg)

*Het bedradingsschema van die kast, rechts van het raam tegen de trapleuning. Bovenaan op multiplex: de ACCESS-controller met de drivers en bewegingsmelders van het buitenlicht (waar ACCESS1 komt). Onderaan op Trespa: de Photon WASPL met twee PowerPixels (wasplaats en WC-vestiaire), de zekeringen en de klemmen naar de keuken.*

![Verlichtingsplan van de wasplaats](fotos/wasplaats_verlichting_plan.jpg)

*Het verlichtingsplan van de wasplaats (2020): waar elke ledspot zit, welke PWM-module (driver) hem stuurt, de ledstrip onder het werkblad, de thermostaat en de bewegingsmelder. Samen 53 W, ongeveer 2,2 A op 24 V.*

![SSRs boven aan R-INKOM in meterkast](fotos/album/ssrs_boven_aan_r_inkom_in_meterkast.jpg)

*De SSR’s (halfgeleiderrelais) bovenaan bij R-INKOM, in de meterkast.*

![Bedradingsschema INKOM en OUTSIDE](fotos/bedrading_inkom.jpg)

*Het bedradingsschema van de inkom, boven op het palier aan de trap. Links de Photon S-OUTSIDE met de lichtsensor onder het dakraam, rechts de controller van de inkom met zijn RoomSense-box, de thermostaat, de zekeringen (1, 5 en 10 A) en de SSR’s.*

![Verlichtingsdetail in slaapkamer (R-BADK)](fotos/album/verlichtingsdetail_in_slaapkamer_r_badk.jpg)

*Een detail van de verlichting in de slaapkamer (R-BADK).*

![RGB strips onder ons Zwevend bed (nog niet op R-BADK controller)](fotos/album/rgb_strips_onder_ons_zwevend_bed_nog_niet_op_r_badk_controller.jpg)

*RGB-strips onder ons zwevend bed. Die hangen nog niet aan de controller van R-BADK.*

![RGB matrices in de West plint (nog niet op R-BADK controller)](fotos/album/rgb_matrices_in_de_west_plint_nog_niet_op_r_badk_controller.jpg)

*RGB-matrices in de westplint. Ook die hangen nog niet aan de controller van R-BADK.*

![Een RGB matriX in de West plint (voorkant)](fotos/album/een_rgb_matrix_in_de_west_plint_voorkant.jpg)

*Eén RGB-matrix uit de westplint, langs voren…*

![Een RGB matriX in de West plint (achterkant)](fotos/album/een_rgb_matrix_in_de_west_plint_achterkant.jpg)

*…en langs achteren.*

![Dressing verlichting op verdieping](fotos/album/dressing_verlichting_op_verdieping.jpg)

*De verlichting van de dressing op de verdieping.*

![Addresseerbare strips voor op muur voorbereid](fotos/album/addresseerbare_strips_voor_op_muur_voorbereid.jpg)

*Adresseerbare strips, klaar om op de muur te hangen.*

![RGB strips voor traptreden](fotos/album/rgb_strips_voor_traptreden.jpg)

*RGB-strips voor de traptreden.*

![RGB strips voor traptreden voorbereid met edge connectors](fotos/album/rgb_strips_voor_traptreden_voorbereid_met_edge_connectors.jpg)

*De strips voor de traptreden, met stekkers op de rand van de print (edge connectors).*

## Onder de motorkap

### Hoe de gegevens stromen

1. **Een controller meet en regelt zelf.** De B&B leest zijn sensoren en beslist of hij warmte vraagt. Daar is geen netwerk voor nodig.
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
- **Via Wi-Fi (OTA):** alleen voor een controller die al draait. Dan gebruik je het gewone `.bin`-bestand (zonder `_VOLLEDIG`) op de pagina `/update`, of met `curl` (zie de Terminal-oefeningen). Een `_VOLLEDIG`-bestand weigert de controller hier, zodat hij niet stuk kan.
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
- **Jij**: surf naar bv. `http://192.168.0.71/json`, of haal hem op met `curl` in de Terminal (zie de oefeningen).

**De logboeken in Google Sheets.** Er is één Sheet per soort controller. Voor de kamers is dat **“R-ROOMS Log”**. Alle kamers schrijven daar in hetzelfde tabblad “Data”: elke 5 minuten komt er per kamer één rij bij, onderaan, met de tijd in kolom A, de naam van de kamer in kolom C en daarna alle metingen, in dezelfde volgorde als de `/json` (bv. kolom Q = CO2). Een klein programma in de Sheet (een Apps Script) ontvangt die rijen van het Dashboard en zet ze op hun plaats. De kamer zelf schrijft niets: een nieuwe kamer verschijnt pas als ze op het Dashboard als actief staat.

- **Eén kamer bekijken:** bovenaan, in cel **C1**, staat een keuzelijst. Kies je “ALL”, dan zie je alle kamers door elkaar. Kies je een kamer, dan verbergt de filter alle andere rijen. Er wordt niets gewist: zet C1 terug op ALL en alles is er weer.
- **Grafieken:** op andere tabbladen staan grafieken die de gefilterde rijen tonen, bv. het tabblad “CO2-Vent” met de CO2 en de ventilatie. Kies je in C1 een kamer, dan tonen de grafieken alleen die kamer. Belangrijk: in de grafiek moet “Verborgen en gefilterde gegevens weergeven” **uit** staan, anders tekent hij toch alle kamers.
- **Een vaste grafiek per kamer:** maak een nieuw tabblad, zet in A1 een formule zoals `=QUERY(Data!A3:Q; "select A, Q where C = 'Eetplaats'"; 0)` (die haalt de tijd en de CO2 van de Eetplaats op) en maak daarop een lijndiagram. Die grafiek hangt niet af van de keuze in C1.
- **Waarschuwingsmails:** de Sheet kijkt elke 10 minuten na of er iets mis is, en stuurt dan een mail. Bijvoorbeeld als een kamer al een half uur niets meer stuurt, als het er kouder wordt dan 10 °C, als het vocht boven 80 % gaat of als de CO2 een half uur boven 2000 ppm blijft. Als het weer goed is, komt er een herstelmail.

In de Sheet staat een eigen menu **“Rooms”**. Met “Installeren / herstellen” zet je de koppen, de opmaak en de filter weer goed, zonder gegevens te verliezen.

Omdat al die toestellen op de namen in de `/json` rekenen, is dat een **contract**: een sleutel verandert nooit zomaar van betekenis. Een nieuwe meting krijgt een nieuwe sleutel.

## Mijn eigen ontwerpen

Naast de PowerPixel heb ik nog meer zelf ontworpen: de vaste stekkers **RoomSense** en **Option**, het **shield** waar elke controller op zit, en de **RoomSense-box** aan het plafond. Ze dragen allemaal mijn merknaam **iTroniX**. Je hoeft ze niet te begrijpen om het huis te gebruiken, maar ze verklaren waarom alles zo eenvoudig in te pluggen is.

**Waarom eindigen mijn namen op een X?** PhotoniX, SparkBoX, PIReX, RoomSenseboX: de X komt van mijn bedrijf **iTroniX C.V.**, met de X als kenmerk. Het was de bedoeling om al die ontwerpen onder die naam in mijn online winkel te verkopen.

![iTroniX Logo 2014](fotos/album/itronix_logo_2014.jpg)

*Het logo van iTroniX uit 2014. Je vindt het terug op de kapjes van mijn shields.*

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

![Roomsense en Option connectors op de Zarlar shield](fotos/album/roomsense_en_option_connectors_op_de_zarlar_shield.jpg)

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

Van de PhotoniX maakte ik een vijftal versies. Het was een bordje dat alles kon: naast RoomSense en Option ook aanraaktoetsen, een scherm, spraak, een mp3-speler, een vingerafdruklezer en een radiozender. Ik wilde het systeem via mijn bedrijfje iTroniX op de markt brengen. Dat lukte niet: het was niet genoeg gestandaardiseerd, en de Photons waren te onstabiel door hun zwakke Wi-Fi en hun kleine werkgeheugen. Die zoektocht vertel ik je liever eens mondeling.

![Eerste PhotoniX Shield PCB](fotos/album/eerste_photonix_shield_pcb.jpg)

*Het eerste PhotoniX shield, voor de Particle Photon.*

![Oude PhotoniX shield met OLED display en knopcel (R-INKOM)](fotos/album/oude_photonix_shield_met_oled_display_en_knopcel_r_inkom.jpg)

*Een oud PhotoniX shield met OLED-scherm en knopcel, bij R-INKOM.*

![Eerste generatie PhotoniX, PowerpiXels en ConnectiX](fotos/album/eerste_generatie_photonix_powerpixels_en_connectix.jpg)

*De eerste generatie samen: PhotoniX, PowerPixels en ConnectiX.*

Nu is er een volledig nieuwe generatie, met een andere processor. Dankzij de hulp van AI zijn de software en de webpagina’s veel professioneler geworden. Zo zou het systeem nu wel op de markt kunnen komen, maar iTroniX is intussen gestopt.

![Een ESP32C6 op de Zarlar shield](fotos/album/een_esp32c6_op_de_zarlar_shield.jpg)

*Een ESP32-C6 op het Zarlar shield.*

![Zarlar ESP32 shield met kapje](fotos/album/zarlar_esp32_shield_met_kapje.jpg)

*Het Zarlar shield in zijn 3D-geprint kapje.*

![Eerste test om Photon shield om te vormen naar ESP32](fotos/album/eerste_test_om_photon_shield_om_te_vormen_naar_esp32.jpg)

*De overstap: mijn eerste proef om een Photon-shield om te bouwen voor een ESP32.*

![Zarlar shield](fotos/album/zarlar_shield.jpg)

*Het Zarlar shield.*

![Zarlar ESP32 shield kapje](fotos/album/zarlar_esp32_shield_kapje.jpg)

*Het kapje van het Zarlar shield.*

![Zarlar shield met een Pixelstrip om te testen (Voor Sjalay)](fotos/album/zarlar_shield_met_een_pixelstrip_om_te_testen_voor_sjalay.jpg)

*Een Zarlar shield met een pixelstrip om te testen, voor Sjalay.*

![SJALAY controller voor HVAC en verlichting](fotos/album/sjalay_controller_voor_hvac_en_verlichting.jpg)

*De controller van Sjalay voor HVAC en verlichting: hetzelfde shield, in een ander huis.*

#### De laatste versie: ESP32-C6 Zarlar shield v2.0

De laatste versie is **v2.0 van maart 2026**, nog getekend in Eagle (de versie van Autodesk). Hierop zie je alles van hierboven terug:

- de ESP32-C6-devkit in het midden;
- de RJ45-bussen RoomSense en Optional rechts;
- de aansluitingen voor de pixel-line, de T-BUS (DS18B20), I2C, de seriële poort (UART) en een strook met extra pinnen (SPI) links;
- onderaan de voeding: een omvormer van 6–23 V naar 5 V, beveiligd met een zelfherstellende zekering (PTC) van 500 mA.

![Het schema van het ESP32-C6 Zarlar shield v2.0](fotos/shield_v2_schema.png)

*Het schema: welke pin met welke pin verbonden is. Rechtsboven de twee RJ45-bussen met hun 8 pinnen, rechtsonder de ESP32-C6.*

![De print van het ESP32-C6 Zarlar shield v2.0](fotos/shield_v2_print.png)

*De print: waar elk onderdeel echt ligt en hoe de koperbanen lopen. Rood is koper aan de bovenkant, blauw aan de onderkant.*

**Hoe schema en print samenhangen.** In een programma om prints te ontwerpen, zoals Eagle of EasyEDA, teken je twee dingen die aan elkaar vastzitten:

1. **Het schema** (in Eagle een `.sch`-bestand) zegt *wat met wat verbonden is*. Elk onderdeel is een symbool, zonder echte maten. Elke verbinding heet een **net** en krijgt een naam, zoals GND, 3V3 of MOV1.
2. **De print** (het board, een `.brd`-bestand) zegt *waar alles ligt*. Elk onderdeel heeft hier zijn echte afmetingen en pootjes (de footprint), en de verbindingen zijn koperbanen.

Het programma houdt die twee altijd gelijk. Zet je in het schema een onderdeel of een verbinding bij, dan verschijnt die ook op de print. Daar staat die eerst als een dun recht lijntje, dat toont wat nog verbonden moet worden. Die lijntjes werk je om tot echte koperbanen: met de hand of met een automatische router. Dan laat je het programma alles nakijken: het schema op vergeten verbindingen (ERC), de print op kortsluitingen en te smalle banen of afstanden (DRC).

Op deze print zie je nog meer. De grote blauwe vlakte is een **massavlak**: koper aan de onderkant, aan GND. De groene rondjes zijn gaten voor pinnen, de kleine zijn **via’s**: doorverbindingen tussen boven- en onderkant. Is alles in orde, dan maak je uit de print de **Gerber-bestanden**. Die stuur je naar de fabriek.

#### Drie bussen op het shield: T-Bus, PiXel-bus en I2C

Een **bus** is één draad (of een paar draden) waar je meerdere toestellen tegelijk aan hangt. De controller spreekt elk toestel aan met zijn eigen adres of plaats in de rij. Zo heb je veel sensoren of lampen met weinig pinnen. Op het shield zitten drie bussen, elk met de juiste weerstand erbij, zodat je er gewoon een toestel op kan steken.

| Bus | Pin van de ESP32-C6 | Draden | Weerstand op het shield | Waarvoor |
| --- | --- | --- | --- | --- |
| **T-Bus** (1-Wire) | GPIO3 | 3V3, GND, data | **4,7 kΩ pull-up** (R3) naar 3,3 V | Temperatuursensoren DS18B20. Ook op pin 1 van de RoomSense-stekker. |
| **PiXel-bus** | GPIO4 | 5V, 5V, data, GND | **33 Ω in serie** (R5) in de datadraad | PowerPixels, gewone ledstrips (WS2811/WS2812, NeoPixels). Ook op pin 6 van de Option-stekker. |
| **I2C** | SDA = GPIO13, SCL = GPIO11 | 5V, 3V3, GND, SDA, SCL | **twee keer 4,7 kΩ pull-up** (R1, R2) naar 3,3 V | Mijn lichtsensor TSL2561 en mijn nieuwe CO2-sensor SCD41, OLED-schermpjes, I/O-uitbreiding (MCP23017) en veel andere modules. |

![Het schema van de drie bussen op het shield v2.0](fotos/shield_v2_bussen.png)

*Uit het schema van het shield v2.0: bovenaan de PiXel-lijn met R5 (33 Ω) in de datadraad, onderaan de DS18B20-stekker met R3 (4,7 kΩ) en de I2C-stekker met R1 en R2 (4,7 kΩ), alle drie naar 3,3 V.*

**De T-Bus (1-Wire).** Eén datadraad voor een hele reeks DS18B20-temperatuursensoren. Elke DS18B20 heeft een eigen, vast serienummer van 64 bits, dat de controller als adres gebruikt (de scanner in stap 5 van het leerpad zoekt die nummers op). De draad wordt nooit hoog gestuurd: de sensoren trekken hem alleen naar de massa. De **pull-up van 4,7 kΩ** trekt hem in rust naar 3,3 V. Zonder die weerstand werkt de bus niet.

**De PiXel-bus.** Die ken je al van de PowerPixels: de data gaat van pixel naar pixel, en elke pixel neemt zijn eigen getallen en geeft de rest door. De **weerstand van 33 Ω** in de datadraad dempt de echo’s (“ringing”) op een lange kabel en beschermt de pin van de ESP32. De pixels krijgen hun 5 V van de voeding, niet van de ESP32.

**De I2C-bus.** I2C (spreek uit: “I-kwadraat-C”) is een afspraak, een **protocol**, waarmee chips met elkaar praten over **twee draden**:

- **SCL** (klok): de controller geeft de maat aan, tik per tik.
- **SDA** (data): op elke tik gaat er één bit over, heen of terug.

De controller is de **baas**. Elk toestel op de bus heeft een vast **adres** van 7 bits (bijvoorbeeld 0x39 voor de TSL2561 of 0x3C voor een OLED-schermpje). De controller roept eerst een adres, en alleen dat toestel antwoordt. Zo kan je tientallen toestellen aan dezelfde twee draden hangen, zolang ze een ander adres hebben. Net als bij de T-Bus trekken de toestellen de draden alleen naar de massa, dus zijn er **twee pull-ups van 4,7 kΩ** nodig, op SDA en op SCL. Die zitten al op het shield. Veel modules hebben er zelf ook: met een of twee modules is dat geen probleem, hang je er veel aan, dan haal je die op de modules best weg. I2C is bedoeld voor korte afstanden, binnen een kast of een behuizing: een halve meter tot een meter.

I2C is erg populair: bijna elke moderne sensor heeft het. In de Arduino IDE gebruik je de bibliotheek `Wire`, en met een **I2C-scanner** (een klein voorbeeldsketchje) zie je meteen welke adressen er op de bus antwoorden. Dat is een goede eerste oefening als je een nieuwe module aansluit.

**Mijn I2C-sensoren.** Nu hangen er twee soorten aan de I2C-bus: de **TSL2561**, die meet hoeveel daglicht er buiten is (in lux, adres 0x39), en mijn nieuwe CO2-sensor, de **GY-SCD41** (een module met de SCD41 van Sensirion, adres 0x62). Die meet hoe muf de lucht is, en meet ook temperatuur en vocht. Op de foto hieronder zie je op het printje van de CO2-sensor de vier aansluitingen van I2C staan: **SDA, SCL, GND en VCC**. Meer is er niet nodig: vier draadjes naar de I2C-stekker van het shield, en de sensor praat mee.

![Recentste CO2 sensor](fotos/album/recentste_co2_sensor.jpg)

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

![RoomsenseboX met nieuwe PIR sensor](fotos/album/roomsensebox_met_nieuwe_pir_sensor.jpg)

*De RoomSenseboX met de nieuwe PIR-sensor.*

![Roomsense en wit kapje](fotos/album/roomsense_en_wit_kapje.jpg)

*De RoomSense-print in een wit kapje.*

Hoe de RoomSenseboX gegroeid is, in foto’s:

![DHT22 Temp & Humi sensor test (2014)](fotos/album/dht22_temp_humi_sensor_test_2014.jpg)

*Zo begon het: een proef met een DHT22, die temperatuur en vocht meet (2014).*

![Smartec SMT172 Temp sensor test](fotos/album/smartec_smt172_temp_sensor_test.jpg)

*Een proef met een andere temperatuursensor, de Smartec SMT172.*

![Eerste sense box met GAS sensor module](fotos/album/eerste_sense_box_met_gas_sensor_module.jpg)

*De eerste sense box, met een gassensor.*

![Eerste Roomsense behuizing experiment](fotos/album/eerste_roomsense_behuizing_experiment.jpg)

*Een eerste proef met een behuizing voor RoomSense.*

![RoomsenseboX ontwerp](fotos/album/roomsensebox_ontwerp.jpg)

*Het ontwerp van de RoomSenseboX.*

![RoomsenseboX PCB](fotos/album/roomsensebox_pcb.jpg)

*De print van de RoomSenseboX.*

![Roomsensebox met oude 5V PIR sensor](fotos/album/roomsensebox_met_oude_5v_pir_sensor.jpg)

*De RoomSenseboX met de oude, grote bewegingsmelder op 5 V.*

![Roomsense en zwart kapje](fotos/album/roomsense_en_zwart_kapje.jpg)

*De RoomSense met een zwart kapje.*

![5V PIR sensors om in Zarlardinge te gebruiken](fotos/album/5v_pir_sensors_om_in_zarlardinge_te_gebruiken.jpg)

*Bewegingsmelders op 5 V voor Zarlardinge.*

![Nieuwe 3v3 PIR sensor](fotos/album/nieuwe_3v3_pir_sensor.jpg)

*De nieuwe, kleine bewegingsmelder op 3,3 V.*

![Experimenten met RADAR sensors ipv PIR sensors](fotos/album/experimenten_met_radar_sensors_ipv_pir_sensors.jpg)

*Proeven met radarsensoren in plaats van bewegingsmelders.*

![Experimenten met RADAR sensors ipv PIR sensors en DUST sensor](fotos/album/experimenten_met_radar_sensors_ipv_pir_sensors_en_dust_sensor.jpg)

*Nog een proef met radarsensoren, samen met een stofsensor.*

### Twee optionele printen op de Option-kabel

De RoomSenseboX hangt aan de **RoomSense-kabel**. Aan de tweede UTP-kabel, de **Option-kabel**, kan je een van deze twee printen hangen. Ze zijn niet nodig, maar maken het aansluiten van extra sensoren en toestellen veel makkelijker.

#### De ConnectiX: een UTP-kabel makkelijk aansluiten

Aan het andere eind van zo’n UTP-kabel zit een sensor of een toestel, en die hebben geen RJ45-stekker. Daarvoor ontwierp ik in 2018 de **ConnectiX** (“Connecting data cables with PCBs easier...”). Het is een print van ongeveer 10 op 8,5 cm met vier RJ45-bussen. Elke bus is pin voor pin (1 tot 8) doorverbonden met een Molex-stekkertje en met acht schroefklemmen. Er zitten geen onderdelen op, alleen koperbanen.

Zo steek je de kabel van de controller in de bus, en schroef je de draadjes van een sensor, een schakelaar of een lamp vast in de klemmen. Je hoeft geen RJ45-stekker te krimpen en niets te solderen. Wil je iets anders aansluiten, dan draai je gewoon de klemmen los.

![Het schema van de ConnectiX](fotos/connectix_schema.png)

*Het schema: vier keer hetzelfde. Links de acht schroefklemmen, in het midden de RJ45-bus (X5, X10, X15, X20), rechts de Molex. Pin 1 gaat naar klem 1 en Molex 1, enzovoort.*

![De print van de ConnectiX v1.0](fotos/connectix_print.png)

*De print (99 × 85 mm): in elke hoek een RJ45-bus met daarboven of daaronder de Molex en vier dubbele schroefklemmen. De rode banen liggen bovenop de print, de blauwe aan de onderkant.*

![Pinbezetting van de ConnectiX voor RoomSense en Option](fotos/connectix_pinout.png)

*Welke draad waar komt: bovenaan de RoomSense-bus (rood), onderaan de Option-bus (paars). Elke pin van de RJ45-bus gaat naar zijn eigen schroefklem, 1 tot 8. De namen ernaast (D3, A2, …) zijn nog die van de pinnen op de Photon; de volgorde is dezelfde als op het Zarlar shield: pin 7 is altijd GND, pin 8 is 3,3 V, en bij Option is pin 1 5 V en pin 6 de PiXel-lijn.*

#### De OptioniX: de ronde variant onder een kapje

De **OptioniX** (2018) doet hetzelfde voor de Option-stekker, maar is rond (ongeveer 7 cm) en past onder hetzelfde zwarte of witte kapje als de RoomSenseboX. Zo kan hij netjes aan het plafond of aan de muur hangen. Ik heb er nog in voorraad, maar heb hem nog niet in huis gebruikt.

Wat erop zit:

- **Een RJ45-bus** voor de UTP-kabel van de controller.
- **Een pixel-lijn** (5V, data, GND) om er een ledstrip of PowerPixels op aan te sluiten.
- **Vier stekkertjes voor analoge sensoren** (VCC, signaal, GND), bijvoorbeeld een CO2-sensor of een tweede lichtsensor.
- Per sensor een **jumper** waarmee je kiest of de sensor 3,3 V of 5 V krijgt.
- Per sensor een **weerstand van 1k en een zenerdiode** in de signaaldraad. Die beschermen de ingang van de controller: geeft een sensor te veel spanning, dan leidt de zenerdiode het teveel naar de massa.

![Het schema van de OptioniX](fotos/optionix_schema.png)

*Het schema: links de RJ45-bus en de aansluiting voor het PhotoniX-shield, dan de pixel-lijn, en rechts vier keer dezelfde sensoringang met weerstand (R1-R4), zenerdiode (D1-D4) en 3V3/5V-jumper.*

![De print van de OptioniX v1.0](fotos/optionix_print.png)

*De print (70 × 70 mm, de cirkel is de rand van het kapje): bovenaan de pixel-lijn, daaronder de vier sensorstekkers met hun jumpers, onderaan de RJ45-bus.*

### Van tekenprogramma naar print uit China

Mijn eerste prints, zoals de oude PowerPixel v4.0 (2018), de RoomSenseboX v3.0 en het Zarlar shield, tekende ik in **Eagle**. Enkele jaren geleden kocht Autodesk (van AutoCAD) Eagle over. Ik probeerde die versie, maar wat gratis was, werd betalend, en de gratis versie kon te weinig. **EasyEDA** stond me meer aan, en de overstap vanuit Eagle was niet moeilijk. De nieuwste print, de PowerPixel-TRIO, is in EasyEDA getekend.

![Mijn eerste PCB ontwerp pakket waarmee ik alle MackX ontwerpen maakte](fotos/album/mijn_eerste_pcb_ontwerp_pakket_waarmee_ik_alle_mackx_ontwerpen_maakte.jpg)

*Mijn eerste programma om prints te ontwerpen. Daarmee maakte ik al mijn MackX-ontwerpen.*

EasyEDA werkt in de browser en is rechtstreeks verbonden met de leveranciers in China: de onderdelen kies je uit de catalogus van LCSC, en de fabriek JLCPCB in Shenzhen maakt de prints. Shenzhen is mijn favoriete Chinese stad: in augustus waren we er nog met onze groep van de Autonomous Masterclass. Als ik dat vraag, soldeert ze er ook de kleine SMD-onderdelen op. Dat is veel directer en eenvoudiger dan vroeger.

### Al mijn ontwerpen

In de loop der jaren tekende ik een hele reeks prints, bijna allemaal met een naam op -X. Zo staan ze in mijn mappen:

| Groep | In Eagle | Verder in EasyEDA |
| --- | --- | --- |
| Controller-shields | ESP32 SHIELD, PhotoniX SHIELD, RasPiX HAT (voor de Raspberry Pi), MeshiX WING (in afwachting) | PhotoniX STD v1.0 |
| Sensoren | RoomsenseboX, OptioniX, ConnectiX, PIReX | — |
| Externe in- en uitgangen | AnaBoX, AlarmiX, ExpansiX\_16, I2Camp, IO-eXboX | ExpansiX v1.0 |
| Adresseerbare ledschermen | MatriXpiXel, StatiX, DotstariX (in afwachting) | StatiX v2.0 |
| Vermogen schakelen | PowerPiXel-ONE, PowerpiXel-TRIO, ControlPiXel-TRIO, FadepiXel, RelaypiXel, PowerQuad, PowerDot en RelayDot, oudere SparkBoX-ontwerpen | PowerPiXel v1.0, PowerPiXel-Trio v5.0, ControlPiXel-Trio v4.0 en v5.0, PowerQuad v1.0 |
| Bediening door mensen | ControlliX scherm en toetsenbord (in afwachting) | — |
| Andere ideeën | Battery-CapX, ChiXbox, USB-voedingsverdeling, WaterLevelX, HumanX (in afwachting) | — |

## Zelf leren en experimenteren

Je hoeft de SCHuur niet te begrijpen om zelf te beginnen. Begin klein, op je eigen tafel, los van alles wat hier draait. Elke stap werkt op zich, en je kunt stoppen wanneer je wilt.

### De bouwstenen

Een **ESP32** is een computertje zo groot als een luciferdoosje, met Wi-Fi, voor een paar euro. Het heeft **pinnen** waarop je sensoren en schakelaars aansluit. Je schrijft een programma op je laptop en zet het er via een USB-kabel op. Daarna draait het altijd, ook na een stroompanne. In de SCHuur gebruik ik de **ESP32-C6**.

| Sensor | Meet |
| --- | --- |
| DS18B20 | Temperatuur, heel nauwkeurig; meerdere op één draad |
| DHT22 | Temperatuur en luchtvochtigheid |
| SCD41 | CO2: hoe muf de lucht is |
| PIR | Beweging |
| LDR | Licht: is het dag of nacht? |

| Actuator | Hoe |
| --- | --- |
| Verlichting | Ledstrips met adresseerbare ledjes, of PowerPixels voor zware lampen |
| Ventilatie | Een PWM-signaal, omgezet naar 0–10 V |
| Pompen en kleppen | Relais |

Een programma voor een ESP32 heet een **sketch**. Je schrijft het in C++ in de gratis **Arduino IDE**. Een sketch doet bijna altijd hetzelfde, telkens opnieuw: sensoren lezen, beslissen, iets aansturen, en de toestand tonen op een webpagina.

### Wat je nodig hebt

- **Een ESP32-C6-DevKitM-1** (32 pinnen, 16 MB). Hetzelfde bordje als in de SCHuur, dus het past in mijn shield.
- **Een Zarlar shield van mij.** Daarop zit de voeding met een zekering en zitten de stekkers al juist. Zo kun je weinig kapotmaken.
- **Een USB-kabel** en je MacBook (of Windows-pc) met de gratis **Arduino IDE 2**.
- Later: een **sense box** (temperatuur, vocht, beweging, licht), een **PowerPixel** met een 12V-ledlampje, en een kleine 12V-adapter. Vraag gerust wat ik in mijn werkplaats heb liggen: daar ligt een heel arsenaal.

Alles op dat shield werkt op 5 of 12 V. Er komt geen 230 V aan te pas.

![Mijn eerste ESP32 experimenten (Sept2024)](fotos/album/mijn_eerste_esp32_experimenten_sept2024.jpg)

*Mijn eigen eerste stappen met de ESP32, in september 2024.*

![ESP32 experimenteershield met voeding](fotos/album/esp32_experimenteershield_met_voeding.jpg)

*Een shield om mee te experimenteren, met een eigen voeding.*

![Oudere ESP32 module op zijn shield voor experimentjes](fotos/album/oudere_esp32_module_op_zijn_shield_voor_experimentjes.jpg)

*Een oudere ESP32-module op zijn shield, voor kleine proefjes.*

![Collectie ESP32 controllers om te experimenteren](fotos/album/collectie_esp32_controllers_om_te_experimenteren.jpg)

*Mijn verzameling ESP32-bordjes om mee te experimenteren. Je mag er gerust uit kiezen.*

### Experimenten, van eenvoudig naar moeilijker

Begin bij stap 1 en ga pas verder als een stap lukt. Elke stap bouwt voort op de vorige. Er zijn vier trappen: eerst het bordje leren kennen, dan sensoren lezen, dan licht en schakelen, en tot slot werken zoals mijn controllers. Alles wat je nodig hebt, krijg je van mij.

| Stap | Experiment | Wat je leert | Wat je nodig hebt |
| --- | --- | --- | --- |
| **Trap 1** | **Het bordje leren kennen** |  |  |
| 1 | Een ledje laten knipperen (Blink) | Een sketch uploaden en de Serial Monitor gebruiken | ESP32-C6 en een USB-kabel |
| 2 | Wifi-test | Verbinden met de wifi, MAC- en IP-adres | ESP32-C6 en een USB-kabel |
| 3 | Zelftest van een bordje | Wat een pin kan: uitgang, ingang, analoog, dimmen | ESP32-C6 en een USB-kabel |
| 4 | Alle pinnen met ledjes | Welke pin waar zit op het bordje | ESP32-C6 en een Freenove-breakoutbord |
| **Trap 2** | **Een sensor lezen** |  |  |
| 5 | Temperatuursensoren zoeken | Een bus met adressen, en een pull-upweerstand | DS18B20’s, 4,7 kΩ, breadboard |
| 6 | Temperaturen uitlezen | Een library gebruiken, fouten opvangen met een CRC | Dezelfde opstelling |
| 7 | De ultrasone slinger (Leon) | Een tijd meten, 5 V veilig naar 3,3 V, een live webpagina | ESP32 WROOM, HC-SR04, 1 kΩ en 2 kΩ |
| 8 | De dubbele afstandssensor (Leon) | Een spanning meten (analoog), een datasheet lezen | Erbij: Sharp-sensor en 10 µF |
| **Trap 3** | **Licht en schakelen** |  |  |
| 9 | De sense box op het shield | Mijn eigen stekkers en sensoren, een eigen webpagina | Shield en sense box |
| 10 | De volgorde van pixels | Adresseerbare pixels en hun 5V-voeding | Ledmatrix of pixelstrip, 5V-voeding |
| 11 | Een lamp schakelen | Een PowerPixel aansturen: aan, uit, dimmen | PowerPixel, 12V-lampje, 12V-adapter |
| **Trap 4** | **Zoals mijn controllers** |  |  |
| 12 | Updaten zonder kabel (OTA) | Een nieuwe versie via de browser zetten | Je bordje van stap 9 |
| 13 | De zonneboiler simuleren (Leon) | Regeltechniek: hoe een PID een pomp stuurt | Alleen een browser |
| 14 | Mijn echte controllers lezen | De `/json` van een controller, je eigen ventilatie | Je laptop |

**Voor je begint.** Installeer de **Arduino IDE 2** (arduino.cc). Voeg de ESP32-borden toe: bij *Instellingen → Additional boards manager URLs* het adres van Espressif, daarna in de *Boards Manager* “esp32” installeren. Kies als board *ESP32C6 Dev Module*. De sketches staan in twee repo’s: mijn testsketches in [ESP32C6\_Experiments](https://github.com/FidelDworp/ESP32C6_Experiments), en de projecten van Leon in [Games-with-kids/Leon](https://github.com/FidelDworp/Games-with-kids/tree/main/Leon). Elke sketch staat in een eigen map: open die map in de Arduino IDE. Staat er `JOUW_WIFI_SSID` en `JOUW_WIFI_WACHTWOORD` in een sketch, vul dan je eigen wifi in, en zet je wachtwoord nooit terug op GitHub.

#### Trap 1: het bordje leren kennen

Hier sluit je niets aan, of alleen een bordje met ledjes. Je kunt niets kapotmaken.

**1. Een ledje laten knipperen.** Open *Bestand → Voorbeelden → Basics → Blink* en upload die via USB. Open de *Serial Monitor* (115200) om te zien wat het bordje vertelt.

- **Wat je leert:** de weg van sketch naar bordje. Lukt dit, dan werken je kabel, je IDE en je bordje.

**2. Wifi-test** (`ESP32_WIFI-Test`). De sketch draait één keer bij het opstarten. Ze verbindt met de wifi (en geeft na 10 seconden op), en toont dan het type chip, de kloksnelheid, het geheugen, het MAC-adres en het IP-adres.

- **Waarom ik ze maakte:** bij elke nieuwe ESP32 kijk ik eerst of hij goed met de wifi verbindt, en noteer ik zijn MAC-adres.
- **Wat je leert:** hoe een bordje op je netwerk komt, en wat een MAC- en IP-adres is.

**3. Zelftest van een bordje** (`ESP32-C6_PIN_SELFTEST`). Een volledige test zonder iets aan te sluiten. Ze test de wifi, de chip en het geheugen. Dan test ze 14 pinnen: elke pin moet hoog en laag kunnen, en de interne weerstand moet werken. Daarna volgen de analoge ingangen (ADC) en het dimmen met PWM. Op het einde staat een rapport: “ALLES GOED” of de afwijkingen. GPIO16 en 17 slaat ze over, want die zijn voor de USB-verbinding.

- **Waarom ik ze maakte:** ik kocht 10 ESP32-C6-bordjes tegelijk. Hiermee test ik ze snel na elkaar voor ik er een op een shield zet.
- **Wat je leert:** wat een pin allemaal kan: uitgang, ingang, ingang met interne weerstand, analoog meten en dimmen.

**4. Alle pinnen met ledjes** (`ESP32C6_TEST`). Je typt eerst of je een bordje van 30 of 32 pinnen hebt, en hoeveel seconden elke pin moet knipperen. Dan zoekt ze de wifi-netwerken in de buurt en toont ze de info van de chip. Daarna knippert elke pin om de beurt, in de volgorde van het bordje. Op het einde toont het ingebouwde ledje (GPIO8) een regenboog.

- **Waarom ik ze maakte:** er zijn twee versies van het ESP32-C6-bordje, met de pinnen op een andere plaats. Op een breakoutbord van Freenove zit bij elke pin een ledje. Zo zie ik meteen of elke pin werkt, en welke versie ik heb.
- **Wat je leert:** welk pinnummer waar op het bordje zit. Dat heb je nodig voor alles wat volgt.

#### Trap 2: een sensor lezen

Nu sluit je zelf iets aan op een breadboard. Alles werkt op 3,3 of 5 V.

**5. Temperatuursensoren zoeken** (`ESP32C6_DS18B20_ID-scanner`). Ze zoekt op GPIO3 alle DS18B20-temperatuursensoren en toont het unieke adres van elke sensor (8 bytes, beginnend met 0x28). Vindt ze niets, dan zegt ze wat je moet nakijken: de weerstand van 4,7 kΩ, de draden en de pin.

- **Waarom ik ze maakte:** op één draad (de T-BUS) kunnen veel sensoren hangen, elk met een eigen adres, zoals een huisnummer. Om ze apart uit te lezen moest ik die adressen kennen. Dit was mijn eerste sketch van Claude.
- **Wat je leert:** wat een bus is, en waarom een pull-upweerstand nodig is.

**6. Temperaturen uitlezen** (`ESP32_DS18B20_TEST`). Elke 2 seconden leest ze 6 sensoren uit, met de adressen die de scanner vond. Eerst vraagt ze alle sensoren tegelijk om te meten, dan leest ze ze één voor één. Ze controleert elk antwoord met een controlegetal (CRC), zodat een storing geen foute temperatuur geeft. Vervang de adressen in de sketch door die van jouw sensoren.

- **Waarom ik ze maakte:** de gewone OneWire-library werkte niet op de ESP32-C6. Ik heb veel AI’s om hulp gevraagd. Met de library **OneWireNg** en de commando’s van de sensor zelf lukte het wel. Mijn controllers zoeken de sensoren nu zelf, maar hier zie je hoe het onder de motorkap werkt.
- **Wat je leert:** een library installeren, met een sensor “praten”, en fouten opvangen. Je ziet ook waarom `millis()` beter is dan `delay()`.

**7. De ultrasone slinger** (project van Leon, `Ultrasoon_Slinger_v0`). Je hangt een gewichtje aan een touw en zet er een ultrasone afstandssensor voor, een **HC-SR04**. De ESP32 meet elke 150 ms de afstand en toont die als live grafiek op een webpagina, die je op je gsm opent via `http://leonlab.local`.

- **Let op:** dit project draait op een gewone **ESP32 WROOM DevKit** (board *ESP32 Dev Module*), niet op de C6. Je hebt de libraries **ESPAsyncWebServer** en **AsyncTCP** nodig.
- **Hoe de sensor werkt:** de ESP32 geeft een puls van 10 µs op TRIG. De sensor stuurt dan een geluidsgolf uit die je niet hoort. Zolang die onderweg is, staat ECHO hoog. Afstand = tijd × 0,0343 cm/µs (de snelheid van geluid), gedeeld door 2, want het geluid gaat heen en terug.
- **De sketch:** `meetAfstandCm()` geeft de puls en wacht met `pulseIn` op de echo. `setup()` verbindt met de wifi en start een webserver: op `/` staat de pagina, op `/data` de laatste meting als JSON, bijvoorbeeld `{"afstand_cm": 23.4}`. `loop()` meet elke 150 ms en gooit foute metingen weg. De pagina zelf staat in `index_html.h`: een stukje JavaScript vraagt telkens `/data` op en tekent de curve.
- **Veiligheid:** ECHO geeft 5 V terug, en een ESP32-pin verdraagt maar 3,3 V. Daarom gaat ECHO door een **spanningsdeler** van 1 kΩ en 2 kΩ: 5 V × 2/3 = 3,3 V. Dat is de gouden regel van de domotica.
- **Wat je leert:** een tijd meten, een te hoge spanning veilig maken, en metingen tonen op een eigen webpagina. Dat laatste doen al mijn controllers.
- **Waar Leon stopte:** meten en tonen werkt. Het rekenwerk moest nog komen: hoe lang duurt één slingering (de periode), en hoe snel wordt de uitwijking kleiner (de demping)? Vergelijk je periode met T = 2π √(L/g), met L de lengte van het touw.

**8. De dubbele afstandssensor** (project van Leon, `Dubbele_Afstand-Sensor`). Dezelfde opstelling met een tweede sensor: een **Sharp GP2Y0A710K0F**, die met infrarood licht meet, van 1 tot 5,5 m. De Sharp geeft geen puls maar een **spanning**: hoe verder het voorwerp, hoe lager. Die gaat rechtstreeks naar GPIO36, want ze blijft onder 3,3 V. `meetAfstandIrCm()` leest de spanning in millivolt en rekent met de formule uit de datasheet: afstand = 137500 / (mV − 1125). `/data` geeft nu twee waarden. Tip: zet een condensator van 10 µF tussen VCC en GND, vlak bij de Sharp.

- **Wat je leert:** het verschil tussen een sensor die een **tijd** meet en een die een **spanning** geeft, hoe je een datasheet gebruikt, en twee meetmethodes naast elkaar vergelijken.

#### Trap 3: licht en schakelen

Nu werk je met mijn shield en met 5 en 12 V, zoals in de SCHuur. Er komt geen 230 V aan te pas.

**9. De sense box op het shield.** Zet je ESP32-C6 op mijn shield, steek een sense box in de RoomSense-bus en lees de temperatuur, de beweging en het licht uit. Laat het bordje een pagina tonen met die waarden, en open die op je gsm. De sketch schrijf je hier zelf, met hulp van Gemini en de voorbeelden van stap 6 en 7. Ik help je graag.

- **Wat je leert:** hoe mijn RJ45-stekkers en sensoren werken (zie “Mijn eigen ontwerpen”), en je eerste eigen sketch.

![Simulatiebord voor ROOMS](fotos/album/simulatiebord_voor_rooms.jpg)

*Mijn simulatiebord voor de kamers: zo test ik de ROOM-sketch op tafel, zonder echte kamer.*

**10. De volgorde van pixels** (`Pixel_sequence_Test`). Ze laat op GPIO4 elke pixel van een ledmatrix één voor één 5 seconden groen branden. De Serial Monitor zegt welk nummer brandt, en jij noteert in welke kolom en rij dat is. Op het einde volgt een kleine regenboog. Je hebt de library **Adafruit NeoPixel** nodig.

- **Waarom ik ze maakte:** in een matrix lopen de pixels vaak “slingerend” (serpentine): de eerste rij van links naar rechts, de volgende van rechts naar links. Om tekst of een grafiekje te tonen op een matrix van 12 × 4 moest ik weten waar elk nummer zit.
- **Wat je leert:** hoe adresseerbare pixels werken (één datadraad voor allemaal), en dat ze een eigen 5V-voeding nodig hebben.

**11. Een lamp schakelen.** Hang een PowerPixel met een 12V-lampje aan de pixel-line van het shield, en bedien het van op je webpagina: aan, uit, dimmen. Voor de sketch is een PowerPixel gewoon een pixel.

- **Wat je leert:** hoe bijna alle lampen in de SCHuur geschakeld worden. Zie ook “Licht zonder domotica”.

#### Trap 4: zoals mijn controllers

**12. Updaten zonder kabel (OTA).** Voeg een pagina `/update` toe aan je sketch van stap 9, en zet een nieuwe versie op het bordje via de browser, zoals bij mijn controllers.

- **Wat je leert:** hoe ik mijn controllers bijwerk zonder ze uit de kast te halen.

**13. De zonneboiler simuleren** (project van Leon, [ECO Digital Twin](https://fideldworp.github.io/Games-with-kids/Leon/ECO_Digital_Twin/ECO_Digital_Twin.html)). Dit is geen sketch maar een webpagina die je in elke browser opent. Ze simuleert onze zonneboiler: de collector op het dak, de pomp en de boiler. Je past de instellingen van de regeling (de **PID**) aan en ziet wat er gebeurt, zonder aan de echte installatie te komen. In `algoritme_samenvatting.txt` staat de pompregeling in fasen: vroegstart of opwarmen, dan een PID rond 2,5 °C temperatuurverschil, en afbouwen en stoppen als er geen warmte meer komt. Twee beveiligingen gaan altijd voor: geen pomp als het water vanzelf rondloopt (thermosifon), en de pomp op vol vermogen vanaf 90 °C.

- **Wat je leert:** regeltechniek, het hart van de HVAC en de ECO-boiler. Deze stap kun je ook al eerder doen: je hebt alleen een browser nodig.

**14. Mijn echte controllers lezen.** Lees de `/json` van een van mijn controllers (zie “De Terminal op je MacBook”, oefening 3), of kijk in de sketch van je eigen ventilatie (hieronder).

- **Wat je leert:** hoe het echte systeem zijn gegevens deelt. Vanaf hier kun je mee verbeteren.

**Voor later.** In ESP32C6\_Experiments staan nog twee dingen. In `docs/ESP32-C6_ping-optimalisatie.md` staan mijn notities over waarom een controller na een tijdje niet meer antwoordde: de wifi ging slapen om stroom te sparen. In `old/` staan drie oudere simulaties die zich voordoen als Matter-toestel, om Apple Home uit te proberen. Sinds november 2026 loopt Matter niet meer via de ESP32’s. Ze zijn interessant om te lezen, maar ze zijn groot en vragen speciale instellingen.

### Je eigen ventilatie als voorbeeld

Je ventilatie (Begetube 350 R) heeft een ingang van 0 tot 10 V: hoe hoger de spanning, hoe harder ze draait. Een ESP32 maakt een webpagina met een schuifbalk (`http://pwmtest.local`). Hij zet zijn uitgang duizenden keren per seconde aan en uit (PWM), en een AnaBoX maakt daar een rustige spanning van 0–10 V van.

Een eigenaardigheid: **0 V betekent bij deze unit volle kracht.** Daarom start de sketch in een veilige stand en gaat hij nooit onder 0,3 V. Alles over deze controller staat in [HVAC\_WONING](https://github.com/FidelDworp/HVAC_WONING).

### De Terminal op je MacBook

Met je MacBook heb je nu dezelfde gereedschapskist als ik. Het krachtigste stuk is de **Terminal**: een venster waarin je commando’s typt in plaats van te klikken. Samen met Gemini is dat een superkracht: je vraagt wat je wilt, krijgt een commando, laat het uitleggen en ziet meteen het resultaat.

Open de Terminal met **Cmd + spatie**, typ `Terminal` en druk op Enter. Met **Ctrl + C** stop je altijd een commando dat blijft lopen. Oefening 2 tot 4 werken thuis, op hetzelfde netwerk als de SCHuur.

**Oefening 1: rondkijken.** Typ ze een voor een en vraag Gemini wat ze doen.

```
pwd
ls
cd ~/Downloads
ls -l
cd ~
```

**Oefening 2: leeft de zonneboiler?** Elke regel is een antwoord van de controller, met de tijd in milliseconden.

```
ping 192.168.0.71
```

**Oefening 3: de gegevens van een controller lezen.** Dit haalt dezelfde `/json` op die het Dashboard elke 5 minuten ophaalt.

```
curl http://192.168.0.71/json
```

Plak het resultaat in Gemini en vraag: “Dit komt van de controller van een zonneboiler. Wat zou elke waarde kunnen betekenen?” Vergelijk daarna met de README van [ESP32C6\_ECO-boiler](https://github.com/FidelDworp/ESP32C6_ECO-boiler).

**Oefening 4: live meekijken.** Elke 10 seconden opnieuw, tot je Ctrl + C drukt.

```
while true; do date; curl -s http://192.168.0.71/json; echo; sleep 10; done
```

Vraag Gemini daarna: “Pas dit aan zodat het elke minuut alleen de tijd en één waarde naar een bestand schrijft.” Zo heb je in drie regels je eigen logboek.

**Oefening 5: een repo op je eigen Mac.** De eerste keer vraagt je Mac om de “Command Line Tools” te installeren: zeg ja.

```
cd ~
git clone https://github.com/FidelDworp/ESP32C6_ROOMS.git
cd ESP32C6_ROOMS
grep -rn "SCD41" docs
```

`grep` zoekt in een paar seconden door alle documenten. Met `git pull` haal je later mijn nieuwste versie op.

**Oefening 6: de Raspberry Pi van binnen** (samen met mij). Met `ssh` werk je op de RPi alsof je ervoor zit. Kijk rond met `uptime` (hoe lang draait hij al?) en `df -h` (hoeveel plaats is er nog?).

**Spelregels met AI in de Terminal**

- **Begrijp eerst, voer dan uit.** Vraag altijd: “Wat doet dit commando precies?”
- **Kijken mag altijd** (`ls`, `cat`, `ping`, `curl`, `grep`). Voorzichtig met wat iets wist of verandert: `rm`, `sudo`, of `/settings` en `/update` op een controller van de SCHuur.
- **Twijfel?** Stuur mij het commando eerst.

### Mijn repo’s op GitHub

Al mijn projecten staan openbaar op [github.com/FidelDworp](https://github.com/FidelDworp). Elk project is een **repo**: een online map met alle bestanden en de volledige geschiedenis. Je hebt geen account nodig om te lezen.

- **Bekijken:** elke repo opent met de **README**. Begin daar. Bij elke sketch staat een map `bin/` met de laatste versie, klaar om op een controller te zetten.
- **Downloaden:** één bestand met *Download raw file*; een hele repo met de groene knop *Code → Download ZIP*; of altijd de nieuwste versie met `git clone` en `git pull` (zie oefening 5).
- **Zelf aanpassen:** werk in je eigen kopie, niet in mijn bestanden. Met een gratis GitHub-account klik je op **Fork** en krijg je een eigen kopie. Mijn repo blijft dan ongewijzigd.

### Software op een controller zetten

| Manier | Hoe | Wanneer |
| --- | --- | --- |
| A | Het `.bin`-bestand uit de map `bin/` van de repo downloaden en uploaden op `http://<controller>/update` | Gewone update; lukt in elke browser, ook op je gsm |
| B | Zelf compileren in de Arduino IDE (*Sketch → Export Compiled Binary*) en dat `.bin` uploaden op `/update` | Als je zelf iets aanpaste |
| C | Met de USB-kabel vanuit de Arduino IDE (*Upload*) | De allereerste keer, of als de controller niet meer opstart |

Voor de RPi gaat het anders: daar haalt een klein script de nieuwste versie van GitHub. Details: [DEPLOY](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/DEPLOY.md).

### Op je MacBook, Windows-pc, Chromebook of Android

| Toestel | Programmeren (Arduino IDE) | Terminal | Een `.bin` op een controller zetten |
| --- | --- | --- | --- |
| **MacBook** | Werkt volledig, net zoals bij mij | App *Terminal*; `ssh` en `git` ingebouwd | Via USB of `/update` |
| **Windows-pc** | Werkt volledig (soms eerst een USB-stuurprogramma, bv. CP210x) | *Terminal* of *PowerShell*; `git` via *Git for Windows* | Via USB of `/update` |
| **Chromebook** | De Arduino Cloud Editor kan compileren, maar niet uploaden naar een ESP32 | Pas na het aanzetten van de Linux-omgeving | Via `/update` (manier A) |
| **Android** | Niet | Een app zoals Termux | Via `/update` (manier A) |

**Kort:** programmeren doe je best op je MacBook. Een nieuwe versie op een controller zetten lukt op elk toestel met een browser.

### Hoe ik met Claude samenwerk

Ik werk elke dag met **Claude**, een AI van Anthropic. Ik gaf Claude schrijftoegang tot mijn GitHub en mijn Google Drive. Daardoor heb ik als het ware een heel team van specialisten: ik ben de architect en de manager, Claude zoekt uit, programmeert en schrijft de documentatie.

Zo gaat een wijziging aan een controller:

1. **Ik vertel wat ik wil**, in gewoon Nederlands, vaak gewoon op mijn gsm.
2. **Claude leest de repo** en het overdrachtsdocument, en stelt eerst een kort plan voor. Onze vaste afspraak: nooit een sketch of script zonder mijn akkoord (“GO”).
3. **Na mijn GO past Claude de sketch aan**: één stap per versie, met het versienummer en een lijst van de wijzigingen bovenaan.
4. **Claude compileert de sketch zelf**, in de cloud, met exact dezelfde library-versies als mijn Arduino IDE. Het `.bin`-bestand komt in de map `bin/` van de repo.
5. **Ik krijg de commando’s voor de Terminal** en zet de nieuwe versie zo rechtstreeks op de controller. Ik hoef de sketch zelfs niet meer te openen in de Arduino IDE.
6. **Ik test in het echt**: de controller draait 48 uur, en in de Google Sheet kijk ik of het geheugen stabiel blijft en of hij niet herstart.
7. **Claude houdt alles bij**: de README’s, de overdrachtsdocumenten en de structuur van mijn repo’s. Ook dit document, en de kopie ervan in de repo.

Zo zien die Terminal-commando’s eruit, hier voor het testbord van de Eetplaats:

```bash
curl -L -o ~/Downloads/room.bin https://raw.githubusercontent.com/FidelDworp/ESP32C6_ROOMS/main/bin/ESP32_C6_ROOM_v3.25.ino.bin
curl -H "Expect:" --max-time 300 -F "update=@$HOME/Downloads/room.bin" http://192.168.0.80/update
```

Het eerste commando haalt het `.bin`-bestand van GitHub naar je map Downloads. Het tweede stuurt het naar de pagina `/update` van de controller, die zichzelf dan bijwerkt en herstart. `-H "Expect:"` is nodig: zonder dat brak de upload af bij zwakke wifi.

**Waarom al die overdrachtsdocumenten?** Elk nieuw gesprek met Claude begint zonder geheugen van het vorige. Het overdrachtsdocument van een repo vertelt de nieuwe Claude in een paar minuten waar we staan, wat de afspraken zijn en wat nog openstaat. Daarom zijn mijn documenten zo opgebouwd, en daarom helpen ze ook jou.

**Wat ik zelf blijf doen:** beslissen wat er gebeurt (de GO), aansluiten en meten, en testen in het echt. Claude ziet mijn kasten niet: wat er echt hangt en hoe het zich gedraagt, moet ik vertellen.

**En Gemini?** Dat weet ik eerlijk gezegd niet: ik werk zelf niet zo met Gemini. Probeer het zelf. Geef Gemini het overdrachtsdocument van een repo en vraag een kleine wijziging. Zoek ook uit of Gemini rechtstreeks in je GitHub kan schrijven en een `.bin` voor je kan maken. De werkwijze zelf werkt met elke AI: eerst een plan, dan jouw akkoord, kleine stappen, en altijd testen.

### Werken met de Google Sheets

De Sheets zijn het geheugen van het huis: daar zie je hoe warm, vochtig of benauwd het waar was, en of een controller ergens herstart is. Je hoeft er niets voor te installeren, een browser volstaat. Ik deel ze graag met je.

**Kijken en zoeken**

1. Open “R-ROOMS Log” en ga naar het tabblad “Data”. De nieuwste rijen staan onderaan.
2. Kies in cel C1 een kamer, en kijk dan naar het tabblad “CO2-Vent”: de grafiek toont nu alleen die kamer.
3. Zoek een moment terug dat je je herinnert, bv. een feest met veel volk: je ziet de CO2 stijgen en de ventilatie harder draaien.
4. Kijk naar de kolom met de uptime: zakt die plots naar nul, dan is de controller herstart.

**Zelf een grafiek maken**

Maak een nieuw tabblad, zet in A1 een `=QUERY(...)`-formule zoals hierboven (bij “De logboeken in Google Sheets”), en kies Invoegen → Diagram. Probeer eens de temperatuur van twee kamers naast elkaar.

**Het script bekijken en veranderen, met hulp van AI**

Achter elke Sheet zit een klein programma, het **Apps Script**. Je vindt het via **Extensies → Apps Script**. Het is geschreven in JavaScript en ziet eruit als een Arduino-sketch: functies met een naam, en tussen `{ }` wat ze doen.

1. **Werk altijd eerst in een kopie.** Kies Bestand → Kopie maken. Het script gaat mee. Je kopie krijgt geen nieuwe gegevens van het Dashboard, maar alle oude rijen staan erin, en je kunt niets stukmaken.
2. **Vraag de AI om uitleg.** Kopieer het script naar Gemini en vraag: “Leg in eenvoudig Nederlands uit wat dit script doet.” Daarna bv.: “Ik wil een extra waarschuwingsmail als het in een kamer warmer wordt dan 26 °C. Wat moet ik veranderen?”
3. **Pas het aan in je kopie** en test het daar. Werkt het, toon het mij, dan zetten we het samen in de echte Sheet.
4. **Eén gouden regel voor de echte Sheet:** na een wijziging kies je Implementeren → Implementaties beheren → potlood → **Nieuwe versie**. Nooit “Nieuwe implementatie”: dan krijgt het script een nieuw webadres, en het Dashboard stuurt zijn gegevens nog naar het oude.

Geef de AI altijd mee waar het over gaat, bv. het stuk “Google Sheet en Apps Script” uit [TECHNIEK](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/TECHNIEK.md). Dan weet ze welke kolom wat is, en verzint ze minder.

### Hulp van AI: Gemini

Je mag elke AI gebruiken om sketches te begrijpen of aan te passen. Wat telt, is dat je de AI genoeg uitleg geeft.

- **Geef context.** Zeg welk bordje je hebt (ESP32-C6-DevKitM-1 op het Zarlar shield) en plak het adres van de repo, en vooral het **overdrachtsdocument** van die controller (`docs/<NAAM>_OVERDRACHT.md`, bv. `docs/ROOMS_OVERDRACHT.md`). Daarin staat kort hoe het in elkaar zit en wat nog openstaat.
- **Vraag eerst uitleg, dan code.** Laat Gemini uitleggen wat een stuk code doet voor je het uploadt.
- **Kleine stappen.** Vraag één ding per keer, test het, en ga dan verder.
- **Ik werk zelf met Claude.** Daarom zijn al mijn documenten zo opgebouwd dat een AI ze snel begrijpt. Dat werkt voor Gemini even goed.
- **Een AI kan zich vergissen.** Test altijd eerst op je eigen bordje, en werk nooit aan 230 V op basis van wat een AI zegt.

### Veiligheid: de gouden regels

- **Een pin van de ESP32 krijgt nooit meer dan 3,3 V.** Een sensor op 5 V kan het bordje kapotmaken. Twijfel je, meet eerst met de multimeter.
- **Dubbelcheck plus en min** voor je een voeding aansluit.
- **Werk alleen met lage spanning** (5, 10, 12 of 24 V). Aan 230 V komen we niet: dat blijft binnen gekeurde toestellen of is voor een elektricien.
- **In de SCHuur is groen-geel de min**, niet de aarding (zie Onder de motorkap). Maak zo’n draad nooit los.
- **Experimenteer niet op de controllers van de SCHuur.** Gebruik je eigen bordje. Wil je iets op een echte controller proberen, dan doen we het samen.
- **Spreek een IP-adres af** voor je eigen bordjes (bv. tussen .85 en .99), zodat ze de SCHuur niet in de weg zitten.

### Zelf iets ontwerpen

Wil je later zelf iets maken, zoals een kapje of een eigen print? Zo zou ik beginnen:

1. **Een kapje in 3D.** Begin met iets eenvoudigs, bv. een doosje voor een sensor. In **OpenSCAD** beschrijf je de vorm met getallen. Vraag Gemini om de code en pas de maten zelf aan. Laat het printen bij een 3D-printer in de buurt.
2. **Eerst op een breadboard.** Steek de schakeling eerst los in elkaar met draadjes. Pas als die werkt, teken je er een print van.
3. **Een print tekenen in EasyEDA.** Eerst het schema, dan de print. Kies de onderdelen uit de catalogus van LCSC, dan weet de fabriek meteen wat ze moet solderen.
4. **Laten maken.** Upload de bestanden naar de fabriek en kies of ze de SMD-onderdelen voor je solderen. Na een week of twee heb je de prints in de bus.
5. **Laat het nakijken.** Toon je schema aan mij of aan een AI voor je bestelt. Een fout op de print kost een nieuwe bestelling.

Als je wilt, neem ik je een keer mee door het hele proces, van schema tot print in de bus.

### Woordenlijst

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
- [ ] **B&B afwerken:** weerstand voor de ledstrip onder de mat, de 5 V nameten onder last, beslissen over de douche en het leeslampje in de mansarde.
- [ ] **Buitenlicht ACCESS3 herstellen** (N2 en E1), samen, met de ladder.
- [ ] **ACCESS1 plaatsen** en de Photon R8-ACCESS uitzetten; **ACCESS2 bouwen**.
- [ ] **De andere kamers ombouwen** van Photon naar ESP32-C6: Badkamer, Inkom, Keuken, Wasplaats, Zitplaats en Eetplaats.
- [ ] **HVAC in gebruik nemen**, zodat de Photon S-HVAC kan verdwijnen.
- [ ] **Smart Energy op echte metingen** zetten zodra de digitale meter er is.
- [ ] **Noodkaarten per kast**, reserveonderdelen en een lijst van de accounts (zonder wachtwoorden), zoals in het [overnameplan](https://github.com/FidelDworp/Zarlardinge-Home-Automation/blob/main/docs/OVERNAME_PLAN.md).
- [ ] **Plattegrond van het huis** toevoegen, met alle kasten, de drie voedingskasten, de DC-zekeringkast in de badkamer en de hoofdschakelaar aan de keldertrap.
- [ ] **Groen-geel als min (AREI) bespreken:** samen bekijken wat haalbaar is, bijvoorbeeld de delen rond de DC-zekeringkast in de badkamer vervangen.
- [ ] **Toegang tot de IZIMI-kluis regelen** voor Maarten en mama.
- [ ] **De schuifjes met reserveonderdelen** in de werkplaats samen overlopen.
- [ ] **De 12V-voeding nakijken:** 13 A (sticker op de kast) of 16,7 A / 200 W (ZLVS-tekening)?
- [ ] **Doorsnede van de dikke kabels nakijken:** 5G6 of 12G2,5, en hoeveel aders samen (6 of ongeveer 30 mm²)?
- [ ] **Zekeringen in ampère:** op de tekening staan draaddiktes (0,5 en 0,75 mm²). Per zekering de waarde in A opzoeken en in het doc zetten.
- [ ] **Spanningsval op de 5V-tak meten:** hoeveel stroom trekt die echt? Bij 20 A en 19 m zakt de spanning al ongeveer 0,45 V (9 %).
- [ ] **Zijn de metalen kasten van de voedingen in de kelder geaard?**
- [ ] **Type en merk van de drie voedingen noteren**, en nakijken of ze een veilige scheiding hebben (SELV).
- [ ] **Samen beslissen** of we bij elke kast een rij schakelaartjes zetten (een printje met gaten, een schakelaar over OUT en GND per PowerPixel), en of de kamers die nu nog op een Photon draaien gewone muurschakelaars krijgen, zoals in de B&B.
- [ ] **Stroombegrenzing van de voedingen nakijken** (vooral de 5V van 70 A): blijft die onder wat de samengevoegde aders van 6 mm² aankunnen? Op de dikke kabels zit geen aparte zekering.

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
| De B&B in detail, met schema en foto’s | [BANDB](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/BANDB.md) |
| Wat er in elke kamer zit | [ROOM\_STANDAARD](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/ROOM_STANDAARD.md) |
| Een kapotte controller vervangen | [CONTROLLER\_VERVANGEN](https://github.com/FidelDworp/ESP32C6_ROOMS/blob/main/docs/CONTROLLER_VERVANGEN.md) |
| Verwarming en ventilatie | [ESP32C6\_HVAC](https://github.com/FidelDworp/ESP32C6_HVAC) |
| Zonneboiler | [ESP32C6\_ECO-boiler](https://github.com/FidelDworp/ESP32C6_ECO-boiler) |
| Energie en Tesla, ook de P1-meter | [ESP32C6\_Smart-Energy](https://github.com/FidelDworp/ESP32C6_Smart-Energy) |
| Buitenverlichting | [ESP32C6\_ACCESS](https://github.com/FidelDworp/ESP32C6_ACCESS) |
| Jouw eigen ventilatie in de WONing | [HVAC\_WONING](https://github.com/FidelDworp/HVAC_WONING) |
