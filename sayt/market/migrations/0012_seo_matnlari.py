from django.db import migrations

# slug: (sarlavha, tavsif, kalit so'zlar, o'yin haqida, qanday o'ynaladi, almashtirsa bo'ladigan eski "o'yin haqida")
OYINLAR = {
    "registon-minorasi": (
        "Registon Minorasi: koshinli minora o‘yini, bepul | Chillak",
        "Koshinlarni aniq ustma-ust qo‘yib, Registon minorasini ko‘taring. Bitta tugma bilan o‘ynaladigan tezkor o‘zbekcha o‘yin, telefon va kompyuterda bepul.",
        "registon o‘yini, minora qurish, tezkor o‘yin, bolalar o‘yini, bir tugmali o‘yin, stack o‘yini",
        "Koshin u yoqdan bu yoqqa suzadi. Aynan ustiga kelganda bosing. Chetga tushsa, bir bo‘lagi sinadi va minora torayadi.\n\n"
        "Qoida bir soniyada tushuniladi, lekin baland minora uchun ko‘z va qo‘l aniq ishlashi kerak. Bitta o‘yin 1-3 daqiqa davom etadi, shuning uchun tanaffusda yoki yo‘lda o‘ynash qulay.\n\n"
        "O‘yin Samarqanddagi Registon maydoni koshinlaridan ilhomlangan. O‘rnatish kerak emas: telefonda ham, kompyuterda ham brauzerning o‘zida ochiladi.",
        "Koshin minora ustiga kelguncha kuting\nEkranga yoki probelga bosing\nAniq tushirsangiz, ko‘proq ball olasiz",
        "Koshin u yoqdan bu yoqqa suzadi. Aynan ustiga kelganda bosing. Chetga tushsa, bir bo‘lagi sinadi va minora torayadi.",
    ),
    "ariq-qoshni": (
        "Ariq: suv va bog‘ haqida 3D qishloq o‘yini | Chillak",
        "Qo‘shnilar bilan suv talashing, ariq ochib bog‘ingizni sug‘oring, hosilni soting. O‘zbek qishlog‘i haqidagi 3D o‘yin, brauzerda bepul o‘ynaladi.",
        "ariq o‘yini, bog‘ o‘yini, ferma o‘yini, qishloq o‘yini, 3d o‘yin, suv o‘yini, dehqon o‘yini",
        "Qishloqda bitta ariq bor, suv esa hammaga kerak. To‘rt qo‘shni ham o‘sha suvni kutib turibdi. To‘g‘onni oching, suvni o‘z bog‘ingizga buring va daraxtlarni sug‘oring.\n\n"
        "Bog‘ga yuqoridan qarab, ariq, hovuz va devorlarni barmog‘ingiz bilan chizasiz, daraxt ekasiz. Hosilni sotib, bog‘ni kengaytirasiz. Qo‘shnilar bilan gaplashish, savdolashish, hatto ularning suv yo‘lini tarvuz bilan bekitib qo‘yish ham mumkin.\n\n"
        "Kun botganda chiroqlar yonadi. O‘yin brauzerda ochiladi, natijangiz saqlanib qoladi.",
        "Ariq bo‘yiga borib, to‘g‘onni oching\nSuvni bog‘ingizga burib, daraxtlarni sug‘oring\nYuqoridan ko‘rinishga o‘tib, yangi ariq chizing va daraxt eking\nHosilni sotib, bog‘ni kengaytiring",
        "Bu yerda hamma narsani sinab ko‘rish mumkin. G‘isht, arqon, suv va raketa haqiqiy fizika qonunlari bilan harakat qiladi.",
    ),
    "ipak-yoli": (
        "Ipak yo‘li: karvon va savdo haqida 3D o‘yin | Chillak",
        "Karvonboshi bo‘ling: Samarqanddan Halabgacha tuya karvonini yuriting, mol soting, quduq toping, bo‘rondan saqlaning. 3D o‘yin, brauzerda bepul.",
        "ipak yo‘li o‘yini, karvon o‘yini, savdo o‘yini, tuya o‘yini, strategiya o‘yini, tarixiy o‘yin, 3d o‘yin, bolalar o‘yini",
        "Siz karvonboshisiz. Bir shahardan mol olib, cho‘ldan o‘tasiz va keyingi shaharda qimmatroq sotasiz. Yo‘l Samarqanddan boshlanib, Buxoro, Marv, Nishopur, Ray, Hamadon va Bag‘dod orqali Halabgacha boradi.\n\n"
        "Yo‘lga chiqishdan oldin suv, non va o‘tin hisobini qilasiz. Suv tugasa, tuyalar yiqiladi, shuning uchun quduq topish kerak: osmondagi qushlar va burgut yo‘l ko‘rsatadi. Yo‘lda qum bo‘roni, qaroqchilar, tuya poygasi va topishmoq aytadigan donishmand uchraydi.\n\n"
        "Foydaga tuya olasiz, karvonni kuchaytirasiz va noyob topilmalar yig‘asiz. Birinchi yo‘lda ustoz hammasini ko‘rsatib boradi. O‘yin bolalarni hisoblash va reja qilishga o‘rgatadi.",
        "Bozordan suv, non va o‘tin oling, bo‘sh joyga mol yuklang\n“Yur” tugmasini yoki W ni bosing, sariq o‘q yo‘lni ko‘rsatadi\nChap tomonda barmoqni surib yoki A va D bilan buriling\nSuv kamaysa, burgutni uchirib, quduq toping\nBo‘ron kelsa, karvonni cho‘ktiring\nKeyingi shaharda molni soting va karvonni kuchaytiring",
        "",
    ),
    "amir-temur": (
        "Amir Temur yurishlari: tarixiy strategiya o‘yini | Chillak",
        "XIV asr xaritasida yurish qiling, qo‘shin tuzing va mashhur janglarda qo‘mondon bo‘ling. Amir Temur haqidagi o‘zbekcha strategiya o‘yini, Windows uchun.",
        "amir temur o‘yini, temur o‘yini, tarixiy o‘yin, strategiya o‘yini, jang o‘yini, kompyuter o‘yini, o‘zbekcha o‘yin",
        "XIV asr xaritasida yurish qilasiz. Jangda qo‘mondon bo‘lib buyruq berasiz yoki o‘zingiz safga kirasiz.\n\n"
        "Har bir yurish rejadan boshlanadi: qaysi yo‘ldan borish, qo‘shinga kimlarni olish va qachon hujum qilish. Jang maydonida otliqlar va piyodalarga hujum, himoya yoki chekinish buyrug‘ini berasiz.\n\n"
        "O‘yin kompyuter uchun tayyorlanyapti. Sevimlilarga qo‘shib qo‘ysangiz, chiqqanda oson topasiz.",
        "Xaritadan yurishni tanlang\nQo‘shin tarkibini belgilang\nJangda buyruq bering: hujum, himoya yoki chekinish",
        "XIV asr xaritasida yurish qilasiz. Jangda qo‘mondon bo‘lib buyruq berasiz yoki o‘zingiz safga kirasiz.",
    ),
    "fizika-dunyosi": (
        "Fizika dunyosi: qurish va tajriba o‘yini | Chillak",
        "Uy quring, raketa uchiring, suv oqizing va nima bo‘lishini kuzating. Fizika qonunlarini o‘yin orqali ko‘rsatadigan o‘zbekcha tajriba o‘yini.",
        "fizika o‘yini, qurish o‘yini, tajriba o‘yini, raketa o‘yini, bilim o‘yini, bolalar uchun fizika",
        "Bu yerda hamma narsani sinab ko‘rish mumkin. G‘isht, arqon, suv va raketa haqiqiy fizika qonunlari bilan harakat qiladi.\n\n"
        "To‘g‘ri yoki noto‘g‘ri javob yo‘q: narsalarni maydonga qo‘yasiz, ishga tushirasiz va natijani kuzatasiz. Uy nega qulaganini, raketa nega qiyshayganini o‘zingiz topasiz.\n\n"
        "O‘yin maktab o‘quvchilariga fizikani zerikmasdan tushunishga yordam beradi. Hozir tayyorlanyapti, tez orada brauzerda ochiladi.",
        "Pastdan narsa tanlang\nUni maydonga qo‘ying\nIshga tushiring va kuzating",
        "Bu yerda hamma narsani sinab ko‘rish mumkin. G‘isht, arqon, suv va raketa haqiqiy fizika qonunlari bilan harakat qiladi.",
    ),
    "ariq": (
        "Ariq: suv va bog‘ haqida sokin 3D o‘yin | Chillak",
        "Suv yo‘lini oching, uni boqqa olib boring va hovli qanday jonlanishini ko‘ring. Shoshilmasdan o‘ynaladigan sokin o‘zbekcha 3D o‘yin, tez orada.",
        "ariq o‘yini, bog‘ o‘yini, sokin o‘yin, dam olish o‘yini, suv o‘yini, 3d o‘yin",
        "Sokin 3D o‘yin. Suv yo‘lini ochasiz, bog‘ ko‘karadi.\n\n"
        "Bu yerda vaqt ham, raqib ham shoshirmaydi. Suvni ariq bo‘ylab boqqa olib borasiz, qurib qolgan yer asta-sekin yashillanadi, hovli jonlanadi.\n\n"
        "Ish yoki darsdan keyin dam olish uchun mos. O‘yin hozir tayyorlanyapti, tez orada brauzerda ochiladi. Sevimlilarga qo‘shib qo‘ysangiz, chiqqanda oson topasiz.",
        "",
        "Sokin 3D o‘yin. Suv yo‘lini ochasiz, bog‘ ko‘karadi.",
    ),
    "mantiq-ustaxonasi": (
        "Mantiq Ustaxonasi: mantiqiy sxema o‘yini | Chillak",
        "Simlarni ulang, sxemani ishga tushiring va kompyuter qanday o‘ylashini tushuning. 10 darajali o‘zbekcha mantiq va boshqotirma o‘yini.",
        "mantiq o‘yini, mantiqiy o‘yin, boshqotirma, sxema o‘yini, informatika o‘yini, aql o‘yini, bilim o‘yini",
        "Kompyuter qanday o‘ylashini o‘zingiz yig‘ib ko‘rasiz. 10 ta daraja bor, har biri oldingisidan qiyinroq.\n\n"
        "Har bir darajada vazifa beriladi: chiqishdagi chiroq qachon yonishi va qachon o‘chishi kerak. Siz mantiqiy darvozalarni tanlab, simlarni ulaysiz va sxemani sinab ko‘rasiz.\n\n"
        "O‘yin informatikadagi mantiq mavzusini amalda ko‘rsatadi. Hozir tayyorlanyapti, tez orada brauzerda ochiladi.",
        "Darvozani maydonga qo‘ying\nSimlarni ulang\nChiqish vazifadagidek bo‘lsa, daraja ochiladi",
        "Kompyuter qanday o‘ylashini o‘zingiz yig‘ib ko‘rasiz. 10 ta daraja bor, har biri oldingisidan qiyinroq.",
    ),
    "parchalangan-sir": (
        "Parchalangan sir: rasm topish boshqotirmasi | Chillak",
        "Parchalarni birma-bir oching va ostidagi yashirin rasmni toping. Diqqat va xotirani ishlatadigan o‘zbekcha boshqotirma o‘yini, tez orada brauzerda.",
        "rasm topish o‘yini, boshqotirma, mozaika o‘yini, pazl, diqqat o‘yini, bolalar o‘yini",
        "Rasm ko‘p parchaga bo‘lingan va yashirilgan. Parchalarni birma-bir ochib, ostida nima borligini topasiz.\n\n"
        "Har bir ochilgan bo‘lak yangi ishora beradi: rang, chiziq yoki shakl.\n\n"
        "O‘yin diqqat va kuzatuvchanlikni ishlatadi, 6 yoshdan mos. Hozir tayyorlanyapti, tez orada brauzerda ochiladi. Sevimlilarga qo‘shib qo‘ysangiz, chiqqanda oson topasiz.",
        "",
        "",
    ),
    "jonli-orol": (
        "Jonli orol: sokin orol o‘yini o‘zbek tilida | Chillak",
        "Kichik orolni jonlantiring va undagi hayot qanday o‘zgarishini kuzating. Shoshirmaydigan, dam olish uchun o‘zbekcha o‘yin, tez orada brauzerda.",
        "orol o‘yini, sokin o‘yin, dam olish o‘yini, tabiat o‘yini, bolalar o‘yini",
        "Dengiz o‘rtasida kichik orol bor. Siz uni asta-sekin jonlantirasiz va nimalar o‘zgarishini kuzatasiz.\n\n"
        "O‘yinda shoshilish shart emas: raqib yo‘q, yutqazish ham yo‘q. Orolga qarab o‘tirishning o‘zi ham dam olish.\n\n"
        "6 yoshdan mos. O‘yin hozir tayyorlanyapti, tez orada brauzerda ochiladi. Sevimlilarga qo‘shib qo‘ysangiz, chiqqanda oson topasiz.",
        "",
        "",
    ),
}

