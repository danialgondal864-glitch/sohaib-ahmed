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

PLACEHOLDER_IMAGES=false
if [ -f public/images/forexcompanion.png ] && [ "$(wc -c < public/images/forexcompanion.png)" -eq 7699 ]; then
  echo "PLACEHOLDER_IMAGES: public/images/forexcompanion.png is still a generated placeholder"
  PLACEHOLDER_IMAGES=true
fi
if [ -f public/images/bus-tracking.png ] && [ "$(wc -c < public/images/bus-tracking.png)" -eq 7681 ]; then
  echo "PLACEHOLDER_IMAGES: public/images/bus-tracking.png is still a generated placeholder"
  PLACEHOLDER_IMAGES=true
fi
if [ -f public/images/lead-craft-ai.png ] && [ "$(wc -c < public/images/lead-craft-ai.png)" -eq 7624 ]; then
  echo "PLACEHOLDER_IMAGES: public/images/lead-craft-ai.png is still a generated placeholder"
  PLACEHOLDER_IMAGES=true
fi
if [ -f public/images/careerbridge.png ] && [ "$(wc -c < public/images/careerbridge.png)" -eq 7593 ]; then
  echo "PLACEHOLDER_IMAGES: public/images/careerbridge.png is still a generated placeholder"
  PLACEHOLDER_IMAGES=true
fi
if [ -f public/images/paw-favortees.png ] && [ "$(wc -c < public/images/paw-favortees.png)" -eq 7783 ]; then
  echo "PLACEHOLDER_IMAGES: public/images/paw-favortees.png is still a generated placeholder"
  PLACEHOLDER_IMAGES=true
fi

found_disallowed=false
for phrase in '(Basic)' 'Project details are based on' 'Course status is shown' 'The research desk is taking shape' 'Seeking a System Administrator'; do
  if grep -RInF --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git "$phrase" src 2>/dev/null; then
    found_disallowed=true
  fi
done

if [ "$found_disallowed" = true ]; then
  exit 1
fi

if [ "$PLACEHOLDER_IMAGES" = true ]; then
  exit 1
fi
