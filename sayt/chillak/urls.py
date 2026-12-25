from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path

from market import seo, views

urlpatterns = [
    path("", views.bosh, name="bosh"),
    path("k/<slug:slug>/", views.kategoriya, name="kategoriya"),
    path("o/<slug:slug>/", views.oyin, name="oyin"),
    path("o/<slug:slug>/oyna/", views.oyna, name="oyna"),
    path("o/<slug:slug>/yuklash/", views.yuklash, name="yuklash"),
    path("o/<slug:slug>/zip/", views.zip_yuklash, name="zip_yuklash"),
    path("o/<slug:slug>/saqlash/", views.natija_saqlash, name="natija_saqlash"),
    path("vaqt/<int:pk>/", views.vaqt, name="vaqt"),
    path("oyinlar/", views.oyinlar, name="oyinlar"),
    path("sevimlilar/", views.sevimlilar, name="sevimlilar"),
    path("men/", views.kabinet, name="kabinet"),
    path("men/kirish/", views.kirish, name="kirish"),
    path("men/kirish/holat/", views.kirish_holati, name="kirish_holati"),
    path("men/kirish/tugat/", views.kirish_tugat, name="kirish_tugat"),
    path("men/chiqish/", views.chiqish, name="chiqish"),
    path("men/hammadan-chiqish/", views.hammadan_chiqish, name="hammadan_chiqish"),
    path("men/ochirish/", views.hisob_ochirish, name="hisob_ochirish"),
    path("men/sevimli/", views.sevimli, name="sevimli"),
    path("robots.txt", seo.robots, name="robots"),
    path("sitemap.xml", seo.sitemap, name="sitemap"),
    path("yordam/", views.sahifa, name="yordam"),
    path("s/<slug:slug>/", views.sahifa, name="sahifa"),
    path(settings.ADMIN_MANZIL, admin.site.urls),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

if settings.DEBUG:
    # Faqat kompyuterda sinash uchun: serverda bu fayllarni Nginx alohida subdomendan beradi
    urlpatterns += [path("oyin-fayl/<path:yol>", views.oyin_fayl), path("xona/", views.xona_sinov)]

handler404 = "market.views.topilmadi"
