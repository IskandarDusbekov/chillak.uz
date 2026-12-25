import json
import re

from django.conf import settings
from django.db.models import F, Max
from django.http import FileResponse, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.clickjacking import xframe_options_exempt
from django.views.decorators.http import require_POST
from django.views.static import serve

from . import oyin_zip, seo, statistika, xona
from .hisob import SEANS, kirgiz, kop_sorov
from .models import BoshQator, Hisob, Kategoriya, KirishSorovi, Oyin, Sahifa, Saqlash, Sozlama, Voqea

FILTRLAR = {
    "hammasi": ("Hammasi", lambda o: True),
    "brauzer": ("Brauzerda", lambda o: o.brauzerda),
    "windows": ("Windows", lambda o: o.windowsda),
    "bepul": ("Bepul", lambda o: o.tolov == Oyin.Tolov.BEPUL),
    "yangi": ("Yangi", lambda o: o.yangi),
}


def bolimlar():
    """Kamida bitta ko'rinadigan o'yini bor bo'limlar."""
    return Kategoriya.objects.filter(oyinlar__in=Oyin.objects.korinadigan()).distinct()


def sodda(matn):
    """Qidiruv uchun: "o‘yin", "o'yin" va "oyin" bir xil topiladi."""
    return "".join(h for h in matn.lower() if h.isalnum() or h == " ").replace("ʻ", "").replace("ʼ", "")


def bosh(request):
    hammasi = list(Oyin.objects.korinadigan())
    statistika.yoz(request, Voqea.Tur.BOSH)
    javob = render(
        request,
        "market/bosh.html",
        {
            "faol": "bosh",
            "seo": seo.bosh(request, hammasi),
            "bolimlar": bolimlar(),
            "bannerlar": [o for o in hammasi if o.bannerda],
            "qatorlar": [(q, q.royxat(hammasi)) for q in BoshQator.objects.filter(korinadi=True).select_related("kategoriya")],
        },
    )
    return statistika.kuki_qoy(request, javob)


def royxat(request, asos, **qoshimcha):
    """Katalog va kategoriya sahifasi: qidiruv va bitta filtr."""
    q = request.GET.get("q", "").strip()[:60]
    tur = request.GET.get("tur", "")
    tur = tur if tur in FILTRLAR else "hammasi"
    kalit = sodda(q)
    topilgan = [
        o
        for o in asos
        if FILTRLAR[tur][1](o) and kalit in sodda(f"{o.nom} {o.qisqa} {o.kategoriya.nom} {o.kalit_sozlar}")
    ]
    return render(
        request,
        "market/oyinlar.html",
        {
            "faol": "oyinlar",
            "q": q,
            "tur": tur,
            "filtrlar": [(k, v[0]) for k, v in FILTRLAR.items()],
            "oyinlar": topilgan,
            "bolimlar": bolimlar(),
            # Qidiruv natijasi va bo'sh sahifa Google'ga kerak emas
            "seo": seo.katalog(request, qoshimcha.get("k"), topilgan) if topilgan and not q and tur == "hammasi" else None,
            **qoshimcha,
        },
    )


def oyinlar(request):
    return royxat(request, Oyin.objects.korinadigan())


def kategoriya(request, slug):
    k = get_object_or_404(bolimlar(), slug=slug)
    return royxat(request, k.oyinlar.korinadigan(), k=k)


def oyin(request, slug):
    # Qoralamani saytdagidek ko'rish faqat adminga ochiq
    asos = Oyin.objects.select_related("kategoriya") if request.user.is_staff else Oyin.objects.korinadigan()
    o = get_object_or_404(asos.prefetch_related("skrinshotlar"), slug=slug)
    boshqalar = list(Oyin.objects.korinadigan().exclude(pk=o.pk))
    boshqalar.sort(key=lambda b: b.kategoriya_id != o.kategoriya_id)
    statistika.yoz(request, Voqea.Tur.SAHIFA, o)
    versiyalar = list(o.versiyalar.all())
    malumot = {
        "o": o,
        "boshqalar": boshqalar[:4],
        "versiyalar": versiyalar,
        "seo": seo.oyin(request, o, versiyalar) if o.holat != Oyin.Holat.QORALAMA else None,
    }
    return statistika.kuki_qoy(request, render(request, "market/oyin.html", malumot))


@never_cache
def oyna(request, slug):
    o = get_object_or_404(Oyin.objects.korinadigan(), slug=slug)
    if not (o.tayyor and o.brauzer_manzil):
        return redirect(o)
    voqea = statistika.yoz(request, Voqea.Tur.OYNADI, o)
    if voqea:
        Oyin.objects.filter(pk=o.pk).update(ochilgan=F("ochilgan") + 1)
    s = Saqlash.objects.filter(hisob=request.hisob, oyin=o).first() if request.hisob else None
    saqlash = {
        "slug": o.slug,
        "hisob": str(request.hisob.pk) if request.hisob else "",
        "saqlangan": {"malumot": s.malumot, "belgi": s.belgi, "qabul": s.qabul} if s else None,
        "kirish": kirish_ochiq(),
    }
    malumot = {"o": o, "voqea": voqea, "saqlash": saqlash}
    return statistika.kuki_qoy(request, render(request, "market/oyna.html", malumot))


