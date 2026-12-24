"""Chillakni serverga chiqaradi: birinchi safar o'rnatadi, keyin yangilaydi.

    .venv\\Scripts\\python chiqar.py root@1.2.3.4     birinchi safar
    .venv\\Scripts\\python chiqar.py                  keyingi safarlar

Commit qilingan kod va serverda hali yo'q o'yin kartalari ketadi. .env, baza, hisoblar va statistika ketmaydi.
"""
import re
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

ILDIZ = Path(__file__).resolve().parent
ESLAB = ILDIZ / ".chiqar"  # server manzili, GitHub'ga chiqmaydi

# Serverda: arxivni vaqtincha papkaga ochib, qolganini o'zining skriptiga beradi
QABUL = "d=$(mktemp -d) && {tar} && bash $d/kod/server/qabul.sh $d; k=$?; rm -rf $d; exit $k"


def toxta(matn):
    sys.exit(f"\nTo'xtadim: {matn}")


def git(*a):
    return subprocess.run(["git", *a], cwd=ILDIZ, check=True, capture_output=True, text=True, encoding="utf8").stdout


def manzil():
    if len(sys.argv) > 2:
        toxta("faqat bitta manzil yozing, masalan root@1.2.3.4")
    m = sys.argv[1] if len(sys.argv) == 2 else ESLAB.read_text().strip() if ESLAB.exists() else ""
    if not m:
        toxta("server manzilini yozing, masalan: chiqar.py root@1.2.3.4")
    if "@" not in m:
        m = "root@" + m
    if not re.fullmatch(r"[A-Za-z_][\w.-]*@[A-Za-z0-9][A-Za-z0-9.:-]*", m):
        toxta(f"manzil noto'g'ri: {m}")
    return m


def yig(papka):
    kod, malumot, hammasi = papka / "kod.tar", papka / "malumot.tar.gz", papka / "chillak.tar.gz"
    # autocrlf o'chiq: aks holda Windows'dagi git fayllarni CRLF qilib beradi
    git("-c", "core.autocrlf=false", "archive", "--prefix=kod/", "-o", str(kod), "HEAD")
    subprocess.run([sys.executable, "manage.py", "malumot_yig", str(malumot)], cwd=ILDIZ / "sayt", check=True, stdout=subprocess.DEVNULL)
    (papka / "nashr").write_text(git("rev-parse", "--short", "HEAD"), newline="\n")
    with tarfile.open(hammasi, "w:gz") as t, tarfile.open(kod) as k:
        for f in k:
            t.addfile(f, k.extractfile(f) if f.isfile() else None)
        t.add(malumot, "malumot.tar.gz")
        t.add(papka / "nashr", "nashr")
    return hammasi


def main():
    m = manzil()
    if git("status", "--porcelain").strip():
        toxta("commit qilinmagan o'zgarish bor. Faqat commit qilingan kod chiqadi, avval commit qiling.")
    with tempfile.TemporaryDirectory() as t:
        arxiv = yig(Path(t))
        print(f"{m} ga yuborilmoqda ({arxiv.stat().st_size / 1e6:.1f} MB). Server parolini so'rasa, yozing, u ekranda ko'rinmaydi.", flush=True)
        if m.startswith("root@"):
            with arxiv.open("rb") as f:
                kod = subprocess.run(["ssh", m, QABUL.replace("{tar}", "tar -xzf - -C $d")], stdin=f).returncode
        else:
            # sudo parol so'rashi mumkin, shuning uchun fayl oldin alohida yuboriladi
            kod = subprocess.run(["scp", "-q", str(arxiv), f"{m}:.chillak.tar.gz"]).returncode
            ish = QABUL.replace("{tar}", 'tar -xzf "$0" -C $d')
            kod = kod or subprocess.run(["ssh", "-t", m, f"sudo bash -c '{ish}' \"$HOME/.chillak.tar.gz\"; k=$?; rm -f ~/.chillak.tar.gz; exit $k"]).returncode
    if kod == 255:
        toxta("serverga ulanib bo'lmadi: manzil va parolni tekshiring")
    if kod:
        toxta("server xato qaytardi, sababi yuqorida yozilgan")
    ESLAB.write_text(m)


if __name__ == "__main__":
    main()
