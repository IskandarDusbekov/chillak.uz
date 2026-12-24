from django.apps import AppConfig
from django.contrib.admin import apps as admin_apps


class MarketConfig(AppConfig):
    default = True
    name = "market"
    verbose_name = "Market"


class BoshqaruvConfig(admin_apps.AdminConfig):
    default = False
    default_site = "market.boshqaruv.Boshqaruv"