BELGI = re.compile(r"[0-9a-f]{24}\Z")
ENG_KATTA_NATIJA = 300_000


@require_POST
def natija_saqlash(request, slug):
    """O'yin natijasini hisobga yozadi. Boshqa qurilma undan keyin yozgan bo'lsa, 409: ustidan yozilmaydi."""
    # Boshqa oynada hisob almashgan bo'lsa, birovning natijasi bu hisobga tushmasin
    if not request.hisob or request.POST.get("hisob") != str(request.hisob.pk):
        return HttpResponse(status=403)
    o = get_object_or_404(Oyin.objects.korinadigan(), slug=slug)
    matn, belgi, qurilma = (request.POST.get(k, "") for k in ("malumot", "belgi", "qurilma"))
    try:
        natija = json.loads(matn) if len(matn) <= ENG_KATTA_NATIJA else None
    except (ValueError, RecursionError):
        natija = None
    if (
        not (BELGI.match(belgi) and BELGI.match(qurilma))
        or not isinstance(natija, dict)
        or len(natija) > 50
        or not all(isinstance(v, str) for v in natija.values())
    ):
        return HttpResponse(status=400)
    yangi = {"malumot": natija, "belgi": belgi}
    s, yaratildi = Saqlash.objects.get_or_create(
        hisob=request.hisob, oyin=o, defaults=yangi | {"qabul": {qurilma: belgi}}
    )
    if yaratildi:
        return HttpResponse(status=204)
    if s.belgi not in request.POST.get("asoslar", "").split():
        return HttpResponse(status=409)
    # Oxirgi 10 ta qurilma yetadi
    qabul = dict([*((k, v) for k, v in s.qabul.items() if k != qurilma), (qurilma, belgi)][-10:])
    # Shartda eski belgi turadi: ikki qurilma bir paytda yozsa, faqat bittasi o'tadi
    yozildi = Saqlash.objects.filter(pk=s.pk, belgi=s.belgi).update(**yangi, qabul=qabul, vaqt=timezone.now())
    return HttpResponse(status=204 if yozildi else 409)


def yuklash(request, slug):
    o = get_object_or_404(Oyin.objects.korinadigan(), slug=slug)
    if not (o.tayyor and o.windows_havola):
        return redirect(o)
    statistika.yoz(request, Voqea.Tur.YUKLADI, o)
    return statistika.kuki_qoy(request, redirect(o.windows_havola))


def zip_yuklash(request, slug):
    o = get_object_or_404(Oyin.objects.korinadigan(), slug=slug)
    if not (o.tayyor and o.zip_bor):
        return redirect(o)
    statistika.yoz(request, Voqea.Tur.YUKLADI, o)
    nom = f"{o.slug}-{o.versiya}.zip" if o.versiya else f"{o.slug}.zip"
    return statistika.kuki_qoy(request, FileResponse(oyin_zip.yig(o), as_attachment=True, filename=nom))


@require_POST
def vaqt(request, pk):
    """O'yin oynasi har 30 soniyada va yopilganda necha soniya o'ynalganini aytadi."""
    v = get_object_or_404(Voqea, pk=pk, mehmon=statistika.mehmon(request) or "-")
    soniya = request.POST.get("soniya", "")
    if soniya.isdecimal():
        otgan = int((timezone.now() - v.vaqt).total_seconds()) + 5
        v.soniya = max(v.soniya, min(int(soniya[:6]), otgan, 4 * 3600))
        v.yangilandi = timezone.now()
        v.save(update_fields=["soniya", "yangilandi"])
    return HttpResponse(status=204)


@csrf_exempt
@require_POST
def xona_sinov(request):
    """Kompyuterda sinash uchun. Serverda buni alohida xizmat bajaradi: manage.py xona"""
    holat, tana = xona.javob(request.body, request.META["REMOTE_ADDR"])
    xona.saqla()
    return HttpResponse(tana, status=holat, content_type="application/json")


@xframe_options_exempt
def oyin_fayl(request, yol):
    javob = serve(request, yol + "index.html" if yol.endswith("/") else yol, document_root=settings.OYIN_PAPKA)
    # Yangi versiya chiqqanda brauzer eski fayllar bilan aralashtirib yubormasin
    javob["Cache-Control"] = "no-cache"
    return javob


