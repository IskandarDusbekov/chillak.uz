import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.staticfiles import finders
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator, RegexValidator
from django.db import models
from django.templatetags.static import static
from django.urls import reverse
from django.utils import timezone


def vaqtinchalik_rasm(nom):
    """Haqiqiy rasm yuklanguncha turadigan rasm: static/market/vaqtincha/<nom>.webp"""
    yol = f"market/vaqtincha/{nom}.webp"
    return static(yol) if finders.find(yol) else ""


def oyin_rasmi(slug, nom):
    """Repo bilan keladigan, o'yinning o'zidan olingan rasm: static/market/rasm/<slug>/<nom>.webp"""
    return static(f"market/rasm/{slug}/{nom}.webp") if finders.find(f"market/rasm/{slug}/{nom}.webp") else ""


def rasm_hajmi(fayl):
    if fayl.size > 3 * 1024 * 1024:
        raise ValidationError("Rasm 3 MB dan katta. Kichraytirib, qayta yuklang.")


class Kategoriya(models.Model):
    class Belgi(models.TextChoices):
        SOAT = "soat", "Sekundomer"
        MIYA = "miya", "Miya"
        QILICH = "qilich", "Qilichlar"
        DARAXT = "daraxt", "Daraxt"
        KOLBA = "kolba", "Kolba"

    nom = models.CharField(max_length=40)
    slug = models.SlugField(unique=True)
    izoh = models.CharField("qisqa izoh", max_length=60)
    belgi = models.CharField(max_length=10, choices=Belgi.choices, default=Belgi.SOAT)
    tartib = models.PositiveSmallIntegerField(default=0)
    seo_sarlavha = models.CharField("Google sarlavhasi", max_length=70, blank=True, default="", db_default="", help_text="30-60 belgi. Bo'sh qolsa, o'zi yasaladi")
    seo_tavsif = models.CharField("Google tavsifi", max_length=170, blank=True, default="", db_default="", help_text="100-160 belgi. Nima qilinadi va nega qiziq, shuni yozing")

    class Meta:
        ordering = ["tartib", "nom"]
        verbose_name = "bo'lim"
        verbose_name_plural = "bo'limlar"

    def __str__(self):
        return self.nom

    def get_absolute_url(self):
        return reverse("kategoriya", args=[self.slug])


tasdiq_kodi = RegexValidator(r"^[A-Za-z0-9_-]{8,100}\Z", "Faqat kodning o'zini yozing: content= dan keyin qo'shtirnoq ichida turadi.")

ichki_havola = RegexValidator(r"^(/(?!/)|https://)\S*\Z", "Havola / yoki https:// bilan boshlansin, masalan /oyinlar/?tur=bepul")


BOSH_MATN = """## Chillak nima?
Chillak o‘zbek tilidagi o‘yinlar sayti. O‘yinlar to‘g‘ridan-to‘g‘ri brauzerda ochiladi: telefonda ham, kompyuterda ham hech narsa o‘rnatmaysiz.

## Qanday o‘yinlar bor?
- Tezkor va qiziqarli bolalar o‘yinlari
- Mantiq va boshqotirma o‘yinlari
- Strategiya va savdo o‘yinlari
- Sokin 3D o‘yinlar

Bepul o‘yinlarga ro‘yxatdan o‘tish shart emas. Har bir o‘yin sahifasida necha yoshdan o‘ynash mumkinligi yozilgan."""


