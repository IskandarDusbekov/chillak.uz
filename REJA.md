# Chillak: ish rejasi

Sayt: chillak.uz (domen olingan)
Yangilangan: 2026-yil 25-dekabr, 2-versiya

## 1. Maqsad

Chillak o'zimiz yasagan o'yinlar sayti. Odam kiradi, bir daqiqada o'yin topadi, brauzerda o'ynaydi yoki kompyuteriga yuklab oladi. Yoqsa, davomini arzon narxda ochadi.

**Birinchi chiqish:** avval market (sayt), keyin unga 3 ta bepul brauzer o'yini, admin panel, oddiy statistika.

**Keyingi bosqichlarda:** Ariq, Temur exe, Telegram orqali kirish, to'lov.

**Hozircha rejada yo'q:** boshqa mualliflarning o'yinlari, izohlar, mobil ilova.

## 2. Asosiy qoidalar

1. Bepul o'yin va bepul exe uchun ro'yxatdan o'tish shart emas. Kirish faqat xarid, umumiy rekordlar va sevimlilar uchun.
2. O'yin tashqi saytlarga bog'lanmaydi. Shrift, kutubxona va ovozlar o'yinning o'zida turadi.
3. Pulik qism bepul exe ichiga solinmaydi, kod tasdiqlangach yuklanadi.
4. Sayt avval telefon uchun chiziladi. Kompyuterda exe tugmasi oldinga chiqadi.
5. To'lov qurilguncha saytda 5 tadan ko'p o'yin bo'lmaydi.
6. Bir vaqtda bitta bosqich. "Tayyor" sharti bajarilmasa, keyingisi boshlanmaydi.

## 3. O'yinlarning hozirgi holati

| O'yin | Kategoriya | Hozir qayerda | Saytga chiqish uchun nima kerak | Bosqich |
|---|---|---|---|---|
| Registon Minorasi | Tezkor | `oyinlar/registon-minorasi`, marketga ulangan | Haqiqiy telefonda sinov, o'yindan olingan muqova | 1 |
| Ipak yo'li | Strategiya | `oyinlar/ipak-yoli`, marketga ulangan, internetsiz ishlaydi | Haqiqiy telefonda sinov | 1 |
| Kitob ichidagi jang | Tezkor | `oyinlar/kitob-ichidagi-jang`, marketga ulangan, internetsiz ishlaydi | Haqiqiy telefonda sinov | 1 |
| Jonli orol | Dam olish | `oyinlar/jonli-orol`, marketga ulangan. Windows: `dasturlar/yasash.py`, ZIP 146 MB | Haqiqiy telefonda sinov, exe imzosi | 1 |
| Mantiq Ustaxonasi | Boshqotirma | Claude artifact | Faylni olish, shriftni ichiga solish, telefonda sinov | 1 |
| Fizika dunyosi | Tajriba | `oyinlar/fizika-dunyosi`, saytga ulangan (planck.js, MIT) | Haqiqiy telefonda sinov | 1 |
| Jonli orol 2 | Dam olish | `oyinlar/jonli-orol-2` (`jonli dunyo/qishloq` dan), saytga ulangan. Orol IndexedDB'da, hisobga ko'chmaydi | Haqiqiy telefonda sinov | 1 |
| Ariq | Tezkor | `oyinlar/ariq-qoshni`, 1.1: 5 kishigacha onlayn (`dost.js`, server tomoni `market/xona.py`) | Arzon telefonda va 5 kishi bilan sinov. Sifat sozlamasi kodda bor (Avto, Chiroyli, O'rtacha, Yengil) | 2 |
| Amir Temur yurishlari | Strategiya | `jonli dunyo/temur` | O'rnatuvchi, bepul va pulik qismga ajratish, shriftni ichiga solish | 3, 5 |

**Hal qilinmagan:** Parchalangan sir marketda "Tez orada" bo'lib turibdi. U hozircha tayyor o'yin emas, do'st chaqirish aksiyasining namunasi: umumiy mozaika uchun server kerak, natijalari hozir sun'iy.

**Zaxira:** Havoda ushla. Ularga 6-bosqichgacha tegmaymiz.

**Shoshilinch:** `jonli dunyo` papkasida git yo'q. Disk buzilsa, Ariq va Temur kodi yo'qolishi mumkin. Birinchi ish shu.

### Har bir o'yin bajaradigan shart
- Internet uzilganda ham ishlaydi, konsolda xato yo'q.
- Kichik telefon ekraniga sig'adi, barmoq bilan boshqariladi. Faqat kompyuterga mo'ljallangan bo'lsa, sahifada ochiq yoziladi.
- Boshlandi, tugadi va natija xabarlarini saytga bir xil usulda yuboradi (umumiy `chillak.js`).
- Saqlash kalitlari o'yin nomi bilan boshlanadi, chunki hamma o'yin bitta subdomenda turadi.
- Sahifa yashirilsa, ovoz va o'yin to'xtaydi.
- Kutubxona, ovoz va shriftlarning litsenziyasi yozib qo'yilgan.
- Yosh belgisi bor. Temurda jang va qon izlari bor, shuning uchun bu shart.

## 4. Kategoriyalar

Tezkor, Boshqotirma, Strategiya, Dam olish, Tajriba. Filtrlar: Brauzerda, Windows uchun, Bepul, Yangi.

- Ko'rinadigan o'yini yo'q kategoriya chiqmaydi.
- "Tez orada" holatidagi o'yin ham ko'rinadi, lekin o'ynash tugmasi bo'lmaydi. Qoralama ko'rinmaydi.
- Qidiruv va filtrlar birinchi versiyadan bor. Qidiruv tutuq belgisi qanday yozilganiga qaramaydi.

## 5. Sahifalar

| Sahifa | Nima bor | Bosqich |
|---|---|---|
| Bosh sahifa `/` | Bitta katta tavsiya o'yini va "O'ynash", kategoriyalar, "Yangi", "Eng ko'p o'ynalgan", "Brauzerda" va "Kompyuter uchun" qatorlari | 1 |
| O'yin `/o/<slug>` | 3-5 skrinshot, tavsif, boshqaruv, yosh belgisi, asosiy tugma, o'xshash o'yinlar | 1 |
| O'yin oynasi `/o/<slug>/oyna` | To'liq ekran, orqaga, "Rekordimni yeng" havolasi | 1 |
| Yordam `/yordam` | Aloqa, maxfiylik, foydalanish shartlari | 1 |
| Kategoriya `/k/<slug>` | Kartochkalar | 2 |
| Exe bo'limi (o'yin sahifasida) | Versiya, sana, hajm, tizim talabi, SHA-256, o'rnatish yo'riqnomasi, Windows ogohlantirishi | 3 |
| Kabinet `/men` | Rekordlar, sevimlilar, chiqish, hisobni o'chirish | 4 |
| Kabinet: xaridlar | Xaridlar, kodning oxirgi 4 belgisi, qurilmalar | 5 |

