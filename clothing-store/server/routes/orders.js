const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

// Cash-on-delivery order. Prices come from the DB; stock is checked + reduced atomically.
router.post('/', protect, async (req, res) => {
  const { items, shippingAddress } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'Cart is empty' });
  const a = shippingAddress || {};
  if (!a.fullName || !a.phone || !a.address || !a.city || !a.state || !a.pincode)
    return res.status(400).json({ message: 'Please fill the complete shipping address' });

  const reserved = [];
  try {
    const orderItems = [];
    let total = 0;
    for (const it of items) {
      const qty = Math.max(1, parseInt(it.qty) || 1);
      const p = await Product.findOneAndUpdate({ _id: it.product, stock: { $gte: qty } }, { $inc: { stock: -qty } }, { new: true });
      if (!p) throw new Error(`Not enough stock for ${it.name || 'an item'}`);
      reserved.push({ id: p._id, qty });
      orderItems.push({ product: p._id, name: p.name, image: p.images[0], price: p.price, qty, size: it.size, color: it.color });
      total += p.price * qty;
    }
    const order = await Order.create({ user: req.user._id, items: orderItems, shippingAddress: a, paymentMethod: 'COD', total });
    res.status(201).json(order);
  } catch (e) {
    await Promise.all(reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } }))); // roll back
    res.status(400).json({ message: e.message });
  }
});

router.get('/mine', protect, async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort('-createdAt'));
});

router.get('/', protect, admin, async (req, res) => {
  res.json(await Order.find().populate('user', 'name email').sort('-createdAt'));
});

router.put('/:id/status', protect, admin, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const status = req.body.status;
  if (!Order.schema.path('status').enumValues.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  if (status === 'Cancelled' && order.status !== 'Cancelled')
    await Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));
  order.status = status;
  res.json(await order.save());
});

module.exports = router;
