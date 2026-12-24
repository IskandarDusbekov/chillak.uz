"""Telegram orqali kirgan foydalanuvchi. Admin hisoblaridan (auth.User) butunlay alohida."""

from django.conf import settings
from django.core.cache import cache
from django.http import HttpResponse

from .models import Hisob

SEANS = "hisob"


def _ol(request):
    pk = request.session.get(SEANS)
    return Hisob.objects.filter(pk=pk, bloklangan=False).first() if pk else None


def hisob_qatlami(keyingi):
    def qatlam(request):
        request.hisob = _ol(request)
        return keyingi(request)

    return qatlam


def hisob_shablonga(request):
    return {"hisob": getattr(request, "hisob", None)}


def kop_sorov(request, nom, soni, soniya):
    """Bitta manzildan ko'p so'rovni to'xtatadi. Serverda Nginx X-Real-IP sarlavhasini o'zi qo'yishi shart."""
    manzil = request.META.get("REMOTE_ADDR") if settings.DEBUG else request.headers.get("X-Real-IP", "")
    kalit = f"sorov:{nom}:{manzil}"
    cache.add(kalit, 0, soniya)
    try:
        if cache.incr(kalit) > soni:
            return HttpResponse("Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.", status=429, content_type="text/plain; charset=utf-8")
    except ValueError:
        pass
    return None
