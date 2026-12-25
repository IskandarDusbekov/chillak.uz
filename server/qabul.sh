#!/usr/bin/env bash
# chiqar.py shu skriptni serverda ishga tushiradi. $1: yuborilgan arxiv ochilgan papka.
. "$(dirname "$(readlink -f "$0")")/umumiy.sh"
root_kerak
KELGAN=$(readlink -f "${1:?papka}")
exec 9>"$QULF"
flock -n 9 || { echo "Chillakda boshqa ish ketyapti, 2 daqiqagacha kutaman..."; flock -w 120 9; } || toxta "Chillakda boshqa ish ketyapti, birozdan keyin qayta urinib ko'ring"

# Birinchi o'rnatish chala qolgan bo'lsa ham, qaytadan "birinchi" hisoblanadi
yangilash=0
[ -f "$UY/nashr" ] && yangilash=1
if [ $yangilash = 0 ]; then
  ayt "Birinchi o'rnatish: server holati"
  bash "$KELGAN/kod/server/tekshir.sh"
  # Xato bo'lsa, server papkasi hali ochilmasidan to'xtaydi
  bash "$KELGAN/kod/server/ornat.sh" --faqat-tekshir
else
  ayt "Yangilash: $(cat "$UY/nashr") -> $(cat "$KELGAN/nashr")"
  bash "$KOD/server/zaxira.sh"
fi

install -d -m 755 "$UY"
rm -rf "$UY/kod.eski"
[ ! -d "$KOD" ] || mv "$KOD" "$UY/kod.eski"
cp -r "$KELGAN/kod" "$KOD"
chown -R root:root "$KOD"
chmod -R u=rwX,go=rX "$KOD"

if ! bash "$KOD/server/ornat.sh" --malumot "$KELGAN/malumot.tar.gz"; then
  [ $yangilash = 1 ] || toxta "o'rnatish tugamadi. Sabab tuzatilgach, buyruqni qayta ishga tushirsa bo'ladi."
  ayt "Xato chiqdi, eski kod qaytarilmoqda"
  rm -rf "$KOD"; mv "$UY/kod.eski" "$KOD"
  bash "$KOD/server/ornat.sh" || toxta "eski kod ham ishlamadi. Oxirgi zaxira: $UY/zaxira/oxirgi.tar.gz"
  toxta "yangi kod ishlamadi, sayt eski kodda ishlab turibdi"
fi
rm -rf "$UY/kod.eski"
cp "$KELGAN/nashr" "$UY/nashr"
