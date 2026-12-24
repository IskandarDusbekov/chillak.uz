#!/usr/bin/env bash
# GitHub'dagi yangi kodni serverga oladi. Oldin zaxira qiladi, xato chiqsa eski kodga qaytadi.
. "$(dirname "$(readlink -f "$0")")/umumiy.sh"
root_kerak
# Fayl o'zi ham yangilanadi, shuning uchun hammasi bitta funksiyada
asosiy() {
  cd "$KOD"
  [ -d .git ] || toxta "$KOD git papkasi emas"
  [ -z "$(git status --porcelain --untracked-files=no)" ] || toxta "serverda kod qo'lda o'zgartirilgan: git -C $KOD status"
  local eski yangi
  eski=$(git rev-parse HEAD)
  git fetch -q
  yangi=$(git rev-parse '@{u}')
  [ "$eski" != "$yangi" ] || { echo "Yangi kod yo'q."; return 0; }
  bash "$KOD/server/zaxira.sh"
  git merge -q --ff-only "$yangi"
  if qoy; then echo "Yangilandi: ${eski:0:7} -> ${yangi:0:7}"; return 0; fi
  git reset -q --hard "$eski"
  qoy || true
  toxta "yangi kod ishlamadi, eskisiga qaytarildi (${eski:0:7}). Baza o'zgargan bo'lsa, zaxira: $UY/zaxira"
}
# O'rnatuvchi borini buzmaydi: kutubxona, baza, xizmat va Nginx sozlamasini ham yangilaydi
qoy() { bash "$KOD/server/ornat.sh"; }
asosiy
exit
