#!/usr/bin/env bash
# Chillakni serverga o'rnatadi. Bir necha marta ishlatsa ham bo'ladi: borini buzmaydi.
#   sudo bash /srv/chillak/kod/server/ornat.sh [--malumot chillak-malumot.tar.gz] [--baza baza.sql]
# Boshqa saytlarga tegmaydi: o'z foydalanuvchisi, papkasi, bazasi va bitta Nginx fayli bor.
. "$(dirname "$(readlink -f "$0")")/umumiy.sh"
root_kerak
[ "$(readlink -f "$(dirname "$0")")" = "$KOD/server" ] || toxta "kod $KOD papkasida turishi kerak"

ARXIV= BAZA=
while [ $# -gt 0 ]; do
  case "$1" in
    --malumot) ARXIV=$(readlink -f "$2"); [ -f "$ARXIV" ] || toxta "$2 topilmadi"; shift 2 ;;
    --baza) BAZA=$(readlink -f "$2"); [ -f "$BAZA" ] || toxta "$2 topilmadi"; shift 2 ;;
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
[ "$(df --output=avail -m /srv | tail -n 1)" -gt 3000 ] || toxta "diskda 3 GB dan kam joy qolgan"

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
  ayt "Kompyuterdagi o'yinlar va katalog"
  [ "$(baza -c 'select count(*) from market_oyin')" = 0 ] || toxta "serverda o'yinlar bor, ustidan yozilmaydi"
  vaqtincha=$(mktemp -d); trap 'rm -rf "$vaqtincha"' EXIT
  tar -xzf "$ARXIV" -C "$vaqtincha" --no-same-owner
  chmod -R a+rX "$vaqtincha"
  manage loaddata "$vaqtincha/market.json"
  for p in oyinlar media; do
    [ ! -d "$vaqtincha/$p" ] || cp -a "$vaqtincha/$p/." "$MALUMOT/$p/"
  done
  chown -R "$ODAM:$ODAM" "$MALUMOT"
fi

ayt "Xizmatlar"
install -m 644 "$KOD"/server/systemd/chillak-* /etc/systemd/system/
cat > /usr/local/bin/chillak <<EOF
#!/bin/sh
# Masalan: sudo chillak createsuperuser
cd $KOD/sayt && exec runuser -u $ODAM -- $UY/venv/bin/python manage.py "\$@"
EOF
chmod 755 /usr/local/bin/chillak
systemctl daemon-reload
xizmatlarni_yoq

ayt "Nginx"
nginx_qoy() {
  local eski=
  [ ! -f "$NGINX" ] || { eski=$(mktemp); cp "$NGINX" "$eski"; }
  sed "s|@ADMIN@|$ADMIN|g" "$KOD/server/$1" > "$NGINX"
  if ! nginx -t; then
    if [ -n "$eski" ]; then mv "$eski" "$NGINX"; else rm -f "$NGINX"; fi
    toxta "Nginx sozlamani qabul qilmadi. Eski holat qaytarildi, boshqa saytlar ishlayapti."
  fi
  rm -f "$eski"
  if systemctl is-active -q nginx; then systemctl reload nginx; else systemctl enable -q --now nginx; fi
}
CERT=/etc/letsencrypt/live/$DOMEN
if [ ! -f "$CERT/fullchain.pem" ]; then
  nginx_qoy nginx-http.conf
  nginx -T 2>/dev/null | grep -F "$NGINX" >/dev/null || toxta "Nginx $NGINX faylini o'qimayapti"
  meniki=" $(hostname -I) "; tayyor=1
  for d in "$DOMEN" "www.$DOMEN" "oyin.$DOMEN"; do
    ip=$(getent ahostsv4 "$d" | awk 'NR==1{print $1}')
    case "$meniki" in *" ${ip:-yoq} "*) ;; *) echo "$d shu serverga qaramagan (hozir: ${ip:-hech qayerga})"; tayyor=0 ;; esac
  done
  if [ $tayyor = 0 ]; then
    echo; echo "Sayt o'rnatildi, lekin HTTPS uchun domen kerak. Domenni yo'naltirib, shu skriptni qayta ishga tushiring."
    exit 0
  fi
  pochta=()
  [ -z "${CHILLAK_POCHTA:-}" ] && pochta=(--register-unsafely-without-email) || pochta=(-m "$CHILLAK_POCHTA")
  certbot certonly --webroot -w "$UY/sertifikat" --cert-name "$DOMEN" -d "$DOMEN" -d "www.$DOMEN" -d "oyin.$DOMEN" \
    --non-interactive --agree-tos "${pochta[@]}" --deploy-hook 'systemctl reload nginx'
fi
nginx_qoy nginx.conf

ayt "Tayyor"
echo "Sayt:  https://$DOMEN/"
echo "Panel: https://$DOMEN/$ADMIN  (bu manzilni hech kimga bermang)"
[ "$(baza -c 'select count(*) from auth_user where is_superuser')" != 0 ] || echo "Admin ochish: sudo chillak createsuperuser"
