import io
import json
import re
import shutil
import tarfile
import tempfile
import zipfile
from datetime import timedelta
from pathlib import Path
from xml.etree import ElementTree

from django.conf import settings
from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from . import bot, seo, statistika, xona
from .models import BoshQator, Hisob, Kategoriya, KirishSorovi, Oyin, Qishloq, Sahifa, Saqlash, Sozlama, Voqea


class MarketTest(TestCase):
    fixtures = ["boshlangich"]

    def tayyorla(self, slug="ariq"):
        o = Oyin.objects.get(slug=slug)
        o.holat, o.brauzer_havola = "tayyor", f"https://oyin.chillak.uz/{slug}/"
        o.full_clean()
        o.save()
        return o

    def test_hamma_sahifa_ochiladi(self):
        manzillar = ["/", "/yordam/", "/oyinlar/", "/sevimlilar/", "/men/"]
        manzillar += [x.get_absolute_url() for x in [*Kategoriya.objects.all(), *Oyin.objects.all()]]
        for m in manzillar:
            self.assertEqual(self.client.get(m).status_code, 200, m)
        self.assertEqual(self.client.get("/o/yoq/").status_code, 404)

    def test_qoralama_hech_qayerda_korinmaydi(self):
        Oyin.objects.filter(kategoriya__slug="dam-olish").update(holat="qoralama")
        for m in ["/", "/oyinlar/", "/sevimlilar/"]:
            self.assertNotContains(self.client.get(m), "/o/ariq/")
        self.assertNotContains(self.client.get("/"), "/k/dam-olish/")
        for m in ["/o/ariq/", "/o/ariq/oyna/", "/k/dam-olish/"]:
            self.assertEqual(self.client.get(m).status_code, 404, m)

    def topilgan(self, **q):
        return {o.slug for o in self.client.get("/oyinlar/", q).context["oyinlar"]}

    def test_qidiruv_tutuq_belgisiga_qaramaydi(self):
        for q in ["ipak yo'li", "ipak yo‘li", "IPAK YOLI", "yoʻli"]:
            self.assertEqual(self.topilgan(q=q), {"ipak-yoli"}, q)
        self.assertEqual(self.topilgan(q="bunaqasi yoq"), set())

    def test_filtr(self):
        self.assertEqual(self.topilgan(tur="windows"), {"amir-temur"})
        self.assertNotIn("amir-temur", self.topilgan(tur="bepul"))
        self.assertEqual(len(self.topilgan(tur="xato")), 8)

    def test_tayyor_oyinga_havola_shart(self):
        o = Oyin.objects.get(slug="ariq")
        o.holat = "tayyor"
        with self.assertRaises(ValidationError):
            o.full_clean()

    def test_oyna_faqat_tayyor_oyinda_ochiladi_va_sanaydi(self):
        self.assertRedirects(self.client.get("/o/ariq/oyna/"), "/o/ariq/")
        self.assertNotContains(self.client.get("/o/ariq/"), "/o/ariq/oyna/")
        self.assertNotContains(self.client.get("/"), "Eng ko‘p o‘ynalgan")
        self.tayyorla()
        self.assertContains(self.client.get("/o/ariq/"), "/o/ariq/oyna/")
        self.assertContains(self.client.get("/o/ariq/oyna/"), 'src="https://oyin.chillak.uz/ariq/"')
        self.assertEqual(Oyin.objects.get(slug="ariq").ochilgan, 1)
        self.assertContains(self.client.get("/"), "Eng ko‘p o‘ynalgan")

    def test_boshlangich_oyinlarda_rasm_bor(self):
        for o in Oyin.objects.all():
            self.assertTrue(o.muqova_rasm, o.slug)
        self.assertIn("registon-minorasi-banner", Oyin.objects.get(slug="registon-minorasi").banner_rasm)

    def test_registon_minorasi_ulangan(self):
        o = Oyin.objects.get(slug="registon-minorasi")
        o.full_clean()
        self.assertContains(self.client.get("/"), "/o/registon-minorasi/oyna/")
        self.assertContains(self.client.get("/o/registon-minorasi/oyna/"), f'src="{settings.OYIN_MANZIL}registon-minorasi/"')
        tayyorlar = Oyin.objects.filter(holat="tayyor").values_list("slug", flat=True)
        self.assertEqual(list(tayyorlar), ["registon-minorasi"])

    def test_registon_minorasi_internetsiz_ishlaydi(self):
        matn = (settings.OYIN_PAPKA / "registon-minorasi/index.html").read_text(encoding="utf8")
        self.assertNotRegex(matn, r"(src|href)=[\"']?(https?:)?//|url\([\"']?https?:")


def zip_yasa(**fayllar):
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w") as z:
        for nom, matn in fayllar.items():
            z.writestr(nom, matn)
    return SimpleUploadedFile("oyin.zip", b.getvalue())