class Sozlama(models.Model):
    """Saytdagi umumiy matnlar. Bazada bitta qator, paneldagi “Sozlamalar”."""

    elon_yoqilgan = models.BooleanField("e'lonni ko'rsatish", default=False)
    elon_matn = models.CharField("e'lon matni", max_length=160, blank=True, help_text="Hamma sahifaning tepasida turadi")
    elon_havola = models.CharField("e'lon havolasi", max_length=200, blank=True, validators=[ichki_havola], help_text="Bosilganda ochiladi. Bo'sh qoldirsa bo'ladi. Masalan /o/ariq-qoshni/ yoki https://t.me/...")
    banner_matni = models.CharField("bannerdagi umumiy matn", max_length=90, blank=True, default="Bir daqiqada o‘yinga sho‘ng‘ing.", help_text="O'yinning o'z banner matni bo'lmasa, shu chiqadi")
    doska_yoqilgan = models.BooleanField("qo'shimcha slaydni ko'rsatish", default=True, help_text="Bannerning oxirida turadigan, o'yinga bog'lanmagan slayd")
    doska_sarlavha = models.CharField("sarlavha", max_length=40, default="Ro‘yxatsiz o‘ynang")
    doska_matn = models.CharField("matn", max_length=120, blank=True, default="Bepul o‘yinlar uchun hisob ochish shart emas.")
    doska_tugma = models.CharField("tugma yozuvi", max_length=30, default="Bepul o‘yinlar")
    doska_havola = models.CharField("tugma havolasi", max_length=200, default="/oyinlar/?tur=bepul", validators=[ichki_havola])
    oyoq_matn = models.CharField("sayt pastidagi yozuv", max_length=120, blank=True, default="Chillak. Mustaqil o‘zbek o‘yinlari.")
    telegram_kanal = models.URLField("Telegram kanal", blank=True, help_text="https://t.me/...")
    instagram = models.URLField(blank=True)
    youtube = models.URLField("YouTube", blank=True)
    email = models.EmailField("aloqa uchun email", blank=True)
    kirish_yoqilgan = models.BooleanField("Telegram orqali kirish ochiq", default=True, help_text="O'chirilsa, yangi kirish to'xtaydi. Kirib turganlar chiqib ketmaydi")
    bot_salom = models.TextField("botning salomi", max_length=1000, default="Chillak: o‘zbekcha o‘yinlar.\nhttps://chillak.uz", help_text="Botni saytsiz ochgan odamga chiqadi")
    qidiruv_sarlavha = models.CharField("sayt sarlavhasi", max_length=70, default="Chillak: o‘zbekcha o‘yinlar", help_text="Google natijasida va brauzer yorlig'ida chiqadi")
    qidiruv_tavsif = models.CharField("sayt tavsifi", max_length=200, default="O‘zbekcha mustaqil o‘yinlar: brauzerda o‘ynang yoki Windows uchun yuklab oling. Bepul o‘yinlarga ro‘yxatdan o‘tish shart emas.", help_text="Google natijasida sarlavha ostida chiqadi")
    bosh_matn = models.TextField("bosh sahifa pastidagi matn", max_length=3000, blank=True, default=BOSH_MATN, db_default="", help_text="Google saytni shu matndan tushunadi. Sarlavha oldiga ## qo'ying, ro'yxat qatorlari - bilan boshlansin")
    ulashish_rasmi = models.ImageField("havola ulashilgandagi rasm", upload_to="sayt/", blank=True, default="", db_default="", validators=[rasm_hajmi], help_text="Telegram va boshqa joyda sayt havolasi yuborilsa chiqadi. 1200x630 px. O'yin sahifasida o'yinning o'z rasmi chiqadi")
    google_kod = models.CharField("Google tasdiq kodi", max_length=100, blank=True, default="", db_default="", validators=[tasdiq_kodi], help_text="search.google.com/search-console, “HTML tag” usuli, content= dagi kod")
    yandex_kod = models.CharField("Yandex tasdiq kodi", max_length=100, blank=True, default="", db_default="", validators=[tasdiq_kodi], help_text="webmaster.yandex.ru, “Мета-тег” usuli, content= dagi kod")

    class Meta:
        verbose_name = "sozlama"
        verbose_name_plural = "sozlamalar"

    def __str__(self):
        return "Sayt sozlamalari"

    @classmethod
    def ol(cls):
        return cls.objects.filter(pk=1).first() or cls(pk=1)


