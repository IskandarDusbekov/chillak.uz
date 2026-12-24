# Serverga o'rnatish

Ubuntu 22.04+ yoki Debian 12+ uchun. Chillak faqat o'z joylaridan foydalanadi:

| Nima | Qayerda |
|---|---|
| Kod, o'yinlar, sozlama, zaxira | `/srv/chillak` |
| Baza va foydalanuvchi | `chillak` |
| Nginx | bitta fayl, `zz-chillak.conf` |
| Xizmatlar | `chillak-sayt`, `chillak-bot`, `chillak-zaxira.timer` |

Boshqa saytlarning fayliga tegmaydi. Umumiy tomoni: Nginx qayta o'qitiladi (to'xtamaydi), yetishmagan dasturlar `apt` bilan o'rnatiladi. Sayt 900 MB xotira va 2 yadrodan ortiq ololmaydi.

`SERVER_IP` o'rniga server manzilini yozing. Parol va tokenni hech kimga yubormang.

## 1. Serverni tekshirish
Hech narsani o'zgartirmaydi. Kompyuterda, loyiha papkasida:
```powershell
scp server/tekshir.sh root@SERVER_IP:/root/
```
```powershell
ssh root@SERVER_IP "bash /root/tekshir.sh"
```
Bo'sh xotira 1 GB dan, bo'sh disk 5 GB dan ko'p bo'lsin. "Hosting paneli", "Docker: bor", "Aniq IP'li listen: BOR" yoki 80-portda `nginx` dan boshqa nom chiqsa, o'rnatishdan oldin to'xtang.

## 2. Domen
Domen olingan joyda uchta A yozuvi, uchalasi ham `SERVER_IP` ga: `@`, `www`, `oyin`. AAAA yozuvi bo'lsa, o'chiring. Tarqalishi bir necha soat olishi mumkin.

## 3. Kod
Kod avval GitHub'ga chiqqan va repo **yopiq** bo'lishi kerak. Serverda:
```bash
ssh-keygen -t ed25519 -f /root/.ssh/chillak -N ""
cat /root/.ssh/chillak.pub
```
Chiqqan qatorni GitHub'da repo → Settings → Deploy keys ga qo'shing, "Allow write access" belgilanmasin. Keyin:
```bash
mkdir -p /srv/chillak
git clone -c core.sshCommand="ssh -i /root/.ssh/chillak" git@github.com:IskandarDusbekov/chillak.uz.git /srv/chillak/kod
```

## 4. O'yinlar va katalog
Kompyuterda bitta faylga yig'iladi. Odamlar, statistika va kalitlar kirmaydi:
```powershell
.venv\Scripts\python sayt\manage.py malumot_yig chillak-malumot.tar.gz
```
```powershell
scp chillak-malumot.tar.gz root@SERVER_IP:/root/
```

## 5. O'rnatish
Serverda. Bu Let's Encrypt'dan bepul HTTPS sertifikat ham oladi va uning shartlariga rozilik beradi:
```bash
bash /srv/chillak/kod/server/ornat.sh --malumot /root/chillak-malumot.tar.gz
```
Domen hali yetib kelmagan bo'lsa, skript shuni aytib to'xtaydi. Keyin qayta ishga tushiring, bu safar `--malumot` siz:
```bash
bash /srv/chillak/kod/server/ornat.sh
```
Admin ochish:
```bash
chillak createsuperuser
```

## 6. Bot
Bitta token ikki joyda ishlamaydi. Asosiy bot serverda tursin, kompyuterdagi sinov uchun @BotFather'da ikkinchi bot oching. Serverda `nano /srv/chillak/.env` ga bot nomi va tokenni yozing, keyin `ornat.sh` ni qayta ishga tushiring.

## Keyingi ishlar

**Yangi kod** (oldin zaxira qiladi, sayt ochilmasa eski kodga qaytadi):
```bash
bash /srv/chillak/kod/server/yangila.sh
```

**Zaxira** har kecha soat 4 larda o'zi olinadi, oxirgi 7 tasi `/srv/chillak/zaxira` da turadi. Server buzilsa, ular ham ketadi, shuning uchun haftada bir marta kompyuterga oling. Ichida maxfiy kalitlar bor:
```powershell
scp root@SERVER_IP:/srv/chillak/zaxira/oxirgi.tar.gz $HOME\Documents\
```

**Xatolarni ko'rish:**
```bash
journalctl -u chillak-sayt -n 50
```

## Boshqa serverga ko'chirish
1. Bir kun oldin domen yozuvlarining TTL qiymatini 300 ga tushiring.
2. Eski serverda saytni to'xtatib, oxirgi zaxirani oling. Shu paytdan sayt yopiq turadi:
```bash
systemctl disable --now chillak-sayt chillak-bot chillak-zaxira.timer
bash /srv/chillak/kod/server/zaxira.sh
```
3. `oxirgi.tar.gz` ni kompyuterga, undan yangi serverga `scp` qiling.
4. Yangi serverda:
```bash
cd /root && tar -xzf oxirgi.tar.gz tikla.sh && bash tikla.sh oxirgi.tar.gz
```
5. Uchta domen yozuvini yangi serverga o'zgartiring va `bash /srv/chillak/kod/server/ornat.sh` ni ishga tushiring.
6. Sayt, kirish va bitta saqlangan o'yinni tekshiring. Eskisini bir hafta o'chirmang.

Hisoblar, natijalar, o'yinlar, rasmlar va panel manzili birga ko'chadi. Yangi serverga GitHub kaliti (3-qadam) alohida qo'shiladi.
