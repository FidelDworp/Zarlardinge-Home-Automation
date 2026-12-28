# Mijn eigen ontwerpen: printen, shields en sensorboxen

*Van papa (Filip, FiDel). Dit is het volledige verhaal van mijn eigen ontwerpen, met hun geschiedenis, schema's en prints. Het hoort bij [SCHuur: hoe ze slim werkt](https://claude.ai/artifact/N2LbdR1Zkx2U8VWciCiRHu) (kopie: [UITLEG_VOOR_MAARTEN.md](UITLEG_VOOR_MAARTEN.md)). Wat je voor het dagelijkse gebruik van de SCHuur nodig hebt (de stekkers RoomSense en Option, het shield, de bussen en de RoomSense-box) staat ook daar. Hier vind je daarnaast hoe alles gegroeid is, de optionele printen, hoe een print ontworpen en gemaakt wordt, en de lijst van al mijn ontwerpen.*

> **Work in progress.** Ik vul dit aan als er iets bijkomt. Wil je samen een print ontwerpen of bestellen, dan doe ik dat graag met je.

Naast de PowerPixel heb ik nog meer zelf ontworpen: de vaste stekkers **RoomSense** en **Option**, het **shield** waar elke controller op zit, en de **RoomSense-box** aan het plafond. Ze dragen allemaal mijn merknaam **iTroniX**. Je hoeft ze niet te begrijpen om het huis te gebruiken, maar ze verklaren waarom alles zo eenvoudig in te pluggen is.

**Waarom eindigen mijn namen op een X?** PhotoniX, SparkBoX, PIReX, RoomSenseboX: de X komt van mijn bedrijf **iTroniX C.V.**, met de X als kenmerk. Het was de bedoeling om al die ontwerpen onder die naam in mijn online winkel te verkopen.

![iTroniX Logo 2014](fotos/album/itronix_logo_2014.jpg)

*Het logo van iTroniX uit 2014. Je vindt het terug op de kapjes van mijn shields.*

## RoomSense en Option: twee vaste stekkers per kamer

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

## Het shield: van PhotoniX naar het Zarlar shield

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

### De laatste versie: ESP32-C6 Zarlar shield v2.0

De laatste versie is **v2.0 van maart 2026**, nog getekend in Eagle (de versie van Autodesk). Hierop zie je alles van hierboven terug:

- de ESP32-C6-devkit in het midden;
- de RJ45-bussen RoomSense en Optional rechts;
- de aansluitingen voor de pixel-line, de T-BUS (DS18B20), I2C, de seriële poort (UART) en een strook met extra pinnen (SPI) links;
- onderaan de voeding: 5 V op de schroefklem, beveiligd met een zelfherstellende zekering (PTC) van 500 mA. Ernaast is plaats voorzien voor een kleine omvormer van 6–23 V naar 5 V. Zonder die omvormer mag er enkel 5 V op de klem. Met omvormer moet eerst het baantje “CUT if regulator” doorgesneden worden, anders komt de volle spanning op de ESP32.

![Het schema van het ESP32-C6 Zarlar shield v2.0](fotos/shield_v2_schema.png)

*Het schema: welke pin met welke pin verbonden is. Rechtsboven de twee RJ45-bussen met hun 8 pinnen, rechtsonder de ESP32-C6.*

![De print van het ESP32-C6 Zarlar shield v2.0](fotos/shield_v2_print.png)

*De print: waar elk onderdeel echt ligt en hoe de koperbanen lopen. Rood is koper aan de bovenkant, blauw aan de onderkant.*

**Hoe schema en print samenhangen.** In een programma om prints te ontwerpen, zoals Eagle of EasyEDA, teken je twee dingen die aan elkaar vastzitten:

1. **Het schema** (in Eagle een `.sch`-bestand) zegt *wat met wat verbonden is*. Elk onderdeel is een symbool, zonder echte maten. Elke verbinding heet een **net** en krijgt een naam, zoals GND, 3V3 of MOV1.
2. **De print** (het board, een `.brd`-bestand) zegt *waar alles ligt*. Elk onderdeel heeft hier zijn echte afmetingen en pootjes (de footprint), en de verbindingen zijn koperbanen.

Het programma houdt die twee altijd gelijk. Zet je in het schema een onderdeel of een verbinding bij, dan verschijnt die ook op de print. Daar staat die eerst als een dun recht lijntje, dat toont wat nog verbonden moet worden. Die lijntjes werk je om tot echte koperbanen: met de hand of met een automatische router. Dan laat je het programma alles nakijken: het schema op vergeten verbindingen (ERC), de print op kortsluitingen en te smalle banen of afstanden (DRC).