class Sahifa(models.Model):
    """Paneldan yoziladigan matnli sahifa: yordam, maxfiylik va hokazo."""

    nom = models.CharField(max_length=60)
    slug = models.SlugField("manzili", unique=True)
    matn = models.TextField(help_text="Sarlavha oldiga ## qo'ying. Ro'yxat qatorlari - bilan boshlansin. Bo'sh qator yangi xatboshi ochadi.")
    korinadi = models.BooleanField("saytda ochiq", default=False)
    menyuda = models.BooleanField("menyuda tursin", default=True, help_text="Sayt pastida va telefondagi menyuda havolasi chiqadi")
    tartib = models.PositiveSmallIntegerField(default=0)
    seo_sarlavha = models.CharField("Google sarlavhasi", max_length=70, blank=True, default="", db_default="", help_text="30-60 belgi. Bo'sh qolsa, o'zi yasaladi")
    seo_tavsif = models.CharField("Google tavsifi", max_length=170, blank=True, default="", db_default="", help_text="100-160 belgi. Nima qilinadi va nega qiziq, shuni yozing")

    class Meta:
        ordering = ["tartib", "nom"]
        verbose_name = "sahifa"
        verbose_name_plural = "sahifalar"

    def __str__(self):
        return self.nom

    def get_absolute_url(self):
        return reverse("yordam") if self.slug == "yordam" else reverse("sahifa", args=[self.slug])


versiya_raqami = RegexValidator(r"^[0-9]{1,3}(\.[0-9]{1,3}){0,2}\Z", "Versiya 1.0 yoki 1.2.3 ko'rinishida yoziladi.")


class KorinadiganOyinlar(models.QuerySet):
    def korinadigan(self):
        return self.exclude(holat=Oyin.Holat.QORALAMA).select_related("kategoriya")


