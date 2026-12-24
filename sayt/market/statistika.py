"""Voqealarni yozish va admin panel uchun hisoblash. Shaxsiy ma'lumot olinmaydi: tasodifiy tashrif belgisi, xolos."""

import re
import uuid
from collections import defaultdict
from datetime import datetime, time, timedelta

from django.conf import settings
from django.db.models import CharField, Count, Max, Min, Q, Sum
from django.db.models.functions import Cast, Coalesce
from django.utils import timezone

from .models import Hisob, Oyin, Voqea

KUKI = "mehmon"
KAM_ODAM = 100  # REJA.md, 12-bo'lim: shuncha odam boshlamaguncha xulosa chiqarilmaydi
_belgi = re.compile(r"[0-9a-f]{32}")
_robot = re.compile(r"bot|crawl|spider|preview|slurp", re.I)


def mehmon(request):
    b = request.COOKIES.get(KUKI, "")
    return b if _belgi.fullmatch(b) else ""


def sanaladi(request):
    """Admin o'zi sinab ko'rgani va qidiruv robotlari hisobga kirmaydi."""
    return not request.user.is_staff and not _robot.search(request.headers.get("User-Agent", ""))


def qurilma(request):
    ua = request.headers.get("User-Agent", "")
    tizim = next(
        (n for b, n in [("Android", "Android"), ("iPhone", "iPhone"), ("iPad", "iPad"), ("Windows", "Windows"), ("Mac OS", "Mac"), ("Linux", "Linux")] if b in ua),
        "Noma'lum qurilma",
    )
    brauzer = next(
        (n for b, n in [("Edg", "Edge"), ("OPR", "Opera"), ("YaBrowser", "Yandex"), ("Firefox", "Firefox"), ("Chrome", "Chrome"), ("Safari", "Safari")] if b in ua),
        "",
    )
    return ", ".join(filter(None, [tizim, brauzer]))


def yoz(request, tur, oyin=None):
    if not sanaladi(request):
        return None
    request.yangi_mehmon = mehmon(request) or getattr(request, "yangi_mehmon", "") or uuid.uuid4().hex
    return Voqea.objects.create(
        tur=tur, oyin=oyin, mehmon=request.yangi_mehmon, hisob=request.hisob, qurilma=qurilma(request)
    )


def kuki_qoy(request, javob):
    b = getattr(request, "yangi_mehmon", "")
    if b and b != request.COOKIES.get(KUKI):
        javob.set_cookie(KUKI, b, max_age=365 * 86400, httponly=True, samesite="Lax", secure=not settings.DEBUG)
    return javob


def qaytganlar(birinchi, kunlar, bugun):
    """Birinchi o'ynagan kunining ertasiga ham o'ynaganlar. Ertangi kuni hali tugamaganlar kirmaydi."""
    asos = [m for m, k in birinchi.items() if k < bugun - timedelta(days=1)]
    return sum(birinchi[m] + timedelta(days=1) in kunlar[m] for m in asos), len(asos)


def foiz(qism, jami):
    return round(100 * qism / jami) if jami else None


def davr_boshi(davr):
    """Davrning birinchi kuni; 0 bo'lsa, butun tarix (None)."""
    return timezone.localdate() - timedelta(days=davr - 1) if davr else None


def davrda(voqealar, davr):
    boshi = davr_boshi(davr)
    if not boshi:
        return voqealar
    return voqealar.filter(vaqt__gte=timezone.make_aware(datetime.combine(boshi, time.min)))


def ustun(sonlar):
    """[(nom, son)] -> grafik ustunlari, balandligi eng kattasiga nisbatan foizda."""
    eng = max((s for _, s in sonlar), default=0)
    return {"eng": eng, "ustunlar": [{"nom": n, "soni": s, "balandlik": round(100 * s / eng) if eng else 0} for n, s in sonlar]}


