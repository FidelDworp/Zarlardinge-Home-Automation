# RPi Zarlar — heropbouwen (plan B)

*Inventaris opgemeten op 12/12/2026. Bedoeld om Filip (met Claude) snel te gidsen als de Pi ooit opnieuw opgebouwd moet worden. Geen geheimen in dit document.*

**Eerste keuze blijft een kloon van het SD-kaartje** (SD Card Copier op de Pi, 16/10/2026 gelukt: 16 → 32 GB). Die bevat alles, ook de bestanden die niet op GitHub staan. Dit document is voor als er geen bruikbare kloon is.

## 1. Wat er draait

| Onderdeel | Toestand 12/12/2026 |
|---|---|
| Hardware | Raspberry Pi 3B+ (905 MB RAM), SD 14 GB, 70 % vol |
| Systeem | Raspberry Pi OS **met bureaublad**, Debian 13 trixie 64-bit; hostnaam `raspberrypi`, gebruiker `fidel` |
| Bureaublad op afstand | lightdm + labwc, **wayvnc** (VNC) |
| Netwerk | NetworkManager-profielen (Wi-Fi 2,4 en 5 GHz + "Wired connection 1"), vast IP **`192.168.0.50/24`**, gateway en DNS `192.168.0.1`. Geen netplan-bestanden, geen dhcpcd |
| Portaal | systemd **`zarlar.service`**: `/usr/bin/node /home/fidel/zarlar-dashboard/server.js`, `Restart=always`, `User=fidel`, `NODE_ENV=production` |
| Node | **v18.20.8** uit de NodeSource-bron (upgrade naar 22/24 = apart traject, AP22 in `docs/Zarlar_Portal_Plan.md`) |
| Apple Home | **Matterbridge in Docker**, `~/matterbridge/docker-compose.yml` (image `luligu/matterbridge:latest`, `network_mode: host`, `restart: always`), volumes `~/Matterbridge`, `~/.matterbridge`, `~/.mattercert`; plugin `matterbridge-zarlar` in `~/Matterbridge/`. Webpagina `http://192.168.0.50:8283` (met wachtwoord) |
| Tailscale | subnet router **`192.168.0.0/24`**, `--accept-dns=false` (CorpDNS uit), RouteAll uit, automatisch bijwerken aan, key expiry uit, Funnel uit. Machine `rpi-raspberrypi-zarlar`, `100.123.74.113` |
| Forwarding | `/etc/sysctl.d/`: `net.ipv4.ip_forward = 1`, `net.ipv6.conf.all.forwarding = 1` |
| Pakketbronnen | `debian.sources`, `raspi.sources`, `docker.sources`, `nodesource.list`, `tailscale.list` |
| Bijwerken | `~/repo` = kloon van deze repo, `~/update.sh` (zie `docs/DEPLOY.md`) |
| Cron | geen |

## 2. Wat niet op GitHub staat

| Bestand / map | Inhoud | Waar terughalen |
|---|---|---|
| `~/zarlar-dashboard/auth.json` | login van het portaal (voor Funnel) | inloggegevens van Filip; enkel nodig als Funnel ooit weer aangaat |
| `~/zarlar-dashboard/particle.json` | `{"token":"..."}`, chmod 600 | inloggegevens van Filip (of nieuw token in de Particle-console) |
| `~/zarlar-dashboard/settings.json`, `controller-configs.json` | instellingen van het portaal | SD-kloon; anders opnieuw instellen via het portaal |
| `hvac-info.json`, `room-info.json`, `epex-cache.json` | laatst gekende info / cache | maakt het portaal zelf opnieuw aan |
| `~/.matterbridge`, `~/.mattercert`, `~/Matterbridge` | **koppeling met Apple Home** + plugin-config | SD-kloon. Zonder: bridge opnieuw koppelen (QR op `:8283`), tegels opnieuw indelen; zie `docs/Zarlar_Portal_Plan.md` §16.7–16.8 (AppleKeyChain-fabric) |

## 3. Stappen (Claude gidst; telkens eerst inloggen en wachten op de prompt)

1. **Raspberry Pi Imager:** *Raspberry Pi OS (64-bit)* **met bureaublad**, kaartje van een gekend merk, verificatie aan. Instellingen: hostnaam `raspberrypi`, gebruiker `fidel` + wachtwoord, Wi-Fi van thuis + land BE, SSH aan.
2. **Inloggen** (`ssh-keygen -R 192.168.0.50`, daarna `ssh fidel@raspberrypi.local`) en **vast IP** met `nmcli` op het Wi-Fi-profiel: `ipv4.method manual ipv4.addresses 192.168.0.50/24 ipv4.gateway 192.168.0.1 ipv4.dns 192.168.0.1`. **Niet** `4-static-ip.sh` gebruiken (schrijft naar dhcpcd, werkt niet op trixie).
3. **Bijwerken:** `sudo apt update && sudo apt full-upgrade -y`.
4. **Forwarding:** `/etc/sysctl.d/99-tailscale.conf` met de twee regels hierboven, `sudo sysctl --system`.
5. **Tailscale:** installatiescript van tailscale.com, `sudo tailscale up --advertise-routes=192.168.0.0/24 --accept-dns=false`, `sudo tailscale set --auto-update`. Console: hernoemen naar `rpi-raspberrypi-zarlar`, route goedkeuren, Disable key expiry, oude machine verwijderen.
6. **VNC:** `sudo raspi-config` → Interface Options → VNC aan.
7. **Node 18** via NodeSource (zelfde major als nu, tenzij AP22 intussen gebeurd is), controle `node -v`.
8. **Docker** uit de officiële Docker-bron (`docker.sources`), met compose-plugin; `docker run hello-world`.
9. **Repo en portaal:** `git clone https://github.com/FidelDworp/Zarlardinge-Home-Automation.git ~/repo`; `~/zarlar-dashboard/` aanmaken, `server.js` en `public/` uit `~/repo/ESP32_Zarlar/zarlar-rpi/` kopiëren, `npm install express node-fetch@2` (of `package.json` uit de kloon), `particle.json` (en eventueel `auth.json`) terugzetten met chmod 600. `zarlar.service` aanmaken zoals in §1 (of het deel uit `3-setup-zarlar.sh`), `enable` + `start`. `cp ~/repo/ESP32_Zarlar/zarlar-rpi/update.sh ~ && chmod +x ~/update.sh`.
10. **Matterbridge:** `~/matterbridge/docker-compose.yml` (inhoud: §1), mappen `~/Matterbridge`, `~/.matterbridge`, `~/.mattercert` (uit de kloon, of leeg), `sudo docker compose up -d`. Plugin: `bash ~/update.sh` kopieert `matterbridge-zarlar` naar `~/Matterbridge/` en herstart. Nooit updaten via de "Update"-knop van Matterbridge (zie Portal Plan §16.8).
11. **Testen:** portaal `http://192.168.0.50:3000`, Matterbridge `http://192.168.0.50:8283`, tegels in Apple Home (anders: Keuken Geel Bolleke herstarten), Tailscale vanaf de gsm op 4G, `vcgencmd get_throttled`.
12. Daarna meteen een **nieuwe SD-kloon** maken.
