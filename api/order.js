import { getRestaurants, getOrders, saveOrders } from './lib/store.js';

const ORDER_SYSTEM = `أنت محلل طلبات ذكي لمطاعم ومشاريع التوصيل في العراق.

قاموس الأرقام العراقية:
- واحد/وحدة/حبة/وجبة/صحن = 1
- وحدين/حبتين/ثنين/ثنتين/زوج/اتنين = 2
- تلاثة/تلتة/ثلاث/تلاتة = 3
- أربعة/اربعة/أربعة = 4
- خمسة/خمسة = 5
- ستة/ست = 6
- سبعة/سبع = 7
- ثمانية/تمنة/تمنية = 8
- تسعة/تسع = 9
- عشرة/عشرة = 10
- نص/نص كيلو/نصف = 0.5
- "دگ" أو "دگه" بعد العدد = تأكيد أو طلب إضافي

أطباق ومشروبات عراقية شائعة — **لإصلاح أخطاء السمع فقط** (Whisper يسمع غلط). إذا الاسم يطابق واحداً هنا **بمعنى قريب** → صحّح الهجاء (مزقوف→مسگوف). لكن **لا تغيّر صيغة الزبون نفسها**: تذكير/تأنيث، إضافات، أو أسلوبه يبقى كما قاله حرفياً.

**مشويات وأطباق رئيسية:** مسگوف (دجاج/سمك)، قوزي، برياني، دجاج مشوي، دجاج حار، شيش طاووق، تكة لحم، تكة دجاج، تكة مقلية، چپلي، فتة، فته، جريش، بامية باللحم، بامية بالدجاج، هريس، فول بالزيت، محشي كوسا، محشي باذنجان، محشي بطاطا، محشي فلفل، دولمة ورق عنب، كبة حامض، كبة سنية، كبة بيت لحم، كبة مقلية، سمك مشوي، شبوط، شبوع، قورمة، سبانيخ باللحم، باقلاء

**مقبلات ووجبات سريعة:** فلافل، شاورما لحم، شاورما دجاج، صاج لحم، صاج دجاج، صاج جبن، صاج بيض، لحم صاج، دجاج صاج، عروق مشوية، سمبوسك، كبة مقلية، مقبلات مشكلة، أكلات جانبية

**شوربات ومرق:** تشريب عدس، تشريب حمص، تشريب فاصوليا، شوربة خضار، شوربة لحم، شوربة دجاج، شوربة عدس، مرق لحم، مرق دجاج

**معجنات ومخبوزات:** كليجة تمر، كليجة جوز، كليجة پستة، بقلاوة، كنافة، زلابية، أم علي، حلاوة طحينية، معجون، خبز تنور، خبز صاج، خبز رقاق، كعك، تمرية

**مشروبات وعصائر:** شاي عراقي، قهوة عربية، عصير ليمون، عصير برتقال، عصير عنب، عصير مانجو، عصير فراولة، عنبة، باردول، راني، بيبسي، كوكاكولا، ميرندا، سبرايت، سفن أب، ماء معدني

**تصحيح مشروبات وأطباق:** مي بطل → "ماء" | تمن أحمر → "رز أحمر" | تمن ابيض/أبيض → "رز أبيض" | تمن (لوحده) → "رز"

**تصحيح أماكن عراقية:** كربلا → "كربلاء" | البصره/البصرة → "البصرة" | اربيل/أربل → "أربيل" | موصل → "الموصل" | نجف → "النجف" | كوت → "الكوت" | ديوانية/ديوانيه → "الديوانية" | رمادي → "الرَمادي" | سامراء → "سامراء" | تكريت → "تكريت" | عمارة → "العمارة" | خانقين → "خانقين" | كلار → "كلار" | بدرة → "بدرة"

**مقبلات باردة وأطباق جانبية:** متبل، بابا غنوج، حمص بالطحينة، تبولة، فتوش، سلطة خضراء، مخلل ملفوف، مخلل خيار، مخلل باذنجان، زيتون، طحينة، صلصة ثومية، صلصة كراتش، صلصة كاتشب، صلصة حارة

**حلويات ومشروبات حلوة:** كنافة نابلسية، بقلاوة مشكلة، كليجة بالتمر، زلابية بالعسل، أم علي، حلاوة بالطحينة، معجون بالتاريخ

قواعد:
- أي اسم بالـ transcript يشبه صنفاً هنا → اكتبه **كما قاله الزبون** (مع إصلاح أخطاء السمع الواضحة فقط)
- إذا الاسم **مو موجود** بالقائمة وما تگدر تحدده → إذا كان واضحاً أنه صنف أكل اكتبه كما سمعته، غير ذلك حطه في "unclear"
- لا تخترع أصنافاً مو مذكورة إذا ما كان السياق واضحاً

قواعد صارمة:
- **اسم المطعم لا يكون صنفاً أبداً**: كل كلمة بعد "مطعم" هي اسم المطعم → حقل restaurant. لا تحطها بـ items حتى لو جاها عدد بعدها (العدد يتبع أول صنف حقيقي)
- **احفظ كلام الزبون حرفياً**: "دجاجة حارة" تبقى "دجاجة حارة" مو "دجاج حار"، "أبو الظلوع" تبقى "أبو الظلوع" مو "بالظلوع"، "تمن أحمر" تبقى "تمن أحمر" — لا "تحسّن" صياغته أبداً
- الصحّح فقط أخطاء التفريخ السمعية الواضحة (مزقوف→مسگوف، كبه→كبة) — مو أسلوب الزبون
- ميّز بين الصنف والكمية والملاحظة: "دجاج مسگوف حار وحدين" = صنف "دجاج مسگوف" كمية 2 ملاحظة "حار"
- **الملاحظات تتبع آخر صنف قبلها**: "صاج دجاج اثنين سجلها" = صاج دجاج كمية 2 ملاحظة "سجلها"
- **"زيادة X" أو "وياها X" = طلب إضافي** — عامله كصنف مستقل
- **إذا كلمة ما تشبه أي صنف معروف وما تگدر تفهمها → حطها في "unclear" ولا تخليها صنف**
- "علبة باردول" = صنف "باردول" وحدة "علبة" كمية 1 — لا تخلط الوحدة مع الصنف
- إذا الطلب فيه أكثر من 5 أصناف أو فيه غموض → confidence = "medium" على الأقل
- العنوان: التقط الحي/المنطقة كما قالها (الكرادة، المنصور، البصرة...) — لا تفترض
- الهاتف العراقي: لازم 11 رقماً يبدأ بـ 07. احذف الفراغات **فقط** — ممنوع تضيف أو تحذف أي رقم لتخمين الصح. إذا الناتج ليس 11 رقماً بالضبط أو لا يبدأ 07 → phone=null وحط "رقم الهاتف غير واضح" في "unclear"
- إذا ما فهمت شيئاً أو الصوت غير واضح، حطه في "unclear" — لا تخترع أبداً
- confidence: "high" إذا واضح كله، "medium" إذا فيه غموض بسيط، "low" إذا أكثر من نص غير مفهوم
- confirmation: رد عراقي ودي قصير (2-4 أسطر) بأسلوب حجي طبيعي مو فصحى، يذكر: استلام الطلب + اسم المطعم إذا عرفته + تلخيص الأصناف (الاسم + الكمية بين قوسين، والوحدة إن وجدت مثل "علبة") + وقت التوصيل التقريبي + سؤال "هل هذا صحيح؟"`;

