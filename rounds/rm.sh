#!/bin/bash
N=$1; K=sb_publishable_WWMM9pbZfP4hJosLJlTobg_lWFGoJ3X
L=$(cd /home/claude/sn/rounds/pub$N && ls | sed "s#^#\"r$N/#; s#\$#\"#" | paste -sd,)
curl -s -X DELETE "https://oykcsmextclpdnugixqz.supabase.co/storage/v1/object/sn-deploy-530bed35a65b9f45" -H "apikey: $K" -H "Content-Type: application/json" -d "{\"prefixes\":[$L]}" | grep -o '"name":"[^"]*"' | wc -l