Op deze print zie je nog meer. De grote blauwe vlakte is een **massavlak**: koper aan de onderkant, aan GND. De groene rondjes zijn gaten voor pinnen, de kleine zijn **via’s**: doorverbindingen tussen boven- en onderkant. Is alles in orde, dan maak je uit de print de **Gerber-bestanden**. Die stuur je naar de fabriek.

### Verschillen tussen shield v1.0 en v2.0

![Shield v2.0 (groen) en v1.0 (blauw)](fotos/album/shield_v2_en_v1_naast_elkaar.jpg)

*Links v2.0 (groen), rechts v1.0 (blauw), zonder stekkers. Op deze v1.0 is C7 losgekomen.*

| | v1.0 (blauw) | v2.0 (groen, maart 2026) |
| --- | --- | --- |
| Onderdelen | Kaal geleverd. Vijf stuks zelf met de hand gesoldeerd | In de fabriek (JLCPCB) gesoldeerd |
| Option 1 | "Extra", niet verbonden: brugje naar 5 V nodig voor 5V-sensoren | Vast op 5 V (VCC_5V) |
| I2C-stekker | 4 pinnen: SCL, SDA, GND, 3V3 | 5 pinnen: ook 5 V |
| Strook links | EXTRA | Zelfde pinnen, met SPI-namen erbij |
| Op de foto niet gemonteerd | R4 (499 Ω, TX van de UART-stekker), C6 (0,1 µF), led met weerstand | Alles gemonteerd |

**Gelijk op beide:** de pinnen van de ESP32 (dus dezelfde sketch), RoomSense 8 op 3,3 V, de pull-ups van 4,7 kΩ op T-Bus en I2C, twee zelfherstellende zekeringen van 500 mA (één in de 5 V, één in de 3,3 V naar de stekkers) en de lege plaats voor een omvormer met het baantje "CUT if regulator".

**TVS-diode (P6KE6.8CA):** op beide versies in de lege omvormerplaats, tussen min en plus: de twee gaatjes aan de kant van de schroefklem (IN − en +) of de twee rechtse (GND en 5V). Dat is hetzelfde zolang "CUT if regulator" niet doorgesneden is, en telkens vóór de zelfherstellende zekering. Niet tussen de twee plus-gaatjes: die zijn met elkaar verbonden.

**C7 (0,1 µF)** filtert Option 3 (LDR2, IO2) naar GND. Ontbreekt hij, dan werkt het shield gewoon; het signaal op Option 3 kan wat meer ruis hebben. C6 doet hetzelfde voor RoomSense 5 (IO7), C1 voor RoomSense 6 (IO1).

![Shields voor ACCESS1 en de keuken](fotos/album/shields_access1_en_keuken_klaar.jpg)

*Klaar om te programmeren (28 december 2026): links ACCESS1 op v1.0, met het rode brugje van VCC_5V naar Option 1. Rechts de keuken op v2.0. De zwarte diode naast de schroefklem is de TVS-diode. Voor het programmeren dient alleen de poort "UART" (op de onderkant heet die "COM"). De poort met het rode kruis wordt niet gebruikt.*

### Drie bussen op het shield: T-Bus, PiXel-bus en I2C

Een **bus** is één draad (of een paar draden) waar je meerdere toestellen tegelijk aan hangt. De controller spreekt elk toestel aan met zijn eigen adres of plaats in de rij. Zo heb je veel sensoren of lampen met weinig pinnen. Op het shield zitten drie bussen, elk met de juiste weerstand erbij, zodat je er gewoon een toestel op kan steken.

| Bus | Pin van de ESP32-C6 | Draden | Weerstand op het shield | Waarvoor |
| --- | --- | --- | --- | --- |
| **T-Bus** (1-Wire) | GPIO3 | 3V3, GND, data | **4,7 kΩ pull-up** (R3) naar 3,3 V | Temperatuursensoren DS18B20. Ook op pin 1 van de RoomSense-stekker. |
| **PiXel-bus** | GPIO4 | 5V, 5V, data, GND | **33 Ω in serie** (R5) in de datadraad | PowerPixels, gewone ledstrips (WS2811/WS2812, NeoPixels). Ook op pin 6 van de Option-stekker. |
| **I2C** | SDA = GPIO13, SCL = GPIO11 | 5V, 3V3, GND, SDA, SCL | **twee keer 4,7 kΩ pull-up** (R1, R2) naar 3,3 V | Mijn lichtsensor TSL2561 en mijn nieuwe CO2-sensor SCD41, OLED-schermpjes, I/O-uitbreiding (MCP23017) en veel andere modules. |

![Het schema van de drie bussen op het shield v2.0](fotos/shield_v2_bussen.png)

*Uit het schema van het shield v2.0: bovenaan de PiXel-lijn met R5 (33 Ω) in de datadraad, onderaan de DS18B20-stekker met R3 (4,7 kΩ) en de I2C-stekker met R1 en R2 (4,7 kΩ), alle drie naar 3,3 V.*

