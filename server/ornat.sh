#!/usr/bin/env bash
# Chillakni serverga o'rnatadi. Bir necha marta ishlatsa ham bo'ladi: borini buzmaydi.
# Odatda uni chiqar.py ishga tushiradi. Qo'lda: sudo bash /srv/chillak/kod/server/ornat.sh
# Boshqa saytlarga tegmaydi: o'z foydalanuvchisi, papkasi, bazasi va bitta Nginx fayli bor.
. "$(dirname "$(readlink -f "$0")")/umumiy.sh"
root_kerak
ARXIV= BAZA= TEKSHIR=0
while [ $# -gt 0 ]; do
  case "$1" in
    --malumot) ARXIV=$(readlink -f "$2"); [ -f "$ARXIV" ] || toxta "$2 topilmadi"; shift 2 ;;
    --baza) BAZA=$(readlink -f "$2"); [ -f "$BAZA" ] || toxta "$2 topilmadi"; shift 2 ;;
    --faqat-tekshir) TEKSHIR=1; shift ;;
    *) toxta "noma'lum so'z: $1" ;;
  esac
done

ayt "Server mosligi"
command -v apt-get >/dev/null || toxta "bu skript Ubuntu yoki Debian uchun"
python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' || toxta "Python 3.10 yoki yangisi kerak"
if command -v nginx >/dev/null; then
  nginx -t 2>/dev/null || toxta "Nginx sozlamasida oldindan xato bor. Avval o'shani tuzating: nginx -t"
  boshqa=$(nginx -T 2>/dev/null | awk -v bizniki="$NGINX" '/^# configuration file /{f=$4; sub(/:$/,"",f)} /^[ \t]*server_name/ && /chillak\.uz/ && f!=bizniki {print f}' | sort -u)
  [ -z "$boshqa" ] || toxta "chillak.uz boshqa faylda sozlangan: $boshqa"
  if nginx -T 2>/dev/null | awk '/^[ \t]*listen[ \t]+[0-9]+\./ {bor=1} END {exit !bor}'; then
    toxta "boshqa saytlar aniq IP'ga bog'langan (listen 1.2.3.4:443), bu sozlama ularga mos kelmaydi"
  fi
elif ss -ltnH '( sport = :80 or sport = :443 )' | grep -q .; then
  toxta "80 yoki 443-portda Nginx emas, boshqa dastur turibdi. Boshqa saytlar buzilmasligi uchun to'xtadim."
fi
mkdir -p /srv
[ "$(df --output=avail -m /srv | tail -n 1)" -gt 3000 ] || toxta "diskda 3 GB dan kam joy qolgan"
if [ $TEKSHIR = 1 ]; then
  for d in /usr/local/hestia /usr/local/vesta /usr/local/cpanel /usr/local/psa /www/server/panel /usr/local/CyberCP /usr/local/mgr5 /usr/local/fastpanel2; do
    [ ! -e "$d" ] || toxta "serverda hosting paneli bor ($d), u Nginx sozlamasini o'zi boshqaradi"
  done
  [ "$(awk '/^MemAvailable/{print int($2/1024)}' /proc/meminfo)" -gt 700 ] || toxta "bo'sh xotira 700 MB dan kam"
  echo "To'siq yo'q."
  exit 0
fi
[ "$(readlink -f "$(dirname "$0")")" = "$KOD/server" ] || toxta "kod $KOD papkasida turishi kerak"