class Oyin(models.Model):
    class Holat(models.TextChoices):
        QORALAMA = "qoralama", "Qoralama (saytda ko'rinmaydi)"
        TEZ_ORADA = "tez_orada", "Tez orada"
        TAYYOR = "tayyor", "Tayyor"

    class Tolov(models.TextChoices):
        BEPUL = "bepul", "Bepul"
        QISMAN = "qisman", "Bepul qismi bor, davomi pullik"
        PULLIK = "pullik", "Pullik"

    nom = models.CharField(max_length=60)
    slug = models.SlugField(unique=True)
    kategoriya = models.ForeignKey(Kategoriya, models.PROTECT, related_name="oyinlar")
    holat = models.CharField(max_length=10, choices=Holat.choices, default=Holat.QORALAMA)
    qisqa = models.CharField("bir qatorli tavsif", max_length=90)
    tavsif = models.TextField(blank=True)
    boshqaruv = models.TextField("qanday o'ynaladi", blank=True, help_text="Har bir qadam yangi qatorda")
    yosh = models.PositiveSmallIntegerField("necha yoshdan", default=6)
    seo_sarlavha = models.CharField("Google sarlavhasi", max_length=70, blank=True, default="", db_default="", help_text="30-60 belgi. Bo'sh qolsa, o'zi yasaladi")
    seo_tavsif = models.CharField("Google tavsifi", max_length=170, blank=True, default="", db_default="", help_text="100-160 belgi. Nima qilinadi va nega qiziq, shuni yozing")
    kalit_sozlar = models.CharField("kalit so'zlar", max_length=200, blank=True, default="", db_default="", help_text="Odamlar qidiradigan so'zlar, vergul bilan. Sayt ichidagi qidiruv ham shulardan topadi")
    muqova = models.ImageField(upload_to="muqova/", blank=True, validators=[rasm_hajmi], help_text="Haqiqiy o'yin rasmi, eni 1200 px atrofida")
    banner = models.ImageField(
        upload_to="banner/", blank=True, validators=[rasm_hajmi], help_text="Katta banner rasmi. Asosiy narsa o'ng tomonda bo'lsin"
    )
    bannerda = models.BooleanField("bannerda", default=False)
    # db_default: yangi kod ishlamay eskisiga qaytilsa, eski kod ham yozuv qo'sha olsin
    banner_matn = models.CharField("bannerdagi matn", max_length=90, blank=True, default="", db_default="", help_text="Bo'sh qolsa, Sozlamalardagi umumiy matn chiqadi")
    tolov = models.CharField("to'lov", max_length=8, choices=Tolov.choices, default=Tolov.BEPUL)
    narx = models.PositiveIntegerField("narxi, so'm", null=True, blank=True)
    brauzer_havola = models.URLField(
        "brauzerda o'ynash havolasi", blank=True, help_text="O'yinni ZIP bilan yuklasangiz, bo'sh qoldiring"
    )
    windows_havola = models.URLField("Windows uchun yuklash havolasi", blank=True)
    brauzerda = models.BooleanField("brauzer uchun", default=True)
    windowsda = models.BooleanField("Windows uchun", default=False)
    yuklab_olish = models.BooleanField(
        "ZIP qilib yuklab olish mumkin",
        default=False,
        help_text="O'yin sahifasida “Yuklab olish” tugmasi chiqadi. O'yin kodi odamning qo'liga o'tadi, "
        "shuning uchun pullik o'yinda yoqilmaydi",
    )
    ochilgan = models.PositiveIntegerField("ochilgan", default=0, editable=False)
    tartib = models.PositiveSmallIntegerField(default=0)
    qoshilgan = models.DateTimeField("qo'shilgan vaqt", auto_now_add=True)

    fayl_kelyapti = False  # admin paneldan ZIP yuklanayotganda True bo'ladi

    objects = KorinadiganOyinlar.as_manager()

    class Meta:
        ordering = ["tartib", "-qoshilgan"]
        verbose_name = "o'yin"
        verbose_name_plural = "o'yinlar"

    def __str__(self):
        return self.nom

    def get_absolute_url(self):
        return reverse("oyin", args=[self.slug])

    def clean(self):
        if self.holat == self.Holat.TAYYOR and not (
            self.brauzer_manzil or self.windows_havola or self.fayl_kelyapti
        ):
            raise ValidationError("Tayyor o'yinda kamida bitta havola bo'lishi kerak: brauzer yoki Windows.")
        if self.yuklab_olish and self.tolov != self.Tolov.BEPUL:
            raise ValidationError("ZIP qilib yuklab olish faqat bepul o'yinda yoqiladi.")
        if self.tolov == self.Tolov.BEPUL and self.narx:
            raise ValidationError({"narx": "Bepul o'yinda narx bo'lmaydi."})

    @property
    def tayyor(self):
        return self.holat == self.Holat.TAYYOR

    @property
    def brauzer_manzil(self):
        if self.brauzer_havola:
            return self.brauzer_havola
        if self.slug and (settings.OYIN_PAPKA / self.slug / "index.html").is_file():
            return f"{settings.OYIN_MANZIL}{self.slug}/"
        return ""

    @property
    def versiya(self):
        """Oxirgi chiqqan versiya yoki None."""
        return self.versiyalar.first() if self.pk else None

    @property
    def zip_bor(self):
        joyida = self.slug and (settings.OYIN_PAPKA / self.slug / "index.html").is_file()
        return bool(self.yuklab_olish and self.tolov == self.Tolov.BEPUL and joyida)

    @property
    def yangi(self):
        return timezone.now() - self.qoshilgan < timedelta(days=30)

    @property
    def muqova_rasm(self):
        return self.muqova.url if self.muqova else oyin_rasmi(self.slug, "muqova") or vaqtinchalik_rasm(self.slug)

    @property
    def banner_rasm(self):
        if self.banner:
            return self.banner.url
        return oyin_rasmi(self.slug, "banner") or vaqtinchalik_rasm(f"{self.slug}-banner") or self.muqova_rasm

    @property
    def rasmlar(self):
        """[(manzil, izoh)]: paneldan yuklangan skrinshotlar, ular bo'lmasa repodagi 1.webp, 2.webp..."""
        yuklangan = [(s.rasm.url, s.izoh or f"{self.nom}, o‘yindan rasm") for s in self.skrinshotlar.all()] if self.pk else []
        repodagi = (oyin_rasmi(self.slug, n) for n in range(1, 6))
        return yuklangan or [(r, f"{self.nom}, o‘yindan {n}-rasm") for n, r in enumerate(repodagi, 1) if r]

    @property
    def kamchiliklar(self):
        """Panel uchun: saytda ko'rinadigan o'yinda nima yetishmaydi."""
        if self.holat == self.Holat.QORALAMA:
            return []
        shartlar = [
            (self.tayyor and not (self.brauzer_manzil or self.windows_havola), "o'yin fayli topilmadi"),
            (self.rasm_vaqtinchalik, "haqiqiy muqova yo'q"),
            (self.tayyor and not self.rasmlar, "skrinshot yo'q"),
        ]
        return [nima for bor, nima in shartlar if bor]

    @property
    def rasm_vaqtinchalik(self):
        return not (self.muqova or oyin_rasmi(self.slug, "muqova"))

    @property
    def qadamlar(self):
        return [q.strip() for q in self.boshqaruv.splitlines() if q.strip()]


