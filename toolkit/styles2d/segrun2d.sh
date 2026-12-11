#!/bin/bash
# 사용: segrun2d.sh <page.html> <총프레임> <출력폴더> <작업자번호> <작업자수>   (120프레임 조각, 있는 조각은 건너뜀)
D=$(dirname "$(readlink -f "$0")"); PAGE=$1; N=$2; OUT=$3; STEP=120; w=$4; W=$5; i=0; mkdir -p $OUT
for ((a=0; a<N; a+=STEP)); do
  if (( i % W == w )); then b=$((a+STEP)); ((b>N)) && b=$N; f=$OUT/s$(printf %05d $a).mp4
    [ -f $f ] || { python3 $D/render2d.py $PAGE frames $a $b $f.tmp.mp4 > /dev/null 2>&1 && mv $f.tmp.mp4 $f; }
  fi; i=$((i+1)); done
