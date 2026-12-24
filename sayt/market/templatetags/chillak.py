from django import template

register = template.Library()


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
