#!/bin/zsh
# Everyone, then the props that are cut down from two of them, then the cities, the things for the last ten battles, and the horse's gaits.
D="${0:A:h}"; "$D/build_all.sh" preview; cd "$D/.."
for s in props city more; do blender --background --python-exit-code 1 --python blender/$s.py > blender/cache/$s.log 2>&1 && echo $s ok || tail -4 blender/cache/$s.log; done
node tools/pack.mjs   # art/ (full quality, stays on this computer) -> public/ (what the site serves)