def hisobot(davr, oyin=None):
    """Oxirgi `davr` kun, bugun ham kiradi. 0 bo'lsa, hammasi. `oyin` berilsa, faqat o'sha o'yin."""
    bugun = timezone.localdate()
    asos = Voqea.objects.filter(oyin=oyin) if oyin else Voqea.objects.all()
    boshi = davr_boshi(davr)
    if not boshi:
        ilk = asos.aggregate(b=Min("vaqt"))["b"]
        boshi = timezone.localtime(ilk).date() if ilk else bugun
    mehmonlar, korgan, boshlagan = set(), defaultdict(set), defaultdict(set)
    vaqtlar, marta, yuklash, kunlik = defaultdict(list), defaultdict(int), defaultdict(set), defaultdict(set)
    soatlik = [0] * 24
    birinchi, kunlar = defaultdict(dict), defaultdict(lambda: defaultdict(set))
    chegara = timezone.make_aware(datetime.combine(boshi, time.min))
    # O'ynashlar butun tarixdan olinadi, aks holda eski o'yinchi yangi bo'lib ko'rinadi
    qator = asos.filter(Q(tur=Voqea.Tur.OYNADI) | Q(vaqt__gte=chegara)).order_by("vaqt")
    for tur, pk, kim, vaqt, soniya in qator.values_list("tur", "oyin_id", "mehmon", "vaqt", "soniya").iterator():
        mahalliy = timezone.localtime(vaqt)
        kun = mahalliy.date()
        if tur == Voqea.Tur.OYNADI:
            for kalit in (pk, None):
                birinchi[kalit].setdefault(kim, kun)
                kunlar[kalit][kim].add(kun)
        if kun < boshi:
            continue
        mehmonlar.add(kim)
        if tur == Voqea.Tur.SAHIFA:
            korgan[pk].add(kim)
        elif tur == Voqea.Tur.YUKLADI:
            yuklash[pk].add(kim)
        elif tur == Voqea.Tur.OYNADI:
            boshlagan[pk].add(kim)
            marta[pk] += 1
            kunlik[kun].add(kim)
            soatlik[mahalliy.hour] += 1
            if soniya:
                vaqtlar[pk].append(soniya)

    def qaytish(kalit):
        davrdagi = {m: k for m, k in birinchi[kalit].items() if k >= boshi}
        return foiz(*qaytganlar(davrdagi, kunlar[kalit], bugun))

    def ortacha(sonlar):
        return round(sum(sonlar) / len(sonlar)) if sonlar else 0

    oyinlar = []
    for o in [oyin] if oyin else Oyin.objects.select_related("kategoriya"):
        k, b = korgan[o.pk], boshlagan[o.pk]
        oyinlar.append(
            {
                "o": o,
                "korgan": len(k),
                "boshlagan": len(b),
                "marta": marta[o.pk],
                "jami": sum(vaqtlar[o.pk]),
                "ulush": foiz(len(k & b), len(k)) if o.tayyor else None,
                "ortacha": ortacha(vaqtlar[o.pk]),
                "qaytgan": qaytish(o.pk),
                "yuklagan": len(yuklash[o.pk]),
                "kam": len(b) < KAM_ODAM,
            }
        )
    oyinlar.sort(key=lambda q: (-q["jami"], -q["boshlagan"], -q["korgan"]))
    hammasi = [s for v in vaqtlar.values() for s in v]
    # Juda uzun davrda grafik o'qilmay qoladi, oxirgi 90 kun yetadi
    kunlar_soni = min((bugun - boshi).days + 1, 90)
    chizma = [bugun - timedelta(days=i) for i in reversed(range(kunlar_soni))]
    return {
        "davr": davr,
        "tashrif": len(mehmonlar),
        "oynagan": len(set().union(*boshlagan.values())),
        "marta": sum(marta.values()),
        "jami": sum(hammasi),
        "ortacha": ortacha(hammasi),
        "qaytgan": qaytish(None),
        "oyinlar": oyinlar,
        "kunlik": ustun([(k.strftime("%d.%m"), len(kunlik[k])) for k in chizma]),
        "soatlik": ustun([(f"{i:02}:00", s) for i, s in enumerate(soatlik)]),
        "kam_odam": KAM_ODAM,
    }


# Odam: kirgan bo'lsa hisobi, aks holda brauzerining tasodifiy belgisi
KIM = Coalesce(Cast("hisob_id", CharField()), "mehmon")


def reyting(davr, oyin=None, kirganlar=False):
    """O'yinchilar jami o'ynagan vaqti bo'yicha."""
    v = davrda(Voqea.objects.filter(tur=Voqea.Tur.OYNADI), davr)
    if oyin:
        v = v.filter(oyin=oyin)
    if kirganlar:
        v = v.filter(hisob__isnull=False)
    return (
        v.annotate(kim=KIM)
        .values("kim")
        .annotate(jami=Sum("soniya"), marta=Count("pk"), oyinlar=Count("oyin", distinct=True), oxirgi=Max("vaqt"))
        .order_by("-jami", "-marta", "kim")
    )


def ismlar(kalitlar):
    """{kalit: ko'rsatiladigan nom}. Hisob raqami 32 belgidan qisqa, tashrif belgisi esa doim 32 belgi."""
    kalitlar = set(kalitlar)
    hisoblar = Hisob.objects.in_bulk([int(k) for k in kalitlar if len(k) < 32])
    return {k: hisoblar[int(k)].ism if len(k) < 32 else f"Mehmon {k[:5]}" for k in kalitlar if len(k) == 32 or int(k) in hisoblar}


def odamlar(qatorlar, davr, oyin=None):
    """Reyting sahifasidagi qatorlarga ism va eng ko'p o'ynagan o'yinini qo'shadi."""
    qatorlar = list(qatorlar)
    kalitlar = [q["kim"] for q in qatorlar]
    nomlar, sevimli = ismlar(kalitlar), {}
    v = davrda(Voqea.objects.filter(tur=Voqea.Tur.OYNADI), davr).annotate(kim=KIM).filter(kim__in=kalitlar)
    if oyin:
        v = v.filter(oyin=oyin)
    for q in v.values("kim", "oyin__nom").annotate(s=Sum("soniya"), n=Count("pk")).order_by("s", "n"):
        sevimli[q["kim"]] = q["oyin__nom"]
    for q in qatorlar:
        q["ism"], q["sevimli"], q["kirgan"] = nomlar.get(q["kim"], "?"), sevimli.get(q["kim"], ""), len(q["kim"]) < 32
    return qatorlar


def hozir_oynayotganlar():
    v = Voqea.objects.filter(tur=Voqea.Tur.OYNADI, yangilandi__gt=timezone.now() - timedelta(seconds=90))
    v = list(v.annotate(kim=KIM).select_related("oyin").order_by("-yangilandi"))
    nomlar = ismlar(x.kim for x in v)
    return [(x, nomlar.get(x.kim, "?")) for x in v]
