import hashlib
import random
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.staticfiles import finders
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models
from django.templatetags.static import static
from django.urls import reverse
from django.utils import timezone


def vaqtinchalik_rasm(nom):
    """Haqiqiy rasm yuklanguncha turadigan rasm: static/market/vaqtincha/<nom>.webp"""
    yol = f"market/vaqtincha/{nom}.webp"
    return static(yol) if finders.find(yol) else ""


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

    class Meta:
        ordering = ["tartib", "nom"]
        verbose_name = "bo'lim"
        verbose_name_plural = "bo'limlar"

    def __str__(self):
        return self.nom

    def get_absolute_url(self):
        return reverse("kategoriya", args=[self.slug])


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
    muqova = models.ImageField(upload_to="muqova/", blank=True, validators=[rasm_hajmi], help_text="Haqiqiy o'yin rasmi, eni 1200 px atrofida")
    banner = models.ImageField(
        upload_to="banner/", blank=True, validators=[rasm_hajmi], help_text="Katta banner rasmi. Asosiy narsa o'ng tomonda bo'lsin"
    )
    bannerda = models.BooleanField("bannerda", default=False)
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
        return self.muqova.url if self.muqova else vaqtinchalik_rasm(self.slug)

    @property
    def banner_rasm(self):
        return self.banner.url if self.banner else vaqtinchalik_rasm(f"{self.slug}-banner") or self.muqova_rasm

    @property
    def rasm_vaqtinchalik(self):
        return not self.muqova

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

    class Meta:
        ordering = ["-qoshilgan"]
        verbose_name = "foydalanuvchi"
        verbose_name_plural = "foydalanuvchilar"

    def __str__(self):
        return self.ism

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
    raqam = models.PositiveSmallIntegerField()
    variantlar = models.JSONField()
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
        variantlar = random.SystemRandom().sample(range(10, 100), 3)
        sorov = cls.objects.create(
            token_xesh=cls.xesh(token), raqam=secrets.choice(variantlar), variantlar=variantlar, qurilma=qurilma
        )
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
