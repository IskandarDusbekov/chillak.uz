"""Telegram bot: faqat saytga kirishni tasdiqlaydi. Ishga tushirish: manage.py bot"""

import json
from urllib.request import Request, urlopen

from django.conf import settings
from django.utils import timezone

from .models import Hisob, KirishSorovi, Sozlama

Holat = KirishSorovi.Holat
ESKIRGAN = "Havola eskirgan yoki ishlatilgan. Saytga qaytib, “Telegram orqali kirish”ni qayta bosing."


def telegram(usul, kutish=15, **malumot):
    sorov = Request(
        f"https://api.telegram.org/bot{settings.BOT_TOKEN}/{usul}",
        json.dumps(malumot).encode(),
        {"Content-Type": "application/json"},
    )
    with urlopen(sorov, timeout=kutish) as javob:
        return json.load(javob)["result"]


def yangilanish(u, yubor=telegram):
    """Telegram'dan kelgan bitta xabar yoki tugma bosilishi."""
    if tugma := u.get("callback_query"):
        matn = tugma_bosildi(tugma["from"], tugma.get("data", ""))
        yubor("answerCallbackQuery", callback_query_id=tugma["id"])
        if xabar := tugma.get("message"):
            yubor("editMessageText", chat_id=xabar["chat"]["id"], message_id=xabar["message_id"], text=matn)
        return
    xabar = u.get("message") or {}
    if xabar.get("chat", {}).get("type") != "private":
        return
    matn = xabar.get("text", "").strip()
    if matn.startswith("/start"):
        token = matn.removeprefix("/start").strip()
        javob = kirish_savoli(xabar["from"], token) if token else {"text": Sozlama.ol().bot_salom}
    elif matn:
        javob = raqam_keldi(xabar["from"], matn)
    else:
        return
    yubor("sendMessage", chat_id=xabar["chat"]["id"], **javob)


def kirish_savoli(kim, token):
    # Bitta havolani faqat birinchi ochgan odam davom ettira oladi
    ochildi = (
        KirishSorovi.yaroqli()
        .filter(token_xesh=KirishSorovi.xesh(token), holat=Holat.KUTYAPTI)
        .update(holat=Holat.OCHILDI, telegram_id=kim["id"])
    )
    if not ochildi:
        return {"text": ESKIRGAN}
    s = KirishSorovi.objects.get(token_xesh=KirishSorovi.xesh(token))
    vaqt = timezone.localtime(s.vaqt).strftime("%H:%M")
    return {
        "text": (
            f"Chillak saytiga kirilmoqda.\nQurilma: {s.qurilma}\nVaqt: {vaqt}\n\n"
            "Saytda ko‘rinib turgan 3 xonali raqamni shu yerga yozing.\n\n"
            "Diqqat: havolani yoki raqamni sizga birov yuborgan bo‘lsa, yozmang. "
            "U sizning hisobingizga kirmoqchi. “Bu men emas”ni bosing."
        ),
        "reply_markup": {
            "inline_keyboard": [[{"text": "Bu men emas", "callback_data": f"rad:{s.pk}"}]],
        },
    }


def raqam_keldi(kim, matn):
    meniki = KirishSorovi.yaroqli().filter(telegram_id=kim["id"], holat=Holat.OCHILDI).order_by("-pk")
    s = meniki.first()
    if not s:
        return {"text": ESKIRGAN if matn.isdecimal() else Sozlama.ol().bot_salom}
    meniki = meniki.filter(pk=s.pk)
    # Faqat bitta urinish: taxmin qilib topib bo'lmasin
    if matn != str(s.raqam):
        meniki.update(holat=Holat.RAD)
        return {"text": "Raqam to‘g‘ri kelmadi, kirish bekor qilindi. Saytda qaytadan boshlang."}
    ism = " ".join(filter(None, [kim.get("first_name"), kim.get("last_name")]))[:64] or "O‘yinchi"
    hisob, _ = Hisob.objects.update_or_create(
        telegram_id=kim["id"], defaults={"ism": ism, "username": kim.get("username", "")[:64]}
    )
    if hisob.bloklangan:
        meniki.update(holat=Holat.RAD)
        return {"text": "Bu hisob bloklangan."}
    if not meniki.update(holat=Holat.TASDIQLANDI, hisob=hisob):
        return {"text": ESKIRGAN}
    return {
        "text": f"Tayyor! Saytga qayting, u o‘zi ochiladi.\nQurilma: {s.qurilma}\n\nBu siz bo‘lmasangiz, pastdagi tugmani bosing.",
        "reply_markup": {"inline_keyboard": [[{"text": "Hamma qurilmalardan chiqarish", "callback_data": "chiqar:0"}]]},
    }


def tugma_bosildi(kim, malumot):
    amal, _, pk = malumot.partition(":")
    if amal == "chiqar" and (hisob := Hisob.objects.filter(telegram_id=kim["id"]).first()):
        hisob.hammadan_chiqar()
        return "Hisobingizdan hamma qurilmalarda chiqildi."
    if amal == "rad" and pk.isdecimal():
        if KirishSorovi.yaroqli().filter(pk=pk, telegram_id=kim["id"], holat=Holat.OCHILDI).update(holat=Holat.RAD):
            return "Kirish bekor qilindi."
    return ESKIRGAN
