"""Do'stlar xonasi: bitta qishloqda 5 kishigacha birga o'ynaydi.

Hammasi xotirada turadi, bazaga hech narsa yozilmaydi. Server o'yinni bilmaydi, faqat bir o'yinchining holatini
qolganlariga uzatadi. Serverda alohida xizmat (manage.py xona), kompyuterda oddiy sahifa bo'lib ishlaydi.
Erkin yozishma yo'q: bolalar o'ynaydi, shuning uchun faqat o'yindagi tayyor so'zlar yuboriladi.
"""

import hmac
import json
import re
import secrets
import time

HARFLAR = "ABCDEFGHJKMNPQRSTUVXYZ23456789"  # O va 0, I va 1 adashmasin
JOY = 5
KETDI = 12  # soniya jim tursa, qishloqda ko'rinmaydi
BAND = 600  # shuncha vaqt joyi saqlanadi: telefon qo'ng'irog'idan keyin o'z hovlisiga qaytadi
XONALAR_CHEGARASI = 300
ENG_KATTA = 24_000  # bitta so'rov, bayt
HOLAT, BOG, HODISA = 1500, 12_000, 400  # belgi

xonalar = {}
urinishlar = {}


def hajm(x):
    return len(json.dumps(x, separators=(",", ":")))


def ism_tozala(x):
    x = re.sub(r"[^\w ‘’'-]|_", "", str(x or ""))
    return " ".join(x.split())[:12] or "Do‘st"


def kop(ip, tur, chegara, soniya, hozir):
    """Kodni taxmin qilib topib bo'lmasin."""
    k = (ip, tur)
    eski = [t for t in urinishlar.get(k, ()) if hozir - t < soniya]
    if len(eski) >= chegara:
        return True
    urinishlar[k] = [*eski, hozir]
    return False


def tozala(hozir):
    for kod in [k for k, x in xonalar.items() if all(hozir - o["t"] > BAND for o in x["o"].values())]:
        del xonalar[kod]
    if len(urinishlar) > 5000:
        for k in [k for k, v in urinishlar.items() if hozir - v[-1] > 3600]:
            del urinishlar[k]


def kir(s, ip, hozir):
    kod = re.sub(r"[^A-Z0-9]", "", str(s.get("kod") or "").upper())[:5]
    sir = str(s.get("sir") or "")[:40]
    tozala(hozir)
    x = xonalar.get(kod)
    # Server qayta ishga tushsa, xona o'yinchilarning o'zidan tiklanadi
    tikla = len(kod) == 5 and len(sir) >= 16 and s.get("orin") in range(JOY)
    if kod and not x and not tikla:
        return {"xato": "sekin" if kop(ip, "xato", 20, 600, hozir) else "topilmadi"}
    if not x:
        if len(xonalar) >= XONALAR_CHEGARASI or kop(ip, "yangi", 30, 3600, hozir):
            return {"xato": "band"}
        kod = kod or "".join(secrets.choice(HARFLAR) for _ in range(5))
        while not tikla and kod in xonalar:
            kod = "".join(secrets.choice(HARFLAR) for _ in range(5))
        x = xonalar[kod] = {"o": {}, "e": [], "n": 0}
    oz = next((j for j, o in x["o"].items() if sir and hmac.compare_digest(o["sir"].encode(), sir.encode())), None)
    if oz is None:
        bosh = [j for j in range(JOY) if j not in x["o"] or hozir - x["o"][j]["t"] > BAND]
        # Avval bo'sh joy, bo'lmasa uzoq vaqt ketib qolgan odamning joyi
        bosh = bosh or sorted((j for j, o in x["o"].items() if hozir - o["t"] > 60), key=lambda j: x["o"][j]["t"])
        if not bosh:
            return {"xato": "tola"}
        # Birinchi kelgan o'rtadagi hovlida, keyingilari yonida
        oz = s["orin"] if tikla and s["orin"] in bosh else min(bosh, key=lambda j: (abs(j - 2), j))
        sir = sir if tikla else secrets.token_urlsafe(18)
        x["o"][oz] = {"sir": sir, "h": None, "b": None, "bv": 0, "kirgan": hozir}
    x["o"][oz].update(t=hozir, ism=ism_tozala(s.get("ism")))
    return {"kod": kod, "orin": oz, "sir": x["o"][oz]["sir"], "n": x["n"]}


def almash(s, hozir):
    x = xonalar.get(str(s.get("kod")))
    orin = s.get("orin")
    o = x["o"].get(orin) if x and isinstance(orin, int) else None
    if not o or not hmac.compare_digest(o["sir"].encode(), str(s.get("sir")).encode()):
        return {"xato": "topilmadi"}
    o["t"] = hozir
    if s.get("ket"):
        del x["o"][orin]
        return {}
    if isinstance(s.get("h"), dict) and hajm(s["h"]) <= HOLAT:
        o["h"] = s["h"]
    if isinstance(s.get("b"), dict) and hajm(s["b"]) <= BOG:
        o["b"], o["bv"] = s["b"], o["bv"] + 1
    for e in (s.get("e") or [])[:20] if isinstance(s.get("e"), list) else []:
        if isinstance(e, dict) and hajm(e) <= HODISA:
            x["n"] += 1
            x["e"] = [*x["e"], (x["n"], orin, e)][-120:]
    tirik = {j: q for j, q in x["o"].items() if hozir - q["t"] <= KETDI}
    korgan = s["v"] if isinstance(s.get("v"), dict) else {}
    n = s["n"] if isinstance(s.get("n"), int) else x["n"]
    javob = {
        "n": x["n"],
        # Bosh o'yinchi bo'sh hovlilar, damba va vaqtni yuritadi. "u": oynasi yopiq yoki o'yinga hali kirmagan
        "bosh": min(tirik, key=lambda j: (bool((tirik[j]["h"] or {}).get("u")), tirik[j]["kirgan"], j)),
        "o": {j: {"ism": q["ism"], "h": q["h"], "bv": q["bv"]} for j, q in tirik.items() if j != orin},
        "e": [[j, e] for k, j, e in x["e"] if k > n and j != orin],
    }
    bog = {j: q["b"] for j, q in tirik.items() if j != orin and q["b"] and korgan.get(str(j)) != q["bv"]}
    if bog:
        javob["b"] = bog
    return javob


def xato_son(x):
    """NaN va Infinity: brauzer ularni o'qiy olmaydi, do'stlarining o'yini to'xtab qoladi."""
    raise ValueError(x)


def javob(tana, ip, hozir=None):
    """So'rov baytlari -> (holat kodi, javob baytlari)."""
    hozir = time.monotonic() if hozir is None else hozir
    if len(tana) > ENG_KATTA:
        return 413, b"{}"
    try:
        s = json.loads(tana, parse_constant=xato_son)
        if not isinstance(s, dict):
            raise ValueError
        q = kir(s, ip, hozir) if s.get("a") == "kir" else almash(s, hozir)
    except (ValueError, TypeError, RecursionError):
        return 400, b"{}"
    return 200, json.dumps(q, separators=(",", ":")).encode()