@override_settings(BOT_TOKEN="sinov", BOT_NOMI="chillak_sinov_bot")
class KirishTest(TestCase):
    fixtures = ["boshlangich"]

    def setUp(self):
        cache.clear()
        self.yuborilgan = []

    def boshla(self):
        self.client.post("/men/kirish/")
        r = self.client.get("/men/kirish/")
        return r.context["sorov"], r.context["havola"].split("start=")[1]

    def bot(self, u):
        bot.yangilanish(u, lambda usul, **m: self.yuborilgan.append((usul, m)))
        return self.yuborilgan[-1][1].get("text", "")

    def start(self, token, kim=7):
        xabar = {"from": {"id": kim, "first_name": "Aziz"}, "chat": {"id": kim, "type": "private"}, "text": f"/start {token}"}
        return self.bot({"message": xabar})

    def raqam(self, matn, kim=7):
        kimdan = {"id": kim, "first_name": "Aziz", "username": "aziz"}
        return self.bot({"message": {"from": kimdan, "chat": {"id": kim, "type": "private"}, "text": str(matn)}})

    def bos(self, malumot, kim=7):
        return self.bot(
            {
                "callback_query": {
                    "id": "1",
                    "from": {"id": kim, "first_name": "Aziz", "username": "aziz"},
                    "data": malumot,
                    "message": {"chat": {"id": kim}, "message_id": 1},
                }
            }
        )

    def tugat(self, **m):
        self.client.post("/men/kirish/tugat/", m)
        return self.client.session.get("hisob")

    def kir(self, **m):
        s, token = self.boshla()
        self.start(token)
        self.raqam(s.raqam)
        return self.tugat(**m)

    def test_togri_raqam_bilan_kiradi(self):
        s, token = self.boshla()
        self.assertNotIn(token, str(KirishSorovi.objects.values()))
        self.assertIsNone(self.tugat())
        self.assertIn("Chillak saytiga kirilmoqda", self.start(token))
        self.assertIsNone(self.tugat())
        self.assertIn("Tayyor", self.raqam(s.raqam))
        self.assertEqual(self.client.get("/men/kirish/holat/").json(), {"holat": "tasdiqlandi"})
        self.assertTrue(self.tugat(sevimlilar='["ariq", "yoq-oyin", 5]'))
        self.assertContains(self.client.get("/men/"), "Aziz")
        self.assertEqual(Hisob.objects.get().sevimli_sluglar, ["ariq"])

    def test_notogri_raqam_va_bu_men_emas_bekor_qiladi(self):
        for tanlov in ("xato", "rad"):
            s, token = self.boshla()
            self.assertNotIn(str(s.raqam), self.start(token))  # javobni bot aytib qo'ymaydi
            if tanlov == "xato":
                self.raqam(s.raqam + 1)
            else:
                self.bos(f"rad:{s.pk}")
            self.raqam(s.raqam)  # ikkinchi urinish yo'q
            self.assertEqual(self.client.get("/men/kirish/holat/").json(), {"holat": "rad"})
            self.assertIsNone(self.tugat())

    def test_hamma_qurilmadan_chiqarish(self):
        self.kir()
        eski = self.client
        self.client = self.client_class()
        self.kir()
        self.assertContains(eski.get("/men/"), "Aziz")
        self.assertIn("chiqildi", self.bos("chiqar:0"))
        for c in (eski, self.client):
            self.assertNotContains(c.get("/men/"), "Aziz")
        self.kir()
        self.assertContains(self.client.get("/men/"), "Aziz")
        # Raqam yozilgan, lekin sayt hali ochilmagan bo'lsa ham bekor bo'ladi
        begona = self.client = self.client_class()
        s, token = self.boshla()
        self.start(token)
        self.raqam(s.raqam)
        self.bos("chiqar:0")
        self.assertIsNone(self.tugat())
        self.assertIsNone(begona.session.get("hisob"))
        self.client.post("/men/hammadan-chiqish/")

    def test_boshqa_odam_va_boshqa_brauzer_foydalana_olmaydi(self):
        s, token = self.boshla()
        self.start(token)
        self.assertEqual(self.start(token, kim=8), bot.ESKIRGAN)
        self.assertEqual(self.raqam(s.raqam, kim=8), bot.ESKIRGAN)
        self.assertEqual(self.bos(f"rad:{s.pk}", kim=8), bot.ESKIRGAN)
        self.raqam(s.raqam)
        begona = self.client_class()
        begona.post("/men/kirish/tugat/")
        self.assertIsNone(begona.session.get("hisob"))
        self.assertTrue(self.tugat())
        self.client.post("/men/chiqish/")
        self.assertIsNone(self.tugat())

    def test_eskirgan_havola(self):
        s, token = self.boshla()
        KirishSorovi.objects.update(vaqt=timezone.now() - timedelta(minutes=6))
        self.assertEqual(self.start(token), bot.ESKIRGAN)
        self.assertEqual(self.client.get("/men/kirish/holat/").json(), {"holat": "eskirdi"})

    def test_bloklangan_darrov_chiqib_ketadi(self):
        self.kir()
        Hisob.objects.update(bloklangan=True)
        self.assertNotContains(self.client.get("/men/"), "Aziz")
        self.kir()
        self.assertNotContains(self.client.get("/men/"), "Aziz")

    def test_sevimli_va_hisobni_ochirish(self):
        self.assertEqual(self.client.post("/men/sevimli/", {"slug": "ariq", "bor": 1}).status_code, 403)
        self.kir()
        self.client.post("/men/sevimli/", {"slug": "ariq", "bor": 1})
        self.assertContains(self.client.get("/men/"), 'data-slug="ariq"')
        self.client.post("/men/sevimli/", {"slug": "ariq", "bor": 0})
        self.assertNotContains(self.client.get("/men/"), 'data-slug="ariq"')
        self.client.get("/o/registon-minorasi/oyna/")
        self.assertContains(self.client.get("/men/"), 'data-slug="registon-minorasi"')
        self.client.post("/men/ochirish/")
        self.assertFalse(Hisob.objects.exists())
        self.assertIsNone(Voqea.objects.get(tur="oynadi").hisob)

    def test_kop_urinish_toxtatiladi(self):
        kodlar = [self.client.post("/men/kirish/").status_code for _ in range(11)]
        self.assertEqual(kodlar[-2:], [302, 429])

    @override_settings(BOT_TOKEN="")
    def test_bot_sozlanmagan_bolsa_kirish_yopiq(self):
        self.assertContains(self.client.get("/men/"), "hali ishga tushmagan")
        self.client.post("/men/kirish/")
        self.assertFalse(KirishSorovi.objects.exists())