- "Rekordimni yeng" kirishsiz ishlaydi: natija havolaning o'zida bo'ladi. Uni soxtalashtirish mumkin, shuning uchun faqat o'yin-kulgi uchun.
- Har bir o'yin sahifasida Telegram uchun rasm va tavsif bo'ladi, chunki havolalar asosan o'sha yerda tarqaladi.
- Sayt tili: o'zbekcha, lotin yozuvi.

## 6. Ko'rinish

- **Kim uchun:** 10-35 yosh. Sayt "siz" deb gapiradi.
- **Uslub:** qora doska va bo'r, zamonaviy gaming market. Bolalar sayti ko'rinishida emas.
- **Ranglar:** fon #171819, #222426, #2C2F32; matn #F4F0E8, #A6A6A6; sariq #FFD329, moviy #4BA8F5, yashil #43C66B, qizil #F05B55.
- **Shrift:** sarlavhada Nunito, matnda Inter, faqat logotipda Permanent Marker.
- **Kartochka:** ustiga borganda sariq bo'r chizig'i chiqadi. Bepul, bepul qismi bor, pullik, brauzer va Windows belgilari ajralib turadi.
- **Setka:** kompyuterda 4, planshetda 3, telefonda 2 ustun. Telefonda pastki menyu bor.
- **Rasm:** hozirgi rasmlar maketdan olingan vaqtinchalik rasmlar va o'yin sahifasida shunday deb yozilgan. Admin paneldan muqova yuklansa, o'zi almashadi.
- "Eng ko'p o'ynalgan" qatori haqiqiy ochilishlar soniga qarab chiqadi, hali ma'lumot bo'lmasa ko'rinmaydi.

## 7. Telegram orqali kirish

**Holati:** ishlaydi, haqiqiy bot bilan sinalgan (raqamni yozish usuli hali faqat testlarda). Serverda token `/srv/chillak/.env` ga yoziladi. Token bo'lmasa, kabinetda "Tez orada" turadi. O'yinchi hisoblari admin hisoblaridan butunlay alohida.

