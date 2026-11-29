#!/bin/bash
# uso: stage.sh N   -> /home/claude/sn/stage_rN (copia de lo publicado + blog + enlaces + patch_live x2)
set -e
N=$1; ST=/home/claude/sn/stage_r$N; D=$ST/_s/supportnear.com
rm -rf $ST; mkdir -p $ST/_s; cp -r /home/claude/sn/pub/_s/supportnear.com $ST/_s/
cd /home/claude/sn/blog
SN_OUT=$D python3 build.py | tail -1
SN_SRC=$D SN_OUT=$D python3 link_pages.py
[ -f /home/claude/sn/rounds/r$N.py ] && python3 /home/claude/sn/rounds/r$N.py $D
cd /home/claude/sn/src/qa_r18/live_fix
python3 patch_live.py $ST | grep -E "files changed|r2[0-9]|r3[0-9]" 
python3 patch_live.py $ST | grep "files changed"
python3 /home/claude/sn/src/tools/finish_sw.py $D
