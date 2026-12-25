import json
import shutil
import tarfile
import tempfile
from pathlib import Path

from django.conf import settings
from django.core import serializers
from django.core.management.base import BaseCommand
from django.db import transaction

from market.models import Kategoriya, Oyin


class Command(BaseCommand):
    help = "malumot_yig yig'gan fayldan serverda hali yo'q o'yinlarni qo'shadi. Bor o'yinga tegmaydi, faqat fayli endi tayyor bo'lgan \"Tez orada\" kartani ochadi."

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
            with transaction.atomic():
                yangi = self.qosh(yozuvlar, kelgan, t)
        eslab.write_text(json.dumps(sorted(kelgan | {y.slug for y in yozuvlar if isinstance(y, Oyin)})))
        self.stdout.write("Yangi o'yinlar: " + (", ".join(yangi) or "yo'q"))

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
                # Paneldan yozilgan matn qoladi, faqat bo'sh joylar to'ldiriladi
                for m in ("tavsif", "boshqaruv", "seo_sarlavha", "seo_tavsif", "kalit_sozlar"):
                    setattr(bor, m, getattr(bor, m) or getattr(y, m))
                bor.holat, bor.brauzerda, bor.bannerda = Oyin.Holat.TAYYOR, True, bor.bannerda or y.bannerda
                bor.save()
                oyinlar[y.pk] = bor
        for y in yozuvlar:  # versiya va skrinshotlar
            if not isinstance(y, (Kategoriya, Oyin)) and y.oyin_id in oyinlar:
                y.pk, y.oyin = None, oyinlar[y.oyin_id]
                y.save()
                self.rasm(t, getattr(y, "rasm", None))
        return [y.nom for y in oyinlar.values()]

    def ochiladigan(self, y, t):
        """Serverda fayli yo'q "Tez orada" karta, arxivda esa o'sha o'yin tayyor holda kelgan."""
        if y.holat != Oyin.Holat.TAYYOR or not (t / "oyinlar" / y.slug).is_dir() or (settings.OYIN_PAPKA / y.slug).exists():
            return None
        return Oyin.objects.filter(slug=y.slug, holat=Oyin.Holat.TEZ_ORADA, brauzer_havola="").first()

    def rasm(self, t, *rasmlar):
        for r in filter(None, rasmlar):
            kelgan, joy = t / "media" / r.name, Path(settings.MEDIA_ROOT) / r.name
            if kelgan.is_file() and not joy.exists():
                joy.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(kelgan, joy)
