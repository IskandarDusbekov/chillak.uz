// Chillak: o'yin natijasini saytdagi hisobga ulaydi. O'yinning o'z kodidan oldin turadi:
//   <script src="chillak.js" data-qurilmada="faqat-shu-qurilmada-qoladigan kalitlar"></script>
// O'yin odatdagidek localStorage.setItem/getItem ishlatadi. Saytdan tashqarida bu fayl hech narsa qilmaydi.
(() => {
  let n;
  try { n = JSON.parse(window.name); } catch { return; }
  if (parent === window || !n || n.chillak !== 1) return;
  let ombor;
  try { ombor = window.localStorage; } catch { return; }

  const qurilmada = new Set((document.currentScript.dataset.qurilmada || "").split(/\s+/));
  const KALITLAR = "chillak.kalitlar:" + n.slug, ZAXIRA = "chillak.zaxira:" + n.slug;
  const { setItem, removeItem } = Storage.prototype;
  const yoz = (k, v) => { try { setItem.call(ombor, k, v); } catch {} };
  const oqi = (k) => { try { return JSON.parse(ombor.getItem(k)); } catch { return null; } };
  // Hamma o'yin bitta manzilda turadi, shuning uchun faqat shu o'yin yozgan kalitlar olinadi
  let kalitlar = new Set(oqi(KALITLAR) || []);
  const surat = (yana = []) => {
    const s = {};
    for (const k of [...kalitlar, ...yana].sort()) { const v = ombor.getItem(k); if (v !== null) s[k] = v; }
    return s;
  };
  const almashtir = (m) => {
    for (const k of kalitlar) removeItem.call(ombor, k);
    kalitlar = new Set(Object.keys(m));
    for (const k in m) yoz(k, m[k]);
    yoz(KALITLAR, JSON.stringify([...kalitlar]));
  };
  const ayt = (tur, m) => parent.postMessage({ chillak: 1, tur, ...m }, n.sayt);

  const hisobdagi = n.malumot || {};
  let zaxira = false;
  if (n.amal === "hisob" || n.amal === "tozala") {
    const eski = surat(Object.keys(hisobdagi));
    zaxira = n.saqla && Object.keys(eski).length > 0 && JSON.stringify(eski) !== JSON.stringify(Object.fromEntries(Object.entries(hisobdagi).sort(([a], [b]) => (a < b ? -1 : 1))));
    if (zaxira) yoz(ZAXIRA, JSON.stringify(eski));
    almashtir(hisobdagi);
  } else if (n.amal === "zaxira") {
    const z = oqi(ZAXIRA);
    if (z) { yoz(ZAXIRA, JSON.stringify(surat())); almashtir(z); }
  } else if (!Object.keys(surat(Object.keys(hisobdagi))).length) almashtir(hisobdagi);
  // O'yin o'zini qayta yuklasa, hisobdagi eski nusxa ustidan yozilib ketmasin
  window.name = JSON.stringify({ ...n, amal: "davom", malumot: null });
  ayt("boshlandi", { zaxira, malumot: surat() });

  const ozgardi = (k) => {
    if (k.startsWith("chillak.") || qurilmada.has(k)) return;
    if (!kalitlar.has(k)) { kalitlar.add(k); yoz(KALITLAR, JSON.stringify([...kalitlar])); }
    ayt("saqla", { malumot: surat() });
  };
  Storage.prototype.setItem = function (k, v) { setItem.call(this, k, v); if (this === ombor) ozgardi(String(k)); };
  Storage.prototype.removeItem = function (k) { removeItem.call(this, k); if (this === ombor) ozgardi(String(k)); };
})();
