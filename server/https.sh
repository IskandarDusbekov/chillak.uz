#!/usr/bin/env bash
# Domen shu serverga yetib kelgan bo'lsa, HTTPS sertifikat olib saytni ochadi. Kelmagan bo'lsa, "Tez orada" turadi.
# ornat.sh chaqiradi, keyin chillak-https.timer har 20 daqiqada qaytaradi va ish bitgach o'zini o'chiradi.
. "$(dirname "$(readlink -f "$0")")/umumiy.sh"
root_kerak
CERT=/etc/letsencrypt/live/$DOMEN
ADMIN=$(env_ol CHILLAK_ADMIN)

nginx_qoy() {
  local eski=
  [ ! -f "$NGINX" ] || { eski=$(mktemp); cp "$NGINX" "$eski"; }
  sed "s|@ADMIN@|$ADMIN|g" "$KOD/server/$1" > "$NGINX"
  if ! nginx -t; then
    if [ -n "$eski" ]; then cat "$eski" > "$NGINX"; rm -f "$eski"; else rm -f "$NGINX"; fi
    toxta "Nginx sozlamani qabul qilmadi. Eski holat qaytarildi, boshqa saytlar ishlayapti."
  fi
  rm -f "$eski"
  if systemctl is-active -q nginx; then systemctl reload nginx; else systemctl enable -q --now nginx; fi
}

# Domen orqali o'zimiz qo'ygan tasodifiy yozuv qaytsa, u aniq shu serverga qaragan.
# IP solishtirilmaydi: ko'p serverlarda tashqi manzil ichkaridan ko'rinmaydi.
domen_yetdimi() {
  local d joy=$UY/sertifikat/.well-known/acme-challenge belgi hammasi=0
  belgi=$(python3 -c 'import secrets; print(secrets.token_hex(8))')
  mkdir -p "$joy"; printf '%s' "$belgi" > "$joy/chillak-$belgi"
  for d in "$DOMEN" "www.$DOMEN" "oyin.$DOMEN"; do
    if [ "$(curl -s --max-time 8 "http://$d/.well-known/acme-challenge/chillak-$belgi" || true)" != "$belgi" ]; then
      echo "$d hali shu serverga yetib kelmagan"; hammasi=1
    fi
  done
  rm -f "$joy/chillak-$belgi"
  return $hammasi
}

if [ ! -f "$CERT/fullchain.pem" ]; then
  nginx_qoy nginx-http.conf
  nginx -T 2>/dev/null | grep -F "$NGINX" >/dev/null || toxta "Nginx $NGINX faylini o'qimayapti"
  systemctl enable --quiet chillak-https.timer
  systemctl start chillak-https.timer
  if ! domen_yetdimi; then
    echo "Domen tarqalishi bilan HTTPS o'zi yoqiladi, har 20 daqiqada tekshiriladi."
    exit 0
  fi
  if ! certbot certonly --webroot -w "$UY/sertifikat" --cert-name "$DOMEN" -d "$DOMEN" -d "www.$DOMEN" -d "oyin.$DOMEN" \
    --non-interactive --agree-tos --register-unsafely-without-email --deploy-hook 'systemctl reload nginx'; then
    echo "Sertifikat hozir olinmadi, 20 daqiqadan keyin o'zi yana urinadi."
    exit 0
  fi
fi
nginx_qoy nginx.conf
systemctl disable --quiet chillak-https.timer
systemctl stop chillak-https.timer
echo "HTTPS yoqilgan: https://$DOMEN/"
