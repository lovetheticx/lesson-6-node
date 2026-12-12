# 📚 Mavzu: Node.js `http` Moduli — `req.url` va `req.method` (Routing)

> 💡 **Muhim eslatma:**
>
> 1. Loyihada ES Modules (`"type": "module"`) rejimini yoqing va serverni `nodemon` orqali ishga tushiring (`npm run dev`). `data/visits.json` o'zgarganda server bekorchi qayta ishga tushmasligi uchun `dev` skriptida `data` papkasini kuzatuvdan chiqaring (`nodemon --ignore data/ server.js`).
> 2. Server portini `.env` faylidan oling; agar `PORT` ko'rsatilmagan yoki bo'sh bo'lsa, avtomatik **`3000`** portda ishga tushsin.
> 3. Barcha javoblar (brauzerning `/favicon.ico` so'rovidan tashqari) **JSON** formatida va **UTF-8** kodirovkada qaytarilsin.
> 4. `GET` yo'nalishlarini brauzerda, `POST`, `DELETE` va ruxsat etilmagan metodlarni esa **Thunder Client**, **Postman** yoki **`curl`** orqali tekshiring.

---

### 🧠 Qizdirib olish uchun (Tezkor savollar)

1. Mijoz `http://localhost:4000/games/free` manziliga `POST` so'rov yuborganda `req.url` va `req.method` qanday qiymat oladi? 🔍
   - A) `req.url` → `"/games/free"`, `req.method` → `"POST"`
   - B) `req.url` → `"http://localhost:4000"`, `req.method` → `"GET"`
   - C) `req.url` → `"4000"`, `req.method` → `"FREE"`

2. Serverda `/games` yo'nalishi mavjud, lekin unga faqat `GET` so'rov ruxsat etilgan. Agar mijoz `DELETE /games` yuborsa, qaysi status kodi mantiqan eng to'g'ri bo'ladi? 🚦
   - A) `200 OK`
   - B) `405 Method Not Allowed`
   - C) `500 Internal Server Error`

---

### 💻 Amaliy topshiriq

**🎯 1-Topshiriq: GameZone Mini API Serveri 🎮⚡**

- **Vazifa:** Node.js `http` moduli hamda `path` va `fs` modullari yordamida **`GameZone`** o'yin klubi uchun ko'p yo'nalishli Mini JSON API server (`server.js`) yarating. Server kelayotgan so'rovning `req.url` va `req.method` qiymatlariga qarab quyidagi talablarni bajarishi shart:

  1. **Yo'nalishlar (Routes) va Metodlar:**

     | Metod | URL | Status | Vazifasi |
     | :--- | :--- | :---: | :--- |
     | `GET` | `/` | `200` | API nomi va holati haqida qisqa JSON javob qaytaradi |
     | `GET` | `/games` | `200` | `data/games.json` faylidagi barcha o'yinlar va ularning sonini qaytaradi |
     | `GET` | `/games/free` | `200` | Faqat bepul (`isFree: true`) o'yinlar ro'yxati va sonini qaytaradi |
     | `GET` | `/games/stats` | `200` | O'yinlar bo'yicha umumiy statistika (jami, bepul, pullik, o'rtacha reyting, eng yuqori reytingli o'yin) qaytaradi |
     | `GET` | `/visits` | `200` | `data/visits.json` faylidagi joriy tashriflar sonini qaytaradi (fayl hali yo'q bo'lsa `0`) |
     | `POST` | `/visits` | `201` | Request body talab qilmaydi — tashriflar sonini `1` taga oshirib `data/visits.json` ga saqlaydi va yangi qiymatni qaytaradi |
     | `DELETE` | `/visits` | `200` | Tashriflar hisoblagichini `0` ga tushirib `data/visits.json` ga saqlaydi va xabar qaytaradi |

  2. **Chekka holatlar va Xavfsizlik (Edge Cases):**
     - **Noto'g'ri metod (`405`):** Yuqoridagi mavjud URL'larga ruxsat etilmagan metod kelsa (masalan, `POST /games`, `DELETE /`, `PUT /visits`), **`405`** status kodi bilan `"Bu yo'nalish uchun <METHOD> metodi ruxsat etilmagan!"` ko'rinishida JSON xato qaytarsin.
     - **Noma'lum URL (`404`):** Mavjud bo'lmagan har qanday manzil (masalan, `GET /movies`) uchun **`404`** status kodi bilan JSON xato qaytarsin.
     - **Oxirgi slash (`/`) normalizatsiyasi:** `/games/` bilan `/games`, `/visits/` bilan `/visits` bir xil ishlasin (lekin bosh sahifa `/` buzilib qolmasin).
     - **So'rovlar jurnali (`logs.txt`):** Har bir so'rov loyiha ildizidagi `logs.txt` fayliga `METHOD URL - STATUS` formatida (normalizatsiya qilingan URL bilan) yangi qatordan qo'shib borilsin (eski loglar o'chib ketmasin).
     - **`/favicon.ico` himoyasi:** Brauzer avtomatik yuboradigan `/favicon.ico` so'roviga bo'sh **`204`** javob qaytarilsin va u `logs.txt` ga yozilmasin.
     - **Fayl topilmasa server qulamasin:** Agar `data/games.json` fayli mavjud bo'lmasa, `/games`, `/games/free` va `/games/stats` yo'nalishlari serverni to'xtatmasdan **`500`** status kodi bilan JSON xato qaytarsin.