1. Odam "Telegram orqali kirish"ni bosadi, ekranda 3 xonali raqam chiqadi.
2. Havola botni ochadi, odam "Start" bosadi.
3. Bot qurilma turini aytadi, ogohlantiradi va raqamni **yozib yuborishni** so'raydi. Raqamning o'zini aytmaydi. "Bu men emas" tugmasi bor.
4. To'g'ri raqam yozilsa, sayt ochiladi. Hisob bo'lmasa, yaratiladi.
5. Kirgandan keyin botda va kabinetda "Hamma qurilmalardan chiqarish" tugmasi turadi.

**Texnik talablar**
- Token tasodifiy, bir martalik, 5 daqiqa yashaydi, bazada xeshi turadi.
- Token kirishni boshlagan brauzerga bog'lanadi.
- Urinish bitta: noto'g'ri raqam yoki "Bu men emas" tokenni darrov bekor qiladi.
- Telefon raqami so'ralmaydi. Telegram ID, ism va username saqlanadi.
- Mini App'da `initData` imzosi va muddati serverda tekshiriladi.

**Cheklovi:** raqam birovning havolasi bilan aldanishni kamaytiradi, lekin butunlay yo'qotmaydi. Aldovchi raqamni ham aytib yuborishi mumkin. Shu sabab ogohlantirish matni va "Bu men emas" tugmasi shart.

## 8. Exe (3-bosqich)

- **Vosita: Electron.** Temur unda allaqachon yig'ilgan, Tauri sinovi kerak emas.
- Hozirgi tayyor papka ochilgan holda 360 MB. O'rnatuvchining siqilgan hajmi hali o'lchanmagan. Keraksiz til fayllarini olib tashlab kichraytiramiz.
- Hozir faqat papka bor, o'rnatuvchi yo'q. Uni yasaymiz.
- Brauzer o'yinidan dastur yasash tayyor: `dasturlar/yasash.py` (Jonli orol shunda yig'ilgan).
- **Bepul qism:** Xorazm, Mo'g'uliston va Hirot. Uchalasi o'yin boshidan ochiq.
- **Pulik qism:** qolgan 10 ta yurish. Bepul qismdagi yutuqlar saqlanib qoladi.
- Bepul qism chala emas, o'z yakuni bor kichik o'yin bo'lishi kerak.
- Sahifada bitta jangning brauzer namunasi turadi. Odam yuklashdan oldin ko'radi.
- Imzosiz exe'da Windows ogohlantirish chiqaradi. Boshida ochiq yo'riqnoma bilan chiqamiz. Sertifikat ham ogohlantirishni darrov yo'qotmasligi mumkin, olishdan oldin tekshiramiz.
- Yangi versiya chiqsa, dastur xabar beradi, o'zi yuklamaydi.

## 9. To'lov va kod (5-bosqich)

### Kartaga o'tkazma
1. "Davomini ochish" bosiladi, bot buyurtma raqami, summa va karta raqamini beradi.
2. Odam to'laydi va chekni botga yuboradi.
3. Admin pul tushganini **bank ilovasida** ko'radi va "Tasdiqlash"ni bosadi. Skrinshot dalil emas.
4. Bot kod beradi, masalan `CHLK-7QF4-M2XK-9TBR`.

Buyurtma holatlari: yangi, chek yuborildi, tasdiqlandi, rad etildi, muddati o'tdi, pul qaytarildi. Odamga javob muddati oldindan aytiladi.

### Kod qoidalari
- Exe kod va qurilma belgisini yuboradi, server imzolangan litsenziya qaytaradi, pulik qism yuklanadi. Keyin o'yin internetsiz ochiladi.
- Bitta kod bitta qurilma uchun, yiliga 2 marta ko'chirish mumkin.
- **Bazada faqat kod xeshi turadi.** Shuning uchun kabinet to'liq kodni emas, oxirgi 4 belgisini ko'rsatadi. Kod yo'qolsa, yangisi beriladi va eskisi bekor bo'ladi.
- Yopiq kalit faqat serverda, exe ichida faqat ochiq kalit.
- Internetsiz ishlagani uchun ko'chirilgan litsenziya eski kompyuterda ham ochilaverishi mumkin. Buni qabul qilamiz: maqsad oddiy tarqatishni to'xtatish, mutlaq himoya emas.

