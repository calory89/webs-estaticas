#!/bin/bash
# R51: publicado + app nueva + aleman/italiano + arreglos. uso: stage_r51.sh <src> <pub/_s/supportnear.com> <salida>
set -e
S=$1; P=$2; ST=$3; D=$ST/_s/supportnear.com
rm -rf $ST; mkdir -p $ST/_s; cp -r $P $D
rm -f $D/a/app-d7e3f231e7.js
cp $S/a/*.js $D/a/; cp $S/index.html $S/sw.js $D/; for f in $S/l/*.json; do cp $f $D/l/; done
(cd $S/qa_r18/live_fix && python3 patch_live.py $ST | grep "files changed")
python3 $S/rounds/deit.py $D
python3 $S/rounds/r51.py $D
(cd $S/qa_r18/live_fix && python3 patch_live.py $ST | grep "files changed")
python3 $S/rounds/r51.py $D
(cd $S/qa_r18/live_fix && python3 patch_live.py $ST | grep "files changed")
python3 $S/tools/finish_sw.py $D