BOLIMLAR = {
    "tezkor": ("Tezkor o‘yinlar: 1-3 daqiqalik, o‘zbek tilida | Chillak", "Tanaffusda yoki yo‘lda o‘ynash uchun 1-3 daqiqalik o‘zbekcha o‘yinlar. O‘rnatish kerak emas, telefon va kompyuterda brauzerning o‘zida ochiladi."),
    "boshqotirma": ("Boshqotirma va mantiq o‘yinlari o‘zbek tilida | Chillak", "Mantiq, diqqat va xotirani ishlatadigan o‘zbekcha boshqotirma o‘yinlari. Bolalar va kattalar uchun, telefon va kompyuterda brauzerda o‘ynaladi."),
    "strategiya": ("Strategiya o‘yinlari o‘zbek tilida | Chillak", "Reja, savdo va jang haqidagi o‘zbekcha strategiya o‘yinlari: karvon yuriting, qo‘shin tuzing, boylik orttiring. Brauzerda va kompyuterda."),
    "dam-olish": ("Dam olish uchun sokin o‘yinlar o‘zbek tilida | Chillak", "Shoshirmaydigan, sokin o‘zbekcha o‘yinlar: bog‘ ko‘kartiring, orolni jonlantiring. Ish yoki darsdan keyin dam olish uchun, brauzerda ochiladi."),
    "tajriba": ("Tajriba va qurish o‘yinlari o‘zbek tilida | Chillak", "Quring, sinab ko‘ring va kuzating: fizika va tajriba haqidagi o‘zbekcha o‘yinlar. Maktab o‘quvchilari uchun qiziqarli va foydali."),
}


