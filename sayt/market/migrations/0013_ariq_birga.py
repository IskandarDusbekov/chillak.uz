from importlib import import_module

from django.db import migrations

QISQA = "Suvni bog‘ingizga buring, do‘stlaringiz bilan bitta qishloqda yashang"
SARLAVHA = "Ariq: do‘stlar bilan 3D qishloq o‘yini, 5 kishigacha | Chillak"
SEO = "Ariq ochib bog‘ingizni sug‘oring, hosilni soting. 5 kishigacha do‘stlar bitta qishloqda onlayn o‘ynaydi. O‘zbekcha 3D o‘yin, brauzerda bepul."
KALIT = "ariq o‘yini, do‘stlar bilan o‘yin, onlayn o‘yin, bog‘ o‘yini, ferma o‘yini, qishloq o‘yini, 3d o‘yin, dehqon o‘yini"
TAVSIF = (
    "Qishloqda bitta ariq bor, suv esa hammaga kerak. To‘g‘onni oching, suvni o‘z bog‘ingizga buring va daraxtlarni sug‘oring. Hosilni sotib, bog‘ni kengaytirasiz.\n\n"
    "Do‘stlar bilan ham o‘ynasa bo‘ladi: “Do‘stlar bilan” ni bosing, qishloq kodini yoki havolani yuboring. Bitta qishloqqa 5 kishigacha sig‘adi, har kimning o‘z uyi va bog‘i bor. Bir-biringizning bog‘ingizni ko‘rasiz, suv ulashasiz, tanga sovg‘a qilasiz. Bo‘sh hovlilarga qo‘shnilar qarab turadi.\n\n"
    "Bog‘ga yuqoridan qarab, ariq, hovuz va devorlarni barmog‘ingiz bilan chizasiz, daraxt ekasiz. Yolg‘iz o‘ynasangiz, qo‘shnilar bilan savdolashish, hatto ularning suv yo‘lini tarvuz bilan bekitib qo‘yish ham mumkin.\n\n"
    "Kun botganda chiroqlar yonadi. O‘yin brauzerda ochiladi, natijangiz saqlanib qoladi."
)
QADAMLAR = (
    "Ariq bo‘yiga borib, to‘g‘onni oching\nSuvni bog‘ingizga burib, daraxtlarni sug‘oring\n"
    "Yuqoridan ko‘rinishga o‘tib, yangi ariq chizing va daraxt eking\nHosilni sotib, bog‘ni kengaytiring\n"
    "“Do‘stlar bilan” ni bosib, kod yoki havola orqali do‘stlaringizni chaqiring"
)


def yoz(apps, _):
    sarlavha, tavsif, kalit, haqida, qadamlar, _eski = import_module("market.migrations.0012_seo_matnlari").OYINLAR["ariq-qoshni"]
    # Paneldan o'zgartirilgan matnga tegilmaydi
    for maydon, eski, yangi in (
        ("qisqa", "Suvni bog‘ingizga buring, daraxt eking va hosilni soting", QISQA),
        ("seo_sarlavha", sarlavha, SARLAVHA),
        ("seo_tavsif", tavsif, SEO),
        ("kalit_sozlar", kalit, KALIT),
        ("tavsif", haqida, TAVSIF),
        ("boshqaruv", qadamlar, QADAMLAR),
    ):
        apps.get_model("market", "Oyin").objects.filter(slug="ariq-qoshni", **{maydon: eski}).update(**{maydon: yangi})


class Migration(migrations.Migration):
    dependencies = [("market", "0012_seo_matnlari")]
    operations = [migrations.RunPython(yoz, migrations.RunPython.noop)]
