# 🚜 TRACTOR WALA — ट्रैक्टर बही-खाता

**बिहार का डिजिटल ट्रैक्टर बही** — पेपर की बही जैसा, पर फ़ोन में। डायरी, किसान खाता,
टीना/एकड़ आधारित हिसाब, सीजन P&L, पेपर-फड़ रसीद (WhatsApp), ड्राइवर हाज़िरी-पगार,
डीज़ल-खर्चा — सब एक जगह।

> Pure static frontend. कोई build tool नहीं, कोई server नहीं, कोई monthly bill नहीं.
> Cloudflare Pages पर 100% free (unlimited bandwidth + free HTTPS).

---

## 🚀 Live

| क्या | कहाँ |
|------|------|
| मुख्य ऐप | https://tractor-wala.pages.dev |
| पापा का एंट्री पन्ना | /entry.html (PIN से खुलता है) |
| Edge Function जाँच | /edge-check.html |

---

## 🧱 तकनीकी

| | |
|---|---|
| Frontend | सादा HTML + CSS + vanilla JS (कोई framework नहीं) |
| Build | एक Python स्क्रिप्ट — src/ → root index.html (सब कुछ अंदर) |
| बैकएंड (हिसाब) | **Supabase Postgres** (PostgREST + Edge Functions + pg_cron) |
| ऑफ़लाइन वॉल्ट | **Firebase Realtime DB** (AES-GCM एन्क्रिप्टेड, key सिर्फ़ फ़ोन में) |
| Hostिंग | **Cloudflare Pages** (free, unlimited bandwidth, auto-deploy on push) |
| डेटा | कभी delete नहीं होता — "हिसाब पूरा" = आर्काइव + वापस ला सकते हैं |

---

## 📁 संरचना

```
tractor-wala-web/
├── index.html            ← रूट: production single-file build (Cloudflare यही serve करेगा)
├── entry.html            ← पापा का एंट्री पन्ना (PIN लगा है)
├── edge-check.html       ← Edge Function सेहत-जाँच पन्ना
├── 404.html              ← ब्रांडेड 404
├── config.js             ← क्लाइंट कॉन्फ़िग (सारी key/URL एक ही जगह)
├── config.example.js     ← टेम्पलेट (अपनी key भरने के लिए)
├── manifest.webmanifest  ← PWA (फ़ोन में "Add to Home Screen")
├── icon-192.png / icon-512.png / apple-touch-icon.png
├── _headers              ← Cloudflare: कैशिंग + सुरक्षा हेडर
├── _redirects            ← Cloudflare: साफ़ URL + 404
├── robots.txt
├── assets/               ← लोगो
│
├── src/                  ← ✏️ असली स्रोत (यहाँ बदलो)
│   ├── index.html        ← टेम्पलेट (CSS/JS अलग से जुड़े हैं)
│   ├── css/styles.css
│   ├── js/               ← db · ui · charts · slip · voice · sync · views · views2 · views3 · app
│   └── assets/tractor-logo.svg
│
├── tools/
│   ├── build.py          ← src/ → root index.html  (यही बिल्ड है)
│   ├── make-icons.py     ← SVG → PNG आइकन
│   ├── push.sh           ← एक कमांड में GitHub पुश
│   └── test/             ← Playwright टेस्ट
│
└── supabase/
    ├── schema.sql / schema-part2.sql   ← टेबल, RLS, व्यू, pg_cron
    ├── set-pin.sql / cleanup-probes.sql
    ├── keepalive.py / keepalive.sh      ← 7-दिन पॉज़ से बचाव
    ├── keepalive.sql                    ← SQL Editor वाला क्रॉन
    ├── KEEPALIVE-SETUP.md
    └── functions/                       ← Edge Function स्रोत
```

---

## 🛠️ डेवलपमेंट

### बदलाव करना
```
# 1) src/ में बदलो (js/, css/)
# 2) बिल्ड करो — root index.html बन जाएगा
python3 tools/build.py
# 3) आइकन बदले हों तो
python3 tools/make-icons.py
# 4) लोकल पर देखो
python3 -m http.server 8899   # → http://127.0.0.1:8899
```