class Versiya(models.Model):
    """O'yinning bitta yangilanishi. Eng oxirgisi saytda turgani."""

    oyin = models.ForeignKey(Oyin, models.CASCADE, related_name="versiyalar")
    raqam = models.CharField(max_length=12, validators=[versiya_raqami])
    yangiliklar = models.TextField("nima yangilandi", blank=True, help_text="Har bir yangilik yangi qatorda")
    chiqqan = models.DateTimeField("chiqqan vaqt", default=timezone.now)

    class Meta:
        ordering = ["-chiqqan", "-pk"]
        verbose_name = "versiya"
        verbose_name_plural = "chiqqan versiyalar"
        constraints = [models.UniqueConstraint(fields=["oyin", "raqam"], name="versiya_takrorlanmaydi")]

    def __str__(self):
        return self.raqam

    @property
    def qatorlar(self):
        return [q.strip(" -•\t") for q in self.yangiliklar.splitlines() if q.strip(" -•\t")]

    @staticmethod
    def kalit(raqam):
        """Solishtirish uchun: 1.10 > 1.9 va 1.0 == 1.0.0."""
        qismlar = [int(q) for q in raqam.split(".")]
        while qismlar and not qismlar[-1]:
            qismlar.pop()
        return qismlar

    @property
    def keyingi(self):
        """1.0 -> 1.1, 1.0.4 -> 1.0.5, 2 -> 2.1."""
        qismlar = self.raqam.split(".")
        if len(qismlar) == 1:
            qismlar.append("0")
        return ".".join([*qismlar[:-1], str(int(qismlar[-1]) + 1)])


class Saqlash(models.Model):
    """Bitta odamning bitta o'yindagi natijasi. O'yin localStorage'ga yozgan kalitlar shu holicha turadi."""

    hisob = models.ForeignKey("Hisob", models.CASCADE, related_name="saqlashlar")
    oyin = models.ForeignKey(Oyin, models.CASCADE, related_name="saqlashlar")
    malumot = models.JSONField()
    belgi = models.CharField(max_length=24)  # shu nusxaning tasodifiy belgisi
    qabul = models.JSONField(default=dict)  # {qurilma: undan oxirgi qabul qilingan belgi}
    vaqt = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["hisob", "oyin"], name="bitta_oyinda_bitta_natija")]