ayt "Kerakli dasturlar (borlari yangilanmaydi)"
# NEEDRESTART: Ubuntu boshqa saytlarning xizmatlarini o'zicha qayta yoqib yubormasin
export DEBIAN_FRONTEND=noninteractive NEEDRESTART_SUSPEND=1
kerak=()
command -v nginx >/dev/null || kerak+=(nginx)
command -v psql >/dev/null && [ -d /etc/postgresql ] || kerak+=(postgresql)
command -v certbot >/dev/null || kerak+=(certbot)
command -v curl >/dev/null || kerak+=(curl)
command -v runuser >/dev/null || kerak+=(util-linux)
python3 -c 'import ensurepip, venv' 2>/dev/null || kerak+=(python3-venv)
if [ ${#kerak[@]} -gt 0 ]; then
  echo "O'rnatiladi: ${kerak[*]}"
  apt-get update -q
  apt-get install -y -q --no-upgrade --no-install-recommends "${kerak[@]}"
fi

ayt "Foydalanuvchi va papkalar"
id "$ODAM" >/dev/null 2>&1 || useradd --system --home-dir "$UY" --no-create-home --shell /usr/sbin/nologin "$ODAM"
install -d -m 755 "$UY" "$UY/static" "$UY/sertifikat"
install -d -m 755 -o "$ODAM" -g "$ODAM" "$MALUMOT" "$MALUMOT/oyinlar" "$MALUMOT/media" "$MALUMOT/eski_oyinlar"
install -d -m 700 "$UY/zaxira"

ayt "Sozlama: $ENV"
if [ ! -f "$ENV" ]; then
  tasodif() { python3 -c "import secrets; print(secrets.$1)"; }
  (umask 077; cat > "$ENV" <<EOF
# Maxfiy. Hech kimga yubormang. O'zgartirgandan keyin: sudo bash $KOD/server/ornat.sh
CHILLAK_DEBUG=0
CHILLAK_SECRET_KEY=$(tasodif 'token_urlsafe(50)')
CHILLAK_HOSTS=$DOMEN
CHILLAK_ADMIN=panel-$(tasodif 'token_hex(5)')/
CHILLAK_OYIN_MANZIL=https://oyin.$DOMEN/
CHILLAK_MALUMOT=$MALUMOT
CHILLAK_STATIC=$UY/static
# Bot nomi @ belgisisiz. Kompyuterdagi sinov uchun alohida bot oching: bitta token ikki joyda ishlamaydi.
CHILLAK_BOT_NOMI=
CHILLAK_BOT_TOKEN=
# Parol kerak emas: baza faqat shu serverdagi $ODAM foydalanuvchisini kiritadi
CHILLAK_DB_NAME=$ODAM
CHILLAK_DB_USER=$ODAM
CHILLAK_DB_PASSWORD=
CHILLAK_DB_HOST=/var/run/postgresql
EOF
  )
fi
chown root:"$ODAM" "$ENV"; chmod 640 "$ENV"
ln -sfn "$ENV" "$KOD/sayt/.env"
ADMIN=$(env_ol CHILLAK_ADMIN)
printf '%s' "$ADMIN" | grep -Eq '^[a-z0-9-]+/$' || toxta "CHILLAK_ADMIN kichik harf, raqam va chiziqcha bo'lsin, oxirida / tursin"

ayt "Baza"
systemctl start postgresql
baza_admin() { (cd / && runuser -u postgres -- psql -v ON_ERROR_STOP=1 -qtA "$@"); }
[ "$(baza_admin -c "select 1 from pg_roles where rolname='$ODAM'")" = 1 ] || baza_admin -c "create role $ODAM login"
[ "$(baza_admin -c "select 1 from pg_database where datname='$ODAM'")" = 1 ] || baza_admin -c "create database $ODAM owner $ODAM encoding 'UTF8' template template0"
baza() { (cd / && runuser -u "$ODAM" -- psql -v ON_ERROR_STOP=1 -qtA -d "$ODAM" "$@"); }
baza -c 'select 1' >/dev/null || toxta "bazaga kirib bo'lmadi: pg_hba.conf da 'local all all peer' qatori bormi?"
jadvallar=$(baza -c "select count(*) from information_schema.tables where table_schema='public'")
if [ -n "$BAZA" ]; then
  [ "$jadvallar" = 0 ] || toxta "baza bo'sh emas, zaxira ustidan yozilmaydi"
  baza --single-transaction < "$BAZA" >/dev/null
fi

ayt "Python kutubxonalari"
[ -x "$UY/venv/bin/python" ] || python3 -m venv "$UY/venv"
"$UY/venv/bin/pip" install -q --disable-pip-version-check -r "$KOD/sayt/requirements.txt"
manage check --deploy --fail-level ERROR
manage migrate --noinput
# Statik fayllarni root yozadi: sayt buzilsa ham ularni o'zgartira olmaydi
(cd "$KOD/sayt" && "$UY/venv/bin/python" manage.py collectstatic --noinput --clear -v 0)

if [ -n "$ARXIV" ]; then
  ayt "O'yinlar va katalog"
  vaqtincha=$(mktemp -d); trap 'rm -rf "$vaqtincha"' EXIT
  chmod 755 "$vaqtincha"
  install -m 644 "$ARXIV" "$vaqtincha/malumot.tar.gz"
  manage malumot_qosh "$vaqtincha/malumot.tar.gz"
fi

ayt "Xizmatlar"
install -m 644 "$KOD"/server/systemd/chillak-* /etc/systemd/system/
cat > /usr/local/bin/chillak <<EOF
#!/bin/sh
# chillak yangila           GitHub'dan oxirgi kodni tortib, saytni yangilaydi
# chillak createsuperuser   admin ochadi (boshqa so'zlar ham manage.py ga boradi)
if [ "\$1" = yangila ]; then exec bash /root/chillak-git/server/tort.sh; fi
cd $KOD/sayt && exec runuser -u $ODAM -- $UY/venv/bin/python manage.py "\$@"
EOF
chmod 755 /usr/local/bin/chillak
systemctl daemon-reload
xizmatlarni_yoq

ayt "Nginx va HTTPS"
bash "$KOD/server/https.sh"

ayt "Tayyor"
echo "Sayt:  https://$DOMEN/  (HTTPS yoqilgach ochiladi)"
echo "Panel: https://$DOMEN/$ADMIN  (bu manzilni hech kimga bermang)"
[ "$(baza -c 'select count(*) from auth_user where is_superuser')" != 0 ] || echo "Hali admin yo'q. Serverda: chillak createsuperuser"
