import { getRestaurants, saveRestaurants } from './lib/store.js';
import { COUNTRIES, citiesFor } from './lib/geo.js';

// POST /api/profile?r=SLUG&k=KEY — تعديل بيانات المطعم
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const slug = req.query.r;
  const key = req.query.k;
  if (!slug || !key) {
    return res.status(400).json({ error: 'رمز المطعم والمفتاح مطلوبان' });
  }

  const { name, type, phone, owner, country, governorate } = req.body || {};

  try {
    const restaurants = await getRestaurants();
    const r = restaurants[slug];
    if (!r) return res.status(404).json({ error: 'مطعم غير موجود' });
    if (r.key !== key) return res.status(403).json({ error: 'مفتاح غير صحيح' });

    if (name) r.name = String(name).slice(0, 80);
    if (type) r.type = String(type).slice(0, 50);
    if (phone !== undefined) r.phone = phone ? String(phone).slice(0, 15) : null;
    if (owner !== undefined) r.owner = owner ? String(owner).slice(0, 80) : null;
    if (country && COUNTRIES.includes(country)) r.country = country;
    if (governorate) {
      const valid = citiesFor(r.country);
      if (valid.includes(governorate)) r.governorate = governorate;
    }
    r.updatedAt = new Date().toISOString();

    await saveRestaurants(restaurants);
    return res.status(200).json({ ok: true, restaurant: r });
  } catch (err) {
    return res.status(500).json({ error: 'خطأ: ' + err.message });
  }
}
