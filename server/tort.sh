#!/usr/bin/env bash
# Serverda: GitHub'dan oxirgi kodni tortib, birinchi safar o'rnatadi, keyin yangilaydi.
#   git clone https://github.com/IskandarDusbekov/chillak.uz.git /root/chillak-git
#   bash /root/chillak-git/server/tort.sh
set -euo pipefail
umask 022
# Tortish paytida shu faylning o'zi ham yangilanadi, shuning uchun hammasi bitta funksiyada
asosiy() {
  [ "$(id -u)" = 0 ] || { echo "XATO: root kerak" >&2; exit 1; }
  local repo
  repo=$(dirname "$(dirname "$(readlink -f "$0")")")
  cd "$repo"
  git pull -q --ff-only || { echo "XATO: GitHub'dan tortib bo'lmadi" >&2; exit 1; }
  ish=$(mktemp -d)
  trap 'rm -rf "$ish"' EXIT
  git archive --prefix=kod/ HEAD | tar -xf - -C "$ish"
  git rev-parse --short HEAD > "$ish/nashr"
  cp "$ish/kod/server/katalog.json" "$ish/market.json"
  tar -czf "$ish/malumot.tar.gz" -C "$ish" market.json -C "$ish/kod" oyinlar
  bash "$ish/kod/server/qabul.sh" "$ish"
}
asosiy
exit
