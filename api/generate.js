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

  const prompt = `أنت كاتب محتوى محترف يكتب **حصرياً باللهجة العراقية الخالصة** (مو فصحى، مو خليجية، مو شامية).

معلومات المشروع:
- نوع المشروع: ${businessType}
- الموضوع: ${topic}
- النبرة المطلوبة: ${tone}
- عدد المنشورات: ${count}

قواعد صارمة:
1. اكتب **عراقي صرف** — كلمات مثل: چان، گال، شلون، شنو، اكو، ماكو، هسه، دگ، گلبي، خوية، صديقي
2. لا تكتب "سعيدة بتواصلكم" أو أي عبارة فصحى — لازم تبدو كأن شخص عراقي يحچي طبيعي
3. كل منشور مختلف عن الثاني — غيّر الأسلوب، لا تكرر نفس الفكرة
4. اجعل المنشورات مناسبة للنشر المباشر على فيسبوك/إنستغرام
5. كل منشور بين 50-120 كلمة
6. استخدم إيموجي باعتدال (1-3 لكل منشور)
7. أحياناً ضيف هاشتاقات عراقية أو محلية
8. لا تذكر أنك AI أبداً

أرجع ${count} منشورات، كل منشور في سطر منفصل، ويفصل بينهم بسطر فيه "---"`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'qwen/qwen3.8-27b',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.9,
        max_tokens: 2000
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'خطأ من API' });
    }

    const text = data.choices[0].message.content;
    const posts = text.split(/\n?---\n?/).map(p => p.trim()).filter(p => p.length > 10);

    return res.status(200).json({ posts });
  } catch (err) {
    return res.status(500).json({ error: 'فشل الاتصال: ' + err.message });
  }
}
