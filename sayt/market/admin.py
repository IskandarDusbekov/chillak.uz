from django import forms
from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django.db.models import Count, Q, Sum, TextField
from django.shortcuts import redirect
from django.urls import reverse
from django.utils import timezone
from django.utils.html import format_html

from . import oyin_zip, seo
from .models import BoshQator, Hisob, Kategoriya, Oyin, Sahifa, Skrinshot, Sozlama, Versiya, Voqea, versiya_raqami
from .templatetags.chillak import davomiylik


def rasm_korsat(manzil, eni=96):
    return format_html('<img class="rasmcha" src="{}" alt="" width="{}">', manzil, eni) if manzil else "yo'q"


class Royxat(admin.ModelAdmin):
    @admin.display(description="Google'da shunday chiqadi")
    def google_korinishi(self, x):
        """Yozish paytida boshqaruv.js shu yerni yangilab turadi. data-*: maydon bo'sh qolsa chiqadigan matn."""
        if not x.pk:
            return "Saqlagandan keyin ko'rinadi"
        qiymat = x.seo_sarlavha, x.seo_tavsif
        x.seo_sarlavha = x.seo_tavsif = ""
        zaxira = seo.sarlavha(x), seo.tavsif(x)
        x.seo_sarlavha, x.seo_tavsif = qiymat
        return format_html(
            '<span class="google" data-sarlavha="{}" data-tavsif="{}"><i>chillak.uz{}</i><b>{}</b><span>{}</span></span>',
            *zaxira, x.get_absolute_url(), seo.sarlavha(x), seo.tavsif(x),
        )

    def changelist_view(self, request, extra_context=None):
        nom = str(self.opts.verbose_name_plural).capitalize()
        return super().changelist_view(request, {"title": nom, **(extra_context or {})})


class SkrinshotInline(admin.TabularInline):
    model = Skrinshot
    extra = 0
    readonly_fields = ["korinishi"]
    fields = ["korinishi", "rasm", "izoh", "tartib"]

    @admin.display(description="ko'rinishi")
    def korinishi(self, s):
        return rasm_korsat(s.rasm.url if s.rasm else "", 160)


class VersiyaInline(admin.TabularInline):
    model = Versiya
    extra = 0
    fields = ["raqam", "yangiliklar", "chiqqan"]
    readonly_fields = ["raqam", "chiqqan"]
    formfield_overrides = {TextField: {"widget": forms.Textarea(attrs={"rows": 3})}}

    def has_add_permission(self, request, obj):
        return False  # yangi versiya yuqoridagi maydonlardan chiqadi


class OyinForma(forms.ModelForm):
    fayl = forms.FileField(
        label="O'yin fayli (ZIP)",
        required=False,
        help_text="Ichida index.html bo'lsin, 50 MB gacha. Yangisi yuklansa, eskisi almashadi, oldingi nusxasi saqlanadi.",
        widget=forms.ClearableFileInput(attrs={"accept": ".zip"}),
    )

    yangi_versiya = forms.CharField(
        label="Yangi versiya raqami",
        required=False,
        max_length=12,
        validators=[versiya_raqami],
        help_text="Xato tuzatilsa 1.0.1, yangi narsa qo'shilsa 1.1, katta yangilanish bo'lsa 2.0. "
        "Faylni versiyani o'zgartirmasdan almashtirish uchun bo'sh qoldiring.",
    )
    yangiliklar = forms.CharField(
        label="Nima yangilandi",
        required=False,
        widget=forms.Textarea(attrs={"rows": 4}),
        help_text="Har bir yangilik yangi qatorda. O'yin sahifasida hammaga ko'rinadi.",
    )
    chiqadigan = None  # tekshiruvdan o'tgan yangi versiya raqami

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.oxirgi = self.instance.versiya
        self.fields["yangi_versiya"].initial = self.oxirgi.keyingi if self.oxirgi else "1.0"

    def versiyani_tekshir(self, malumot):
        fayl, matn, raqam = malumot.get("fayl"), malumot.get("yangiliklar"), malumot.get("yangi_versiya")
        if fayl and not raqam and not self.oxirgi:
            raqam = "1.0"
        if not raqam:
            if matn:
                self.add_error("yangi_versiya", "Yangilik yozilgan, versiya raqamini ham kiriting.")
            return
        # Taklif qilingan raqamning o'zi turgani hali yangi versiya emas
        if not (fayl or matn or "yangi_versiya" in self.changed_data):
            return
        if self.oxirgi:
            yangi, eski = Versiya.kalit(raqam), Versiya.kalit(self.oxirgi.raqam)
            if yangi == eski and fayl and not matn:
                return
            if yangi <= eski:
                self.add_error("yangi_versiya", f"Hozirgi versiya {self.oxirgi.raqam}, yangisi undan katta bo'lsin.")
                return
        self.chiqadigan = raqam

    class Meta:
        error_messages = {
            "slug": {
                "unique": "Bu manzil band, ya'ni shunday o'yin allaqachon bor. O'yinlar ro'yxatidan o'shani ochib, "
                "faylni unga yuklang yoki boshqa manzil yozing."
            }
        }

    def clean(self):
        malumot = super().clean()
        if "_ochish" in self.data:
            malumot["holat"] = Oyin.Holat.TAYYOR
        if malumot.get("fayl"):
            malumot["brauzerda"] = True
        if "yangi_versiya" not in self.errors:
            self.versiyani_tekshir(malumot)
        return malumot

    def clean_fayl(self):
        fayl = self.cleaned_data["fayl"]
        if fayl:
            oyin_zip.tekshir(fayl)
            self.instance.fayl_kelyapti = True
        return fayl


