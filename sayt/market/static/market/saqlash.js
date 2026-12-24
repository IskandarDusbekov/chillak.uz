// O'yin natijasini hisobga saqlaydi. O'yin boshqa manzilda ishlaydi, u bilan faqat xabar orqali gaplashiladi (chillak.js).
{
  const asl = document.getElementById("maydon"), maydon = asl.cloneNode();
  const { slug, hisob, saqlangan, kirish } = JSON.parse(document.getElementById("saqlash").textContent);
  const oyinManzili = new URL(maydon.dataset.src, location.href).origin;
  const forma = document.getElementById("saqlash-forma"), holat = document.getElementById("saqlash-holati");
  const KALIT = "chillak.saqlash:" + slug;
  const oqi = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const yoz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const tasodif = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
  let qurilma = oqi("chillak.qurilma");
  if (!qurilma) yoz("chillak.qurilma", (qurilma = tasodif()));

  // m: shu brauzerdagi natija kimniki va qaysi belgilar bilan hisobga yuborilgan
  const eski = oqi(KALIT);
  let m = { egasi: hisob, belgilar: [], yangi: false, zaxira: false };
  let amal = "davom", saqla = false, begona = false;
  if (!hisob) {
    if (eski && !eski.egasi) m = eski;
    // Umumiy kompyuterda birovning hisobidagi natija mehmonga qolmaydi
    else if (eski) { amal = "tozala"; saqla = eski.yangi; begona = true; }
  } else if (saqlangan) {
    const oxirgi = eski && eski.belgilar.at(-1);
    if (eski && eski.egasi === hisob && eski.belgilar.includes(saqlangan.belgi)) m = eski;
    else {
      amal = "hisob";
      saqla = !eski || !eski.egasi || (eski.egasi === hisob && (eski.yangi || (oxirgi && saqlangan.qabul[qurilma] !== oxirgi)));
      m.belgilar = [saqlangan.belgi];
      m.zaxira = !!(eski && eski.egasi === hisob && eski.zaxira);
    }
  } else if (eski && eski.egasi && eski.egasi !== hisob) amal = "tozala";
  // Odam shu brauzerdagi o'yinini tanlagan bo'lsa
  if (m.zaxiradan) { amal = "zaxira"; delete m.zaxiradan; }
  yoz(KALIT, m);

  // O'yinga ma'lumot iframe nomi orqali beriladi: o'yin uni boshqa hamma narsadan oldin o'qiy oladi.
  // Nom sahifaga qo'yishdan oldin berilishi shart, keyin berilgani boshqa manzildagi o'yinga yetib bormaydi.
  maydon.name = JSON.stringify({ chillak: 1, sayt: location.origin, slug, amal, malumot: saqlangan && saqlangan.malumot, saqla });
  asl.replaceWith(maydon);

  const xabar = document.getElementById("saqlash-xabar");
  const korsat = (matn, tugma, bosilganda, yopilganda) => {
    const [t, x] = xabar.querySelectorAll("button");
    xabar.querySelector("p").textContent = matn;
    t.textContent = tugma;
    t.onclick = () => { xabar.hidden = true; bosilganda(); };
    x.onclick = () => { xabar.hidden = true; yopilganda?.(); maydon.focus(); };
    xabar.hidden = false;
  };

  let oxirgi = null, soat = 0, band = false, toxtadi = false;
  const paket = () => {
    const f = new FormData(forma), belgi = tasodif();
    f.set("hisob", hisob);
    f.set("malumot", JSON.stringify(oxirgi));
    f.set("asoslar", m.belgilar.join(" "));
    f.set("belgi", belgi);
    f.set("qurilma", qurilma);
    m.belgilar = [...m.belgilar.slice(-8), belgi];
    m.yangi = false;
    yoz(KALIT, m);
    return f;
  };
  const rejala = (ms) => { if (!soat && !toxtadi) soat = setTimeout(yubor, ms); };
  const yubor = async () => {
    soat = 0;
    if (!m.yangi || !oxirgi || toxtadi) return;
    if (band) return rejala(3000);
    band = true;
    let kod = 0;
    try { kod = (await fetch(forma.action, { method: "POST", body: paket() })).status; } catch {}
    band = false;
    if (kod === 204) { holat.textContent = "Hisobda saqlandi"; if (m.yangi) rejala(20000); return; }
    m.yangi = true;
    yoz(KALIT, m);
    holat.textContent = "Hisobga saqlanmadi";
    if (kod === 409) {
      toxtadi = true;
      korsat("Bu o‘yin boshqa qurilmada davom ettirilgan.", "O‘sha joydan ochish", () => location.reload());
    } else if (kod === 403) {
      toxtadi = true;
      korsat("Hisobingizdan chiqib ketgansiz, o‘yin faqat shu brauzerda saqlanyapti.", "Qayta kirish", () => { location.href = "/men/"; });
    } else if (kod !== 400) rejala(20000); // internet yo'q yoki server band: keyinroq yana uriniladi
  };

  const zaxiradan = () => { m.zaxira = false; m.zaxiradan = true; yoz(KALIT, m); location.reload(); };
  const taklif = () => korsat(
    "Hisobingizda boshqa saqlangan o‘yin bor edi, o‘sha ochildi. Shu brauzerdagi o‘yin ham yo‘qolmadi.",
    "Shu brauzerdagisini ochish",
    zaxiradan,
    () => { m.zaxira = false; yoz(KALIT, m); },
  );
  const bir = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

  addEventListener("message", (e) => {
    if (e.source !== maydon.contentWindow || e.origin !== oyinManzili || e.data?.chillak !== 1 || !e.data.malumot) return;
    const bor = Object.keys(e.data.malumot).length > 0;
    if (e.data.tur === "boshlandi") {
      if (hisob) {
        if (e.data.zaxira) { m.zaxira = true; yoz(KALIT, m); }
        if (amal === "zaxira") korsat("Tanlagan o‘yiningiz ochildi va hisobingizga saqlanadi.", "Oldingisiga qaytish", zaxiradan);
        else if (m.zaxira) taklif();
      } else if (begona && kirish) korsat("O‘yiningiz hisobingizda saqlangan. Davom ettirish uchun kiring.", "Kirish", () => { location.href = "/men/"; });
      if (!bor || (saqlangan && bir(e.data.malumot, saqlangan.malumot))) return;
    }
    oxirgi = e.data.malumot;
    m.yangi = true;
    yoz(KALIT, m);
    if (hisob) rejala(e.data.tur === "boshlandi" ? 500 : 20000);
    else holat.textContent = "Faqat shu brauzerda saqlanyapti";
  });

  const ketdi = () => { if (hisob && m.yangi && oxirgi && !toxtadi && !navigator.sendBeacon(forma.action, paket())) { m.yangi = true; yoz(KALIT, m); } };
  // O'yin ham yashiringanda oxirgi marta yozadi, uning xabari yetib kelishi uchun bir lahza kutiladi
  document.addEventListener("visibilitychange", () => { if (document.hidden) { ketdi(); setTimeout(ketdi, 150); } });
  addEventListener("pagehide", ketdi);
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

  // Mehmonga kirish o'yin yoqib qolganda taklif qilinadi, boshida emas
  if (!hisob && kirish && !oqi("chillak.taklif")) setTimeout(() => {
    if (oxirgi && xabar.hidden) korsat("O‘yiningiz hozir faqat shu brauzerda. Hisobingizga kirsangiz, istalgan qurilmada davom etasiz.", "Kirish", () => { location.href = "/men/"; }, () => yoz("chillak.taklif", 1));
  }, 180000);
}
