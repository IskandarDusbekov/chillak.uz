# Serverga o'rnatish

Ubuntu 22.04+ yoki Debian 12+ uchun. Chillak faqat o'z joylaridan foydalanadi:

| Nima | Qayerda |
|---|---|
| Kod, o'yinlar, sozlama, zaxira | `/srv/chillak` |
| Baza va foydalanuvchi | `chillak` |
| Nginx | bitta fayl, `zz-chillak.conf` |
| Xizmatlar | `chillak-sayt`, `chillak-xona` (Ariqni do'stlar bilan o'ynash), `chillak-bot`, `chillak-zaxira.timer`, `chillak-https.timer` |

Boshqa saytlarning fayliga tegmaydi. Umumiy tomoni: Nginx qayta o'qitiladi (to'xtamaydi), yetishmagan dasturlar `apt` bilan o'rnatiladi. Sayt 900 MB xotira va 1 yadrodan ortiq ololmaydi.

`SERVER_IP` o'rniga server manzilini yozing. Parol va tokenni hech kimga yubormang.

## Bitta buyruq
Kompyuterda, loyiha papkasida. Oldin o'zgarishlar commit qilingan bo'lsin:
```powershell
.venv\Scripts\python chiqar.py root@SERVER_IP
```
Server parolini bir marta so'raydi. Manzil eslab qolinadi, keyingi safar:
```powershell
.venv\Scripts\python chiqar.py
```

**GitHub orqali.** Serverning o'zida, birinchi safar:
```bash
git clone https://github.com/IskandarDusbekov/chillak.uz.git /root/chillak-git
```
```bash
bash /root/chillak-git/server/tort.sh
```
Keyingi yangilashlar, qaysi papkada bo'lsangiz ham:
```bash
chillak yangila
```
Bu usulda kartalar `server/katalog.json` dan olinadi. Kompyuterda yangi karta qo'shsangiz, commit'dan oldin uni yangilang:
```powershell
.venv\Scripts\python sayt\manage.py malumot_yig server\katalog.json
```

**Windows dasturi** katta, GitHub'ga ham, zaxiraga ham kirmaydi. Kompyuterda yasaladi va serverga alohida qo'yiladi:
```powershell
.venv\Scripts\python dasturlar\yasash.py jonli-orol 1.0 "Jonli orol"
ssh root@SERVER_IP mkdir -p /srv/chillak/malumot/media/windows
scp dasturlar\tayyor\jonli-orol-1.0.zip root@SERVER_IP:/srv/chillak/malumot/media/windows/
```
Keyin `chillak yangila`: fayl joyida bo'lsa, "Yuklab olish" tugmasi o'zi chiqadi. Boshqa serverga ko'chganda ham shu faylni qayta qo'ying.

**Birinchi safar** serverni tekshiradi, to'siq bo'lsa hech narsa o'rnatmay to'xtaydi. Keyin baza, sayt, Nginx va o'yinlarni o'rnatadi.

**Keyin** zaxira oladi, yangi kodni qo'yadi, sayt ochilmasa eski kodga qaytadi. Baza tuzilishi o'zgargan bo'lsa, u o'zi orqaga qaytmaydi, zaxiradan tiklanadi.

**Nima ketadi:** commit qilingan kod va serverga hali bormagan o'yin kartalari fayllari bilan. Hisob, natija va sozlama o'zgarmaydi. Serverda bor o'yinning fayli faqat katalogda yangiroq versiyasi bo'lsa almashadi (masalan 1.0 turibdi, 1.1 keldi), eskisi `eski_oyinlar` da qoladi. Yangi versiyani paneldan ZIP bilan yuklasa ham bo'ladi, u ustidan yozilmaydi.

## Domen va HTTPS
Domen olingan joyda uchta A yozuvi, uchalasi ham `SERVER_IP` ga: `@`, `www`, `oyin`. AAAA yozuvi bo'lsa, o'chiring.

Domen yetib kelguncha "Tez orada" sahifasi turadi. Server har 20 daqiqada tekshiradi, uchala nom yetib kelishi bilan Let's Encrypt'dan bepul sertifikat olib, saytni o'zi ochadi. Buyruqni ishga tushirish Let's Encrypt shartlariga rozilik hisoblanadi. Kutmasdan tekshirish, serverda:
```bash
bash /srv/chillak/kod/server/https.sh
```

## Bir marta qilinadi
Admin ochish:
```powershell
ssh -t root@SERVER_IP chillak createsuperuser
```
Bot: bitta token ikki joyda ishlamaydi. Asosiy bot serverda tursin, kompyuterdagi sinov uchun @BotFather'da ikkinchi bot oching. Serverda `nano /srv/chillak/.env` ga bot nomi va tokenni yozing, keyin:
```bash
bash /srv/chillak/kod/server/ornat.sh
```

## Keyingi ishlar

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
systemctl disable --now chillak-sayt chillak-bot chillak-zaxira.timer chillak-https.timer
bash /srv/chillak/kod/server/zaxira.sh
```
3. `oxirgi.tar.gz` ni kompyuterga, undan yangi serverga `scp` qiling.
4. Yangi serverda:
```bash
cd /root && tar -xzf oxirgi.tar.gz tikla.sh && bash tikla.sh oxirgi.tar.gz
```
5. Uchta domen yozuvini yangi serverga o'zgartiring va `bash /srv/chillak/kod/server/ornat.sh` ni ishga tushiring.
6. Sayt, kirish va bitta saqlangan o'yinni tekshiring. Eskisini bir hafta o'chirmang.

Hisoblar, natijalar, o'yinlar, rasmlar va panel manzili birga ko'chadi. Keyingi yangilashda `chiqar.py` ga yangi server manzilini bir marta yozing.