@admin.register(Oyin)
class OyinAdmin(Royxat):
    form = OyinForma
    list_display = ["nom"]  # ko'rinishi templates/admin/market/oyin/change_list.html da
    list_filter = ["holat", "tolov", "kategoriya"]
    list_select_related = ["kategoriya"]
    search_fields = ["nom", "qisqa"]
    actions = None
    readonly_fields = ["google_korinishi", "muqova_hozir", "banner_hozir", "fayl_holati", "hozirgi_versiya"]
    prepopulated_fields = {"slug": ["nom"]}
    inlines = [VersiyaInline, SkrinshotInline]
    fieldsets = [
        ("Asosiy", {"classes": ["b-asosiy"], "fields": ["nom", "slug", "kategoriya", "holat", "qisqa", "tavsif", "boshqaruv", "yosh"]}),
        ("O'yin fayli", {"fields": ["fayl_holati", "fayl", "yuklab_olish", "brauzerda", "windowsda", "windows_havola", "brauzer_havola"]}),
        ("Yangi versiya", {"fields": ["hozirgi_versiya", "yangi_versiya", "yangiliklar"]}),
        ("Rasm va banner", {"classes": ["b-rasm"], "fields": ["muqova_hozir", "muqova", "banner_hozir", "banner", "bannerda", "banner_matn"]}),
        ("SEO", {"classes": ["b-seo"], "fields": ["google_korinishi", "seo_sarlavha", "seo_tavsif", "kalit_sozlar"]}),
        ("Narx", {"fields": ["tolov", "narx"]}),
    ]

    class Media:
        js = ["market/boshqaruv.js"]

    def changelist_view(self, request, extra_context=None):
        soni = dict(Oyin.objects.order_by().values_list("holat").annotate(Count("pk")))
        H = Oyin.Holat
        nomlar = [(H.TAYYOR, "Ochiq"), (H.TEZ_ORADA, "Tez orada"), (H.QORALAMA, "Yashirin")]
        malumot = {
            "holat": request.GET.get("holat__exact", ""),
            "holatlar": [("", "Hammasi", sum(soni.values())), *((q, n, soni.get(q, 0)) for q, n in nomlar)],
            "tez_holatlar": [(H.TAYYOR, "Ochiq"), (H.TEZ_ORADA, "Tez orada"), (H.QORALAMA, "Yashirish")],
            "ozgartira": self.has_change_permission(request),
            "tartiblash": not request.GET,  # saralangan ro'yxatda tartib boshqacha ko'rinadi
        }
        return super().changelist_view(request, malumot | (extra_context or {}))

    def change_view(self, request, object_id, form_url="", extra_context=None):
        o = self.get_object(request, object_id)
        nom = {"title": o.nom, "subtitle": None} if o else {}
        return super().change_view(request, object_id, form_url, nom | (extra_context or {}))

    @admin.display(description="saytdagi versiya")
    def hozirgi_versiya(self, o):
        v = o.versiya
        return f"{v.raqam}, {timezone.localtime(v.chiqqan):%d.%m.%Y}" if v else "Hali chiqmagan"

    @admin.display(description="hozirgi muqova")
    def muqova_hozir(self, o):
        return format_html("{} {}", rasm_korsat(o.muqova_rasm, 240), "vaqtinchalik" if o.rasm_vaqtinchalik else "")

    @admin.display(description="hozirgi banner")
    def banner_hozir(self, o):
        return rasm_korsat(o.banner_rasm, 240)

    @admin.display(description="hozirgi holati")
    def fayl_holati(self, o):
        if o.pk and o.brauzer_manzil:
            return format_html('<a href="{}" target="_blank" rel="noopener">O\'yinni ochib ko\'rish</a>', o.brauzer_manzil)
        return "Hali yuklanmagan"

    def get_readonly_fields(self, request, obj=None):
        # Manzil o'zgarsa, papka va tarqalgan havolalar uziladi
        return [*self.readonly_fields, *(["slug"] if obj else [])]

    def get_prepopulated_fields(self, request, obj=None):
        return {} if obj else self.prepopulated_fields

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if fayl := form.cleaned_data.get("fayl"):
            oyin_zip.joyla(fayl, obj.slug)
            messages.success(request, "O'yin fayli joylandi.")
        if "fayl" not in form.fields:
            return
        if form.chiqadigan:
            matn = form.cleaned_data["yangiliklar"]
            obj.versiyalar.create(raqam=form.chiqadigan, yangiliklar=matn)
            messages.success(request, f"{obj.nom} {form.chiqadigan} versiyasi chiqdi.")
            if form.oxirgi and not matn:
                messages.warning(request, "Nima yangilangani yozilmadi. Uni pastdagi “Chiqqan versiyalar” ro'yxatida yozib qo'ying.")
        if obj.tayyor:
            havola = format_html('<a href="{}" target="_blank" rel="noopener">Saytda ko\'rish</a>', obj.get_absolute_url())
            messages.success(request, format_html("{} saytda ochiq. {}", obj.nom, havola))
        elif obj.brauzer_manzil:
            messages.warning(
                request,
                f"{obj.nom} hali o'ynalmaydi, holati: {obj.get_holat_display()}. "
                "Hammaga ochish uchun “Saqlash va saytda ochish” tugmasini bosing.",
            )

    def _holat(self, request, tanlangan, holat):
        for o in tanlangan:
            o.holat = holat
            try:
                o.full_clean()
            except ValidationError as e:
                messages.error(request, f"{o.nom}: {' '.join(e.messages)}")
                continue
            o.save(update_fields=["holat"])
            self.log_change(request, o, f"Holat: {o.get_holat_display()}")
            messages.success(request, f"{o.nom}: {o.get_holat_display()}")