class BoshqaruvTest(TestCase):
    fixtures = ["boshlangich"]

    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_superuser("sinov")
        papka = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, papka)
        sozlama = override_settings(OYIN_PAPKA=papka / "oyinlar", ESKI_OYINLAR=papka / "eski")
        sozlama.enable()
        self.addCleanup(sozlama.disable)

    def manzil(self, nom, *a):
        return reverse(f"admin:{nom}", args=a)

    def test_begona_va_oyinchi_kira_olmaydi(self):
        for nom in ("index", "market_oyin_changelist", "market_hisob_changelist"):
            self.assertEqual(self.client.get(self.manzil(nom)).status_code, 302)

    def test_sahifalar_ochiladi(self):
        self.client.force_login(self.admin)
        ariq = Oyin.objects.get(slug="ariq")
        for m in (
            self.manzil("index") + "?davr=30",
            self.manzil("market_oyin_changelist"),
            self.manzil("market_oyin_add"),
            self.manzil("market_oyin_change", ariq.pk),
            self.manzil("market_kategoriya_changelist"),
            self.manzil("market_sahifa_changelist"),
            self.manzil("market_sahifa_add"),
            self.manzil("market_boshqator_add"),
            self.manzil("bosh_sahifa"),
            self.manzil("market_sozlama_change", 1),
            self.manzil("market_hisob_changelist"),
        ):
            self.assertEqual(self.client.get(m).status_code, 200, m)

    def saqla(self, o, **m):
        self.client.force_login(self.admin)
        maydonlar = ["nom", "holat", "qisqa", "tavsif", "boshqaruv", "yosh", "tolov", "tartib"]
        malumot = {k: getattr(o, k) for k in maydonlar} | {
            "kategoriya": o.kategoriya_id,
            "brauzerda": "on",
            "versiyalar-TOTAL_FORMS": 0,
            "versiyalar-INITIAL_FORMS": 0,
            "skrinshotlar-TOTAL_FORMS": 0,
            "skrinshotlar-INITIAL_FORMS": 0,
        }
        return self.client.post(self.manzil("market_oyin_change", o.pk), malumot | m)

    def test_zip_bilan_oyin_qoyiladi_va_almashadi(self):
        o = Oyin.objects.get(slug="ariq")
        self.assertEqual(self.saqla(o, holat="tayyor").status_code, 200)
        self.assertEqual(self.saqla(o, holat="tayyor", fayl=zip_yasa(**{"ariq/index.html": "1", "ariq/a/b.js": "x"})).status_code, 302)
        o.refresh_from_db()
        self.assertTrue(o.tayyor)
        self.assertEqual((settings.OYIN_PAPKA / "ariq/a/b.js").read_text(), "x")
        self.saqla(o, fayl=zip_yasa(**{"index.html": "2"}))
        self.assertEqual((settings.OYIN_PAPKA / "ariq/index.html").read_text(), "2")
        self.assertFalse((settings.OYIN_PAPKA / "ariq/a").exists())
        self.assertEqual((settings.ESKI_OYINLAR / "ariq/index.html").read_text(), "1")
        self.assertEqual([p.name for p in settings.OYIN_PAPKA.iterdir()], ["ariq"])

    def test_xavfli_zip_rad_etiladi(self):
        o = Oyin.objects.get(slug="ariq")
        yomonlar = [
            zip_yasa(**{"index.html": "", "../tashqari.js": ""}),
            zip_yasa(**{"index.html": "", "C:/a.js": ""}),
            zip_yasa(**{"index.html": "", "virus.exe": ""}),
            zip_yasa(**{"boshqa.html": ""}),
            zip_yasa(**{"index.html": b"0" * (51 * 1024 * 1024)}),
            SimpleUploadedFile("oyin.zip", b"zip emas"),
        ]
        for z in yomonlar:
            r = self.saqla(o, fayl=z)
            self.assertEqual(r.status_code, 200)
            self.assertTrue(r.context["adminform"].form.errors["fayl"])
        self.assertFalse(settings.OYIN_PAPKA.exists())

    def test_holat_amali_havolasiz_oyinni_ochmaydi(self):
        self.client.force_login(self.admin)
        o = Oyin.objects.get(slug="ariq")
        for amal, kutilgan in (("tayyor", "tez_orada"), ("qoralama", "qoralama")):
            self.tez("oyin", o, amal)
            o.refresh_from_db()
            self.assertEqual(o.holat, kutilgan)
        self.assertContains(self.client.get("/o/ariq/"), "faqat admin")

    def test_admin_ochgani_sanalmaydi(self):
        self.client.force_login(self.admin)
        self.client.get("/")
        self.client.get("/o/ariq/")
        self.assertFalse(Voqea.objects.exists())

    def test_oynash_vaqti(self):
        Oyin.objects.filter(slug="ariq").update(holat="tayyor", brauzer_havola="https://oyin.chillak.uz/ariq/")
        v = self.client.get("/o/ariq/oyna/").context["voqea"]
        self.assertEqual(self.client_class().post(f"/vaqt/{v.pk}/", {"soniya": 60}).status_code, 404)
        Voqea.objects.update(vaqt=timezone.now() - timedelta(minutes=2))
        for soniya in ("60", "30", "yolgon"):
            self.client.post(f"/vaqt/{v.pk}/", {"soniya": soniya})
        v.refresh_from_db()
        self.assertEqual(v.soniya, 60)
        self.client.post(f"/vaqt/{v.pk}/", {"soniya": 999999})
        v.refresh_from_db()
        self.assertLess(v.soniya, 130)

    def test_hisobot(self):
        Oyin.objects.filter(slug="ariq").update(holat="tayyor")
        o = Oyin.objects.get(slug="ariq")

        def voqea(kim, kun, tur="oynadi", soniya=0):
            v = Voqea.objects.create(tur=tur, oyin=o, mehmon=kim, soniya=soniya)
            Voqea.objects.filter(pk=v.pk).update(vaqt=timezone.now() - timedelta(days=kun))

        voqea("a", 5, "sahifa")
        voqea("a", 5, soniya=60)
        voqea("a", 4, soniya=180)
        voqea("b", 5, "sahifa")
        voqea("b", 5)
        voqea("d", 3, "sahifa")
        voqea("e", 1)  # ertasi hali tugamagan, qaytish ulushiga kirmaydi
        voqea("f", 20)
        voqea("f", 3)  # eski o'yinchi, bu davrda yangi emas
        h = statistika.hisobot(7)
        q = h["oyinlar"][0]
        self.assertEqual((h["tashrif"], h["oynagan"], h["ortacha"], h["qaytgan"]), (5, 4, 120, 50))
        self.assertEqual((q["korgan"], q["boshlagan"], q["ulush"], q["kam"]), (3, 4, 67, True))
        self.assertEqual([u["soni"] for u in h["kunlik"]["ustunlar"]], [0, 2, 1, 1, 0, 1, 0])

    def test_reyting_va_oyinchi_sahifalari(self):
        ariq, registon = Oyin.objects.get(slug="ariq"), Oyin.objects.get(slug="registon-minorasi")
        aziz = Hisob.objects.create(telegram_id=7, ism="<b>Aziz</b>")
        m1, m2 = "a" * 32, "b" * 32

        def oynadi(oyin, mehmon, soniya, hisob=None, kun=0, tur="oynadi"):
            v = Voqea.objects.create(tur=tur, oyin=oyin, mehmon=mehmon, soniya=soniya, hisob=hisob)
            Voqea.objects.filter(pk=v.pk).update(vaqt=timezone.now() - timedelta(days=kun))
            return v

        oynadi(ariq, m1, 100, aziz)
        oynadi(registon, m2, 300, aziz)  # boshqa qurilmasi, lekin o'sha odam
        jonli = oynadi(ariq, m1, 50)
        oynadi(ariq, m2, 9000, kun=40)
        oynadi(None, m1, 0, aziz, tur="kirdi")
        q = statistika.odamlar(statistika.reyting(30), 30)
        self.assertEqual([(x["jami"], x["marta"], x["oyinlar"], x["sevimli"]) for x in q], [(400, 2, 2, "Registon Minorasi"), (50, 1, 1, "Ariq")])
        self.assertEqual(statistika.reyting(0)[0]["jami"], 9000)
        self.assertEqual([x["jami"] for x in statistika.reyting(30, ariq)], [100, 50])
        self.assertEqual(statistika.reyting(30, kirganlar=True).count(), 1)
        self.assertEqual(statistika.hisobot(0)["jami"], 9450)

        self.assertEqual(statistika.hozir_oynayotganlar(), [])
        self.client.cookies["mehmon"] = m1
        self.client.post(f"/vaqt/{jonli.pk}/", {"soniya": 51})
        self.assertEqual([v.pk for v, _ in statistika.hozir_oynayotganlar()], [jonli.pk])

        sahifalar = [
            self.manzil("index") + "?davr=0",
            self.manzil("reyting") + f"?davr=0&oyin={ariq.pk}&kim=kirgan",
            self.manzil("faollik") + "?tur=kirdi",
            self.manzil("oyinchi", aziz.pk),
            self.manzil("oyinchi", m1),
            self.manzil("oyin_hisoboti", ariq.pk),
            self.manzil("market_hisob_changelist"),
        ]
        for m in sahifalar:
            self.assertEqual(self.client.get(m).status_code, 302, m)
        self.client.force_login(User.objects.create_user("yordamchi", is_staff=True))
        self.assertEqual(self.client.get(sahifalar[0]).status_code, 200)
        for m in sahifalar[1:]:
            self.assertEqual(self.client.get(m).status_code, 403, m)
        self.client.force_login(self.admin)
        for m in sahifalar:
            r = self.client.get(m)
            self.assertEqual(r.status_code, 200, m)
            self.assertNotContains(r, "<b>Aziz</b>")
        self.assertContains(self.client.get(sahifalar[2]), "Hisobiga kirdi")
        for yoq in ("999", "9" * 30, "xato", "c" * 31):
            self.assertEqual(self.client.get(self.manzil("oyinchi", yoq)).status_code, 404)

    def tez(self, nima, o, amal, **m):
        return self.client.post(self.manzil("tez", nima, o.pk), {"amal": amal} | m)

    def test_royxatdan_turib_boshqarish(self):
        ariq = Oyin.objects.get(slug="ariq")
        self.assertEqual(self.tez("oyin", ariq, "qoralama").status_code, 302)
        ariq.refresh_from_db()
        self.assertEqual(ariq.holat, "tez_orada")  # kirmagan odam o'zgartira olmaydi
        self.client.force_login(User.objects.create_user("yordamchi2", is_staff=True))
        self.assertEqual(self.tez("oyin", ariq, "qoralama").status_code, 403)
        self.client.force_login(self.admin)
        self.tez("oyin", ariq, "tayyor")
        ariq.refresh_from_db()
        self.assertEqual(ariq.holat, "tez_orada")  # o'yin fayli yo'q
        self.tez("oyin", ariq, "qoralama")
        self.tez("oyin", ariq, "banner")
        ariq.refresh_from_db()
        self.assertEqual((ariq.holat, ariq.bannerda), ("qoralama", True))
        oldin = list(Oyin.objects.values_list("pk", flat=True))
        self.tez("oyin", ariq, "yuqori")
        i = oldin.index(ariq.pk)
        self.assertEqual(list(Oyin.objects.values_list("pk", flat=True)).index(ariq.pk), i - 1)
        self.assertEqual(self.tez("oyin", ariq, "pastga", qayt="https://begona.uz/")["Location"], self.manzil("index"))
        self.assertEqual(list(Oyin.objects.values_list("pk", flat=True)), oldin)
        self.assertEqual(self.tez("oyin", ariq, "yoq").status_code, 404)
        self.assertEqual(self.client.get(self.manzil("tez", "oyin", ariq.pk)).status_code, 405)

    def test_matnlar_paneldan_ozgaradi(self):
        self.client.force_login(self.admin)
        sahifa = self.client.get(self.manzil("market_sozlama_changelist"), follow=True)
        malumot = {k: v for k, v in sahifa.context["adminform"].form.initial.items() if v}
        malumot |= {"elon_yoqilgan": "on", "elon_matn": "Yangi <b>o'yin</b>", "elon_havola": "/o/ariq/", "kirish_yoqilgan": ""}
        yoz = self.manzil("market_sozlama_change", 1)
        self.assertContains(self.client.post(yoz, malumot | {"elon_havola": "javascript:alert(1)"}), "Havola / yoki")
        self.assertEqual(self.client.post(yoz, malumot).status_code, 302)
        self.assertContains(self.client.get("/"), "Yangi &lt;b&gt;o&#x27;yin&lt;/b&gt;")
        q = BoshQator.objects.get(tur="yangi")
        self.assertContains(self.client.get("/"), q.sarlavha)
        self.tez("qator", q, "korinadi")
        self.assertNotContains(self.client.get("/"), q.sarlavha)
        m = {"sarlavha": "Miya uchun", "tur": "bolim", "soni": 4, "belgi": "miya", "korinadi": "on"}
        qosh = self.manzil("market_boshqator_add")
        self.assertContains(self.client.post(qosh, m), "Qaysi bo")
        bolim = Oyin.objects.get(slug="mantiq-ustaxonasi").kategoriya
        self.assertEqual(self.client.post(qosh, m | {"kategoriya": bolim.pk}).status_code, 302)
        self.assertContains(self.client.get("/"), "Miya uchun")
        self.assertEqual(BoshQator.objects.last().sarlavha, "Miya uchun")

    def test_matnli_sahifa(self):
        s = Sahifa.objects.get(slug="maxfiylik")
        manzil = s.get_absolute_url()
        self.assertEqual(self.client.get(manzil).status_code, 404)  # qoralama
        Sahifa.objects.filter(pk=s.pk).update(korinadi=True, matn="## Bir\n<script>x</script>\n- a\n- https://chillak.uz\n\nikki")
        r = self.client.get(manzil)
        self.assertContains(r, "<h2>Bir</h2><p>&lt;script&gt;x&lt;/script&gt;</p><ul><li>a</li>")
        self.assertContains(self.client.get("/"), manzil)
        self.client.force_login(self.admin)
        for slug, kod in (("yordam", 403), ("maxfiylik", 302)):
            pk = Sahifa.objects.get(slug=slug).pk
            r = self.client.post(self.manzil("market_sahifa_delete", pk), {"post": "yes"})
            self.assertEqual(r.status_code, kod)

    def test_yangi_oyin_bitta_tugma_bilan_ochiladi(self):
        self.client.force_login(self.admin)
        malumot = {
            "nom": "Yangi", "slug": "yangi", "kategoriya": Oyin.objects.first().kategoriya_id, "holat": "qoralama",
            "qisqa": "x", "yosh": 6, "tolov": "bepul", "tartib": 0,
            "versiyalar-TOTAL_FORMS": 0, "versiyalar-INITIAL_FORMS": 0,
            "skrinshotlar-TOTAL_FORMS": 0, "skrinshotlar-INITIAL_FORMS": 0,
        }  # fmt: skip
        qosh = self.manzil("market_oyin_add")
        self.assertContains(self.client.get(qosh), 'name="_ochish"')
        r = self.client.post(qosh, malumot | {"_ochish": "1"})
        self.assertContains(r, "kamida bitta havola")
        fayl = {"fayl": zip_yasa(**{"index.html": "1"})}
        r = self.client.post(qosh, malumot | fayl | {"_save": "1"}, follow=True)
        self.assertContains(r, "hali o&#x27;ynalmaydi")
        o = Oyin.objects.get(slug="yangi")
        self.assertEqual((o.holat, o.brauzerda), ("qoralama", True))
        r = self.client.post(qosh, malumot | {"_save": "1"})
        self.assertContains(r, "allaqachon bor")
        r = self.client.post(self.manzil("market_oyin_change", o.pk), malumot | {"brauzerda": "on", "_ochish": "1"}, follow=True)
        self.assertContains(r, "saytda ochiq")
        self.assertContains(self.client.get("/o/yangi/oyna/"), "/oyin-fayl/yangi/")

    def test_zip_yuklab_olish(self):
        o = Oyin.objects.get(slug="ariq")
        self.saqla(o, holat="tayyor", fayl=zip_yasa(**{"index.html": "1", "a/b.js": "x", "OQING.txt": "eski"}))
        self.client.logout()
        self.assertNotContains(self.client.get("/o/ariq/"), "/o/ariq/zip/")
        self.assertRedirects(self.client.get("/o/ariq/zip/"), "/o/ariq/")
        Oyin.objects.filter(pk=o.pk).update(yuklab_olish=True)
        r = self.client.get("/o/ariq/")
        self.assertContains(r, "/o/ariq/oyna/")
        self.assertContains(r, "/o/ariq/zip/")
        r = self.client.get("/o/ariq/zip/")
        with zipfile.ZipFile(io.BytesIO(b"".join(r.streaming_content))) as z:
            self.assertEqual(sorted(z.namelist()), ["ariq/OQING.txt", "ariq/a/b.js", "ariq/index.html"])
        self.assertEqual(Voqea.objects.filter(tur="yukladi", oyin=o).count(), 1)
        # Pullik o'yinning kodi tarqalmaydi
        Oyin.objects.filter(pk=o.pk).update(tolov="pullik", narx=1000)
        self.assertRedirects(self.client.get("/o/ariq/zip/"), "/o/ariq/")
        r = self.saqla(o, tolov="qisman", yuklab_olish="on")
        self.assertContains(r, "faqat bepul")

    def test_versiyalar(self):
        o = Oyin.objects.get(slug="ariq")

        def raqamlar():
            return [v.raqam for v in o.versiyalar.all()]

        def z(n):
            return zip_yasa(**{"index.html": n})

        self.saqla(o, yangi_versiya="1.0")  # taklif qilingan raqam turibdi, xolos
        self.assertEqual(raqamlar(), [])
        self.saqla(o, holat="tayyor", fayl=z("1"))
        o.refresh_from_db()
        self.assertEqual(raqamlar(), ["1.0"])
        self.assertContains(self.client.get(self.manzil("market_oyin_change", o.pk)), 'value="1.1"')
        self.saqla(o, fayl=z("1a"), yangi_versiya="")  # versiyasiz almashtirish
        self.assertEqual(raqamlar(), ["1.0"])

        for xato in (
            {"yangi_versiya": "0.9", "fayl": z("x")},
            {"yangi_versiya": "1.0.0", "yangiliklar": "x"},
            {"yangi_versiya": "", "yangiliklar": "x"},
            {"yangi_versiya": "yangi", "fayl": z("x")},
        ):
            r = self.saqla(o, **xato)
            self.assertEqual(r.status_code, 200)
            self.assertTrue(r.context["adminform"].form.errors["yangi_versiya"])
        self.assertEqual((settings.OYIN_PAPKA / "ariq/index.html").read_text(), "1a")

        self.saqla(o, fayl=z("2"), yangi_versiya="1.9", yangiliklar="- Yangi ko'prik\n\nXato tuzatildi")
        self.saqla(o, yangi_versiya="1.10", yangiliklar="<b>Tun</b>")
        self.assertEqual(raqamlar(), ["1.10", "1.9", "1.0"])
        self.assertEqual(o.versiyalar.get(raqam="1.9").qatorlar, ["Yangi ko'prik", "Xato tuzatildi"])

        Oyin.objects.filter(pk=o.pk).update(yuklab_olish=True)
        r = self.client.get("/o/ariq/")
        self.assertContains(r, "Versiya 1.10")
        self.assertContains(r, "Oldingi versiyalar")
        self.assertContains(r, "ariq-1.10.zip")
        self.assertNotContains(r, "<b>Tun</b>")
        r = self.client.get("/o/ariq/zip/")
        self.assertIn("ariq-1.10.zip", r["Content-Disposition"])
        r.close()

    def test_versiya_matni_keyin_ozgaradi(self):
        o = Oyin.objects.get(slug="ariq")
        v = o.versiyalar.create(raqam="1.0", yangiliklar="xto")
        q = {"versiyalar-TOTAL_FORMS": 1, "versiyalar-INITIAL_FORMS": 1, "versiyalar-0-id": v.pk, "versiyalar-0-oyin": o.pk}
        self.assertEqual(self.saqla(o, **q, **{"versiyalar-0-yangiliklar": "xato tuzatildi"}).status_code, 302)
        v.refresh_from_db()
        self.assertEqual((v.raqam, v.yangiliklar), ("1.0", "xato tuzatildi"))

    def test_yangi_versiyada_saqlash_ulanib_qoladi(self):
        o = Oyin.objects.get(slug="ariq")
        index = settings.OYIN_PAPKA / "ariq/index.html"
        self.saqla(o, fayl=zip_yasa(**{"index.html": "<!DOCTYPE html><HEAD lang=uz><script src=a.js></script>"}))
        self.assertIn('<HEAD lang=uz>\n<script src="chillak.js"></script><script src=a.js>', index.read_text())
        self.assertTrue(index.with_name("chillak.js").is_file())
        teg = '<script src="chillak.js" data-qurilmada="sifat"></script>'
        self.saqla(o, fayl=zip_yasa(**{"index.html": f"<head>{teg}</head>"}))
        self.assertEqual(index.read_text().count("chillak.js"), 1)
        self.saqla(o, fayl=zip_yasa(**{"index.html": "<head></head>yangi"}))
        self.assertIn(teg, index.read_text())


