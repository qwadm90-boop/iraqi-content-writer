import { COUNTRIES, citiesFor } from './lib/geo.js';

// GET /api/geo?country=العراق → {countries, cities}
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const country = req.query.country || 'العراق';
  res.status(200).json({ countries: COUNTRIES, cities: citiesFor(country) });
}
