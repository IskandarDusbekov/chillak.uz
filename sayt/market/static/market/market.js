{
  // Sevimlilar: kirmagan odamda shu brauzerda, kirganda hisobida saqlanadi
  const KALIT = "chillak.sevimlilar";
  const royxat = document.getElementById("hisob-sevimli");
  let hisobda = royxat && JSON.parse(royxat.textContent);
  const yubor = (manzil, malumot) => {
    const f = new FormData();
    f.set("csrfmiddlewaretoken", document.querySelector("[name=csrfmiddlewaretoken]").value);
    for (const k in malumot) f.set(k, malumot[k]);
    return fetch(manzil, { method: "POST", body: f }).then((r) => { if (!r.ok) throw r.status; });
  };
  const brauzerda = () => { try { const s = JSON.parse(localStorage.getItem(KALIT)); return Array.isArray(s) ? s : []; } catch { return []; } };
  const oqi = () => hisobda || brauzerda();
  const korsat = () => {
    const s = oqi();
    document.querySelectorAll("[data-sevimli]").forEach((b) => {
      const bor = s.includes(b.dataset.sevimli);
      b.setAttribute("aria-pressed", bor);
      const yozuv = b.querySelector("span");
      if (yozuv) yozuv.textContent = bor ? "Sevimlilarda" : "Sevimlilarga";
    });
    const joy = document.getElementById("sevimlilar");
    if (joy) {
      let soni = 0;
      for (const k of joy.children) { k.hidden = !s.includes(k.dataset.slug); if (!k.hidden) soni++; }
      joy.hidden = !soni;
      document.getElementById("sevimli-yoq").hidden = soni > 0;
    }
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sevimli]");
    if (b) {
      const s = oqi(), n = b.dataset.sevimli, bor = !s.includes(n);
      const yangi = bor ? [...s, n] : s.filter((x) => x !== n);
      if (hisobda) {
        hisobda = yangi;
        // Saqlanmasa, yulduzcha eski holiga qaytadi
        yubor("/men/sevimli/", { slug: n, bor: bor ? 1 : 0 }).catch(() => {
          hisobda = bor ? hisobda.filter((x) => x !== n) : [...hisobda, n];
          korsat();
        });
      } else try { localStorage.setItem(KALIT, JSON.stringify(yangi)); } catch {}
      korsat();
    }
    const m = document.querySelector(".menyu[open]");
    if (m && !m.contains(e.target)) m.open = false;
  });
  addEventListener("pageshow", (e) => { if (e.persisted && hisobda) location.reload(); korsat(); });
  addEventListener("storage", korsat);

  // Banner: barmoq bilan ham, tugma bilan ham suriladi
  const lenta = document.querySelector(".slaydlar");
  if (lenta) {
    const soni = lenta.children.length, nuqta = document.querySelector(".nuqtalar");
    const joriy = () => Math.round(lenta.scrollLeft / lenta.clientWidth);
    const sokin = matchMedia("(prefers-reduced-motion: reduce)");
    const sur = (n) => lenta.scrollTo({ left: ((joriy() + n + soni) % soni) * lenta.clientWidth, behavior: sokin.matches ? "auto" : "smooth" });
    const belgila = () => [...nuqta.children].forEach((d, i) => d.classList.toggle("faol", i === joriy()));
    nuqta.append(...Array.from({ length: soni }, () => document.createElement("i")));
    document.querySelector(".oldingi").onclick = () => sur(-1);
    document.querySelector(".keyingi").onclick = () => sur(1);
    lenta.addEventListener("scroll", belgila, { passive: true });
    belgila();
    if (soni < 2) document.querySelectorAll(".surgich,.nuqtalar").forEach((x) => (x.hidden = true));
  }

  // O'yin oynasi: to'liq ekran (iPhone brauzerida bu imkon yo'q)
  // Klaviatura darrov o'yinga ishlashi uchun
  const maydon = document.getElementById("maydon");
  const EKRAN = "chillak.ekran";
  const oddiyEkran = () => { try { return localStorage.getItem(EKRAN) === "oddiy"; } catch { return false; } };
  // Butun sahifa kattalashadi, iframe'ning o'zi emas: saqlash haqidagi xabar ham ko'rinib turadi
  const toliqEkran = () => {
    try { localStorage.removeItem(EKRAN); } catch {}
    return document.documentElement.requestFullscreen({ navigationUI: "hide" }).then(() => maydon.focus()).catch(() => {});
  };
  if (maydon) {
    // O'yin tayyor bo'lguncha qotib turadi, shu paytda ustida yuklanish ekrani ko'rinadi.
    // "load" o'yinning hamma kodi ishga tushgandan keyin keladi.
    const parda = document.getElementById("yuklanish");
    const tanlov = document.getElementById("ekran-tanlov"), [katta, shu] = tanlov.children;
    const och = () => {
      parda.classList.add("ketdi");
      setTimeout(() => parda.remove(), 500);
      maydon.focus();
    };
    // Brauzer to'liq ekranni faqat odam bosganda ochadi, shuning uchun o'yin oldidan tugma chiqadi
    katta.onclick = () => { toliqEkran(); och(); };
    shu.onclick = () => { try { localStorage.setItem(EKRAN, "oddiy"); } catch {} och(); };
    const sekin = setTimeout(() => {
      document.getElementById("yuklanish-soz").textContent = "Internet sekin ko‘rinadi, yana biroz kuting";
      document.getElementById("yuklanish-qayta").hidden = false;
    }, 20000);
    maydon.addEventListener("load", () => {
      clearTimeout(sekin);
      maydon.focus();
      // Birinchi kadr chizilib olishi uchun yana bir lahza
      setTimeout(() => {
        if (!document.fullscreenEnabled || document.fullscreenElement || oddiyEkran()) return och();
        parda.classList.add("tayyor");
        document.getElementById("yuklanish-qayta").hidden = true;
        document.getElementById("yuklanish-soz").textContent = "O‘yin tayyor";
        tanlov.hidden = false;
        katta.focus();
      }, 400);
    }, { once: true });
    // Avval yuklanish ekrani chizilsin, o'yin keyin boshlansin
    // Do'sti yuborgan havola: /o/<o'yin>/oyna/?xona=KOD
    const xona = /^[A-Za-z0-9]{5}$/.exec(new URLSearchParams(location.search).get("xona") || "");
    setTimeout(() => { maydon.src = maydon.dataset.src + (xona ? "#xona=" + xona[0] : ""); }, 60);
  }
  const toliq = document.getElementById("toliq");
  if (toliq) {
    if (!document.fullscreenEnabled) toliq.hidden = true;
    toliq.onclick = toliqEkran;
  }

  // Necha soniya o'ynaldi: faqat sahifa ko'rinib turgan vaqt sanaladi
  const vaqt = document.getElementById("vaqt");
  if (vaqt) {
    let jami = 0, boshi = document.hidden ? 0 : performance.now();
    const yoz = () => {
      if (!boshi) return;
      const hozir = performance.now();
      jami += hozir - boshi;
      boshi = hozir;
      const f = new FormData(vaqt);
      f.set("soniya", Math.round(jami / 1000));
      navigator.sendBeacon(vaqt.action, f);
    };
    const toxta = () => { yoz(); boshi = 0; };
    // Telefon sahifani birdan yopsa ham, ko'pi bilan 30 soniya yo'qoladi
    setInterval(yoz, 30000);
    document.addEventListener("visibilitychange", () => { if (document.hidden) toxta(); else boshi = performance.now(); });
    addEventListener("pagehide", toxta);
  }

  // Telegram orqali kirish: bot tasdiqlashini kutadi
  const kirish = document.getElementById("kirish");
  if (kirish) {
    const xato = { rad: "Kirish bekor qilindi.", eskirdi: "Vaqt tugadi." };
    const sora = async () => {
      let holat = "";
      try { holat = (await (await fetch(kirish.dataset.holat)).json()).holat; } catch {}
      if (holat === "tasdiqlandi") {
        const f = document.getElementById("kirish-tugat");
        f.sevimlilar.value = JSON.stringify(brauzerda());
        f.submit();
      } else if (holat === "ishlatildi") location.href = "/men/";
      else if (xato[holat]) {
        document.getElementById("kirish-kut").hidden = true;
        document.getElementById("kirish-qayta").hidden = false;
        const x = document.getElementById("kirish-xato");
        x.firstElementChild.textContent = xato[holat];
        x.hidden = false;
      } else setTimeout(sora, 2000);
    };
    sora();
  }
}

// ZIP yuklanganda uni qanday ochish darrov ko'rinsin
document.querySelector("[data-zip]")?.addEventListener("click", () => {
  document.getElementById("yuklash-yoli").open = true;
});
