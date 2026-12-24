#!/usr/bin/env bash
# Zaxiradan yangi, toza serverga tiklaydi (ko'chirish ham shu). Bor o'rnatilgan saytning ustidan yozmaydi.
#   tar -xzf chillak-....tar.gz tikla.sh && sudo bash tikla.sh chillak-....tar.gz
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "root kerak" >&2; exit 1; }
arxiv=$(readlink -f "${1:?zaxira faylini yozing}")
[ ! -e /srv/chillak ] || { echo "/srv/chillak bor. Ustidan yozmayman." >&2; exit 1; }
tar -tzf "$arxiv" >/dev/null
umask 022
mkdir -p /srv/chillak
tar -xzf "$arxiv" -C /srv/chillak --no-same-owner .env malumot kod
baza=$(mktemp -d); trap 'rm -rf "$baza"' EXIT
tar -xzf "$arxiv" -C "$baza" --no-same-owner baza.sql
chmod 600 /srv/chillak/.env
id chillak >/dev/null 2>&1 || useradd --system --home-dir /srv/chillak --no-create-home --shell /usr/sbin/nologin chillak
chown -R chillak:chillak /srv/chillak/malumot
bash /srv/chillak/kod/server/ornat.sh --baza "$baza/baza.sql"
