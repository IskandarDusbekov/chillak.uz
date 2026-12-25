from django.conf import settings
from django.contrib import admin, messages
from django.core.exceptions import PermissionDenied
from django.core.paginator import Paginator
from django.db.models import Count, Max, Sum
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect
from django.template.response import TemplateResponse
from django.urls import path, reverse
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

DAVRLAR = {"1": "Bugun", "7": "7 kun", "30": "30 kun", "90": "90 kun", "0": "Hammasi"}


def davr_ol(request, asl="7"):
    d = request.GET.get("davr")
    return int(d if d in DAVRLAR else asl)


class Boshqaruv(admin.AdminSite):
    site_header = site_title = "Chillak boshqaruvi"
    index_title = "Umumiy holat"
    enable_nav_sidebar = False

    def get_urls(self):
        def himoya(korinish):
            def ichki(request, *a, **k):
                # Bu sahifalarda odamlarning ismi va harakati ko'rinadi
                if not request.user.has_perm("market.view_hisob"):
                    raise PermissionDenied
                return korinish(request, *a, **k)

            return self.admin_view(ichki)

        return [
            path("bosh-sahifa/", self.admin_view(self.bosh_sahifa), name="bosh_sahifa"),
            path("tez/<str:nima>/<int:pk>/", self.admin_view(require_POST(self.tez)), name="tez"),
            path("seo/", self.admin_view(self.seo), name="seo"),
            path("reyting/", himoya(self.reyting), name="reyting"),
            path("faollik/", himoya(self.faollik), name="faollik"),
            path("oyinchi/<str:kim>/", himoya(self.oyinchi), name="oyinchi"),
            path("oyin-hisoboti/<int:pk>/", himoya(self.oyin_hisoboti), name="oyin_hisoboti"),
        ] + super().get_urls()

    def each_context(self, request):
        return super().each_context(request) | {"yon_menyu": self.yon_menyu(request), "davrlar": DAVRLAR.items()}

    def yon_menyu(self, request):
        if not self.has_permission(request):
            return []
        bolimlar = [
            ("", [("index", "uy", "Umumiy holat", None), ("market_oyin_changelist", "kataklar", "O'yinlar", "market.view_oyin")]),
            (
                "Sayt",
                [
                    ("bosh_sahifa", "tahrir", "Bosh sahifa", "market.change_boshqator"),
                    ("market_kategoriya_changelist", "menyu", "Bo'limlar", "market.view_kategoriya"),
                    ("market_sahifa_changelist", "matn", "Matnli sahifalar", "market.view_sahifa"),
                    ("seo", "qidir", "SEO", "market.view_oyin"),
                    ("market_sozlama_changelist", "sozlama", "Sozlamalar", "market.change_sozlama"),
                ],
            ),
            ("Statistika", [("reyting", "yulduz", "Reyting", "market.view_hisob"), ("faollik", "soat", "Faollik va kirishlar", "market.view_hisob")]),
            ("Odamlar", [("market_hisob_changelist", "odam", "Foydalanuvchilar", "market.view_hisob"), ("auth_user_changelist", "monitor", "Adminlar", "auth.view_user")]),
        ]
        natija = []
        for sarlavha, bandlar in bolimlar:
            qator = []
            for nom, belgi, yozuv, huquq in bandlar:
                if huquq and not request.user.has_perm(huquq):
                    continue
                m = reverse(f"admin:{nom}")
                faol = request.path == m if nom == "index" else request.path.startswith(m)
                qator.append({"manzil": m, "belgi": belgi, "nom": yozuv, "faol": faol})
            if qator:
                natija.append((sarlavha, qator))
        return natija

    def sahifa(self, request, shablon, title, **malumot):
        return TemplateResponse(request, f"admin/{shablon}.html", {**self.each_context(request), "title": title, **malumot})

    def index(self, request, extra_context=None):
        from . import statistika
        from .models import Hisob, Oyin

        davr = davr_ol(request)
        ishlar = []
        for o in Oyin.objects.all():
            if kam := o.kamchiliklar:
                ishlar.append((o, kam))
        ishlar.sort(key=lambda i: not i[0].tayyor)
        malumot = {"h": statistika.hisobot(davr), "ishlar": ishlar, "hisoblar": Hisob.objects.count(), "bot_yoq": not (settings.BOT_TOKEN and settings.BOT_NOMI)}
        if request.user.has_perm("market.view_hisob"):
            malumot["hozir"] = statistika.hozir_oynayotganlar()
            malumot["eng_faol"] = statistika.odamlar(statistika.reyting(davr)[:5], davr)
        return super().index(request, malumot | (extra_context or {}))

    def bosh_sahifa(self, request):
        from .models import BoshQator, Oyin, Sozlama

        if not request.user.has_perm("market.change_boshqator"):
            raise PermissionDenied
        hammasi = list(Oyin.objects.korinadigan())
        return self.sahifa(
            request,
            "bosh_sahifa",
            "Bosh sahifa",
            soz=Sozlama.ol(),
            sozlama_manzil=reverse("admin:market_sozlama_change", args=[1]),
            bannerlar=Oyin.objects.filter(bannerda=True),
            qatorlar=[(q, len(q.royxat(hammasi))) for q in BoshQator.objects.select_related("kategoriya")],
        )

    def seo(self, request):
        """Google'da nima yaxshi, nima yetishmaydi: butun sayt, o'yinlar, bo'limlar va matnli sahifalar."""
        from . import seo
        from .models import Oyin, Sahifa, Sozlama
        from .views import bolimlar

        if not request.user.has_perm("market.view_oyin"):
            raise PermissionDenied
        soz = Sozlama.ol()

        def qator(x, tur):
            return {"x": x, "sarlavha": seo.sarlavha(x), "tavsif": seo.tavsif(x), "tahrir": reverse(f"admin:market_{tur}_change", args=[x.pk])}

        oyinlar = []
        for o in Oyin.objects.korinadigan().prefetch_related("skrinshotlar"):
            kam = [(nima, joy) for bor, nima, joy in seo.tekshir(o) if not bor]
            oyinlar.append(qator(o, "oyin") | {"ball": seo.ball(o), "kam": kam})
        oyinlar.sort(key=lambda q: (not q["x"].tayyor, q["ball"]))
        ishlar = [
            (soz.google_kod, "Google Search Console tasdiqlangan", "Google sayt borligini tezroq biladi va qaysi so‘zdan kirishayotganini ko‘rsatadi"),
            (soz.yandex_kod, "Yandex Webmaster tasdiqlangan", "Yandex’da ham chiqish uchun"),
            (soz.telegram_kanal, "Telegram kanal havolasi qo‘yilgan", "Sayt va kanal bitta loyiha ekani bilinadi"),
        ]
        return self.sahifa(
            request,
            "seo",
            "SEO",
            soz=soz,
            ishlar=ishlar,
            oyinlar=oyinlar,
            ortacha=round(sum(q["ball"] for q in oyinlar) / len(oyinlar)) if oyinlar else 0,
            boshqalar=[qator(k, "kategoriya") for k in bolimlar()] + [qator(s, "sahifa") for s in Sahifa.objects.filter(korinadi=True)],
            sitemap=request.build_absolute_uri(reverse("sitemap")),
            sitemap_soni=len(seo.ochiq_sahifalar()),
            asos=request.build_absolute_uri("/"),
            sozlama_manzil=reverse("admin:market_sozlama_change", args=[1]),
            sozlay_oladi=request.user.has_perm("market.change_sozlama"),
        )

    def tez(self, request, nima, pk):
        """Bir bosishli amallar: holat, banner, yashirish va tartib."""
        from .models import BoshQator, Oyin

        model = {"oyin": Oyin, "qator": BoshQator}.get(nima)
        if not model:
            raise Http404
        if not request.user.has_perm(f"market.change_{model._meta.model_name}"):
            raise PermissionDenied
        o, amal = get_object_or_404(model, pk=pk), request.POST.get("amal")
        if amal in ("yuqori", "pastga"):
            royxat = list(model.objects.all())
            i = royxat.index(o)
            j = i + (1 if amal == "pastga" else -1)
            if 0 <= j < len(royxat):
                royxat[i], royxat[j] = royxat[j], royxat[i]
                for n, x in enumerate(royxat, 1):
                    x.tartib = n
                model.objects.bulk_update(royxat, ["tartib"])
        elif model is Oyin and amal in Oyin.Holat.values:
            self._registry[Oyin]._holat(request, [o], amal)
        elif (model, amal) in ((Oyin, "banner"), (BoshQator, "korinadi")):
            maydon = "bannerda" if amal == "banner" else "korinadi"
            setattr(o, maydon, not getattr(o, maydon))
            o.save(update_fields=[maydon])
            self._registry[model].log_change(request, o, maydon + (": ha" if getattr(o, maydon) else ": yo'q"))
            if amal == "banner":
                holat = "bannerga qo'yildi" if o.bannerda else "bannerdan olindi"
                messages.success(request, f"{o.nom} {holat}.")
        else:
            raise Http404
        qayt = request.POST.get("qayt", "")
        if not url_has_allowed_host_and_scheme(qayt, {request.get_host()}, request.is_secure()):
            qayt = reverse("admin:index")
        return redirect(qayt)

    def tanlangan_oyin(self, request):
        from .models import Oyin

        pk = request.GET.get("oyin", "")
        return Oyin.objects.filter(pk=pk).first() if pk.isdecimal() else None

    def reyting(self, request):
        from . import statistika
        from .models import Oyin

        davr, oyin = davr_ol(request, "30"), self.tanlangan_oyin(request)
        kirganlar = request.GET.get("kim") == "kirgan"
        s = Paginator(statistika.reyting(davr, oyin, kirganlar), 50).get_page(request.GET.get("sahifa"))
        return self.sahifa(
            request,
            "reyting",
            "O'yinchilar reytingi",
            davr=davr,
            oyin=oyin,
            kirganlar=kirganlar,
            oyinlar=Oyin.objects.all(),
            s=s,
            odamlar=statistika.odamlar(s.object_list, davr, oyin),
        )

    def faollik(self, request):
        from . import statistika
        from .models import Oyin, Voqea

        davr, oyin, tur = davr_ol(request), self.tanlangan_oyin(request), request.GET.get("tur")
        v = statistika.davrda(Voqea.objects.annotate(kim=statistika.KIM).select_related("oyin"), davr)
        if tur in Voqea.Tur.values:
            v = v.filter(tur=tur)
        if oyin:
            v = v.filter(oyin=oyin)
        s = Paginator(v.order_by("-vaqt", "-pk"), 100).get_page(request.GET.get("sahifa"))
        nomlar = statistika.ismlar(x.kim for x in s.object_list)
        return self.sahifa(
            request,
            "faollik",
            "Faollik va kirishlar",
            davr=davr,
            oyin=oyin,
            tur=tur,
            turlar=Voqea.Tur.choices,
            oyinlar=Oyin.objects.all(),
            s=s,
            voqealar=[(x, nomlar.get(x.kim, "?")) for x in s.object_list],
        )

    def oyinchi(self, request, kim):
        from . import statistika
        from .models import Hisob, Voqea

        ism = statistika.ismlar([kim]).get(kim) if kim.isalnum() and (len(kim) == 32 or (kim.isdecimal() and len(kim) < 19)) else None
        if not ism:
            raise Http404
        v = Voqea.objects.annotate(kim=statistika.KIM).filter(kim=kim)
        oynagan = v.filter(tur=Voqea.Tur.OYNADI)
        return self.sahifa(
            request,
            "oyinchi",
            ism,
            hisob_yozuvi=Hisob.objects.filter(pk=kim).first() if len(kim) < 32 else None,
            jami=oynagan.aggregate(jami=Sum("soniya"), marta=Count("pk"), oyinlar=Count("oyin", distinct=True)),
            oxirgi=v.aggregate(o=Max("vaqt"))["o"],
            kirish_soni=v.filter(tur=Voqea.Tur.KIRDI).count(),
            oyinlar=oynagan.values("oyin_id", "oyin__nom")
            .annotate(jami=Sum("soniya"), marta=Count("pk"), eng=Max("soniya"), oxirgi=Max("vaqt"))
            .order_by("-jami", "-marta"),
            voqealar=v.select_related("oyin").order_by("-vaqt", "-pk")[:50],
        )

    def oyin_hisoboti(self, request, pk):
        from . import statistika
        from .models import Oyin

        o = get_object_or_404(Oyin, pk=pk)
        davr = davr_ol(request, "30")
        h = statistika.hisobot(davr, o)
        return self.sahifa(
            request,
            "oyin_hisoboti",
            o.nom,
            davr=davr,
            o=o,
            h=h,
            q=h["oyinlar"][0],
            odamlar=statistika.odamlar(statistika.reyting(davr, o)[:20], davr, o),
        )

    def login(self, request, extra_context=None):
        from .hisob import kop_sorov

        if request.method == "POST" and (rad := kop_sorov(request, "admin", 10, 600)):
            return rad
        return super().login(request, extra_context)
