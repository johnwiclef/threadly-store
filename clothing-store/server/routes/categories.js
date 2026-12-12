const router = require('express').Router();
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/auth');

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

router.get('/', async (req, res) => {
  const cats = await Category.find().sort('name').lean();
  const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json(cats.map((c) => ({ ...c, productCount: map[String(c._id)] || 0 })));
});

router.post('/', protect, admin, async (req, res) => {
  const { name, image, description } = req.body;
  if (!name) return res.status(400).json({ message: 'Name is required' });
  res.status(201).json(await Category.create({ name, slug: slugify(name), image, description }));
});

router.put('/:id', protect, admin, async (req, res) => {
  const { name, image, description } = req.body;
  const update = { image, description };
  if (name) Object.assign(update, { name, slug: slugify(name) });
  const c = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
  c ? res.json(c) : res.status(404).json({ message: 'Category not found' });
});

router.delete('/:id', protect, admin, async (req, res) => {
  if (await Product.exists({ category: req.params.id }))
    return res.status(400).json({ message: 'Move or delete this category’s products first' });
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
