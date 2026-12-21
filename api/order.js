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

قواعد صارمة:
- الصنف هو الاسم كما يلفظه الزبون (دجاج مسگوف، كبة، باردول...) — لا تغيّره لفصحى
- ميّز بين الصنف والكمية والملاحظة: "دجاج مسگوف حار وحدين" = صنف "دجاج مسگوف" كمية 2 ملاحظة "حار"
- العنوان: التقط الحي/المنطقة كما قالها (الكرادة، المنصور، البصرة...) — لا تفترض
- الهاتف العراقي: 07xxxxxxxxx (10 أرقام)
- إذا ما فهمت شيئاً أو الصوت غير واضح، حطه في "unclear" — لا تخترع أبداً
- confidence: "high" إذا واضح كله، "medium" إذا فيه غموض بسيط، "low" إذا أكثر من نص غير مفهوم
- confirmation: اكتب رد عراقي ودي قصير (2-4 أسطر) تؤكد للزبون استلام الطلب وتلخص الأصناف وتذكر وقت التوصيل التقريبي وتسأل "هل هذا صحيح؟" — بأسلوب حجي عراقي طبيعي مو فصحى`;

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
          { role: 'user', content: `النص المفرّغ من فويس زبون عراقي:\n«${transcript}»\n\nأرجع JSON فقط بدون markdown وبدون أي شرح:\n{"order":{"restaurant":null,"items":[{"name":"","quantity":0,"unit":null,"notes":null}],"address":null,"customer_name":null,"phone":null,"confidence":"high","unclear":[]},"confirmation":"رد عراقي للزبون"}` }
        ],
        temperature: 0.1,
        max_tokens: 1200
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

    return res.status(200).json({
      transcript,
      order: parsed.order || parsed,
      confirmation: parsed.confirmation || ''
    });
  } catch (err) {
    return res.status(500).json({ error: 'فشل الاتصال: ' + err.message });
  }
}
