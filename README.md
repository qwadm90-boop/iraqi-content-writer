# كاتب المحتوى العراقي — MVP

أداة تكتب منشورات فيسبوك/إنستغرام **بلهجة عراقية خالصة** للمشاريع الصغيرة.

## الخطوات (مجانية 100%)

### 1. هات مفتاح Groq API (مجاني — دقيقتين)

1. ادخل على https://console.groq.com
2. سجل حساباً مجانياً (إيميل أو Google)
3. من القائمة اليسار: **API Keys** → **Create API Key**
4. انسخ المفتاح (يبدأ بـ `gsk_...`)

### 2. انشر الموقع مجاناً على Vercel (5 دقائق)

**الطريقة الأسهل — بدون سطر أوامر:**

1. ادخل على https://github.com وسجل حساباً مجانياً
2. اعمل **New Repository** → سمّه `iraqi-content-writer` → Public
3. ارفع الملفين: `index.html` و `api/generate.js` (اسحبهم وأفلتهم في GitHub)
4. ادخل على https://vercel.com → سجل دخول بنفس حساب GitHub
5. اضغط **Add New → Project** → اختر الريبو → Import
6. قبل ما تضغط Deploy، افتح **Environment Variables** وأضف:
   - Name: `GROQ_API_KEY`
   - Value: المفتاح اللي نسخته من Groq
7. اضغط **Deploy** — وخلاص، عندك رابط مثل `iraqi-content-writer.vercel.app`

### 3. جرب بنفسك

افتح الرابط، اكتب نوع مشروعك وشنو تريد تنشر، واضغط "اكتب لي المنشورات".

---

## إذا تريد تطوير أكثر (لاحقاً — مو الآن)

- إضافة باقات مدفوعة (Stripe/LemonSqueezy)
- حفظ سجل المنشورات لكل عميل
- توليد صور مع المنشورات
- ردود تلقائية على التعليقات

## ملاحظة تقنية

- الواجهة: `index.html` (HTML/CSS/JS صافي — بدون فريمورك)
- الـ API: `api/generate.js` (Vercel Serverless Function)
- المحرك: Groq API (Llama 3.3 70B) — مجاني بسخي، يدعم العربية جيداً
- المتغير المطلوب: `GROQ_API_KEY` فقط