class SaqlashTest(TestCase):
    fixtures = ["boshlangich"]
    manzil = "/o/registon-minorasi/saqlash/"

    def setUp(self):
        self.h = self.kir(1)

    def kir(self, tg):
        h, _ = Hisob.objects.get_or_create(telegram_id=tg, defaults={"ism": "A"})
        s = self.client.session
        s["hisob"] = h.pk
        s.save()
        return h

    def yubor(self, natija, belgi, asoslar="", qurilma="a", **m):
        malumot = {
            "hisob": self.h.pk,
            "malumot": json.dumps(natija),
            "belgi": belgi * 24,
            "asoslar": " ".join(b * 24 for b in asoslar),
            "qurilma": qurilma * 24,
        }
        return self.client.post(self.manzil, malumot | m).status_code

    def sahifada(self):
        return self.client.get("/o/registon-minorasi/oyna/").context["saqlash"]["saqlangan"]

    def test_ikki_qurilma_bir_birini_ochirmaydi(self):
        self.assertIsNone(self.sahifada())
        self.assertEqual(self.yubor({"k": "1"}, "1"), 204)
        self.assertEqual(self.yubor({"k": "2"}, "2", "1"), 204)
        self.assertEqual(self.yubor({"k": "3"}, "3", "2", qurilma="b"), 204)
        self.assertEqual(self.yubor({"k": "eski"}, "4", "12"), 409)
        self.assertEqual(self.yubor({"k": "eski"}, "4"), 409)
        s = self.sahifada()
        self.assertEqual((s["malumot"], s["belgi"]), ({"k": "3"}, "3" * 24))
        self.assertEqual(s["qabul"], {"a" * 24: "2" * 24, "b" * 24: "3" * 24})

    def test_begona_va_buzuq_natija_yozilmaydi(self):
        self.assertEqual(self.yubor({"k": "1"}, "1", hisob="999"), 403)
        for natija in ([], {"k": 1}, {"k": "x" * 300_001}, {str(i): "" for i in range(51)}):
            self.assertEqual(self.yubor(natija, "1"), 400)
        self.assertEqual(self.yubor({}, "1", malumot="{"), 400)
        self.assertEqual(self.yubor({}, "z"), 400)
        self.yubor({"k": "</script>"}, "1")
        self.assertNotContains(self.client.get("/o/registon-minorasi/oyna/"), '"</script>')
        self.kir(2)
        self.assertIsNone(self.sahifada())
        self.client.post("/men/chiqish/")
        self.assertEqual(self.yubor({"k": "1"}, "1"), 403)
        self.assertIsNone(self.sahifada())
        self.h.delete()
        self.assertFalse(Saqlash.objects.exists())


