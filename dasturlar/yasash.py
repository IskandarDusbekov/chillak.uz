"""Brauzer o'yinidan Windows dasturi yasaydi: dasturlar/tayyor/<slug>-<versiya>.zip

    .venv\\Scripts\\python dasturlar\\yasash.py jonli-orol 1.0 "Jonli orol"

O'yin oynasi Electron'da ochiladi. Electron internetdan yuklanmaydi, "jonli dunyo/oyin" ichidagi tayyor nusxasi olinadi
(boshqa joyda bo'lsa: CHILLAK_ELECTRON). Belgisi dasturlar/belgi/<slug>.ico.
"""

import ctypes
import json
import os
import shutil
import struct
import sys
import zipfile
from ctypes import wintypes
from pathlib import Path

SHU = Path(__file__).resolve().parent
LOYIHA = SHU.parent
ELECTRON = Path(os.environ.get("CHILLAK_ELECTRON") or LOYIHA.parent / "jonli dunyo/oyin/node_modules/electron/dist")


def versiya_malumoti(nom, versiya):
    """Windows'dagi "Properties > Details" va vazifalar oynasidagi nom (VS_VERSIONINFO)."""

    def tekis(b):
        return b + b"\0" * (-len(b) % 4)

    def tugun(kalit, qiymat=b"", ichida=(), matn=False):
        bosh = tekis(b"\0" * 6 + kalit.encode("utf-16le") + b"\0\0")
        tana = tekis(bosh + qiymat) + b"".join(tekis(i) for i in ichida) if ichida else bosh + qiymat
        return struct.pack("<HHH", len(tana), len(qiymat) // 2 if matn else len(qiymat), int(matn)) + tana[6:]

    s = [int(x) for x in versiya.split(".")] + [0, 0, 0]
    raqam = (s[0] << 16 | s[1], s[2] << 16)
    qotgan = struct.pack("<13I", 0xFEEF04BD, 0x10000, *raqam, *raqam, 0x3F, 0, 0x40004, 1, 0, 0, 0)
    matnlar = {"CompanyName": "Chillak", "FileDescription": nom, "ProductName": nom, "FileVersion": versiya, "ProductVersion": versiya, "LegalCopyright": "chillak.uz"}
    jadval = tugun("040904B0", ichida=[tugun(k, (v + "\0").encode("utf-16le"), matn=True) for k, v in matnlar.items()], matn=True)
    tarjima = tugun("Translation", struct.pack("<HH", 0x409, 1200))
    return tugun("VS_VERSION_INFO", qotgan, [tugun("StringFileInfo", ichida=[jadval], matn=True), tugun("VarFileInfo", ichida=[tarjima], matn=True)])


def exe_yuzi(exe, ico, nom, versiya):
    """Electron belgisi va nomi o'rniga o'yinniki qo'yiladi."""
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    res = ctypes.c_void_p
    k.LoadLibraryExW.restype, k.LoadLibraryExW.argtypes = wintypes.HMODULE, [wintypes.LPCWSTR, wintypes.HANDLE, wintypes.DWORD]
    k.FreeLibrary.argtypes = [wintypes.HMODULE]
    k.BeginUpdateResourceW.restype, k.BeginUpdateResourceW.argtypes = wintypes.HANDLE, [wintypes.LPCWSTR, wintypes.BOOL]
    k.UpdateResourceW.argtypes = [wintypes.HANDLE, res, res, wintypes.WORD, ctypes.c_char_p, wintypes.DWORD]
    k.EndUpdateResourceW.argtypes = [wintypes.HANDLE, wintypes.BOOL]
    tur_f = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HMODULE, res, res, res)
    til_f = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HMODULE, res, res, wintypes.WORD, res)
    k.EnumResourceNamesW.argtypes = [wintypes.HMODULE, res, tur_f, res]
    k.EnumResourceLanguagesW.argtypes = [wintypes.HMODULE, res, res, til_f, res]

    def nomi(p):
        return p if p is None or p < 0x10000 else ctypes.wstring_at(p)

    def bor(tur):
        topildi = []
        m = k.LoadLibraryExW(str(exe), None, 0x22)  # faqat ma'lumot sifatida, dastur ishga tushmaydi
        if not m:
            raise ctypes.WinError(ctypes.get_last_error())

        def har_nom(_, t, n, __):
            har_til = til_f(lambda _m, _t, _n, til, _p: topildi.append((nomi(n), til)) or True)
            k.EnumResourceLanguagesW(m, t, n, har_til, None)
            return True

        k.EnumResourceNamesW(m, tur, tur_f(har_nom), None)
        k.FreeLibrary(m)
        return topildi

    guruhlar, versiyalar = bor(14), bor(16)
    if not guruhlar:
        sys.exit("exe ichida belgi topilmadi")
    b = ico.read_bytes()
    soni = struct.unpack_from("<H", b, 4)[0]
    h = k.BeginUpdateResourceW(str(exe), False)
    saqla = []

    def yoz(tur, nom_, til, d):
        p = ctypes.create_unicode_buffer(nom_) if isinstance(nom_, str) else None
        saqla.append(p)
        if not k.UpdateResourceW(h, tur, ctypes.addressof(p) if p else nom_, til, d, len(d) if d else 0):
            raise ctypes.WinError(ctypes.get_last_error())

    til = guruhlar[0][1]
    guruh = struct.pack("<HHH", 0, 1, soni)
    for i in range(soni):
        yozuv = struct.unpack_from("<BBBBHHII", b, 6 + 16 * i)
        guruh += struct.pack("<BBBBHHIH", *yozuv[:7], 900 + i)
        yoz(3, 900 + i, til, b[yozuv[7] : yozuv[7] + yozuv[6]])
    for n, t in guruhlar:
        yoz(14, n, t, guruh)
    for n, t in versiyalar:
        yoz(16, n, t, None)
    yoz(16, 1, 0x409, versiya_malumoti(nom, versiya))
    if not k.EndUpdateResourceW(h, False):
        raise ctypes.WinError(ctypes.get_last_error())