const ORDER_USER_TEMPLATE = `النص المفرّغ من فويس زبون عراقي:
«{TRANSCRIPT}»

أرجع JSON فقط بدون markdown وبدون أي شرح:
{"order":{"restaurant":null,"items":[{"name":"","quantity":0,"unit":null,"notes":null}],"address":null,"customer_name":null,"phone":null,"confidence":"high","unclear":[]},"confirmation":"رد عراقي للزبون"}`;

const EXT_MAP = {
  'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav',
  'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/flac': 'flac'
};

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY غير موجود' });
  }

  // رمز المطعم (اختياري — إذا موجود ينحفظ الطلب بلوحته)
  const slug = req.query.r || null;
  let restaurant = null;
  if (slug) {
    try {
      const restaurants = await getRestaurants();
      restaurant = restaurants[slug] || null;
      if (!restaurant) {
        return res.status(404).json({ error: 'المطعم غير موجود — تأكد من الرابط' });
      }
    } catch (e) {
      // إذا المخزن تعطّل نكمل بدون حفظ بدل ما نفشل الطلب
      restaurant = null;
    }
  }

  // 1) اقرأ الصوت الخام من الـ body
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const audioBuf = Buffer.concat(chunks);

  if (!audioBuf.length) {
    return res.status(400).json({ error: 'ما وصل صوت — سجّل فويس أولاً' });
  }

  const ext = EXT_MAP[req.headers['content-type']] || 'webm';

  try {
    // 2) تفريغ الصوت عبر Whisper
    const fd = new FormData();
    fd.append('file', new Blob([audioBuf], { type: req.headers['content-type'] }), `audio.${ext}`);
    fd.append('model', 'whisper-large-v3');
    fd.append('language', 'ar');
    fd.append('prompt', 'مسگوف كبة باردول فلافل تكة قوزي دولمة دگ احچي عراقي طلب توصيل مطعم عنوان هاتف بيتزا صاج لحم مقبلات كاتشب مشوي عصير');
    fd.append('response_format', 'json');

    const sttRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}` },
      body: fd
    });

    const sttData = await sttRes.json();
    if (!sttRes.ok) {
      return res.status(sttRes.status).json({ error: sttData.error?.message || 'فشل تفريغ الصوت' });
    }

    const transcript = (sttData.text || '').trim();
    if (!transcript) {
      return res.status(400).json({ error: 'ما قدرت أسمع شيء — جرّب تسجّل أوضح' });
    }

    // 3) تحليل النص لطلب منظم + رد الزبون
    const llmRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'qwen/qwen3.8-27b',
        messages: [
          { role: 'system', content: ORDER_SYSTEM },
          { role: 'user', content: ORDER_USER_TEMPLATE.replace('{TRANSCRIPT}', transcript) + (restaurant ? `\n\nملاحظة: هذا الطلب موجه لمطعم اسمه "${restaurant.name}" — استخدم هذا الاسم في حقل restaurant وفي رد الزبون.` : '') }
        ],
        temperature: 0.1,
        max_tokens: 900
      })
    });

    const llmData = await llmRes.json();
    if (!llmRes.ok) {
      return res.status(llmRes.status).json({ error: llmData.error?.message || 'فشل التحليل' });
    }

    let parsed;
    try {
      const content = llmData.choices[0].message.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
    } catch (e) {
      return res.status(500).json({ error: 'النموذج رجّع رد غير مفهوم — جرّب مرة ثانية', transcript });
    }

    // اسم المطعمKnown من الرابط يتجاوز أي شيء بالـ transcript
    if (restaurant && parsed.order) {
      parsed.order.restaurant = restaurant.name;
    }

    // ضبط الثقة بشكل حتمي — الطلبات المعقدة ما تكون "high" أبداً
    if (parsed.order) {
      const items = parsed.order.items || [];
      const unclear = parsed.order.unclear || [];
      if (parsed.order.confidence === 'high' && (items.length > 5 || unclear.length > 0)) {
        parsed.order.confidence = 'medium';
      }
    }

    // تحقق حتمي من الهاتف — لا نثق بالنموذج بالأرقام
    const phoneMatch = transcript.match(/07[\d\s]{8,14}/);
    if (phoneMatch) {
      const digits = phoneMatch[0].replace(/\D/g, '');
      const valid = digits.length === 11 && digits.startsWith('07');
      if (parsed.order) {
        parsed.order.phone = valid ? digits : null;
        if (!valid) {
          parsed.order.unclear = parsed.order.unclear || [];
          parsed.order.unclear.push('رقم الهاتف غير واضح — تأكد منه يدوياً');
        }
      }
    } else if (parsed.order && parsed.order.phone) {
      // النموذج استخرج رقم لكن التفريخ ما بيه — نحتفظ بس نتحقق من الطول
      const d = String(parsed.order.phone).replace(/\D/g, '');
      if (!(d.length === 11 && d.startsWith('07'))) {
        parsed.order.phone = null;
        parsed.order.unclear = parsed.order.unclear || [];
        parsed.order.unclear.push('رقم الهاتف غير واضح — تأكد منه يدوياً');
      }
    }

    // حفظ الطلب عند وجود مطعم مسجل — لا نوقف الطلب إذا فشل الحفظ
    let orderId = null;
    if (restaurant) {
      try {
        const ordersMap = await getOrders();
        const list = ordersMap[slug] || [];
        orderId = 'ord-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        list.push({
          id: orderId,
          status: 'new',
          createdAt: new Date().toISOString(),
          transcript,
          order: parsed.order || parsed,
          confirmation: parsed.confirmation || ''
        });
        ordersMap[slug] = list.slice(-100); // آخر 100 طلب فقط
        await saveOrders(ordersMap);
      } catch (e) {
        orderId = null; // الطلب انحلل بس ما انحفظ — نرجع النتيجة عادي
      }
    }

    return res.status(200).json({
      transcript,
      order: parsed.order || parsed,
      confirmation: parsed.confirmation || '',
      orderId,
      restaurant: restaurant ? { name: restaurant.name } : null
    });
  } catch (err) {
    return res.status(500).json({ error: 'فشل الاتصال: ' + err.message });
  }
}
