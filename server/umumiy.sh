# Hamma skript shu yerdagi nomlardan foydalanadi. O'zi alohida ishga tushirilmaydi.
set -euo pipefail
umask 022

UY=/srv/chillak
KOD=$UY/kod
MALUMOT=$UY/malumot
ENV=$UY/.env
ODAM=chillak
DOMEN=chillak.uz
QULF=/run/chillak-ish.lock
SOKET=/run/chillak/sayt.sock
# "zz": eng oxirida o'qilsin. Birinchi o'qilgan sayt nomsiz so'rovlarni ham oladi, bu o'rinni boshqa saytdan olmaymiz
NGINX=/etc/nginx/conf.d/zz-chillak.conf
[ ! -d /etc/nginx/sites-enabled ] || NGINX=/etc/nginx/sites-enabled/zz-chillak.conf

ayt() { printf '\n== %s\n' "$*"; }
toxta() { printf '\nXATO: %s\n' "$*" >&2; exit 1; }
root_kerak() { [ "$(id -u)" = 0 ] || toxta "root kerak: sudo bash $0"; }

manage() { (cd "$KOD/sayt" && runuser -u "$ODAM" -- "$UY/venv/bin/python" manage.py "$@"); }
env_ol() { sed -n "s/^$1=//p" "$ENV" | tail -n 1; }

# Sayt Nginx'siz, to'g'ridan-to'g'ri javob beryaptimi
sayt_tirikmi() {
  local i kod
  for i in $(seq 1 20); do
    kod=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 --unix-socket "$SOKET" \
      -H "Host: $DOMEN" -H 'X-Forwarded-Proto: https' -A chillak-bot http://chillak/ || true)
    [ "$kod" = 200 ] && return 0
    sleep 1
  done
  return 1
}

xizmatlarni_yoq() {
  systemctl enable --quiet chillak-sayt chillak-xona chillak-zaxira.timer
  systemctl restart chillak-sayt chillak-xona
  systemctl start chillak-zaxira.timer
  if [ -n "$(env_ol CHILLAK_BOT_TOKEN)" ]; then
    systemctl enable --quiet chillak-bot
    systemctl restart chillak-bot
  else
    systemctl disable --quiet --now chillak-bot 2>/dev/null || true
    echo "Bot yoqilmadi: $ENV da CHILLAK_BOT_TOKEN bo'sh."
  fi
  sayt_tirikmi || { journalctl -u chillak-sayt -n 30 --no-pager; toxta "sayt javob bermayapti, yuqoridagi yozuvlarni ko'ring"; }
}