### Taklif: koddan ko'ra hisobga bog'lash (qaror kutilmoqda)
Telegram orqali kirish tayyor, shuning uchun xarid hisobga yoziladi: exe ichida "Kirish" bosiladi, server xaridni ko'radi, imzolangan litsenziya beradi va pulik qism yuklanadi. Bitta hisobda 2 ta kompyuter. Kod yo'qolmaydi va birovga sotilmaydi. Hisobsiz sotib olish kerak bo'lib qolsagina yuqoridagi kod usuli qoladi.

### Narx (taxmin, sinab ko'riladi)
Bitta o'yin 5 000 - 15 000 so'm. To'plam (30 000 - 40 000 so'm) kamida 3 ta pulik o'yin bo'lganda chiqadi.

### Sotuvdan oldin aniqlash shart
- Karta orqali savdoning soliq va ro'yxatdan o'tish tartibi: buxgalter yoki soliq idorasi.
- Click shartnomasi uchun qanday maqom kerak (YaTT yoki MCHJ).
- Foydalanuvchi ma'lumotlarini O'zbekistondagi serverda saqlash talabi: yurist.
- Mini App'da raqamli mahsulot sotish bo'yicha Telegram Stars qoidasi.

## 10. Texnik tuzilma

| Qism | Tanlov |
|---|---|
| Server va admin panel | Python, Django |
| Baza | PostgreSQL |
| Bot | Sayt ichida (`market/bot.py`), qo'shimcha kutubxonasiz, bitta bazada |
| Sahifalar | Django shablonlari va oz JavaScript |
| O'yinlar | Statik fayllar, `oyin.chillak.uz` |
| Veb-server | Nginx, HTTPS |
| Exe fayllari | Boshida server diski, keyin obyekt saqlash |

**O'yin qo'shish:** admin panelda o'yin ZIP bilan yuklanadi (ichida `index.html`, 50 MB gacha) va "Tayyor" qilinadi. Fayllar `oyinlar/<slug>/` ga tushadi, oldingi nusxa `sayt/eski_oyinlar/` da saqlanadi. Havola yozish shart emas. Serverda Nginx shu papkani `oyin.chillak.uz` dan beradi.

**Subdomen shartlari:** kirish kukisi faqat `chillak.uz` uchun beriladi, `.chillak.uz` uchun emas. O'yin saytga faqat `postMessage` orqali xabar yuboradi, sayt esa yuboruvchi manzilini tekshiradi.

### Repo tartibi
```
sayt/      Django loyihasi
oyinlar/   har bir o'yin o'z papkasida
server/    o'rnatish, zaxira va ko'chirish
exe/       Electron qobig'i va o'rnatuvchi (3-bosqich)
```
Pulik qism kodi ochiq repoga tushmasligi kerak. Yuklashdan oldin GitHub repo yopiq ekanini tekshiramiz.

### Jadvallar

| Bosqich | Jadvallar |
|---|---|
| 1 | Category, Game, Screenshot, Event |
| 3 | Release |
| 4 | User, LoginToken, Score, Favorite |
| 5 | Order (narx buyurtma paytidagidek saqlanadi), License, Device, AdminLog |

### API

| Bosqich | Manzil |
|---|---|
| 1 | `POST /api/event` |
| 3 | `GET /api/release/latest?game=...` |
| 4 | `POST /api/login/start`, `GET /api/login/status`, `POST /api/score` |
| 5 | `POST /api/license/activate`, `POST /api/license/move` |

## 11. Xavfsizlik

**1-bosqichdan**
- [x] Maxfiy kalitlar `.env` faylida, GitHub'ga chiqmaydi.
- [ ] Admin panel: kuchli parol, ikki bosqichli kirish, manzili `/admin` emas.
- [x] Kirish va admin parolida urinishlar soni cheklangan. Serverda Nginx `X-Real-IP` sarlavhasini o'zi qo'yishi shart.
- [x] Boshqa manzillarda so'rovlarni Nginx cheklaydi.
- [ ] Baza har kuni **boshqa joyga** zaxiralanadi (hozir serverning o'zida, kompyuterga qo'lda olinadi), tiklash bir marta sinab ko'riladi.
- [ ] Server xatolari admin Telegram'iga keladi.

**4-5-bosqichda**
- [ ] "Tasdiqlash" faqat admin Telegram ID'si uchun, serverda tekshiriladi.
- [ ] Narx doim bazadan olinadi.
- [ ] Bitta buyurtma ikki marta tasdiqlansa ham bitta kod chiqadi.
- [ ] Chek faqat rasm yoki PDF, hajmi cheklangan, ochiq havolada turmaydi.
- [ ] Pulik fayl havolasi imzolangan va qisqa muddatli.
- [ ] Har bir tasdiq va bekor qilish jurnalga yoziladi.
- [ ] Rekordga pul yoki sovrin bog'lanmaydi.