class BoshQator(models.Model):
    """Bosh sahifadagi o'yinlar qatori."""

    class Tur(models.TextChoices):
        YANGI = "yangi", "Eng yangi o'yinlar"
        OMMABOP = "ommabop", "Eng ko'p o'ynalgan"
        BRAUZER = "brauzer", "Brauzerda o'ynaladigan"
        WINDOWS = "windows", "Windows uchun"
        BEPUL = "bepul", "Bepul o'yinlar"
        BOLIM = "bolim", "Bitta bo'lim"
        TANLANGAN = "tanlangan", "O'zim tanlagan o'yinlar"

    class Belgi(models.TextChoices):
        YULDUZ = "yulduz", "Yulduz"
        OLOV = "olov", "Olov"
        GLOBUS = "globus", "Globus"
        MONITOR = "monitor", "Monitor"
        SOVGA = "sovga", "Sovg'a"
        SOAT = "soat", "Sekundomer"
        MIYA = "miya", "Miya"
        QILICH = "qilich", "Qilichlar"
        DARAXT = "daraxt", "Daraxt"
        KOLBA = "kolba", "Kolba"

    sarlavha = models.CharField(max_length=50)
    tur = models.CharField("qaysi o'yinlar", max_length=10, choices=Tur.choices)
    kategoriya = models.ForeignKey(Kategoriya, models.CASCADE, null=True, blank=True, verbose_name="bo'lim", help_text="Faqat “Bitta bo'lim” tanlanganda kerak")
    oyinlar = models.ManyToManyField(Oyin, blank=True, related_name="+", help_text="Faqat “O'zim tanlagan o'yinlar” uchun")
    soni = models.PositiveSmallIntegerField("nechta o'yin", default=4, validators=[MinValueValidator(1), MaxValueValidator(24)])
    belgi = models.CharField(max_length=10, choices=Belgi.choices, default=Belgi.YULDUZ)
    korinadi = models.BooleanField("saytda ko'rinsin", default=True)
    tartib = models.PositiveSmallIntegerField(default=0, editable=False)

    class Meta:
        ordering = ["tartib", "pk"]
        verbose_name = "bosh sahifa qatori"
        verbose_name_plural = "bosh sahifa qatorlari"

    def __str__(self):
        return self.sarlavha

    def clean(self):
        if self.tur == self.Tur.BOLIM and not self.kategoriya:
            raise ValidationError({"kategoriya": "Qaysi bo'lim ekanini tanlang."})

    def royxat(self, hammasi):
        """hammasi: saytda ko'rinadigan o'yinlar, saytdagi tartibda."""
        T = self.Tur
        if self.tur == T.YANGI:
            r = sorted(hammasi, key=lambda o: o.qoshilgan, reverse=True)
        elif self.tur == T.OMMABOP:
            r = sorted((o for o in hammasi if o.ochilgan), key=lambda o: -o.ochilgan)
        elif self.tur == T.TANLANGAN:
            tanlangan = set(self.oyinlar.values_list("pk", flat=True))
            r = [o for o in hammasi if o.pk in tanlangan]
        else:
            shart = {
                T.BRAUZER: lambda o: o.brauzerda,
                T.WINDOWS: lambda o: o.windowsda,
                T.BEPUL: lambda o: o.tolov == Oyin.Tolov.BEPUL,
                T.BOLIM: lambda o: o.kategoriya_id == self.kategoriya_id,
            }[self.tur]
            r = [o for o in hammasi if shart(o)]
        return r[: self.soni]

    @property
    def havola(self):
        if self.tur == self.Tur.BOLIM:
            return self.kategoriya.get_absolute_url()
        return reverse("oyinlar") + (f"?tur={self.tur}" if self.tur in ("yangi", "brauzer", "windows", "bepul") else "")


class Skrinshot(models.Model):
    oyin = models.ForeignKey(Oyin, models.CASCADE, related_name="skrinshotlar")
    rasm = models.ImageField(upload_to="skrinshot/", validators=[rasm_hajmi])
    izoh = models.CharField("rasmda nima bor", max_length=100)
    tartib = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["tartib"]
        verbose_name = "skrinshot"
        verbose_name_plural = "skrinshotlar"

    def __str__(self):
        return self.izoh


