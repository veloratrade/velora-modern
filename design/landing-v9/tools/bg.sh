#!/bin/sh
# bg.sh <logfile> <cmd...> : run detached
log=$1; shift
setsid nohup "$@" > "$log" 2>&1 < /dev/null &
