#!/bin/bash
# uso: stage.sh N -> /home/claude/sn/stage_rN: publicado + arreglos persistentes + blog (datos del stage) + enlaces + patch_live + sw
set -e
N=$1; ST=/home/claude/sn/stage_r$N; D=$ST/_s/supportnear.com
rm -rf $ST; mkdir -p $ST/_s; cp -r /home/claude/sn/pub/_s/supportnear.com $ST/_s/
[ -f /home/claude/sn/rounds/r$N.py ] && python3 /home/claude/sn/rounds/r$N.py $D
python3 /home/claude/sn/rounds/persist.py $D
cd /home/claude/sn/src/qa_r18/live_fix && python3 patch_live.py $ST | grep -E "files changed"
cd /home/claude/sn/blog && SN_ROOT=$D python3 parse_live.py
SN_OUT=$D python3 build.py | tail -1
SN_SRC=$D SN_OUT=$D python3 link_pages.py
cd /home/claude/sn/src/qa_r18/live_fix && python3 patch_live.py $ST | grep "files changed"
python3 /home/claude/sn/rounds/persist.py $D
python3 patch_live.py $ST | grep "files changed"
python3 /home/claude/sn/src/tools/finish_sw.py $D
python3 /home/claude/sn/rounds/lastmod.py $D
