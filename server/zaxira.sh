#!/usr/bin/env bash
# Hammasini bitta faylga yig'adi: baza, o'yinlar, rasmlar, sozlama va kod. Har kuni o'zi ishlaydi.
# Ichida maxfiy kalitlar va odamlarning ma'lumoti bor: ochiq joyga qo'ymang.
. "$(dirname "$(readlink -f "$0")")/umumiy.sh"
root_kerak
SAQLASH=${CHILLAK_ZAXIRA_SONI:-7}
umask 077
papka=$(mktemp -d "$UY/zaxira/.yangi-XXXX"); trap 'rm -rf "$papka"' EXIT
hajm=$(du -sm "$MALUMOT" | cut -f1)
[ "$(df --output=avail -m "$UY" | tail -n 1)" -gt $((hajm + 1000)) ] || toxta "zaxira uchun diskda joy yetmaydi"

(cd / && runuser -u "$ODAM" -- pg_dump --no-owner --no-acl "$ODAM") > "$papka/baza.sql"
tail -n 12 "$papka/baza.sql" | grep 'dump complete' >/dev/null || toxta "baza to'liq yozilmadi"
cp "$KOD/server/tikla.sh" "$papka/tikla.sh"
fayl=$UY/zaxira/chillak-$(date +%Y-%m-%d_%H%M%S).tar.gz
# Windows dasturlari zaxiraga kirmaydi: katta, asli kompyuterda bor (dasturlar/tayyor)
tar -czf "$papka/arxiv" --exclude='malumot/media/windows' -C "$papka" baza.sql tikla.sh -C "$UY" .env malumot kod
tar -tzf "$papka/arxiv" >/dev/null || toxta "arxiv buzuq chiqdi"
mv "$papka/arxiv" "$fayl"
ln -f "$fayl" "$UY/zaxira/oxirgi.tar.gz"
ls -1t "$UY"/zaxira/chillak-*.tar.gz | tail -n "+$((SAQLASH + 1))" | while read -r eski; do rm -f -- "$eski"; done
manage clearsessions
echo "Zaxira: $fayl ($(du -h "$fayl" | cut -f1))"
