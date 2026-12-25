from django.db import migrations


def yoz(apps, _):
    # Bosh sahifadagi birinchi banner: Jonli orol 2. Paneldan o'zgartirilgan tartibga tegilmaydi
    apps.get_model("market", "Oyin").objects.filter(slug="jonli-orol-2", tartib=9).update(tartib=0)


class Migration(migrations.Migration):
    dependencies = [("market", "0013_ariq_birga")]
    operations = [migrations.RunPython(yoz, migrations.RunPython.noop)]
