import { getRestaurants, saveRestaurants, genSlug, genKey } from './lib/store.js';
import { COUNTRIES, citiesFor } from './lib/geo.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, type, phone, owner, country, governorate } = req.body || {};

  if (!name || !type) {
    return res.status(400).json({ error: 'اسم المطعم ونوعه مطلوبان' });
  }

  const c = COUNTRIES.includes(country) ? country : 'العراق';
  const validCities = citiesFor(c);
  const g = governorate && validCities.includes(governorate) ? governorate : (validCities[0] || null);

  try {
    const restaurants = await getRestaurants();
    const slug = genSlug();
    const key = genKey();

    restaurants[slug] = {
      name: String(name).slice(0, 80),
      type: String(type).slice(0, 50),
      phone: phone ? String(phone).slice(0, 15) : null,
      owner: owner ? String(owner).slice(0, 80) : null,
      country: c,
      governorate: g,
      key,
      createdAt: new Date().toISOString(),
      ordersCount: 0
    };

    await saveRestaurants(restaurants);

    const base = process.env.SITE_URL || `https://${req.headers.host}`;
    return res.status(200).json({
      slug,
      key,
      orderLink: `${base}/order.html?r=${slug}`,
      dashboardLink: `${base}/dashboard.html?r=${slug}&k=${key}`,
      restaurant: restaurants[slug]
    });
  } catch (err) {
    return res.status(500).json({ error: 'فشل التسجيل: ' + err.message });
  }
}
