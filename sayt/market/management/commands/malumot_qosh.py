import json
import shutil
import tarfile
import tempfile
from pathlib import Path

from django.conf import settings
from django.core import serializers
from django.core.management.base import BaseCommand
from django.db import transaction

from market.models import Kategoriya, Oyin, Versiya


class Command(BaseCommand):
    help = "malumot_yig yig'gan fayldan serverda hali yo'q o'yinlarni qo'shadi. Fayli endi tayyor bo'lgan \"Tez orada\" kartani ochadi, yangiroq versiyasi kelgan o'yinning faylini almashtiradi. Boshqa o'yinga tegmaydi."

    def add_arguments(self, parser):
        parser.add_argument("fayl")

    def handle(self, fayl, **_):
        # Bir marta kelgan o'yin eslab qolinadi: paneldan o'chirilgani keyingi safar qaytib qolmasin
        eslab = Path(settings.MALUMOT) / "kelgan_oyinlar.json"
        kelgan = set(json.loads(eslab.read_text())) if eslab.exists() else set()
        with tempfile.TemporaryDirectory() as t:
            t = Path(t)
            with tarfile.open(fayl) as arxiv:
                # Debian 12 dagi Python bu himoyani bilmasligi mumkin, arxivni esa o'zimiz yig'amiz
                arxiv.extractall(t, **({"filter": "data"} if hasattr(tarfile, "data_filter") else {}))
            yozuvlar = [y.object for y in serializers.deserialize("json", (t / "market.json").read_text(encoding="utf8"))]
            # Windows fayli katta, arxivda kelmaydi. Havola faqat fayl serverga qo'yilgach yoqiladi (pastda)
            windows = {}
            for y in yozuvlar:
                if isinstance(y, Oyin) and y.windows_havola:
                    windows[y.slug], y.windows_havola = y.windows_havola, ""
            with transaction.atomic():
                yangi = self.qosh(yozuvlar, kelgan, t)
                yangilandi = self.yangila(yozuvlar, t)
                yoqildi = self.windows(windows, kelgan)
        eslab.write_text(json.dumps(sorted(kelgan | yoqildi | {y.slug for y in yozuvlar if isinstance(y, Oyin)})))
        self.stdout.write("Yangi o'yinlar: " + (", ".join(yangi) or "yo'q"))
        self.stdout.write("Yangilangan o'yinlar: " + (", ".join(yangilandi) or "yo'q"))

    def qosh(self, yozuvlar, kelgan, t):
        bolimlar, oyinlar = {}, {}
        for y in yozuvlar:
            if isinstance(y, Kategoriya):
                eski, y.pk = y.pk, None
                bolimlar[eski] = Kategoriya.objects.filter(slug=y.slug).first() or y
                bolimlar[eski].save()
        for y in yozuvlar:
            if isinstance(y, Oyin) and y.slug not in kelgan and not Oyin.objects.filter(slug=y.slug).exists():
                eski, y.pk, y.ochilgan = y.pk, None, 0
                y.kategoriya = bolimlar[y.kategoriya_id]
                y.save()
                oyinlar[eski] = y
                self.rasm(t, y.muqova, y.banner)
                joy = settings.OYIN_PAPKA / y.slug
                if (t / "oyinlar" / y.slug).is_dir() and not joy.exists():
                    shutil.copytree(t / "oyinlar" / y.slug, joy)
            elif isinstance(y, Oyin) and (bor := self.ochiladigan(y, t)):
                shutil.copytree(t / "oyinlar" / y.slug, settings.OYIN_PAPKA / y.slug)
                # Paneldan yozilgan matn qoladi. Faqat bo'sh joy va "tez orada chiqadi" degan eskirgan matn almashadi
                for m in ("tavsif", "boshqaruv", "seo_sarlavha", "seo_tavsif", "kalit_sozlar"):
                    eski = getattr(bor, m)
                    if not eski or "tez orada" in eski.lower() or "tayyorlanyapti" in eski:
                        setattr(bor, m, getattr(y, m))
                bor.holat, bor.brauzerda, bor.bannerda = Oyin.Holat.TAYYOR, True, bor.bannerda or y.bannerda
                bor.save()
                oyinlar[y.pk] = bor
        for y in yozuvlar:  # versiya va skrinshotlar
            if not isinstance(y, (Kategoriya, Oyin)) and y.oyin_id in oyinlar:
                y.pk, y.oyin = None, oyinlar[y.oyin_id]
                y.save()
                self.rasm(t, getattr(y, "rasm", None))
        return [y.nom for y in oyinlar.values()]

    def yangila(self, yozuvlar, t):
        """Versiyasi serverdagidan yangi bo'lsa, o'yin faylini almashtiradi. Paneldan yangiroq versiya qo'yilgan bo'lsa, u qoladi."""
        sluglar = {y.pk: y.slug for y in yozuvlar if isinstance(y, Oyin)}
        eng = {}
        for y in yozuvlar:
            if isinstance(y, Versiya) and (slug := sluglar.get(y.oyin_id)):
                if slug not in eng or Versiya.kalit(y.raqam) > Versiya.kalit(eng[slug].raqam):
                    eng[slug] = y
        nomlar = []
        for slug, v in eng.items():
            joy, manba = settings.OYIN_PAPKA / slug, t / "oyinlar" / slug
            o = Oyin.objects.filter(slug=slug).first()
            if not o or not joy.is_dir() or not manba.is_dir():
                continue
            if any(Versiya.kalit(r) >= Versiya.kalit(v.raqam) for r in o.versiyalar.values_list("raqam", flat=True)):
                continue
            yangi, eski = joy.with_name(f".{slug}.yangi"), Path(settings.ESKI_OYINLAR) / slug
            shutil.rmtree(yangi, ignore_errors=True)
            shutil.copytree(manba, yangi)
            eski.parent.mkdir(parents=True, exist_ok=True)
            shutil.rmtree(eski, ignore_errors=True)
            shutil.move(joy, eski)
            yangi.rename(joy)
            Versiya.objects.create(oyin=o, raqam=v.raqam, yangiliklar=v.yangiliklar)
            nomlar.append(f"{o.nom} {v.raqam}")
        return nomlar

    def ochiladigan(self, y, t):
        """Serverda fayli yo'q "Tez orada" karta, arxivda esa o'sha o'yin tayyor holda kelgan."""
        if y.holat != Oyin.Holat.TAYYOR or not (t / "oyinlar" / y.slug).is_dir() or (settings.OYIN_PAPKA / y.slug).exists():
            return None
        return Oyin.objects.filter(slug=y.slug, holat=Oyin.Holat.TEZ_ORADA, brauzer_havola="").first()

    def windows(self, havolalar, kelgan):
        """Yuklash havolasini bir marta qo'yadi: admin keyin olib tashlasa, qaytib kelmaydi."""
        yoqildi = set()
        for slug, havola in havolalar.items():
            ichki = havola.partition("/media/")[2]
            if f"{slug}#windows" in kelgan:
                continue
            if ichki and not (Path(settings.MEDIA_ROOT) / ichki).is_file():
                self.stdout.write(f"{slug}: Windows fayli hali serverda yo'q ({settings.MEDIA_ROOT}/{ichki}), tugmasi chiqmaydi")
                continue
            Oyin.objects.filter(slug=slug, windows_havola="").update(windows_havola=havola, windowsda=True)
            yoqildi.add(f"{slug}#windows")
        return yoqildi

    def rasm(self, t, *rasmlar):
        for r in filter(None, rasmlar):
            kelgan, joy = t / "media" / r.name, Path(settings.MEDIA_ROOT) / r.name
            if kelgan.is_file() and not joy.exists():
                joy.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(kelgan, joy)
