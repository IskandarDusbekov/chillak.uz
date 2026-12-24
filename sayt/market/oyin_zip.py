"""O'yinni ZIP fayl bilan qo'yish: tekshirish va oyinlar/<slug>/ ga ochish."""

import re
import shutil
import tempfile
import zipfile
from pathlib import Path, PurePosixPath

from django.conf import settings
from django.core.exceptions import ValidationError

ENG_KATTA = 50 * 1024 * 1024  # REJA.md: butun o'yin 50 MB gacha
ENG_KOP = 1000
RUXSAT = set(
    "html js mjs css json wasm txt md svg png jpg jpeg webp avif gif ico woff woff2 ttf otf mp3 ogg wav m4a webm mp4 "
    "glb gltf bin ktx2 hdr data webmanifest".split()
)


def tekshir(fayl):
    """{o'yin ichidagi yo'l: ZIP yozuvi}. Bitta umumiy papka bo'lsa, u olib tashlanadi."""
    try:
        with zipfile.ZipFile(fayl) as z:
            yozuvlar = [i for i in z.infolist() if not i.is_dir() and not i.filename.startswith("__MACOSX/")]
    except zipfile.BadZipFile:
        raise ValidationError("Bu ZIP fayl emas yoki buzilgan.") from None
    if len(yozuvlar) > ENG_KOP:
        raise ValidationError(f"ZIP ichida {ENG_KOP} tadan ko'p fayl bor.")
    if sum(i.file_size for i in yozuvlar) > ENG_KATTA:
        raise ValidationError("O'yin ochilganda 50 MB dan katta.")
    yollar = {}
    for i in yozuvlar:
        yol = PurePosixPath(i.filename)
        if yol.is_absolute() or ".." in yol.parts or "\\" in i.filename or ":" in i.filename:
            raise ValidationError(f"Noto'g'ri yo'l: {i.filename}")
        if yol.name.startswith("."):
            continue
        if yol.suffix.lstrip(".").lower() not in RUXSAT and yol.name not in {"LICENSE", "OFL"}:
            raise ValidationError(f"Bunday fayl o'yinda bo'lmaydi: {i.filename}")
        yollar[yol] = i
    if PurePosixPath("index.html") not in yollar:
        ustki = {y.parts[0] for y in yollar}
        if len(ustki) != 1 or PurePosixPath(*ustki, "index.html") not in yollar:
            raise ValidationError("ZIP ichida index.html topilmadi.")
        yollar = {PurePosixPath(*y.parts[1:]): i for y, i in yollar.items()}
    return yollar


OQING = """{nom}{versiya}

Qanday o'ynaladi:
1. ZIP faylni oching: ustiga o'ng tugmani bosib, "Extract All" (Izvlech vse) ni tanlang.
2. Ochilgan papkadagi index.html faylini ikki marta bosing.
3. O'yin brauzeringizda ochiladi.

ZIP ichidan turib ochmang, avval papkaga chiqaring.
O'yin yozuvlar yoki 3D qismlarni internetdan olsa, birinchi ochishda internet kerak bo'ladi.

chillak.uz
"""


def yig(oyin):
    """O'yin papkasini yuklab olish uchun ZIP qiladi. Fayl yopilganda o'zi o'chadi."""
    papka = settings.OYIN_PAPKA / oyin.slug
    v = oyin.versiya
    matn = OQING.format(nom=oyin.nom, versiya=f", {v.raqam} versiya" if v else "")
    # Bloknot o'zbekcha belgilarni to'g'ri ko'rsatishi uchun BOM bilan
    matn = matn.replace("\n", "\r\n").encode("utf-8-sig")
    chiqish = tempfile.TemporaryFile()
    with zipfile.ZipFile(chiqish, "w", zipfile.ZIP_DEFLATED) as z:
        for fayl in sorted(papka.rglob("*")):
            # Saytdan olingan ZIP qayta yuklangan bo'lsa, eski OQING.txt ham shu yerda bo'ladi
            if fayl.is_file() and fayl != papka / "OQING.txt":
                z.write(fayl, PurePosixPath(oyin.slug, fayl.relative_to(papka).as_posix()))
        z.writestr(f"{oyin.slug}/OQING.txt", matn)
    chiqish.seek(0)
    return chiqish


TEG = re.compile(rb'<script\b[^>]*\bsrc=["\']?chillak\.js\b[^>]*>\s*</script>', re.I)


def saqlashga_ula(papka, eski=None):
    """O'yinga chillak.js ni ulaydi, shunda natijasi hisobda saqlanadi. Oldingi versiyadagi sozlamasi saqlanadi."""
    index = papka / "index.html"
    kod = index.read_bytes()
    if not TEG.search(kod):
        eski_kod = (eski / "index.html").read_bytes() if eski and (eski / "index.html").is_file() else b""
        topildi = TEG.search(eski_kod)
        teg = topildi[0] if topildi else b'<script src="chillak.js"></script>'
        # O'yinning birinchi skriptidan oldin turishi shart
        yangi, soni = re.subn(rb"<head\b[^>]*>", lambda m: m[0] + b"\n" + teg, kod, count=1, flags=re.I)
        if not soni:
            return False
        index.write_bytes(yangi)
    shutil.copyfile(Path(__file__).with_name("chillak.js"), papka / "chillak.js")
    return True


def joyla(fayl, slug):
    """Avval yoniga ochiladi, keyin almashtiriladi: xato chiqsa, eski o'yin joyida qoladi."""
    yollar = tekshir(fayl)
    papka = settings.OYIN_PAPKA
    papka.mkdir(exist_ok=True)
    yangi = Path(tempfile.mkdtemp(prefix=".yangi-", dir=papka))
    try:
        with zipfile.ZipFile(fayl) as z:
            for yol, yozuv in yollar.items():
                joy = yangi / yol
                joy.parent.mkdir(parents=True, exist_ok=True)
                with z.open(yozuv) as kirish, joy.open("wb") as chiqish:
                    shutil.copyfileobj(kirish, chiqish)
        yangi.chmod(0o755)
        joriy = papka / slug
        saqlashga_ula(yangi, joriy)
        if joriy.exists():
            # Oldingi nusxa bitta saqlanadi, saytda ochilmaydi
            eski = settings.ESKI_OYINLAR / slug
            shutil.rmtree(eski, ignore_errors=True)
            eski.parent.mkdir(exist_ok=True)
            shutil.move(joriy, eski)
        yangi.rename(joriy)
    finally:
        shutil.rmtree(yangi, ignore_errors=True)
