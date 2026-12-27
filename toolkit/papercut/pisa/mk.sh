#!/bin/bash
cd /home/claude/pisa
for S in "$@"; do
 manim render -t --format=mov --disable_caching --media_dir m -v WARNING --fps 30 -r 780,860 scenes.py $S >/dev/null 2>log_$S.txt || { echo FAIL $S; tail -5 log_$S.txt; continue; }
 f=$(find m -name "$S.mov" | head -1); rm -rf cf_$S; mkdir cf_$S
 ffmpeg -v error -i $f -pix_fmt rgba cf_$S/%05d.png; echo $S $(ls cf_$S | wc -l)
done