class Hisob(models.Model):
    telegram_id = models.BigIntegerField("Telegram ID", unique=True)
    ism = models.CharField(max_length=64)
    username = models.CharField(max_length=64, blank=True)
    bloklangan = models.BooleanField(default=False, help_text="Belgilansa, bu odam saytga kira olmaydi")
    qoshilgan = models.DateTimeField("qo'shilgan vaqt", auto_now_add=True)
    kirgan = models.DateTimeField("oxirgi kirish", null=True, blank=True)
    sevimlilar = models.ManyToManyField(Oyin, blank=True, related_name="+")
    # Almashsa, shu hisobga hamma qurilmadagi kirish bekor bo'ladi
    seans = models.CharField(max_length=16, blank=True, default="", db_default="", editable=False)

    class Meta:
        ordering = ["-qoshilgan"]
        verbose_name = "foydalanuvchi"
        verbose_name_plural = "foydalanuvchilar"

    def __str__(self):
        return self.ism

    def hammadan_chiqar(self):
        self.seans = secrets.token_hex(8)
        self.save(update_fields=["seans"])
        self.kirishsorovi_set.filter(holat=KirishSorovi.Holat.TASDIQLANDI).update(holat=KirishSorovi.Holat.RAD)

    @property
    def sevimli_sluglar(self):
        return list(self.sevimlilar.values_list("slug", flat=True))


class KirishSorovi(models.Model):
    """Telegram orqali bitta kirish. Bazada tokenning faqat xeshi turadi."""

    MUDDAT = timedelta(minutes=5)

    class Holat(models.TextChoices):
        KUTYAPTI = "kutyapti", "Kutyapti"
        OCHILDI = "ochildi", "Botda ochildi"
        TASDIQLANDI = "tasdiqlandi", "Tasdiqlandi"
        RAD = "rad", "Rad etildi"
        ISHLATILDI = "ishlatildi", "Ishlatildi"

    token_xesh = models.CharField(max_length=64, unique=True)
    raqam = models.PositiveSmallIntegerField()  # saytda ko'rinadi, odam uni botga o'zi yozadi
    variantlar = models.JSONField(default=list)  # endi ishlatilmaydi, eski kodga qaytish uchun turibdi
    qurilma = models.CharField(max_length=60)
    holat = models.CharField(max_length=12, choices=Holat.choices, default=Holat.KUTYAPTI)
    telegram_id = models.BigIntegerField(null=True)
    hisob = models.ForeignKey(Hisob, models.CASCADE, null=True)
    vaqt = models.DateTimeField(auto_now_add=True)

    @staticmethod
    def xesh(token):
        return hashlib.sha256(token.encode()).hexdigest()

    @classmethod
    def boshla(cls, qurilma):
        cls.objects.filter(vaqt__lt=timezone.now() - timedelta(days=1)).delete()
        token = secrets.token_urlsafe(32)
        sorov = cls.objects.create(token_xesh=cls.xesh(token), raqam=100 + secrets.randbelow(900), qurilma=qurilma)
        return sorov, token

    @classmethod
    def yaroqli(cls):
        return cls.objects.filter(vaqt__gt=timezone.now() - cls.MUDDAT)


class Voqea(models.Model):
    class Tur(models.TextChoices):
        BOSH = "bosh", "Bosh sahifani ochdi"
        SAHIFA = "sahifa", "O'yin sahifasini ochdi"
        OYNADI = "oynadi", "O'yinni boshladi"
        YUKLADI = "yukladi", "Yuklab oldi"
        KIRDI = "kirdi", "Hisobiga kirdi"

    tur = models.CharField(max_length=8, choices=Tur.choices)
    oyin = models.ForeignKey(Oyin, models.CASCADE, null=True)
    mehmon = models.CharField(max_length=32)
    hisob = models.ForeignKey(Hisob, models.SET_NULL, null=True)
    qurilma = models.CharField(max_length=60, blank=True)
    soniya = models.PositiveIntegerField(default=0)
    yangilandi = models.DateTimeField("o'yin oxirgi marta ochiq ko'ringan", null=True, db_index=True)
    vaqt = models.DateTimeField(auto_now_add=True, db_index=True)


class Qishloq(models.Model):
    """Ariqdagi do'stlar qishlog'i. O'yin paytida market/xona.py yuritadi."""

    kod = models.CharField(max_length=5, primary_key=True)
    hovlilar = models.JSONField(default=dict)  # {o'rin: {sir, ism, b: bog'i, t: oxirgi kelgani, kirgan}}
    ochilgan = models.DateTimeField(auto_now_add=True)
    yangilangan = models.DateTimeField(auto_now=True, db_index=True)