def yoz(apps, _):
    Oyin, Kategoriya, Sozlama = (apps.get_model("market", m) for m in ("Oyin", "Kategoriya", "Sozlama"))
    Sozlama.objects.filter(bosh_matn="").update(bosh_matn=Sozlama._meta.get_field("bosh_matn").default)
    for slug, (sarlavha, tavsif) in BOLIMLAR.items():
        Kategoriya.objects.filter(slug=slug, seo_sarlavha="", seo_tavsif="").update(seo_sarlavha=sarlavha, seo_tavsif=tavsif)
    for o in Oyin.objects.filter(slug__in=OYINLAR):
        sarlavha, tavsif, kalit, haqida, qadamlar, eski = OYINLAR[o.slug]
        # Paneldan yozilgan matnga tegilmaydi
        o.seo_sarlavha, o.seo_tavsif, o.kalit_sozlar = o.seo_sarlavha or sarlavha, o.seo_tavsif or tavsif, o.kalit_sozlar or kalit
        if o.slug == "ariq-qoshni" and o.qisqa == "Fizika dunyos":
            # Bu kartaga Fizika dunyosining matni adashib ko'chirilgan edi
            o.qisqa, o.boshqaruv = "Suvni bog‘ingizga buring, daraxt eking va hosilni soting", ""
        if o.tavsif.strip() in ("", eski):
            o.tavsif = haqida
        o.boshqaruv = o.boshqaruv.strip() or qadamlar
        o.save()


class Migration(migrations.Migration):
    dependencies = [("market", "0011_seo")]
    operations = [migrations.RunPython(yoz, migrations.RunPython.noop)]
