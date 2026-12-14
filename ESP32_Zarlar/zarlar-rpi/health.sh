#!/bin/bash
# ─────────────────────────────────────────────────────
# Zarlar health.sh v1 (14 dec 2026) — gezondheid van RPi en controllers
# Gebruik op de RPi:   bash ~/repo/ESP32_Zarlar/zarlar-rpi/health.sh
#   vanaf de Mac:      ssh fidel@192.168.0.50 'bash ~/repo/ESP32_Zarlar/zarlar-rpi/health.sh'
# Leest enkel: wijzigt of installeert niets.
# Controllers via /api/status van het portaal (elke controller /json, time-out 2 s).
# Velden per controller: uptime a/uptime, RSSI ac/rssi, laagste heap af (KB); "-" = niet in die /json.
# ─────────────────────────────────────────────────────

echo "== RPi =="
uptime -p
vcgencmd measure_temp
df -h / | awk 'NR==2{print "Schijf: "$5" vol"}'
free -m | awk 'NR==2{print "RAM beschikbaar: "$7" MB"}'
echo "Portaal: $(systemctl is-active zarlar)"
docker ps --format '{{.Names}}: {{.Status}}'

echo "== Controllers =="
curl -s -m 15 http://192.168.0.50:3000/api/status | python3 -c '
import sys,json
try:
    d=json.load(sys.stdin)
except Exception:
    print("Portaal antwoordt niet op /api/status"); sys.exit(1)
for n in sorted(d):
    c=d[n]
    if not c.get("online"):
        print("%-8s %-14s OFFLINE" % (n,c["ip"])); continue
    up=c.get("a",c.get("uptime"))
    up=("%.1f u" % (up/3600)) if isinstance(up,(int,float)) else str(up or "-")
    ver=c.get("ver") or c.get("version") or "-"
    rssi=c.get("ac",c.get("rssi","-"))
    heap=c.get("af","-")
    print("%-8s %-14s online  ver %-8s up %-9s rssi %-5s heapmin %s" % (n,c["ip"],ver,up,rssi,heap))
'