def sevimlilar(request):
    return render(request, "market/sevimlilar.html", {"faol": "sevimlilar", "oyinlar": Oyin.objects.korinadigan()})


@never_cache
def kabinet(request):
    malumot = {"faol": "kabinet", "kirish_ochiq": kirish_ochiq()}
    if request.hisob:
        oxirgi = dict(
            Voqea.objects.filter(hisob=request.hisob, tur=Voqea.Tur.OYNADI).values_list("oyin").annotate(Max("vaqt"))
        )
        oynalgan = [o for o in Oyin.objects.korinadigan() if o.pk in oxirgi]
        malumot["oynalgan"] = sorted(oynalgan, key=lambda o: oxirgi[o.pk], reverse=True)[:4]
        malumot["sevganlar"] = request.hisob.sevimlilar.korinadigan()
    return render(request, "market/kabinet.html", malumot)


def kirish_ochiq():
    return bool(settings.BOT_TOKEN and settings.BOT_NOMI and Sozlama.ol().kirish_yoqilgan)


def mening_sorovim(request):
    return KirishSorovi.yaroqli().filter(pk=request.session.get("sorov"))


@never_cache
def kirish(request):
    if request.hisob or not kirish_ochiq():
        return redirect("kabinet")
    if request.method == "POST":
        if rad := kop_sorov(request, "kirish", 10, 600):
            return rad
        sorov, token = KirishSorovi.boshla(statistika.qurilma(request))
        request.session["sorov"] = sorov.pk
        javob = redirect("kirish")
        # Tokenning o'zi bazaga yozilmaydi, faqat shu brauzerda turadi
        javob.set_signed_cookie(
            "kirish_token", token, max_age=300, httponly=True, samesite="Lax", secure=not settings.DEBUG
        )
        return javob
    sorov = mening_sorovim(request).first()
    token = request.get_signed_cookie("kirish_token", "", max_age=300)
    if not (sorov and token):
        return redirect("kabinet")
    havola = f"https://t.me/{settings.BOT_NOMI}?start={token}"
    return render(request, "market/kirish.html", {"faol": "kabinet", "sorov": sorov, "havola": havola})


@never_cache
def kirish_holati(request):
    sorov = mening_sorovim(request).first()
    return JsonResponse({"holat": sorov.holat if sorov else "eskirdi"})


@require_POST
def kirish_tugat(request):
    sorov = mening_sorovim(request).filter(holat=KirishSorovi.Holat.TASDIQLANDI, hisob__bloklangan=False).first()
    # update() bitta so'rovni ikki marta ishlatib bo'lmasligini kafolatlaydi
    if not sorov or not KirishSorovi.objects.filter(pk=sorov.pk, holat=KirishSorovi.Holat.TASDIQLANDI).update(
        holat=KirishSorovi.Holat.ISHLATILDI
    ):
        return redirect("kabinet")
    request.session.pop("sorov", None)
    kirgiz(request, sorov.hisob)
    Hisob.objects.filter(pk=sorov.hisob_id).update(kirgan=timezone.now())
    statistika.yoz(request, Voqea.Tur.KIRDI)
    try:
        sluglar = json.loads(request.POST.get("sevimlilar", ""))
    except ValueError:
        sluglar = []
    if isinstance(sluglar, list):
        sluglar = [s for s in sluglar[:200] if isinstance(s, str)]
        sorov.hisob.sevimlilar.add(*Oyin.objects.korinadigan().filter(slug__in=sluglar))
    return statistika.kuki_qoy(request, redirect("kabinet"))


@require_POST
def chiqish(request):
    request.session.pop(SEANS, None)
    request.session.cycle_key()
    return redirect("bosh")


@require_POST
def hammadan_chiqish(request):
    if request.hisob:
        request.hisob.hammadan_chiqar()
    return chiqish(request)


@require_POST
def hisob_ochirish(request):
    if request.hisob:
        # Statistikadagi yozuvlar qoladi, lekin endi hech kimga bog'lanmaydi
        request.hisob.delete()
    return chiqish(request)


@require_POST
def sevimli(request):
    if not request.hisob:
        return HttpResponse(status=403)
    o = get_object_or_404(Oyin.objects.korinadigan(), slug=request.POST.get("slug", ""))
    if request.POST.get("bor") == "1":
        request.hisob.sevimlilar.add(o)
    else:
        request.hisob.sevimlilar.remove(o)
    return HttpResponse(status=204)


def sahifa(request, slug="yordam"):
    asos = Sahifa.objects.all() if request.user.is_staff else Sahifa.objects.filter(korinadi=True)
    s = get_object_or_404(asos, slug=slug)
    return render(request, "market/sahifa.html", {"s": s, "seo": seo.sahifa(request, s) if s.korinadi else None})


def topilmadi(request, exception):
    return render(request, "market/404.html", status=404)
