import asyncio
import os

from django.core.management.base import BaseCommand

from market import xona

MATN = {200: "OK", 400: "Bad Request", 404: "Not Found", 413: "Payload Too Large"}


async def ulanish(oqi, yoz):
    """Bitta ulanishda ketma-ket so'rovlar: Nginx ulanishni ochiq ushlab turadi."""
    try:
        while True:
            bosh = (await asyncio.wait_for(oqi.readuntil(b"\r\n\r\n"), 75)).decode("latin-1").split("\r\n")
            sarlavha = {k.lower(): v.strip() for k, _, v in (q.partition(":") for q in bosh[1:] if q)}
            uzunlik = int(sarlavha.get("content-length") or 0)
            if not 0 <= uzunlik <= xona.ENG_KATTA:
                holat, tana, uzil = 413, b"{}", True
            else:
                kelgan, uzil = await asyncio.wait_for(oqi.readexactly(uzunlik), 15), sarlavha.get("connection") == "close"
                holat, tana = xona.javob(kelgan, sarlavha.get("x-real-ip", "")) if bosh[0].startswith("POST ") else (404, b"{}")
            yoz.write(
                f"HTTP/1.1 {holat} {MATN[holat]}\r\nContent-Type: application/json\r\nCache-Control: no-store\r\n"
                f"Content-Length: {len(tana)}\r\nConnection: {'close' if uzil else 'keep-alive'}\r\n\r\n".encode() + tana
            )
            await yoz.drain()
            if uzil:
                return
    except (asyncio.IncompleteReadError, asyncio.LimitOverrunError, asyncio.TimeoutError, ConnectionError, ValueError):
        pass
    finally:
        yoz.close()


class Command(BaseCommand):
    help = "Do'stlar xonasi: Ariqni birga o'ynash uchun. Manzil: socket yo'li yoki port"

    def add_arguments(self, parser):
        parser.add_argument("manzil")

    def handle(self, manzil, **_):
        try:
            asyncio.run(self.ishla(manzil))
        except KeyboardInterrupt:
            pass

    async def ishla(self, manzil):
        if manzil.isdecimal():
            server = await asyncio.start_server(ulanish, "127.0.0.1", int(manzil))
        else:
            if os.path.exists(manzil):
                os.unlink(manzil)
            server = await asyncio.start_unix_server(ulanish, manzil)
            os.chmod(manzil, 0o666)
        self.stdout.write("Do'stlar xonasi ishlayapti")
        async with server:
            await server.serve_forever()
