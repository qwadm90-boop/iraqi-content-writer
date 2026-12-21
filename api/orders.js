import { getRestaurants, saveRestaurants, getOrders, saveOrders } from './lib/store.js';

const VALID_STATUS = ['new', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'];

export default async function handler(req, res) {
  const slug = req.query.r;

  if (!slug) {
    return res.status(400).json({ error: 'رمز المطعم مطلوب' });
  }

  try {
    const restaurants = await getRestaurants();
    const restaurant = restaurants[slug];

    if (!restaurant) {
      return res.status(404).json({ error: 'مطعم غير موجود' });
    }

    // ===== GET: جلب الطلبات =====
    if (req.method === 'GET') {
      const key = req.query.k;
      if (key !== restaurant.key) {
        return res.status(403).json({ error: 'مفتاح غير صحيح' });
      }

      const ordersMap = await getOrders();
      const orders = (ordersMap[slug] || []).slice().reverse(); // الأحدث أولاً

      return res.status(200).json({
        restaurant: {
          name: restaurant.name, type: restaurant.type,
          phone: restaurant.phone, owner: restaurant.owner,
          country: restaurant.country, governorate: restaurant.governorate
        },
        orders,
        stats: {
          total: orders.length,
          today: orders.filter(o => o.createdAt && o.createdAt.startsWith(new Date().toISOString().slice(0, 10))).length,
          pending: orders.filter(o => o.status === 'new').length
        }
      });
    }

    // ===== POST: تحديث حالة طلب =====
    if (req.method === 'POST') {
      const key = req.query.k;
      if (key !== restaurant.key) {
        return res.status(403).json({ error: 'مفتاح غير صحيح' });
      }

      const { orderId, status } = req.body || {};
      if (!orderId || !VALID_STATUS.includes(status)) {
        return res.status(400).json({ error: 'طلب أو حالة غير صالحة' });
      }

      const ordersMap = await getOrders();
      const list = ordersMap[slug] || [];
      const order = list.find(o => o.id === orderId);
      if (!order) {
        return res.status(404).json({ error: 'طلب غير موجود' });
      }

      order.status = status;
      order.updatedAt = new Date().toISOString();
      await saveOrders(ordersMap);

      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ error: 'خطأ: ' + err.message });
  }
}
