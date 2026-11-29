#!/bin/bash
# uso: up.sh N  -> sube rounds/pubN/* a sn-deploy/rN/ y comprueba sha256
N=$1; K=sb_publishable_WWMM9pbZfP4hJosLJlTobg_lWFGoJ3X; B=https://oykcsmextclpdnugixqz.supabase.co/storage/v1/object
cd /home/claude/sn/rounds/pub$N
for f in *; do
  curl -s -X POST "$B/sn-deploy-530bed35a65b9f45/r$N/$f" -H "apikey: $K" -H "Content-Type: application/octet-stream" -H "x-upsert: true" --data-binary @$f -o /dev/null -w "$f %{http_code} "
  a=$(curl -s "$B/public/sn-deploy-530bed35a65b9f45/r$N/$f" | sha256sum | cut -c1-16); b=$(sha256sum $f | cut -c1-16); [ "$a" = "$b" ] && echo ok || echo MAL
done