- **Boshlang'ich ma'lumotlar (Starter):**

  `.env` fayli:
  ```env
  PORT=4000
  ```

  `data/games.json` fayli:
  ```json
  [
    { "id": 1, "title": "CS2", "genre": "Shooter", "rating": 9.2, "isFree": true },
    { "id": 2, "title": "Valorant", "genre": "Shooter", "rating": 8.8, "isFree": true },
    { "id": 3, "title": "Elden Ring", "genre": "RPG", "rating": 9.6, "isFree": false },
    { "id": 4, "title": "Minecraft", "genre": "Sandbox", "rating": 9.4, "isFree": false },
    { "id": 5, "title": "Dota 2", "genre": "MOBA", "rating": 8.5, "isFree": true }
  ]
  ```

- **Kutilayotgan natija:**
  - **`GET /`** (status `200`):
    ```json
    { "service": "GameZone API", "status": "running" }
    ```
  - **`GET /games`** va **`GET /games/`** (status `200`):
    ```json
    { "count": 5, "games": [ "...5 ta o'yin..." ] }
    ```
  - **`GET /games/free`** (status `200`):
    ```json
    { "count": 3, "games": [ "...CS2, Valorant, Dota 2..." ] }
    ```
  - **`GET /games/stats`** (status `200`):
    ```json
    {
      "totalGames": 5,
      "freeGames": 3,
      "paidGames": 2,
      "averageRating": 9.1,
      "topGame": "Elden Ring"
    }
    ```
  - **`GET /visits`** (dastlab `data/visits.json` yo'q bo'lsa, status `200`):
    ```json
    { "totalVisits": 0 }
    ```
  - **`POST /visits`** (1-marta yuborilganda, status `201`):
    ```json
    { "message": "Tashrif qayd etildi!", "totalVisits": 1 }
    ```
  - **`DELETE /visits`** (status `200`):
    ```json
    { "message": "Tashriflar tozalandi!", "totalVisits": 0 }
    ```
  - **`POST /games`** (mavjud URL, noto'g'ri metod — status `405`):
    ```json
    { "error": "Bu yo'nalish uchun POST metodi ruxsat etilmagan!" }
    ```
  - **`GET /movies`** (noma'lum URL — status `404`):
    ```json
    { "error": "Sahifa yoki yo'nalish topilmadi!" }
    ```
  - **`GET /games`** (`data/games.json` o'chirilganda — status `500`):
    ```json
    { "error": "O'yinlar bazasi topilmadi!" }
    ```
  - **`logs.txt`** (yuqoridagi so'rovlardan namunaviy qatorlar):
    ```text
    GET /games - 200
    POST /visits - 201
    POST /games - 405
    GET /movies - 404
    ```

- **💡 Yordam (Hint):** Avval kiruvchi manzilni tartibga solib oling, so'ngra manzil mavjudligini va unga kelgan HTTP metod ruxsat etilgan-etilmaganini alohida mantiq bilan ajrating (shunda `404` va `405` aralashib ketmaydi). JSON fayllarni o'qishdan oldin mavjudligini tekshirish, javob sarlavhasida JSON kontent turi va UTF-8 kodirovkasini ko'rsatish hamda loglarni alohida yordamchi funksiya orqali yozish kodingizni toza qiladi.

---

### ⚠️ QAT'IY OGOHLANTIRISH!

> **❗️ MUHIM: Kod yozishda barcha fayl, o'zgaruvchi va funksiya nomlari INGLIZ TILIDA yozilishi SHART! Masalan, `oyinlar` o'rniga `games`, `tashriflar` o'rniga `totalVisits` deb nomlang. Agar o'zgaruvchilar nomi o'zbekcha yozilgan bo'lsa, vazifangizdan BALL KESILADI!**
