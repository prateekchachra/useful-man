#!/bin/zsh
cd "${0:A:h}/.."; L=blender/cache/$1.log
if blender --background --python-exit-code 1 --python blender/people.py -- $1 $PV > $L 2>&1; then echo "$1 ok $(grep exported $L)"; else echo "$1 FAILED"; grep -E 'Error|line [0-9]' $L | tail -4; fi
