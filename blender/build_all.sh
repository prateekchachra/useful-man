#!/bin/zsh
# Build people, three at a time. Usage: build_all.sh [preview] ids...
D="${0:A:h}"; export PV=""; [[ "$1" == preview ]] && { export PV=preview; shift; }
print -l ${@:-bulgai saran daud qutuqu jebe jochi chagatai khan tolui chagaan oldkhan guard boy temujin tatatunga captive captiveb mother jinman sentry scholar archer father kereit} | xargs -P 3 -n 1 "$D/build_one.sh"
