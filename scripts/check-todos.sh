#!/usr/bin/env sh
set -eu

echo "Remaining TODOs:"
grep -RIn --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git 'TODO' src public scripts 2>/dev/null || true

echo "Project placeholder screenshot check:"
for slug in forexcompanion bus-tracking lead-craft-ai careerbridge paw-favortees; do
  if [ ! -f "public/images/$slug.png" ]; then
    echo "Missing screenshot: public/images/$slug.png"
  fi
done

found_disallowed=false
for phrase in '(Basic)' 'Project details are based on' 'Course status is shown' 'The research desk is taking shape' 'Seeking a System Administrator'; do
  if grep -RInF --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git "$phrase" src 2>/dev/null; then
    found_disallowed=true
  fi
done

if [ "$found_disallowed" = true ]; then
  exit 1
fi
