#!/bin/sh
for p in $(pgrep -f "^next-server"); do kill $p; done
for p in $(pgrep -f "next start -p 3000"); do kill $p; done
sleep 1
cd /workspace/work/vl/velora-modern/apps/web
setsid nohup sh -c 'npx next build --webpack > /tmp/build.log 2>&1 && npx next start -p 3000 > /tmp/start.log 2>&1' > /dev/null 2>&1 < /dev/null &