class SeoTest(TestCase):
    fixtures = ["boshlangich"]

    def bosh(self, manzil):
        return self.client.get(manzil).content.decode().split("</head>")[0]

    def test_har_bir_oyinda_oz_sarlavhasi_va_rasmi(self):
        sarlavhalar = set()
        for o in Oyin.objects.all():
            b = self.bosh(o.get_absolute_url())
            sarlavhalar.add(re.search("<title>(.+?)</title>", b)[1])
            self.assertIn(f'<link rel="canonical" href="http://testserver/o/{o.slug}/">', b)
            self.assertRegex(b, r'og:image" content="http://testserver/static/')
            self.assertNotIn("noindex", b)
            self.assertLessEqual(len(seo.tavsif(o)), 170)
            ld = [json.loads(j) for j in re.findall(r'<script type="application/ld\+json">(.+?)</script>', b)]
            self.assertEqual([j["@type"] for j in ld], ["VideoGame", "BreadcrumbList"])
            self.assertEqual(ld[0]["name"], o.nom)
        self.assertEqual(len(sarlavhalar), 8)

    def test_paneldagi_matn_chiqadi_va_teg_yopilib_ketmaydi(self):
        Oyin.objects.filter(slug="ariq").update(seo_sarlavha="Mening sarlavham", tavsif="</script><script>alert(1)</script>", kalit_sozlar="bog‘bon")
        b = self.bosh("/o/ariq/")
        self.assertIn("<title>Mening sarlavham</title>", b)
        self.assertNotIn("<script>alert", b)
        # Kalit so'z sayt ichidagi qidiruvda ham ishlaydi
        self.assertContains(self.client.get("/oyinlar/?q=bog'bon"), "/o/ariq/")

    def test_shaxsiy_va_takror_sahifalar_yopiq(self):
        for m in ["/men/", "/sevimlilar/", "/oyinlar/?q=ariq", "/oyinlar/?tur=bepul", "/o/yoq/"]:
            self.assertIn('content="noindex"', self.bosh(m), m)
        for m in ["/", "/oyinlar/", "/k/tezkor/", "/yordam/"]:
            b = self.bosh(m)
            self.assertIn('rel="canonical"', b, m)
            self.assertNotIn("noindex", b, m)
        self.assertContains(self.client.get("/"), "<h1", 1)

    def test_sitemap_va_robots(self):
        Oyin.objects.filter(slug="ariq").update(holat="qoralama")
        r = self.client.get("/sitemap.xml")
        manzillar = [u.text for u in ElementTree.fromstring(r.content).iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
        self.assertIn("http://testserver/o/registon-minorasi/", manzillar)
        self.assertNotIn("http://testserver/o/ariq/", manzillar)
        self.assertNotIn("http://testserver/s/maxfiylik/", manzillar)
        for m in manzillar:
            self.assertEqual(self.client.get(m).status_code, 200, m)
        robots = self.client.get("/robots.txt").content.decode()
        self.assertIn("Sitemap: http://testserver/sitemap.xml", robots)
        self.assertIn("Disallow: /men/", robots)
        # Panel manzili sir: robots.txt uni oshkor qilmasin
        self.assertNotIn(settings.ADMIN_MANZIL.strip("/"), robots)

    def test_panel_sahifasi(self):
        manzil = reverse("admin:seo")
        self.assertEqual(self.client.get(manzil).status_code, 302)
        self.client.force_login(User.objects.create_superuser("sinov"))
        r = self.client.get(manzil)
        self.assertContains(r, "Yetishmaydi: kamida 3 ta kalit so‘z")
        o = Oyin.objects.get(slug="ariq")
        self.assertContains(r, reverse("admin:market_oyin_change", args=[o.pk]) + "#seo")
        self.assertContains(self.client.get(reverse("admin:market_oyin_change", args=[o.pk])), "data-sarlavha=")
        # Ko'rinish uchun vaqtincha bo'shatilgan qiymat bazaga tushmaydi
        k = Kategoriya.objects.first()
        Kategoriya.objects.filter(pk=k.pk).update(seo_sarlavha="Bo‘lim sarlavhasi")
        self.assertContains(self.client.get(reverse("admin:market_kategoriya_change", args=[k.pk])), "Bo‘lim sarlavhasi")
        k.refresh_from_db()
        self.assertEqual(k.seo_sarlavha, "Bo‘lim sarlavhasi")
        soz = reverse("admin:market_sozlama_change", args=[1])
        m = {n: v for n, v in self.client.get(soz, follow=True).context["adminform"].form.initial.items() if v} if Sozlama.objects.exists() else {}
        self.assertContains(self.client.post(soz, m | {"google_kod": '"><script>'}, follow=True), "Faqat kodning")
        Sozlama.objects.update(google_kod="abc_DEF-123")
        self.assertIn('<meta name="google-site-verification" content="abc_DEF-123">', self.bosh("/"))


class OyinFayllariTest(TestCase):
    def test_yangi_oyinlar_internetsiz_ishlaydi(self):
        for slug in ("ipak-yoli", "kitob-ichidagi-jang", "jonli-orol", "jonli-orol-2", "fizika-dunyosi", "ariq-qoshni"):
            papka = settings.OYIN_PAPKA / slug
            html = (papka / "index.html").read_text(encoding="utf8")
            for f in [papka / "index.html", *papka.glob("*.js")]:
                if f.name != "three.min.js":
                    self.assertNotRegex(f.read_text(encoding="utf8"), r"(src|href)=[\"']?(https?:)?//|url\([\"']?https?:|fetch\((?!'/xona/')|import\(", f)
            for ichki in re.findall(r'<script src="([^"]+)"|url\((shrift/[^)]+)\)', html):
                self.assertTrue((papka / "".join(ichki)).is_file(), ichki)
            # Saqlash skripti o'yinnikidan oldin tursin va saytdagi bilan bir xil bo'lsin
            self.assertTrue(re.search(r"<script[^>]*>", html)[0].startswith('<script src="chillak.js"'))
            self.assertEqual((papka / "chillak.js").read_bytes(), (Path(__file__).parent / "chillak.js").read_bytes())
            self.assertTrue(list((papka / "shrift").glob("*OFL.txt")))


class KatalogTest(TestCase):
    """Serverga boradigan arxiv: yangi karta qo'shiladi, fayli kelgan "Tez orada" karta ochiladi."""

    def setUp(self):
        self.papka = Path(tempfile.mkdtemp())
        self.addCleanup(shutil.rmtree, self.papka)
        (self.papka / "server").mkdir()
        s = override_settings(OYIN_PAPKA=self.papka / "server/oyinlar", MALUMOT=self.papka / "server", MEDIA_ROOT=self.papka / "server/media")
        s.enable()
        self.addCleanup(s.disable)
        self.arxiv = self.papka / "a.tar.gz"
        with tarfile.open(self.arxiv, "w:gz") as t:
            t.add(settings.BASE_DIR.parent / "server/katalog.json", "market.json")
            t.add(settings.BASE_DIR.parent / "oyinlar", "oyinlar")

    def test_tez_orada_karta_ochiladi_va_matni_saqlanadi(self):
        k = Kategoriya.objects.create(nom="Strategiya", slug="strategiya", izoh="x")
        Oyin.objects.create(nom="Ipak yo‘li", slug="ipak-yoli", kategoriya=k, holat="tez_orada", qisqa="Serverdagi matn", seo_tavsif="Panelda yozilgan")
        (self.papka / "server/kelgan_oyinlar.json").write_text('["ipak-yoli"]')
        call_command("malumot_qosh", self.arxiv, stdout=io.StringIO())
        o = Oyin.objects.get(slug="ipak-yoli")
        self.assertEqual((o.holat, o.qisqa, o.seo_tavsif, str(o.versiya)), ("tayyor", "Serverdagi matn", "Panelda yozilgan", "1.0"))
        self.assertGreater(len(o.tavsif), 300)
        self.assertTrue(o.brauzer_manzil)
        self.assertEqual(Oyin.objects.get(slug="kitob-ichidagi-jang").holat, "tayyor")
        # Admin keyin yopib qo'ysa, keyingi yangilash qayta ochib yubormaydi
        Oyin.objects.filter(slug="ipak-yoli").update(holat="tez_orada")
        call_command("malumot_qosh", self.arxiv, stdout=io.StringIO())
        self.assertEqual(Oyin.objects.get(slug="ipak-yoli").holat, "tez_orada")

    def test_yangi_versiya_faylni_almashtiradi(self):
        k = Kategoriya.objects.create(nom="Tezkor", slug="tezkor", izoh="x")
        o = Oyin.objects.create(nom="Ariq", slug="ariq-qoshni", kategoriya=k, holat="tayyor", qisqa="Panelda yozilgan")
        o.versiyalar.create(raqam="1.0")
        joy = self.papka / "server/oyinlar/ariq-qoshni"
        joy.mkdir(parents=True)
        (joy / "index.html").write_text("eski")
        (self.papka / "server/kelgan_oyinlar.json").write_text('["ariq-qoshni"]')
        with self.settings(ESKI_OYINLAR=self.papka / "server/eski"):
            call_command("malumot_qosh", self.arxiv, stdout=io.StringIO())
            o.refresh_from_db()
            self.assertEqual((o.versiya.raqam, o.qisqa), ("1.2", "Panelda yozilgan"))
            self.assertTrue((joy / "dost.js").is_file())
            self.assertEqual((self.papka / "server/eski/ariq-qoshni/index.html").read_text(), "eski")
            # Paneldan yangiroq versiya qo'yilgan bo'lsa, unga tegilmaydi
            o.versiyalar.create(raqam="9.9")
            (joy / "index.html").write_text("paneldan")
            call_command("malumot_qosh", self.arxiv, stdout=io.StringIO())
        self.assertEqual((joy / "index.html").read_text(), "paneldan")

    def test_windows_havolasi_fayl_kelgach_yoqiladi(self):
        k = Kategoriya.objects.create(nom="Dam olish", slug="dam-olish", izoh="x")
        Oyin.objects.create(nom="Jonli orol", slug="jonli-orol", kategoriya=k, holat="tez_orada", qisqa="x", tavsif="O‘yin tez orada ochiladi", seo_sarlavha="Admin yozgan")
        (self.papka / "server/kelgan_oyinlar.json").write_text('["jonli-orol"]')
        chiqish = io.StringIO()
        call_command("malumot_qosh", self.arxiv, stdout=chiqish)
        o = Oyin.objects.get(slug="jonli-orol")
        self.assertEqual((o.holat, o.windows_havola, o.seo_sarlavha), ("tayyor", "", "Admin yozgan"))
        self.assertNotIn("tez orada", o.tavsif)
        self.assertIn("Windows fayli hali serverda yo'q", chiqish.getvalue())
        self.assertNotContains(self.client.get(o.get_absolute_url()), "Yuklab olish")
        fayl = self.papka / "server/media/windows/jonli-orol-1.0.zip"
        fayl.parent.mkdir(parents=True)
        fayl.write_bytes(b"x")
        call_command("malumot_qosh", self.arxiv, stdout=io.StringIO())
        o.refresh_from_db()
        self.assertTrue(o.windowsda)
        self.assertContains(self.client.get(o.get_absolute_url()), "Jonli orol.exe")
        self.assertRedirects(self.client.get("/o/jonli-orol/yuklash/"), "https://chillak.uz/media/windows/jonli-orol-1.0.zip", fetch_redirect_response=False)
        # Admin olib tashlasa, keyingi yangilash qaytarib qo'ymaydi
        Oyin.objects.filter(pk=o.pk).update(windows_havola="")
        call_command("malumot_qosh", self.arxiv, stdout=io.StringIO())
        o.refresh_from_db()
        self.assertEqual(o.windows_havola, "")


class XonaTest(TestCase):
    def setUp(self):
        xona.xonalar.clear()
        xona.urinishlar.clear()

    def sora(self, hozir=0, ip="1.1.1.1", **s):
        holat, tana = xona.javob(json.dumps(s).encode(), ip, hozir)
        self.assertEqual(holat, 200)
        return json.loads(tana)

    def test_besh_kishi_sigadi_oltinchi_sigmaydi(self):
        bir = self.sora(a="kir", ism="Ali<b>")
        self.assertEqual(bir["orin"], 2)
        joylar = {bir["orin"]} | {self.sora(a="kir", kod=bir["kod"].lower(), ism="x")["orin"] for _ in range(4)}
        self.assertEqual(joylar, {0, 1, 2, 3, 4})
        self.assertEqual(self.sora(a="kir", kod=bir["kod"])["xato"], "tola")
        # O'z siri bilan qaytgan odam o'z hovlisiga kiradi
        self.assertEqual(self.sora(a="kir", kod=bir["kod"], sir=bir["sir"])["orin"], 2)
        self.assertEqual(xona.xonalar[bir["kod"]]["o"][2]["ism"], "Do‘st")

    def test_holat_bog_va_hodisa_dostga_yetadi(self):
        a = self.sora(a="kir", ism="Ali")
        b = self.sora(a="kir", kod=a["kod"], ism="Vali", hozir=1)
        kim = lambda q: {k: q[k] for k in ("kod", "orin", "sir")}  # noqa: E731
        self.sora(**kim(a), hozir=1, h={"x": 1}, b={"d": "11"}, e=[{"t": "salom"}])
        q = self.sora(**kim(b), hozir=1, n=b["n"])
        self.assertEqual((q["bosh"], q["o"]["2"]["ism"], q["o"]["2"]["h"]), (2, "Ali", {"x": 1}))
        self.assertEqual((q["b"], q["e"]), ({"2": {"d": "11"}}, [[2, {"t": "salom"}]]))
        q = self.sora(**kim(b), hozir=1, n=q["n"], v={"2": 1})
        self.assertNotIn("b", q)
        self.assertEqual(q["e"], [])
        # Boshlik oynani yopib qo'ysa, qishloqni boshqasi yuritadi
        self.assertEqual(self.sora(**kim(a), hozir=1, h={"u": 1})["bosh"], b["orin"])
        # Sirsiz birovning nomidan yozib bo'lmaydi
        self.assertEqual(self.sora(kod=a["kod"], orin=2, sir="x", h={"x": 9})["xato"], "topilmadi")
        # Jim qolgan odam ko'rinmaydi, boshlik boshqasiga o'tadi, joyi esa saqlanadi
        q = self.sora(**kim(b), hozir=60)
        self.assertEqual((q["o"]["2"]["y"], q["o"]["2"].get("h"), q["bosh"]), (1, None, b["orin"]))
        self.assertEqual(self.sora(**kim(a), hozir=61)["o"][str(b["orin"])]["ism"], "Vali")

    def test_qishloq_doim_saqlanadi(self):
        a = self.sora(a="kir", ism="Ali", hovli=4)
        self.assertEqual(a["orin"], 4)
        self.sora(kod=a["kod"], orin=4, sir=a["sir"], b={"d": "11"})
        xona.saqla()
        self.sora(a="kir", hozir=9999)  # hamma ketgach xotiradan tushadi
        self.assertNotIn(a["kod"], xona.xonalar)
        # Do'sti ertasiga keladi: Alining uyi va bog'i joyida
        b = self.sora(a="kir", kod=a["kod"], ism="Vali", hozir=90000)
        self.assertEqual(b["orin"], 2)
        q = self.sora(kod=b["kod"], orin=2, sir=b["sir"], hozir=90000)
        self.assertEqual((q["o"]["4"]["ism"], q["o"]["4"]["y"], q["b"], q["ega"]), ("Ali", 1, {"4": {"d": "11"}}, 4))
        # Ali o'z siri bilan o'z uyiga qaytadi
        self.assertEqual(self.sora(a="kir", kod=a["kod"], sir=a["sir"], ism="Ali", hozir=90001)["orin"], 4)

    def test_uy_tanlash_va_kochish(self):
        a = self.sora(a="kir", ism="Ali", hovli=0)
        self.assertEqual(self.sora(a="kir", kod=a["kod"], ism="Vali", hovli=0)["xato"], "hovli")
        b = self.sora(a="kir", kod=a["kod"], ism="Vali", hovli=1)
        kim = lambda q: {k: q[k] for k in ("kod", "orin", "sir")}  # noqa: E731
        q = self.sora(a="kor", q=[{"kod": a["kod"], "sir": b["sir"]}, {"kod": "AAAAA"}])["q"]
        self.assertEqual((q[0]["orin"], q[0]["ega"], q[0]["o"]["0"]), (1, 0, {"ism": "Ali", "bor": True}))
        self.assertEqual(q[1]["xato"], "topilmadi")
        self.assertNotIn(a["sir"], json.dumps(q))
        # Uyni faqat qishloq egasi va faqat egasi yo'qligida bo'shata oladi
        self.sora(**kim(b), ketkaz=0, hozir=60)
        self.sora(**kim(a), hozir=61)
        self.assertIn("1", self.sora(**kim(a), ketkaz=1, hozir=62)["o"])
        self.assertNotIn("1", self.sora(**kim(a), ketkaz=1, hozir=90)["o"])
        # Oxirgi odam ko'chsa, qishloq o'chadi
        xona.saqla()
        self.sora(**kim(a), ket=1, hozir=91)
        xona.saqla()
        self.assertFalse(Qishloq.objects.exists())

    def test_yomon_sorov_va_kod_taxmini(self):
        for tana, holat in ((b"x", 400), (b"[]", 400), (b'{"h":NaN}', 400), (b'{"a":"\\u0000"}', 400), (b'{"a":"kir","sir":"\\ud800"}', 200), (b" " * 30000, 413)):
            self.assertIn(xona.javob(tana, "2.2.2.2", 0)[0], (holat, 400))
        javoblar = [self.sora(a="kir", kod="AAAAA")["xato"] for _ in range(21)]
        self.assertEqual((javoblar[0], javoblar[-1]), ("topilmadi", "sekin"))
        a = self.sora(a="kir")
        self.sora(**{k: a[k] for k in ("kod", "orin", "sir")}, h={"x": "a" * 5000}, e=[{"t": "a" * 5000}] * 3)
        self.assertEqual((xona.xonalar[a["kod"]]["o"][2]["h"], xona.xonalar[a["kod"]]["e"]), (None, []))
        self.assertEqual(self.sora(a="kir", kod=a["kod"], ip="3.3.3.3", hovli=True)["orin"], 1)
