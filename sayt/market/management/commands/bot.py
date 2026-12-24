import time
from urllib.error import HTTPError

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import close_old_connections

from market.bot import telegram, yangilanish


class Command(BaseCommand):
    help = "Saytga kirishni tasdiqlaydigan Telegram bot"

    def handle(self, **_):
        if not settings.BOT_TOKEN:
            raise CommandError("CHILLAK_BOT_TOKEN berilmagan. sayt/.env fayliga yozing.")
        try:
            nom = telegram("getMe")["username"]
        except HTTPError as e:
            raise CommandError(f"Telegram tokenni qabul qilmadi ({e.code}).") from None
        if nom.lower() != settings.BOT_NOMI.lower():
            raise CommandError(f"sayt/.env da CHILLAK_BOT_NOMI={nom} bo'lishi kerak.")
        self.stdout.write(f"@{nom} ishlayapti. To'xtatish: Ctrl+C")
        keyingi = 0
        while True:
            try:
                kelgan = telegram("getUpdates", 40, offset=keyingi, timeout=25, allowed_updates=["message", "callback_query"])
            except KeyboardInterrupt:
                return
            except Exception as e:
                self.stderr.write(f"Telegram javob bermadi: {type(e).__name__}")
                time.sleep(5)
                continue
            for u in kelgan:
                keyingi = u["update_id"] + 1
                close_old_connections()
                try:
                    yangilanish(u)
                except Exception as e:
                    # Bitta buzuq xabar botni to'xtatmasin
                    self.stderr.write(f"Xabar o'tkazib yuborildi: {type(e).__name__}")