**De T-Bus (1-Wire).** Eén datadraad voor een hele reeks DS18B20-temperatuursensoren. Elke DS18B20 heeft een eigen, vast serienummer van 64 bits, dat de controller als adres gebruikt (de scanner in stap 5 van het [leertraject](https://github.com/FidelDworp/ESP32C6_Experiments/blob/main/docs/LEERTRAJECT_MAARTEN.md) zoekt die nummers op). De draad wordt nooit hoog gestuurd: de sensoren trekken hem alleen naar de massa. De **pull-up van 4,7 kΩ** trekt hem in rust naar 3,3 V. Zonder die weerstand werkt de bus niet.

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

## De RoomSense-box aan het plafond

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

## Twee optionele printen op de Option-kabel

De RoomSenseboX hangt aan de **RoomSense-kabel**. Aan de tweede UTP-kabel, de **Option-kabel**, kan je een van deze twee printen hangen. Ze zijn niet nodig, maar maken het aansluiten van extra sensoren en toestellen veel makkelijker.

### De ConnectiX: een UTP-kabel makkelijk aansluiten

Aan het andere eind van zo’n UTP-kabel zit een sensor of een toestel, en die hebben geen RJ45-stekker. Daarvoor ontwierp ik in 2018 de **ConnectiX** (“Connecting data cables with PCBs easier...”). Het is een print van ongeveer 10 op 8,5 cm met vier RJ45-bussen. Elke bus is pin voor pin (1 tot 8) doorverbonden met een Molex-stekkertje en met acht schroefklemmen. Er zitten geen onderdelen op, alleen koperbanen.

Zo steek je de kabel van de controller in de bus, en schroef je de draadjes van een sensor, een schakelaar of een lamp vast in de klemmen. Je hoeft geen RJ45-stekker te krimpen en niets te solderen. Wil je iets anders aansluiten, dan draai je gewoon de klemmen los.

![Het schema van de ConnectiX](fotos/connectix_schema.png)

*Het schema: vier keer hetzelfde. Links de acht schroefklemmen, in het midden de RJ45-bus (X5, X10, X15, X20), rechts de Molex. Pin 1 gaat naar klem 1 en Molex 1, enzovoort.*

![De print van de ConnectiX v1.0](fotos/connectix_print.png)

*De print (99 × 85 mm): in elke hoek een RJ45-bus met daarboven of daaronder de Molex en vier dubbele schroefklemmen. De rode banen liggen bovenop de print, de blauwe aan de onderkant.*

![Pinbezetting van de ConnectiX voor RoomSense en Option](fotos/connectix_pinout.png)

*Welke draad waar komt: bovenaan de RoomSense-bus (rood), onderaan de Option-bus (paars). Elke pin van de RJ45-bus gaat naar zijn eigen schroefklem, 1 tot 8. De namen ernaast (D3, A2, …) zijn nog die van de pinnen op de Photon; de volgorde is dezelfde als op het Zarlar shield: pin 7 is altijd GND, pin 8 is 3,3 V, en bij Option is pin 1 5 V en pin 6 de PiXel-lijn.*

### De OptioniX: de ronde variant onder een kapje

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

## Van tekenprogramma naar print uit China

Mijn eerste prints, zoals de oude PowerPixel v4.0 (2018), de RoomSenseboX v3.0 en het Zarlar shield, tekende ik in **Eagle**. Enkele jaren geleden kocht Autodesk (van AutoCAD) Eagle over. Ik probeerde die versie, maar wat gratis was, werd betalend, en de gratis versie kon te weinig. **EasyEDA** stond me meer aan, en de overstap vanuit Eagle was niet moeilijk. De nieuwste print, de PowerPixel-TRIO, is in EasyEDA getekend.

![Mijn eerste PCB ontwerp pakket waarmee ik alle MackX ontwerpen maakte](fotos/album/mijn_eerste_pcb_ontwerp_pakket_waarmee_ik_alle_mackx_ontwerpen_maakte.jpg)

*Mijn eerste programma om prints te ontwerpen. Daarmee maakte ik al mijn MackX-ontwerpen.*

EasyEDA werkt in de browser en is rechtstreeks verbonden met de leveranciers in China: de onderdelen kies je uit de catalogus van LCSC, en de fabriek JLCPCB in Shenzhen maakt de prints. Shenzhen is mijn favoriete Chinese stad: in augustus waren we er nog met onze groep van de Autonomous Masterclass. Als ik dat vraag, soldeert ze er ook de kleine SMD-onderdelen op. Dat is veel directer en eenvoudiger dan vroeger.

## Al mijn ontwerpen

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
