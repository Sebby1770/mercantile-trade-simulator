#!/bin/zsh
# Reopen a running local copy so the browser uses the same saved journey.
cd -- "${0:A:h}" || exit 1
url='http://127.0.0.1:4173/'
if curl --noproxy '*' --fail --silent --max-time 2 "$url" | cmp -s web/index.html -; then
  exec open "$url"
fi
exec python3 scripts/serve.py --open
