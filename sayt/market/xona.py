"""Do'stlar xonasi: bitta qishloqda 5 kishigacha birga o'ynaydi.

Qishloq, hovli egalari va bog'lari bazada doim saqlanadi (Qishloq), yurish-turish esa faqat xotirada. Server o'yinni
bilmaydi, faqat bir o'yinchining holatini qolganlariga uzatadi. Serverda alohida xizmat (manage.py xona), kompyuterda oddiy sahifa bo'lib ishlaydi.
Erkin yozishma yo'q: bolalar o'ynaydi, shuning uchun faqat o'yindagi tayyor so'zlar yuboriladi.
"""

import hmac
import json
import re
import secrets
import time

from .models import Qishloq

HARFLAR = "ABCDEFGHJKMNPQRSTUVXYZ23456789"  # O va 0, I va 1 adashmasin
JOY = 5
KETDI = 12  # soniya jim tursa, qishloqda ko'rinmaydi
BAND = 600  # hammasi shuncha jim tursa, qishloq xotiradan tushadi
TASHLANDIQ = 90 * 86400  # to'la qishloqda shuncha kelmagan odamning hovlisi yangi do'stga beriladi
XONALAR_CHEGARASI = 300  # bir vaqtda xotirada
ENG_KATTA = 24_000  # bitta so'rov, bayt
HOLAT, BOG, HODISA = 1500, 12_000, 400  # belgi

xonalar = {}
urinishlar = {}


def hajm(x):
    return len(json.dumps(x, separators=(",", ":"), allow_nan=False))


def ism_tozala(x):
    x = re.sub(r"[^\w ‘’'-]|_", "", str(x or ""))
    return " ".join(x.split())[:12] or "Do‘st"


def kop(ip, tur, chegara, soniya, hozir, yoz=True):
    """Kodni taxmin qilib topib bo'lmasin."""
    k = (ip, tur)
    eski = [t for t in urinishlar.get(k, ()) if hozir - t < soniya]
    if len(eski) >= chegara:
        return True
    if yoz:
        urinishlar[k] = [*eski, hozir]
    return False


def tozala(hozir):
    """Hech kim qolmagan qishloq xotiradan tushadi, bazada esa turaveradi."""
    for kod in [k for k, x in xonalar.items() if not x["yoz"] and all(hozir - o["t"] > BAND for o in x["o"].values())]:
        del xonalar[kod]
    if len(urinishlar) > 5000:
        for k in [k for k, v in urinishlar.items() if hozir - v[-1] > 3600]:
            del urinishlar[k]


def ol(kod):
    """Qishloq xotirada bo'lmasa, bazadan olinadi."""
    x = xonalar.get(kod)
    if not x and len(kod) == 5 and len(xonalar) < XONALAR_CHEGARASI:
        q = Qishloq.objects.filter(kod=kod).first()
        if q:
            o = {int(j): {"h": None, "bv": int(o["t"]), **o} for j, o in q.hovlilar.items()}
            x = xonalar[kod] = {"o": o, "e": [], "n": 0, "yoz": False}
    return x


def saqla():
    """O'zgargan qishloqlarni bazaga yozadi. Bo'shab qolgani o'chadi."""
    for kod, x in list(xonalar.items()):
        if not x["yoz"]:
            continue
        if x["o"]:
            hovlilar = {j: {k: o[k] for k in ("sir", "ism", "b", "t", "kirgan")} for j, o in x["o"].items()}
            Qishloq.objects.update_or_create(kod=kod, defaults={"hovlilar": hovlilar})
        else:
            Qishloq.objects.filter(kod=kod).delete()
            del xonalar[kod]
        x["yoz"] = False


def egasi(x):
    """Qishloqni ochgan odam. U ketgan bo'lsa, eng eski qo'shnisi."""
    return min(x["o"], key=lambda j: (x["o"][j]["kirgan"], j), default=None)


def tanish(x, sir):
    return next((j for j, o in x["o"].items() if sir and hmac.compare_digest(o["sir"].encode(), sir.encode())), None)


def kod_tozala(x):
    return re.sub(r"[^A-Z0-9]", "", str(x or "").upper())[:5]


def kor(s, ip, hozir):
    """Kirishdan oldin: qishloqlarda kim yashaydi, hozir kim o'ynayapti."""
    royxat = []
    for q in (s.get("q") or [])[:8] if isinstance(s.get("q"), list) else []:
        kod = kod_tozala(q.get("kod")) if isinstance(q, dict) else ""
        if kop(ip, "xato", 20, 600, hozir, yoz=False):
            return {"xato": "sekin"}
        x = ol(kod)
        if not x or not x["o"]:
            kop(ip, "xato", 20, 600, hozir)
            royxat.append({"kod": kod, "xato": "topilmadi"})
            continue
        royxat.append({
            "kod": kod,
            "ega": egasi(x),
            "orin": tanish(x, str(q.get("sir") or "")[:40]),
            "o": {j: {"ism": o["ism"], "bor": hozir - o["t"] <= KETDI} for j, o in x["o"].items()},
        })
    return {"q": royxat}