@admin.register(Kategoriya)
class KategoriyaAdmin(Royxat):
    list_display = ["nom", "izoh", "belgi", "oyinlari", "tartib"]
    list_editable = ["tartib"]
    prepopulated_fields = {"slug": ["nom"]}
    readonly_fields = ["google_korinishi"]
    fieldsets = [
        ("Bo'lim", {"fields": ["nom", "slug", "izoh", "belgi", "tartib"]}),
        ("SEO", {"classes": ["b-seo"], "fields": ["google_korinishi", "seo_sarlavha", "seo_tavsif"]}),
    ]

    class Media:
        js = ["market/boshqaruv.js"]

    @admin.display(description="o'yinlar")
    def oyinlari(self, k):
        manzil = reverse("admin:market_oyin_changelist")
        return format_html('<a href="{}?kategoriya__id__exact={}">{} ta</a>', manzil, k.pk, k.oyinlar.count())


@admin.register(Hisob)
class HisobAdmin(Royxat):
    list_display = ["ism", "username", "jami_vaqt", "oynagan", "qoshilgan", "kirgan", "bloklangan", "batafsil"]
    list_editable = ["bloklangan"]
    list_filter = ["bloklangan", "qoshilgan", "kirgan"]
    date_hierarchy = "qoshilgan"
    search_fields = ["ism", "username"]
    fields = ["ism", "username", "telegram_id", "qoshilgan", "kirgan", "bloklangan"]
    readonly_fields = ["ism", "username", "telegram_id", "qoshilgan", "kirgan"]

    def get_queryset(self, request):
        oynadi = Q(voqea__tur=Voqea.Tur.OYNADI)
        return (
            super()
            .get_queryset(request)
            .annotate(soniya=Sum("voqea__soniya", filter=oynadi), marta=Count("voqea", filter=oynadi))
        )

    @admin.display(description="jami o'ynagan", ordering="soniya")
    def jami_vaqt(self, h):
        return davomiylik(h.soniya)

    @admin.display(description="necha marta", ordering="marta")
    def oynagan(self, h):
        return h.marta

    @admin.display(description="")
    def batafsil(self, h):
        return format_html('<a href="{}">Nimalar o\'ynagan</a>', reverse("admin:oyinchi", args=[h.pk]))

    def has_add_permission(self, request):
        return False


