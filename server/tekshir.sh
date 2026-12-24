#!/usr/bin/env bash
# Serverni faqat ko'radi, hech narsani o'zgartirmaydi va boshqa saytlarning nomini chiqarmaydi.
# Boshqa kompyuterdan ham ishlaydi, shuning uchun umumiy.sh ga bog'lanmagan.
set -u
DOMENLAR="chillak.uz www.chillak.uz oyin.chillak.uz"
bor() { command -v "$1" >/dev/null 2>&1; }
yoz() { printf '%-22s %s\n' "$1" "$2"; }

[ "$(id -u)" = 0 ] || echo "Diqqat: root emas, ba'zi javoblar chala bo'lishi mumkin."
yoz "Tizim:" "$( . /etc/os-release 2>/dev/null; echo "${PRETTY_NAME:-?}")"
yoz "apt bor:" "$(bor apt-get && echo ha || echo "YO'Q, o'rnatuvchi mos kelmaydi")"
yoz "systemd:" "$([ -d /run/systemd/system ] && echo ha || echo "YO'Q")"
yoz "Yadro:" "$(nproc)"
yoz "Xotira, bo'sh/jami:" "$(free -m | awk '/^Mem/{print $7" / "$2" MB"}')"
yoz "Swap:" "$(free -m | awk '/^Swap/{print $2" MB"}')"
yoz "Disk, bo'sh/jami:" "$(df -h / | awk 'NR==2{print $4" / "$2}')"
yoz "Python:" "$(python3 -c 'import sys;v=sys.version_info;print(f"{v[0]}.{v[1]}", "mos" if v>=(3,10) else "ESKI, 3.10 kerak")' 2>/dev/null || echo "yo'q")"
yoz "PostgreSQL:" "$(bor psql && psql --version || echo "yo'q, o'rnatiladi")"
yoz "Docker:" "$(bor docker && echo bor || echo "yo'q")"
yoz "certbot:" "$(bor certbot && echo bor || echo "yo'q, o'rnatiladi")"
for p in 80 443; do
  yoz "$p-port:" "$(ss -ltnpH "sport = :$p" 2>/dev/null | grep -o '(("[^"]*"' | tr -d '("' | sort -u | tr '\n' ' ' | grep . || echo "bo'sh")"
done
for d in /usr/local/hestia /usr/local/vesta /usr/local/cpanel /usr/local/psa /www/server/panel /usr/local/CyberCP /usr/local/mgr5 /usr/local/fastpanel2; do
  [ -e "$d" ] && yoz "Hosting paneli:" "$d (o'rnatishdan oldin menga ayting)"
done
if bor nginx; then
  yoz "Nginx:" "$(nginx -v 2>&1 | sed 's/.*nginx\///')"
  yoz "Nginx sozlamasi:" "$(nginx -t >/dev/null 2>&1 && echo sog\'lom || echo "XATO BOR yoki root emas")"
  sozlama=$(nginx -T 2>/dev/null)
  yoz "Sozlama papkasi:" "$(printf '%s' "$sozlama" | grep -Eo '^[[:space:]]*include[[:space:]]+[^;]*(sites-enabled|conf\.d)/\*[^;]*' | awk '{print $2}' | sort -u | tr '\n' ' ')"
  yoz "chillak.uz band:" "$(printf '%s' "$sozlama" | grep -E '^[[:space:]]*server_name' | grep -Fq chillak.uz && echo "HA, allaqachon sozlangan" || echo "yo'q")"
  yoz "Aniq IP'li listen:" "$(printf '%s' "$sozlama" | grep -Eq '^[[:space:]]*listen[[:space:]]+[0-9]+\.' && echo "BOR, menga ayting" || echo "yo'q")"
fi
meniki=" $(hostname -I 2>/dev/null) "
for d in $DOMENLAR; do
  ip=$(getent ahostsv4 "$d" | awk 'NR==1{print $1}')
  case "$meniki" in *" ${ip:-yoq} "*) yoz "$d" "shu serverga qaragan" ;; *) [ -n "$ip" ] && yoz "$d" "boshqa manzilga qaragan: $ip" || yoz "$d" "hali yo'naltirilmagan" ;; esac
done
yoz "/srv/chillak:" "$([ -e /srv/chillak ] && echo bor || echo "yo'q, bo'sh")"