def kir(s, ip, hozir):
    kod = kod_tozala(s.get("kod"))
    sir = str(s.get("sir") or "")[:40]
    tozala(hozir)
    if kod and kop(ip, "xato", 20, 600, hozir, yoz=False):
        return {"xato": "sekin"}
    x = ol(kod) if kod else None
    if kod and not x and len(xonalar) >= XONALAR_CHEGARASI:
        return {"xato": "band"}
    if kod and not x:
        kop(ip, "xato", 20, 600, hozir)
        return {"xato": "topilmadi"}
    if not x:
        if len(xonalar) >= XONALAR_CHEGARASI or kop(ip, "yangi", 30, 3600, hozir):
            return {"xato": "band"}
        while not kod or ol(kod):
            kod = "".join(secrets.choice(HARFLAR) for _ in range(5))
        x = xonalar[kod] = {"o": {}, "e": [], "n": 0, "yoz": True}
    oz = tanish(x, sir)
    if oz is None:
        bosh = [j for j in range(JOY) if j not in x["o"]]
        # Hamma hovli egali bo'lsa, faqat uch oy kelmagan odamniki beriladi
        bosh = bosh or [j for j, o in x["o"].items() if hozir - o["t"] > TASHLANDIQ]
        if not bosh:
            return {"xato": "tola"}
        oz = s.get("hovli")
        if type(oz) is not int or oz not in range(JOY):
            oz = min(bosh, key=lambda j: (abs(j - 2), j))
        elif oz not in bosh:
            return {"xato": "hovli"}
        x["o"][oz] = {"sir": secrets.token_urlsafe(18), "h": None, "b": None, "bv": int(hozir), "kirgan": hozir}
    x["o"][oz].update(t=hozir, ism=ism_tozala(s.get("ism")))
    x["yoz"] = True
    return {"kod": kod, "orin": oz, "sir": x["o"][oz]["sir"], "n": x["n"]}


def almash(s, hozir):
    x = ol(str(s.get("kod")))
    orin = s.get("orin")
    o = x["o"].get(orin) if x and isinstance(orin, int) else None
    if not o or not hmac.compare_digest(o["sir"].encode(), str(s.get("sir")).encode()):
        return {"xato": "topilmadi"}
    if s.get("ket"):  # hovlisini butunlay bo'shatdi
        del x["o"][orin]
        x["yoz"] = True
        return {}
    if s.get("chiq"):  # o'yindan chiqdi, hovlisi o'ziniki
        o.update(t=hozir - KETDI - 1, h=None)
        x["yoz"] = True
        return {}
    o["t"] = hozir
    ketkaz = x["o"].get(s["ketkaz"]) if isinstance(s.get("ketkaz"), int) else None
    if ketkaz and egasi(x) == orin and hozir - ketkaz["t"] > KETDI:
        del x["o"][s["ketkaz"]]
        x["yoz"] = True
    if isinstance(s.get("h"), dict) and hajm(s["h"]) <= HOLAT:
        o["h"] = s["h"]
    if isinstance(s.get("b"), dict) and hajm(s["b"]) <= BOG:
        o["b"], o["bv"] = s["b"], o["bv"] + 1
        x["yoz"] = True
    for e in (s.get("e") or [])[:20] if isinstance(s.get("e"), list) else []:
        if isinstance(e, dict) and hajm(e) <= HODISA:
            x["n"] += 1
            x["e"] = [*x["e"], (x["n"], orin, e)][-120:]
    tirik = {j: q for j, q in x["o"].items() if hozir - q["t"] <= KETDI}
    korgan = s["v"] if isinstance(s.get("v"), dict) else {}
    n = s["n"] if isinstance(s.get("n"), int) else x["n"]
    dostlar = {j: q for j, q in x["o"].items() if j != orin}
    javob = {
        "n": x["n"],
        "ega": egasi(x),
        # Bosh o'yinchi bo'sh hovlilar, damba va vaqtni yuritadi. "u": oynasi yopiq yoki o'yinga hali kirmagan
        "bosh": min(tirik, key=lambda j: (bool((tirik[j]["h"] or {}).get("u")), tirik[j]["kirgan"], j)),
        # "y": hovlisi bor, lekin hozir o'ynamayapti. Bog'i baribir ko'rinadi
        "o": {j: {"ism": q["ism"], "bv": q["bv"], **({"h": q["h"]} if j in tirik else {"y": 1})} for j, q in dostlar.items()},
        "e": [[j, e] for k, j, e in x["e"] if k > n and j != orin],
    }
    bog = {j: q["b"] for j, q in dostlar.items() if q["b"] and korgan.get(str(j)) != q["bv"]}
    if bog:
        javob["b"] = bog
    return javob


def xato_son(x):
    """NaN va Infinity: brauzer ularni o'qiy olmaydi, do'stlarining o'yini to'xtab qoladi."""
    raise ValueError(x)


def javob(tana, ip, hozir=None):
    """So'rov baytlari -> (holat kodi, javob baytlari)."""
    hozir = time.time() if hozir is None else hozir
    if len(tana) > ENG_KATTA:
        return 413, b"{}"
    try:
        s = json.loads(tana, parse_constant=xato_son)
        if not isinstance(s, dict):
            raise ValueError
        if b"\\u" in tana:  # bunday belgilarni PostgreSQL JSON ichida saqlamaydi
            matn = json.dumps(s, ensure_ascii=False)
            matn.encode()
            if "\\u0000" in matn:
                raise ValueError
        q = {"kir": kir, "kor": kor}[s["a"]](s, ip, hozir) if s.get("a") in ("kir", "kor") else almash(s, hozir)
    except (ValueError, TypeError, RecursionError):
        return 400, b"{}"
    return 200, json.dumps(q, separators=(",", ":")).encode()
