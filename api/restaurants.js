import { getRestaurants } from './lib/store.js';

// GET /api/restaurants?country=العراق&governorate=بغداد
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const country = req.query.country || 'العراق';
  const governorate = req.query.governorate || '';

  try {
    const restaurants = await getRestaurants();
    const list = Object.entries(restaurants)
      .filter(([slug, r]) => {
        if (r.country && r.country !== country) return false;
        if (governorate && r.governorate !== governorate) return false;
        return true;
      })
      .map(([slug, r]) => ({
        slug,
        name: r.name,
        type: r.type,
        governorate: r.governorate || null,
        ordersCount: r.ordersCount || 0
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'ar'));

    return res.status(200).json({ restaurants: list });
  } catch (err) {
    return res.status(500).json({ error: 'خطأ: ' + err.message });
  }
}
