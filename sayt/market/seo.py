"""Qidiruv tizimlari uchun: sahifa sarlavhasi, tavsifi, ulashish rasmi, JSON-LD, sitemap va robots."""

from django.conf import settings
from django.http import HttpResponse
from django.shortcuts import render
from django.templatetags.static import static
from django.urls import reverse

from .models import Kategoriya, Oyin, Sahifa, Sozlama

# Google natijada taxminan shuncha belgini ko'rsatadi
SARLAVHA = (30, 65)
TAVSIF = (100, 165)


def qisqart(matn, eng_kop):
    matn = " ".join(matn.split())
    return matn if len(matn) <= eng_kop else matn[: eng_kop - 1].rsplit(" ", 1)[0].rstrip(".,:;") + "…"


def sarlavha(x):
    """O'yin, bo'lim yoki matnli sahifaning Google sarlavhasi. Yozilmagan bo'lsa, o'zi yasaladi."""
    if x.seo_sarlavha:
        return x.seo_sarlavha
    if isinstance(x, Oyin):
        if x.tayyor and x.brauzer_manzil:
            return f"{x.nom}: brauzerda {'bepul ' if x.tolov == Oyin.Tolov.BEPUL else ''}o‘ynang | Chillak"
        return f"{x.nom}: o‘zbekcha o‘yin | Chillak"
    return f"{x.nom} o‘yinlari o‘zbek tilida | Chillak" if isinstance(x, Kategoriya) else f"{x.nom} | Chillak"


def tavsif(x):
    if x.seo_tavsif:
        return x.seo_tavsif
    if isinstance(x, Oyin):
        return qisqart(f"{x.qisqa}. {x.tavsif}" if x.tavsif else f"{x.qisqa}. O‘zbekcha o‘yin, {x.yosh} yoshdan.", TAVSIF[1])
    if isinstance(x, Kategoriya):
        nomlar = ", ".join(o.nom for o in x.oyinlar.korinadigan()[:4])
        return qisqart(f"{x.nom}: {x.izoh.lower()}. {nomlar}. O‘zbek tilida, brauzerda o‘ynang.", TAVSIF[1])
    return qisqart(x.matn.replace("## ", "").replace("- ", ""), TAVSIF[1])


def tekshir(o):
    """[(bajarildi, nima, qayerda)]: o'yin Google'da yaxshi chiqishi uchun shartlar. qayerda: tahrirlash sahifasidagi bo'lim."""
    s, t = len(o.seo_sarlavha), len(o.seo_tavsif)
    return [
        (SARLAVHA[0] <= s <= SARLAVHA[1], "Google sarlavhasi 30-65 belgi", "seo"),
        (TAVSIF[0] <= t <= TAVSIF[1], "Google tavsifi 100-165 belgi", "seo"),
        (len([k for k in o.kalit_sozlar.split(",") if k.strip()]) >= 3, "kamida 3 ta kalit so‘z", "seo"),
        (len(o.tavsif) >= 300, "o‘yin haqida kamida 300 belgi matn", "asosiy"),
        (len(o.qadamlar) >= 3, "qanday o‘ynalishi 3 qadamda", "asosiy"),
        (not o.rasm_vaqtinchalik, "o‘yindan olingan muqova", "rasm"),
        (len(o.rasmlar) >= 2, "kamida 2 ta rasm", "rasm"),
    ]


def ball(o):
    natija = [b for b, *_ in tekshir(o)]
    return round(100 * sum(natija) / len(natija))


def yasa(request, sarlavha, tavsif, rasm="", rasm_izoh="", jsonld=()):
    """asos.html dagi meta teglar. Bu berilmagan sahifa Google'ga yopiq turadi."""
    soz = Sozlama.ol()
    rasm = rasm or (soz.ulashish_rasmi.url if soz.ulashish_rasmi else static("market/ulashish.jpg"))
    return {
        "sarlavha": sarlavha,
        "tavsif": tavsif,
        "manzil": request.build_absolute_uri(request.path),
        "rasm": request.build_absolute_uri(rasm),
        "rasm_izoh": rasm_izoh or sarlavha,
        "jsonld": [{"@context": "https://schema.org", **j} for j in jsonld],
    }


def izma(request, *bandlar):
    """Google natijasida manzil o'rniga chiqadigan yo'l."""
    return {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i, "name": nom, "item": request.build_absolute_uri(m)}
            for i, (nom, m) in enumerate([("Bosh sahifa", reverse("bosh")), *bandlar], 1)
        ],
    }


def royxat_ld(request, oyinlar):
    return {
        "@type": "ItemList",
        "itemListElement": [
            {"@type": "ListItem", "position": i, "name": o.nom, "url": request.build_absolute_uri(o.get_absolute_url())}
            for i, o in enumerate(oyinlar, 1)
        ],
    }