def main(slug, versiya, nom):
    oyin, ico = LOYIHA / "oyinlar" / slug, SHU / "belgi" / f"{slug}.ico"
    for f in (ELECTRON / "electron.exe", oyin / "index.html", ico):
        if not f.is_file():
            sys.exit(f"Topilmadi: {f}")
    chiqish = SHU / "tayyor" / nom
    shutil.rmtree(chiqish, ignore_errors=True)
    # O'yinda matn o'zimizniki, shuning uchun Chromium'ning 50 dan ortiq til fayli kerak emas
    shutil.copytree(ELECTRON, chiqish, ignore=lambda p, n: [x for x in n if (Path(p).name == "locales" and x != "en-US.pak") or x == "default_app.asar"])
    exe = chiqish / f"{nom}.exe"
    (chiqish / "electron.exe").rename(exe)
    (chiqish / "LICENSE").rename(chiqish / "LICENSE.electron.txt")
    app = chiqish / "resources/app"
    app.mkdir(parents=True)
    for f in ("main.js", "preload.js"):
        shutil.copy(SHU / f, app)
    (app / "package.json").write_text(json.dumps({"name": slug, "productName": nom, "version": versiya + ".0" * (2 - versiya.count(".")), "main": "main.js", "private": True}, ensure_ascii=False), encoding="utf8")
    shutil.copytree(oyin, app / "oyin")
    exe_yuzi(exe, ico, nom, versiya)
    fayl = SHU / "tayyor" / f"{slug}-{versiya}.zip"
    with zipfile.ZipFile(fayl, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for f in sorted(chiqish.rglob("*")):
            if f.is_file():
                z.write(f, Path(nom) / f.relative_to(chiqish))
    print(f"Tayyor: {fayl} ({fayl.stat().st_size / 1e6:.0f} MB)")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