## 12. O'lchov

Kirishsiz odam tasodifiy tashrif belgisi bilan sanaladi, shaxsiy ma'lumot olinmaydi. Brauzer tozalansa yoki qurilma almashsa, odam yangi bo'lib ko'rinadi, demak raqamlar taxminiy.

| Ko'rsatkich | Savol |
|---|---|
| Sahifani ochib, o'yinni boshlaganlar | Rasm va nom ishlaydimi |
| O'rtacha o'ynash vaqti | O'yin qiziqmi |
| Ertasiga qaytganlar ulushi | Eng muhimi: qaytib kelishadimi |
| "Rekordimni yeng"dan kelganlar | O'yin o'zi tarqalyaptimi |
| Exe yuklaganlar, bepul qismni tugatganlar | Pulik davomga xaridor bormi |
| Buyurtma va tasdiqlangan to'lov | Narx to'g'rimi |

**Qaror qoidasi (taxmin):** o'yinni kamida 100 xil odam boshlagach qaraymiz.
- Ertasiga 15% dan ko'pi qaytsa: kuchaytiramiz.
- 5-15%: bitta aniq o'zgarish qilib, qayta o'lchaymiz.
- 5% dan kam: vaqt sarflamaymiz.

## 13. Bosqichlar

### 0. Tayyorgarlik
**Claude:**
- [ ] O'yin kodlarini repoga yig'ish va zaxiralash
- [ ] 3 ta o'yinni artifactdan olish, shriftlarni ichiga solish
- [x] Repo tartibini va Django loyihasini boshlash

**Siz:**
- [x] chillak.uz domenini olish
- [ ] GitHub repo yopiqligini tekshirish
- [ ] Serverni tanlash
- [ ] Telegram kanal ochish (bot 4-bosqichda kerak)

**Tayyor:** 5 ta o'yin kodi repoda, 1-bosqichdagi 3 tasi internetsiz ochiladi.

### 1. Market, keyin 3 ta bepul o'yin
- [x] Bosh sahifa, bo'lim sahifasi, o'yin sahifasi, yordam
- [x] Admin panel: o'yinni ZIP bilan yuklash, rasmlar, holat, statistika, foydalanuvchilar
- [x] Qidiruv, filtr, sevimlilar, o'yin oynasi
- [x] Registon Minorasini ulash
- [x] Fizika dunyosini ulash
- [ ] Mantiq Ustaxonasini ulash, haqiqiy skrinshotlar
- [ ] Umumiy `chillak.js` va "Rekordimni yeng" (hozir rekord faqat o'yinning o'zida saqlanadi)
- [x] Panel qayta tuzildi: o'yin kartalari va bir bosishli holat, bosh sahifa qatorlari va banneri, e'lon, matnli sahifalar, sozlamalar. Token, parol, domen va o'yin kodi ataylab panelda emas
- [ ] Maxfiylik va foydalanish shartlari: qoralamasi panelda (Matnli sahifalar), yurist ko'rgach ochiladi
- [x] Statistika: kirganlar, boshlaganlar, o'ynash vaqti, ertasiga qaytganlar
- [x] Panel: yon menyu, o'yinlar va o'yinchilar reytingi, hozir o'ynayotganlar, faollik va kirishlar tarixi, har bir odam va o'yin bo'yicha sahifa
- [x] Versiyalar: yangilanish o'sha kartada chiqadi (1.0.1 xato, 1.1 yangi narsa, 2.0 katta yangilanish), alohida o'yin bo'lsagina "2-qism" kartasi ochiladi
- [x] Natija hisobda saqlanadi: o'yinga `chillak.js` ulanadi (ZIP yuklanganda o'zi qo'shiladi), Ariq ulangan. O'yin `localStorage.setItem` ishlatishi shart
- [x] SEO: har bir sahifaga alohida Google sarlavhasi, tavsifi va ulashish rasmi, sitemap.xml, robots.txt, paneldagi SEO sahifasi (`market/seo.py`)
- [ ] Google Search Console va Yandex Webmaster: tasdiq kodini panelga qo'yish, sitemap yuborish
- [x] Ipak yo'li va Kitob ichidagi jang ulandi, natijasi hisobda saqlanadi
- [ ] Registon Minorasini ham hisobda saqlashga ulash
- [x] Serverga bitta buyruq bilan chiqarish (`chiqar.py`), HTTPS domen tarqalgach o'zi yoqiladi; zaxira va ko'chirish skriptlari (`server/`), haqiqiy Linux'da hali sinalmagan
- [x] Nginx `oyin.chillak.uz` da `Content-Security-Policy: frame-ancestors https://chillak.uz` beradi, begona sayt o'yinni o'z ichida ocholmasin
- [x] Nginx o'yin fayllariga `Cache-Control: no-cache` beradi, aks holda yangi versiyada eski fayllar aralashib qoladi
- [ ] Maxfiylik matnida saytda nima yozib borilishi aytiladi: tasodifiy brauzer belgisi, qurilma turi, ochilgan o'yinlar, o'ynash vaqti va hisobdagi o'yin natijasi
- [ ] Serverga chiqarish, HTTPS, zaxira

