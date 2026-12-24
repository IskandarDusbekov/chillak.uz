import io
import tarfile
from pathlib import Path

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Katalog, o'yinlar va rasmlarni serverga olib borish uchun bitta faylga yig'adi. Odamlar va statistika kirmaydi. Nomi .json bo'lsa, faqat katalog yoziladi."

    def add_arguments(self, parser):
        parser.add_argument("fayl", nargs="?", default="chillak-malumot.tar.gz")

    def handle(self, fayl, **_):
        matn = io.StringIO()
        jadvallar = ["market.Kategoriya", "market.Oyin", "market.Versiya", "market.Skrinshot"]
        call_command("dumpdata", *jadvallar, indent=1, stdout=matn)
        baytlar = matn.getvalue().encode()
        if fayl.endswith(".json"):
            Path(fayl).write_bytes(baytlar)
            return
        with tarfile.open(fayl, "w:gz") as t:
            yozuv = tarfile.TarInfo("market.json")
            yozuv.size = len(baytlar)
            t.addfile(yozuv, io.BytesIO(baytlar))
            for nom, papka in (("oyinlar", settings.OYIN_PAPKA), ("media", Path(settings.MEDIA_ROOT))):
                if papka.is_dir():
                    t.add(papka, nom, filter=lambda i: None if "/." in i.name else i)
        self.stdout.write(f"Tayyor: {Path(fayl).resolve()}")
