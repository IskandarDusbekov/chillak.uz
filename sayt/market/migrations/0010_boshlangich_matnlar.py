from django.db import migrations

YORDAM = """## Qanday o‘ynayman?
“Brauzerda” belgisi bor o‘yin telefonda ham, kompyuterda ham shu saytning o‘zida ochiladi. “Windows” belgisi borini kompyuterga yuklab olasiz.

## Ro‘yxatdan o‘tish shartmi?
Bepul o‘yinlar uchun yo‘q.

## “Bepul qismi bor” nima degani?
O‘yinning boshini bepul o‘ynaysiz. Davomi pullik bo‘ladi.

## “Tez orada” nima degani?
O‘yin hali tayyorlanyapti. Ochilganda sahifasida “O‘ynash” yoki “Yuklab olish” tugmasi chiqadi."""

MAXFIYLIK = """Bu qoralama. Saytda ochishdan oldin yuristga ko‘rsating.

## Kirmasdan o‘ynaganda
Brauzeringizga tasodifiy belgi qo‘yamiz. U orqali qaysi o‘yin ochilgani, qancha o‘ynalgani va qurilma turi (masalan, “Android, Chrome”) yoziladi. Ismingiz va telefon raqamingiz so‘ralmaydi.

## Telegram orqali kirganda
Telegram’dan ismingiz, username va Telegram ID raqamingizni olamiz. Telefon raqamingiz va yozishmalaringizni ko‘rmaymiz. Sevimlilaringiz va o‘yin natijalaringiz hisobingizda saqlanadi.

## Nima uchun kerak
- Istalgan qurilmada davom etishingiz uchun
- Qaysi o‘yin yoqayotganini bilib, yaxshilash uchun

## O‘chirish
Kabinetdagi “Hisobni o‘chirish” tugmasi ismingiz, Telegram ID, sevimlilar va natijalaringizni o‘chiradi. Statistikadagi yozuvlar qoladi, lekin sizga bog‘lanmaydi."""

SHARTLAR = """Bu qoralama. Saytda ochishdan oldin yuristga ko‘rsating.

## O‘yinlar
Saytdagi o‘yinlarni o‘zingiz uchun o‘ynashingiz mumkin. O‘yin kodi, rasmlari va nomini ruxsatsiz ko‘chirib, boshqa joyda tarqatib bo‘lmaydi.

## Hisob
Hisobingizga faqat o‘zingiz kiring. Kirish raqamini hech kimga aytmang. Boshqalarga xalaqit bergan hisob bloklanishi mumkin.

## O‘zgarishlar
O‘yinlar yangilanib turadi, ba’zilari vaqtincha yopilishi mumkin."""


def yoz(apps, _):
    Sahifa = apps.get_model("market", "Sahifa")
    for i, (slug, nom, matn, ochiq) in enumerate(
        [
            ("yordam", "Yordam", YORDAM, True),
            ("maxfiylik", "Maxfiylik", MAXFIYLIK, False),
            ("shartlar", "Foydalanish shartlari", SHARTLAR, False),
        ],
        1,
    ):
        Sahifa.objects.get_or_create(slug=slug, defaults={"nom": nom, "matn": matn, "korinadi": ochiq, "tartib": i})
    BoshQator = apps.get_model("market", "BoshQator")
    if not BoshQator.objects.exists():
        for i, (sarlavha, tur, soni, belgi) in enumerate(
            [
                ("Yangi o‘yinlar", "yangi", 4, "yulduz"),
                ("Eng ko‘p o‘ynalgan", "ommabop", 4, "olov"),
                ("Brauzerda o‘ynaladi", "brauzer", 8, "globus"),
                ("Kompyuter uchun", "windows", 4, "monitor"),
            ],
            1,
        ):
            BoshQator.objects.create(sarlavha=sarlavha, tur=tur, soni=soni, belgi=belgi, tartib=i)
    apps.get_model("market", "Sozlama").objects.get_or_create(pk=1)


class Migration(migrations.Migration):
    dependencies = [("market", "0009_sayt_sozlamalari")]
    operations = [migrations.RunPython(yoz, migrations.RunPython.noop)]