### टेस्ट
```
cd tools/test
python3 round2_test.py      # फ़ीचर टेस्ट (66 जाँच)
python3 all.py              # सारे व्यू + मोडल
python3 edge_shape.py       # Edge Function का डेटा-शेप (28 जाँच)
```

> टेस्ट कभी लाइव बैकएंड को छूते नहीं — tools/test/safe.py उन रिक्वेस्ट को रोकता है
> जो डेटा बदल सकती हैं।

---

## ☁️ Cloudflare Pages सेटअप

| सेटिंग | मान |
|--------|-----|
| Framework preset | None |
| Build command | **(खाली छोड़ दें)** |
| Build output directory | **/** (root) |
| Root directory | tractor-wala-web (मोनो-रिपो में खाली) |

तुरंत बाद में हर git push पर अपने आप deploy हो जाएगा।

_headers में कैशिंग पहले से सेट है: ऐप की फ़ाइलें no-store (नया push तुरंत दिखे),
आइकन/लोगो 1 साल कैश।

---

## 🔐 सुरक्षा

**जो रिपॉज़िटरी में है (और होना चाहिए):**
- config.js में **publishable** key — Supabase sb_publishable_… और Firebase **Web API key**.
  ये दोनों जानबूझकर browser में रखने के लिए बनी हैं (Supabase का आधिकारिक तरीका)।
  इनसे डेटा पढ़ा जा सकता है, इसलिए असली सुरक्षा **RLS + OTP login** से आती है।

**जो कभी रिपॉज़िटरी में नहीं होना चाहिए:**
- ❌ service_role key / sb_secret_…
- ❌ GitHub Personal Access Token
- ❌ Cloudflare API Token
- ❌ supabase/keepalive.env (निजी सेटिंग) — .gitignore में है

```
# ग़लती से कुछ push हो जाए तो यहाँ से हटाएँ
git rm --cached supabase/keepalive.env
```

### असली लॉक चाहिए?
schema.sql में RLS (Row Level Security) लगा है, पर अभी anon को पढ़ने-लिखने की
अनुमति है ताकि ऐप बिना लॉगिन चले। **सुरक्षित करने के लिए:** Supabase Dashboard →
Authentication → Providers → **Enable Email/PIN OTP**, फिर schema.sql में
anon के grant हटाकर authenticated को दें और ऐप में OTP-लॉगिन जोड़ें।

---

## 🚜 फ़ीचर

- **डायरी** — तारीख़, समय, किसान, खेत, फ़सल, काम, माप (टीना/एकड़), दर, बिल — क्रोनोलॉजिकल
- **किसान खाता** — एक नाम = एक प्रोफ़ाइल (सारे सीज़न एक साथ, हर सीज़न का अलग हिसाब)
- **हिसाब पूरा ✅** — टिक + "पूरे हिसाब" फ़ोल्डर + हटाए गए खाते से वापस लाना
- **भुगतान** — FIFO (पुराने बकाये पर पहले)
- **सीज़न P&L** — सीज़न × फ़सल × काम × महीना
- **पेपर-फड़ रसीद** — कैनवस → PNG → WhatsApp / प्रिंट
- **ड्राइवर** — रोज़ हाज़िरी, फिक्स मासिक पगार, पूरा हिसाब
- **डीज़ल व खर्चा** — लीटर × दर, रिपेयरिंग, मेंटेनेंस
- **बैकअप** — एक क्लिक में पूरा हिसाब JSON फ़ाइल में + सर्वर पर
- **पापा का एंट्री पन्ना** — बड़े बटन, नाम-सर्च, PIN, बोलकर भरना
- **सर्वर की सेहत** — 7-दिन पॉज़ की जाँच एक क्लिक में

---

## 📄 लाइसेंस

MIT — देखें [LICENSE](LICENSE).
