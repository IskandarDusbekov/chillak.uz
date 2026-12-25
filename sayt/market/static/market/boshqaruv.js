// Google sarlavhasi va tavsifi: yozish paytida nechta belgi bo'lgani va natija qanday chiqishi
document.addEventListener("DOMContentLoaded", () => {
  const korinish = document.querySelector(".google[data-sarlavha]");
  const maydonlar = [["sarlavha", "b", 30, 65], ["tavsif", "span", 100, 165]];
  for (const [nom, teg, oz, kop] of maydonlar) {
    const m = document.querySelector(`#id_seo_${nom}, #id_qidiruv_${nom}`);
    if (!m) continue;
    const sanoq = document.createElement("span");
    sanoq.className = "sanoq";
    m.after(sanoq);
    const yangila = () => {
      const n = m.value.trim().length;
      sanoq.textContent = !n ? "Bo'sh: o'zi yasaladi" : n + " belgi" + (n < oz ? ", qisqa" : n > kop ? ", uzun, oxiri kesiladi" : ", yaxshi");
      sanoq.classList.toggle("yaxshi", n >= oz && n <= kop);
      if (korinish) korinish.querySelector(":scope > " + teg).textContent = m.value.trim() || korinish.dataset[nom];
    };
    m.addEventListener("input", yangila);
    yangila();
  }
});

// Uzun tahrirlash sahifasini bo'limlarga ajratadi. Skript ishlamasa, hammasi ketma-ket ko'rinaveradi.
document.addEventListener("DOMContentLoaded", () => {
  const forma = document.querySelector("body.change-form #content-main > form");
  if (!forma) return;
  const bolimlar = [...forma.querySelectorAll("fieldset.module.aligned, .inline-group")].filter((b) => !b.parentElement.closest(".inline-group"));
  if (bolimlar.length < 3) return;
  const nav = document.createElement("div");
  nav.className = "tablar";
  nav.setAttribute("role", "tablist");
  const tugmalar = bolimlar.map((b, i) => {
    const h = b.querySelector("h2"), t = document.createElement("button");
    const nomi = [...b.classList].find((c) => c.startsWith("b-"));
    b.id ||= nomi ? nomi.slice(2) : "bolim-" + i;
    b.setAttribute("role", "tabpanel");
    t.type = "button";
    t.textContent = h ? h.textContent.trim() : "Bo'lim " + (i + 1);
    t.setAttribute("role", "tab");
    t.setAttribute("aria-controls", b.id);
    if (b.querySelector(".errorlist")) t.classList.add("xato");
    t.onclick = () => och(i, true);
    nav.append(t);
    return t;
  });
  const och = (n, yoz) => {
    bolimlar.forEach((b, i) => { b.hidden = i !== n; tugmalar[i].setAttribute("aria-selected", i === n); tugmalar[i].tabIndex = i === n ? 0 : -1; });
    if (yoz) history.replaceState(null, "", "#" + bolimlar[n].id);
  };
  nav.onkeydown = (e) => {
    const q = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!q) return;
    const n = (tugmalar.indexOf(document.activeElement) + q + tugmalar.length) % tugmalar.length;
    och(n, true);
    tugmalar[n].focus();
  };
  bolimlar[0].before(nav);
  const hashdan = () => bolimlar.findIndex((b) => "#" + b.id === location.hash);
  const xatoli = tugmalar.findIndex((t) => t.classList.contains("xato"));
  och(xatoli >= 0 ? xatoli : Math.max(0, hashdan()));
  addEventListener("hashchange", () => { const n = hashdan(); if (n >= 0) och(n); });
  // Saqlagandan keyin ham shu bo'limga qaytsin
  forma.addEventListener("submit", () => sessionStorage.setItem("bolim", location.pathname + location.hash));
  const eski = sessionStorage.getItem("bolim");
  sessionStorage.removeItem("bolim");
  if (xatoli < 0 && !location.hash && eski?.startsWith(location.pathname + "#")) { const n = bolimlar.findIndex((b) => eski.endsWith("#" + b.id)); if (n >= 0) och(n, true); }
});
