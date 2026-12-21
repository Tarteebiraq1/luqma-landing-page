# رحلة لقمة — موقع تعريفي

موقع صفحة واحدة لتطبيق لقمة (وجبات الأطفال بالحلة): شاشة تحميل، باب مطبخ للدخول، سبع مشاهد تمشي ويا السكرول، ونهاية لتنزيل التطبيق.

## التشغيل
الموقع ملفات ثابتة بدون بناء. افتحه من أي سيرفر بسيط، مثلاً:

```
python3 -m http.server 8123
```

وبعدين افتح `http://localhost:8123`.

## الملفات
- `index.html`: الصفحة والتنسيق كله.
- `js/app.js`: الحركات والتنقل بين المشاهد.
- `js/scenes.js`: مشاهد بيبي بروكلي (نفس رسوم التطبيق) وخلفياتها.
- `js/gsap.min.js` و`js/ScrollTrigger.min.js` و`js/lenis.min.js`: مكتبات الحركة، محلية.
- `fonts/`: خطوط IBM Plex Sans Arabic وBaloo Bhaijaan 2.
- `img/`: أيقونة التطبيق وطبقات الشخصية لكل مشهد.

## النشر على GitHub Pages
Settings ← Pages ← Source: Deploy from a branch ← Branch: `main` / `(root)` ← Save.
بعد دقيقة أو ثنتين يصير الموقع على: `https://tarteebiraq1.github.io/luqma-landing-page/`
