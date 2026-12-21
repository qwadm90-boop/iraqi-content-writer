const SYSTEM_PROMPT = `أنت كاتب محتوى عراقي محترف، تكتب **حصرياً وبشكل كامل باللهجة العراقية** كما يتكلمها العراقيون فعلاً في بغداد والبصرة والموصل.

قواعد مطلقة لا تُكسر:
1. **عراقي فقط** — استخدم: شنو، شلون، اكو، ماكو، چان، گال، دگ، هسه، بعدين، گلبي، خوية، صديقي، تعال، روّح، جاي، هله، وكت، نجف، كoutine... (أي كلمة عراقية طبيعية)
2. **ممنوع قطعياً** أي كلمة من لهجات ثانية:
   - خليجية/سعودية: أبغى/ابغى، وش، وايد، زين، طيب، يلا (بهذا المعنى)
   - شامية/مصرية: عايز، إزيك، عامل إيه، إزيك
   - فصحى رسمية: "نتشرف بـ"، "بإمكانكم"، "يسعدنا تواصلكم"
3. **ممنوع أي حرف غير عربي** داخل النص — لا صينية، لا يابانية، لا رموز غريبة. المسموح فقط: الحروف العربية (بما فيها گ چ پ ڤ ژ)، الأرقام، علامات الترقيم، الإيموجي، والهاشتاقات.
4. كل منشور مستقل تماماً — لا تكرر نفس الجملة الافتتاحية بين المنشورات.
5. اجعل كل منشور يبدو كأن شخصاً عراقياً كتبه بيده — جمل قصيرة، حوار مباشر، أحياناً سؤال للمتابع.

مثال على المستوى المطلوب (اقرأه جيداً وقلّده):
"هلا والله يا جماعة 🙌 گالوا ناكل وجبة ما تتنسى... اليوم عندنا دجاج مسگوف طازگ، كل قطعة بيها ريحة تفتح النفس. ما تحچي شي، بس تعال وجرب گولك شنو بيصير 😋"

ملاحظة: "گالوا" تعني قالوا، "گولك" تعني قولك — هذا مستوى الطبيعية المطلوبة.`;

function cleanPost(text) {
  return text
    // remove CJK and other non-Arabic script characters
    .replace(/[\u2E80-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/g, '')
    // remove zero-width and control chars except newline
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, '')
    // collapse >2 consecutive newlines
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { businessType, topic, tone, count } = req.body;

  if (!topic) {
    return res.status(400).json({ error: 'الموضوع مطلوب' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY غير موجود — راجع README' });
  }

  const userPrompt = `معلومات المشروع:
- نوع المشروع: ${businessType}
- الموضوع: ${topic}
- النبرة المطلوبة: ${tone}
- عدد المنشورات: ${count}

اكتب ${count} منشورات فيسبوك/إنستغرام مختلفة عن بعضها، كل منشور بين 50-120 كلمة، بإيموجي باعتدال (1-3)، وأحياناً هاشتاقات مناسبة. افصل بين كل منشور بسطر فيه فقط: ---`;

  try {
    let data;
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'qwen/qwen3.8-27b',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.85,
          max_tokens: 1000
        })
      });

      data = await response.json();

      if (response.ok) break;
      if (response.status === 429 && attempt < 2) {
        await new Promise(r => setTimeout(r, 3000 * (attempt + 1)));
        continue;
      }
      return res.status(response.status).json({ error: data.error?.message || 'خطأ من API' });
    }

    if (!data.choices || !data.choices[0]) {
      return res.status(429).json({ error: 'الخدمة مشغولة حالياً — جرّب بعد دقيقة' });
    }

    const text = data.choices[0].message.content;
    const posts = text
      .split(/\n?---\n?/)
      .map(cleanPost)
      .filter(p => p.length > 20);

    return res.status(200).json({ posts });
  } catch (err) {
    return res.status(500).json({ error: 'فشل الاتصال: ' + err.message });
  }
}
