import json

from django import template
from django.utils.html import format_html, urlize
from django.utils.safestring import mark_safe

register = template.Library()


@register.filter
def sahifa_matni(matn):
    """Paneldagi oddiy yozuv: "## sarlavha", "- ro'yxat", bo'sh qator yangi xatboshi. HTML o'tmaydi."""
    natija, xat, royxat = [], [], []

    def yop():
        if xat:
            natija.append(f"<p>{'<br>'.join(xat)}</p>")
        if royxat:
            natija.append(f"<ul>{''.join(f'<li>{q}</li>' for q in royxat)}</ul>")
        xat.clear()
        royxat.clear()

    for q in str(matn).splitlines():
        q = q.strip()
        if q.startswith("## "):
            yop()
            natija.append(format_html("<h2>{}</h2>", q[3:]))
        elif q.startswith("- "):
            if xat:
                yop()
            royxat.append(urlize(q[2:], autoescape=True))
        elif not q:
            yop()
        else:
            if royxat:
                yop()
            xat.append(urlize(q, autoescape=True))
    yop()
    return mark_safe("".join(natija))  # har bir qator yuqorida tozalangan


@register.filter
def jsonld(malumot):
    """Skript ichiga xavfsiz JSON: nomda </script> bo'lsa ham teg yopilib ketmaydi."""
    matn = json.dumps(malumot, ensure_ascii=False)
    return mark_safe(matn.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026"))


@register.filter
def davomiylik(soniya):
    """3725 -> "1 soat 2 daq"."""
    soniya = int(soniya or 0)
    if not soniya:
        return "-"
    if soniya < 60:
        return f"{soniya} son"
    soat, daqiqa = divmod(round(soniya / 60), 60)
    return " ".join(q for q in (f"{soat} soat" if soat else "", f"{daqiqa} daq" if daqiqa else "") if q)


@register.simple_tag(takes_context=True)
def manzil(context, **ozgarish):
    """Hozirgi filtrlarni saqlab, faqat berilganini almashtiradi."""
    q = context["request"].GET.copy()
    for kalit, qiymat in ozgarish.items():
        q[kalit] = qiymat
        if qiymat == "":
            del q[kalit]
    if "sahifa" not in ozgarish:
        q.pop("sahifa", None)
    return "?" + q.urlencode()
