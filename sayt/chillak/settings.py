import os
import sys
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

# sayt/.env bo'lsa o'qiladi, lekin muhitda berilgan qiymat ustun turadi
if (BASE_DIR / ".env").is_file():
    for _qator in (BASE_DIR / ".env").read_text(encoding="utf8").splitlines():
        _kalit, _belgi, _qiymat = _qator.strip().partition("=")
        if _belgi and not _kalit.startswith("#"):
            os.environ.setdefault(_kalit.strip(), _qiymat.strip())
env = os.environ.get

DEBUG = env("CHILLAK_DEBUG", "1") == "1"
SECRET_KEY = env("CHILLAK_SECRET_KEY") or ("faqat-kompyuterda-ishlatiladi" if DEBUG else "")
ADMIN_MANZIL = env("CHILLAK_ADMIN") or ("boshqaruv/" if DEBUG else "")
if not SECRET_KEY or not ADMIN_MANZIL:
    raise ImproperlyConfigured("CHILLAK_SECRET_KEY va CHILLAK_ADMIN berilishi shart")

ALLOWED_HOSTS = [h for h in env("CHILLAK_HOSTS", "").split(",") if h]
CSRF_TRUSTED_ORIGINS = [f"https://{h}" for h in ALLOWED_HOSTS]

INSTALLED_APPS = [
    "market",  # admin shablonlari Django'nikidan oldin topilishi uchun birinchi
    "market.apps.BoshqaruvConfig",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "market.hisob.hisob_qatlami",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "chillak.urls"
WSGI_APPLICATION = "chillak.wsgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "market.hisob.hisob_shablonga",
            ]
        },
    }
]

if env("CHILLAK_DB_NAME"):
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": env("CHILLAK_DB_NAME"),
            "USER": env("CHILLAK_DB_USER"),
            "PASSWORD": env("CHILLAK_DB_PASSWORD"),
            "HOST": env("CHILLAK_DB_HOST", "localhost"),
        }
    }
else:
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "db.sqlite3"}}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": f"django.contrib.auth.password_validation.{n}"}
    for n in ("MinimumLengthValidator", "CommonPasswordValidator", "NumericPasswordValidator")
]

LANGUAGE_CODE = "uz"
TIME_ZONE = "Asia/Tashkent"
USE_I18N = True
LOCALE_PATHS = [BASE_DIR / "locale"]  # Django admin'ida yetishmagan o'zbekcha matnlar
USE_TZ = True

# Brauzer o'yinlari: oyinlar/<slug>/index.html. Ular asosiy saytdan boshqa manzilda turishi shart,
# aks holda o'yin kodi saytdagi kirish ma'lumotlariga yeta oladi. Serverda bu papkani Nginx beradi.
# Serverda paneldan yuklangan narsalar koddan alohida turadi, aks holda kod yangilanganda aralashib ketadi
MALUMOT = Path(env("CHILLAK_MALUMOT") or BASE_DIR)
OYIN_PAPKA = MALUMOT / "oyinlar" if env("CHILLAK_MALUMOT") else BASE_DIR.parent / "oyinlar"
ESKI_OYINLAR = MALUMOT / "eski_oyinlar"
# Kompyuterda o'yin ham runserver'ning o'z portidan, lekin boshqa nomdan (oyin.localhost) ochiladi.
_port = next((a.rpartition(":")[2] for a in sys.argv[2:] if a.rpartition(":")[2].isdecimal()), "8000")
OYIN_MANZIL = env("CHILLAK_OYIN_MANZIL") or (
    f"http://oyin.localhost:{_port}/oyin-fayl/" if DEBUG else "https://oyin.chillak.uz/"
)

# Telegram orqali kirish. Ikkalasi ham @BotFather'dan olinadi; bo'sh bo'lsa, kirish o'chiq turadi.
BOT_TOKEN = env("CHILLAK_BOT_TOKEN", "")
BOT_NOMI = env("CHILLAK_BOT_NOMI", "").lstrip("@")

SESSION_COOKIE_AGE = 30 * 86400
STATIC_URL = "static/"
STATIC_ROOT = env("CHILLAK_STATIC") or BASE_DIR / "static_yigilgan"
MEDIA_URL = "media/"
MEDIA_ROOT = MALUMOT / "media"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

if not DEBUG:
    # Fayl nomiga mazmunining belgisi qo'shiladi: brauzer uni bir yil saqlasa ham, yangisi darrov ko'rinadi
    STORAGES = {
        "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
        "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.ManifestStaticFilesStorage"},
    }
    # Xatolar serverda: journalctl -u chillak-sayt
    LOGGING = {
        "version": 1,
        "disable_existing_loggers": False,
        "handlers": {"ekran": {"class": "logging.StreamHandler"}},
        "root": {"handlers": ["ekran"], "level": "WARNING"},
        "loggers": {"django": {"handlers": ["ekran"], "level": "WARNING", "propagate": False}},
    }
    # HTTPS Nginx'da tugaydi, u shu sarlavhani o'zi qo'yishi kerak
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 3600