**Tayyor:** telefonda birinchi marta kirgan 5 kishi yordamisiz 1 daqiqada o'yin boshlaydi.

### 2. Ariq brauzerda
- [ ] Sifat tugmasi, internetsiz saqlash
- [ ] 3-4 xil telefonda sinov

**Tayyor:** arzon Android'da "Yengil" sifatda 10 daqiqa qotmasdan o'ynaladi.
**Keyin to'xtab raqamlarga qaraymiz:** odamlar qaytyaptimi?

### 3. Temur exe, bepul qism
- [ ] 3 ta yurish, o'z yakuni bilan
- [ ] O'rnatuvchi, yo'riqnoma, brauzerdagi namuna

**Tayyor:** toza Windows kompyuterda internetsiz o'rnatilib ishlaydi.
**To'lovga o'tish sharti:** bepul qismni tugatganlar bor va ular davomini so'rayapti.

### 4. Telegram orqali kirish
- [x] Bot, kirish va kabinet kodi, sevimlilar hisobda
- [x] Haqiqiy bot bilan sinov (@ChillakPlayBot, kompyuterda)
- [ ] Umumiy rekordlar

**Tayyor:** telefonda ham, kompyuterda ham 5 kishi yordamisiz kira oladi.

### 5. Kod va to'lov
- [ ] 9-bo'limdagi soliq va huquqiy savollarga javob olingan
- [ ] Buyurtma, chek, tasdiq, kod
- [ ] Faollashtirish, ko'chirish, bekor qilish, pulni qaytarish
- [ ] Temurning pulik davomi

**Tayyor:** bitta kod ikkinchi kompyuterda faollashmaydi va 5 ta tanish xaridni muammosiz tugatadi.

### 6. O'sish
- [ ] Har 1-2 haftada bitta kichik o'yin
- [ ] Kuniga 10 tacha sotuv bo'lsa, Click
- [ ] Telegram Mini App
- [ ] Do'stlar rejimi, faqat eng ko'p o'ynalgan bitta o'yinga

## 14. Xavflar

| Xavf | Nima qilamiz |
|---|---|
| O'yin kodi yo'qoladi | 0-bosqichda git va zaxira |
| Hamma o'yinni birdan jilolash | Bir vaqtda bitta o'yin |
| Hech kim kirmaydi | Telegram kanal va "Rekordimni yeng", kirishsiz o'ynash |
| Hech kim qaytmaydi | 2-bosqichdan keyin to'xtab raqamlarga qaraymiz |
| 3D o'yin arzon telefonda qotadi | Sifat tugmasi, oldindan sinov |
| Exe'ga ishonishmaydi | Brauzerdagi namuna, ochiq yo'riqnoma, keyin imzo |
| Qo'lda tasdiqlash charchatadi | Click |

## 15. Qarorlar

| Savol | Taklif | Qachongacha |
|---|---|---|
| Telegram kirishi 1-bosqichdan 4-ga ko'chsinmi? | Ha, birinchi chiqishga kerak emas | 1-bosqichdan oldin |
| Server qayerda? | Hozircha bor server (4 yadro, 4 GB), bir necha oydan keyin alohidasiga | Saytni chiqarishdan oldin |
| Logotip uslubi? | Bo'r bilan yozilgan "Chillak" so'zi | 1-bosqichda |
| Pulik qism kodga yoki hisobga bog'lansinmi? | Hisobga, 2 ta kompyuter | 5-bosqichdan oldin |
| Birinchi pulik o'yin Temurmi? | Ha, eng katta va bo'linishi tayyor o'yin | 3-bosqichdan oldin |
