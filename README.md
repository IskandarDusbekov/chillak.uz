# chillak.uz

O'yinlar marketi. Reja: [REJA.md](REJA.md)

```powershell
python -m venv .venv
.venv\Scripts\pip install -r sayt\requirements.txt
.venv\Scripts\python sayt\manage.py migrate
.venv\Scripts\python sayt\manage.py loaddata boshlangich
.venv\Scripts\python sayt\manage.py createsuperuser
.venv\Scripts\python sayt\manage.py runserver 8765
```

Sayt: http://localhost:8765, admin panel: http://localhost:8765/boshqaruv/

Telegram orqali kirish: @BotFather'da `/newbot` bilan bot oching, `sayt/.env` fayliga ikki qator yozing va alohida oynada botni ishga tushiring.

```
CHILLAK_BOT_NOMI=bot_nomi
CHILLAK_BOT_TOKEN=token
```

```powershell
.venv\Scripts\python sayt\manage.py bot
```

Serverga chiqarish: `.venv\Scripts\python chiqar.py root@SERVER_IP`. O'rnatish, zaxira va ko'chirish: [server/README.md](server/README.md)

Yangi `.env` kuchga kirishi uchun saytni ham qayta ishga tushiring. Bu fayl GitHub'ga chiqmaydi.

`loaddata` faqat birinchi marta kerak: qayta ishlatilsa, boshlang'ich 8 ta o'yindagi o'zgarishlarni qaytarib yuboradi.
