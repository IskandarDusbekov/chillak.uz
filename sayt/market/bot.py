"""Telegram bot: faqat saytga kirishni tasdiqlaydi. Ishga tushirish: manage.py bot"""

import json
from urllib.request import Request, urlopen

from django.conf import settings
from django.utils import timezone

from .models import Hisob, KirishSorovi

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
    if xabar.get("chat", {}).get("type") != "private" or not xabar.get("text", "").startswith("/start"):
        return
    token = xabar["text"].removeprefix("/start").strip()
    javob = kirish_savoli(xabar["from"], token) if token else {"text": "Chillak: o‘zbekcha o‘yinlar.\nhttps://chillak.uz"}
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
            "Buni siz boshladingizmi? Ekraningizdagi raqamni tanlang.\n\n"
            "Havolani sizga birov yuborgan bo‘lsa, “Bu men emas”ni bosing."
        ),
        "reply_markup": {
            "inline_keyboard": [
                [{"text": str(v), "callback_data": f"{s.pk}:{v}"} for v in s.variantlar],
                [{"text": "Bu men emas", "callback_data": f"{s.pk}:0"}],
            ]
        },
    }


def tugma_bosildi(kim, malumot):
    pk, _, tanlov = malumot.partition(":")
    if not (pk.isdecimal() and tanlov.isdecimal()):
        return ESKIRGAN
    meniki = KirishSorovi.yaroqli().filter(pk=pk, telegram_id=kim["id"], holat=Holat.OCHILDI)
    s = meniki.first()
    if not s:
        return ESKIRGAN
    if int(tanlov) != s.raqam:
        meniki.update(holat=Holat.RAD)
        return "Kirish bekor qilindi." if tanlov == "0" else "Raqam to‘g‘ri kelmadi, kirish bekor qilindi. Saytda qaytadan boshlang."
    ism = " ".join(filter(None, [kim.get("first_name"), kim.get("last_name")]))[:64] or "O‘yinchi"
    hisob, _ = Hisob.objects.update_or_create(
        telegram_id=kim["id"], defaults={"ism": ism, "username": kim.get("username", "")[:64]}
    )
    if hisob.bloklangan:
        meniki.update(holat=Holat.RAD)
        return "Bu hisob bloklangan."
    if not meniki.update(holat=Holat.TASDIQLANDI, hisob=hisob):
        return ESKIRGAN
    return "Tayyor! Saytga qayting, u o‘zi ochiladi."