@admin.register(Sozlama)
class SozlamaAdmin(admin.ModelAdmin):
    fieldsets = [
        ("E'lon", {"classes": ["b-elon"], "fields": ["elon_yoqilgan", "elon_matn", "elon_havola"]}),
        ("Banner", {"classes": ["b-banner"], "fields": ["banner_matni", "doska_yoqilgan", "doska_sarlavha", "doska_matn", "doska_tugma", "doska_havola"]}),
        ("Aloqa va havolalar", {"classes": ["b-aloqa"], "fields": ["oyoq_matn", "telegram_kanal", "instagram", "youtube", "email"]}),
        ("Kirish va bot", {"classes": ["b-kirish"], "fields": ["kirish_yoqilgan", "bot_salom"]}),
        ("Google'da ko'rinishi", {"classes": ["b-google"], "fields": ["qidiruv_sarlavha", "qidiruv_tavsif", "bosh_matn", "ulashish_rasmi", "google_kod", "yandex_kod"]}),
    ]

    class Media:
        js = ["market/boshqaruv.js"]

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    def changelist_view(self, request, extra_context=None):
        Sozlama.objects.get_or_create(pk=1)
        return redirect("admin:market_sozlama_change", 1)

    def change_view(self, request, object_id, form_url="", extra_context=None):
        return super().change_view(request, object_id, form_url, {"title": "Sozlamalar", "subtitle": None, "show_save_and_continue": False} | (extra_context or {}))

    def response_change(self, request, obj):
        messages.success(request, "Sozlamalar saqlandi. Saytda darrov ko'rinadi.")
        return redirect("admin:market_sozlama_change", 1)


@admin.register(Sahifa)
class SahifaAdmin(Royxat):
    list_display = ["nom", "manzili", "korinadi", "menyuda", "tartib"]
    list_editable = ["korinadi", "menyuda", "tartib"]
    actions = None
    prepopulated_fields = {"slug": ["nom"]}
    formfield_overrides = {TextField: {"widget": forms.Textarea(attrs={"rows": 22})}}
    fieldsets = [
        ("Sahifa", {"fields": ["nom", "slug", "matn", "korinadi", "menyuda", "tartib"]}),
        ("SEO", {"classes": ["b-seo"], "fields": ["google_korinishi", "seo_sarlavha", "seo_tavsif"]}),
    ]

    class Media:
        js = ["market/boshqaruv.js"]

    def has_delete_permission(self, request, obj=None):
        # /yordam/ manzili kodga bog'langan: yashirish mumkin, o'chirib bo'lmaydi
        return super().has_delete_permission(request, obj) and not (obj and obj.slug == "yordam")

    @admin.display(description="saytda")
    def manzili(self, s):
        return format_html('<a href="{0}" target="_blank" rel="noopener">{0}</a>', s.get_absolute_url())

    def get_readonly_fields(self, request, obj=None):
        return ["google_korinishi", *(["slug"] if obj else [])]

    def get_prepopulated_fields(self, request, obj=None):
        return {} if obj else self.prepopulated_fields


@admin.register(BoshQator)
class BoshQatorAdmin(admin.ModelAdmin):
    fields = ["sarlavha", "tur", "kategoriya", "oyinlar", "soni", "belgi", "korinadi"]
    filter_horizontal = ["oyinlar"]

    def changelist_view(self, request, extra_context=None):
        return redirect("admin:bosh_sahifa")

    def save_model(self, request, obj, form, change):
        if not change:
            oxirgi = BoshQator.objects.order_by("tartib").last()
            obj.tartib = oxirgi.tartib + 1 if oxirgi else 1
        super().save_model(request, obj, form, change)