def bosh(request, oyinlar):
    soz, m = Sozlama.ol(), request.build_absolute_uri(reverse("bosh"))
    tashkilot = {
        "@type": "Organization",
        "name": "Chillak",
        "url": m,
        "logo": request.build_absolute_uri(static("market/ulashish.jpg")),
        "sameAs": [h for h in (soz.telegram_kanal, soz.instagram, soz.youtube) if h],
    }
    sayt = {"@type": "WebSite", "name": "Chillak", "url": m, "inLanguage": "uz"}
    return yasa(request, soz.qidiruv_sarlavha, soz.qidiruv_tavsif, jsonld=[sayt, tashkilot, royxat_ld(request, oyinlar)])


def katalog(request, k, oyinlar):
    if k:
        yol = izma(request, ("O‘yinlar", reverse("oyinlar")), (k.nom, k.get_absolute_url()))
        return yasa(request, sarlavha(k), tavsif(k), jsonld=[yol, royxat_ld(request, oyinlar)])
    nomlar = ", ".join(o.nom for o in oyinlar[:4])
    matn = qisqart(f"O‘zbek tilidagi barcha o‘yinlar bir joyda: {nomlar}. Telefon va kompyuterda, brauzerning o‘zida o‘ynang.", TAVSIF[1])
    yol = izma(request, ("O‘yinlar", reverse("oyinlar")))
    return yasa(request, "Barcha o‘zbekcha o‘yinlar: bepul, brauzerda | Chillak", matn, jsonld=[yol, royxat_ld(request, oyinlar)])


def oyin(request, o, versiyalar):
    m = request.build_absolute_uri(o.get_absolute_url())
    rasmlar = list(dict.fromkeys(r for r in (o.banner_rasm, o.muqova_rasm, *(r for r, _ in o.rasmlar)) if r))
    ld = {
        "@type": "VideoGame",
        "name": o.nom,
        "url": m,
        "description": o.tavsif or o.qisqa,
        "image": [request.build_absolute_uri(r) for r in rasmlar],
        "genre": o.kategoriya.nom,
        "inLanguage": "uz",
        "applicationCategory": "GameApplication",
        "gamePlatform": [n for bor, n in ((o.brauzerda, "Web browser"), (o.windowsda, "PC")) if bor],
        "operatingSystem": ", ".join(n for bor, n in ((o.brauzerda, "Android, iOS, Windows, macOS"), (o.windowsda and not o.brauzerda, "Windows")) if bor),
        "typicalAgeRange": f"{o.yosh}-",
        "publisher": {"@type": "Organization", "name": "Chillak", "url": request.build_absolute_uri(reverse("bosh"))},
    }
    if o.kalit_sozlar:
        ld["keywords"] = o.kalit_sozlar
    if versiyalar:
        ld |= {"softwareVersion": versiyalar[0].raqam, "dateModified": versiyalar[0].chiqqan.date().isoformat()}
    if o.tayyor and (o.tolov == Oyin.Tolov.BEPUL or o.narx):
        ld["offers"] = {"@type": "Offer", "price": o.narx or 0, "priceCurrency": "UZS", "availability": "https://schema.org/InStock", "url": m}
    yol = izma(request, ("O‘yinlar", reverse("oyinlar")), (o.kategoriya.nom, o.kategoriya.get_absolute_url()), (o.nom, o.get_absolute_url()))
    return yasa(request, sarlavha(o), tavsif(o), o.banner_rasm, f"{o.nom} o‘yini", [ld, yol])


def sahifa(request, s):
    return yasa(request, sarlavha(s), tavsif(s), jsonld=[izma(request, (s.nom, s.get_absolute_url()))])


def ochiq_sahifalar():
    """Sitemapdagi hamma manzil: (yo'l, oxirgi o'zgargan kun yoki None, rasmlar)."""
    from .views import bolimlar

    oyinlar = list(Oyin.objects.korinadigan().prefetch_related("versiyalar", "skrinshotlar"))
    natija = [(reverse("bosh"), None, []), (reverse("oyinlar"), None, [])]
    natija += [(k.get_absolute_url(), None, []) for k in bolimlar()]
    for o in oyinlar:
        chiqqan = [v.chiqqan for v in o.versiyalar.all()]
        rasmlar = dict.fromkeys(r for r in (o.muqova_rasm, *(r for r, _ in o.rasmlar)) if r)
        natija.append((o.get_absolute_url(), max([o.qoshilgan, *chiqqan]), list(rasmlar)))
    return natija + [(s.get_absolute_url(), None, []) for s in Sahifa.objects.filter(korinadi=True)]


def sitemap(request):
    m = request.build_absolute_uri
    qatorlar = [(m(yol), kun, [m(r) for r in rasmlar]) for yol, kun, rasmlar in ochiq_sahifalar()]
    return render(request, "market/sitemap.xml", {"qatorlar": qatorlar}, content_type="application/xml")


def robots(request):
    # Panel manzili bu yerga yozilmaydi: robots.txt hammaga ochiq
    qatorlar = ["User-agent: *", "Disallow: /men/", "Disallow: /o/*/yuklash/", "Disallow: /o/*/zip/", ""]
    if settings.DEBUG:
        qatorlar = ["User-agent: *", "Disallow: /", ""]
    return HttpResponse("\n".join([*qatorlar, f"Sitemap: {request.build_absolute_uri(reverse('sitemap'))}", ""]), content_type="text/plain; charset=utf-8")
