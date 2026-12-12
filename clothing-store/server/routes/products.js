const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const multer = require('multer');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { protect, admin } = require('../middleware/auth');

// ---- image upload: Cloudinary in production (Vercel has no writable disk), local folder in dev ----
const cloudinary = require('cloudinary').v2; // reads CLOUDINARY_URL automatically
const dir = path.join(__dirname, '..', 'uploads');
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // Vercel request bodies max out at ~4.5MB
  fileFilter: (req, file, cb) =>
    /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype) ? cb(null, true) : cb(new Error('Only JPG, PNG, WEBP or GIF images are allowed')),
});
const toCloud = (buf) =>
  new Promise((ok, no) => cloudinary.uploader.upload_stream({ folder: 'clothing-store' }, (e, r) => (e ? no(e) : ok(r.secure_url))).end(buf));

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  name: { name: 1 },
};

// GET /api/products?search=&category=slug,slug&gender=Men,Women&minPrice=&maxPrice=&sizes=M,L&colors=Red&inStock=true&featured=true&sort=&page=&limit=
router.get('/', async (req, res) => {
  const { search, category, gender, minPrice, maxPrice, sizes, colors, inStock, featured, sort = 'newest' } = req.query;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 12));
  const q = {};

  if (search) {
    const rx = new RegExp(escape(search), 'i');
    q.$or = [{ name: rx }, { brand: rx }, { description: rx }];
  }
  if (category) {
    const cats = await Category.find({ slug: { $in: category.split(',') } }).select('_id');
    q.category = { $in: cats.map((c) => c._id) };
  }
  if (gender) q.gender = { $in: gender.split(',') };
  if (minPrice || maxPrice) {
    q.price = {};
    if (minPrice) q.price.$gte = Number(minPrice);
    if (maxPrice) q.price.$lte = Number(maxPrice);
  }
  if (sizes) q.sizes = { $in: sizes.split(',') };
  if (colors) q['colors.name'] = { $in: colors.split(',') };
  if (inStock === 'true') q.stock = { $gt: 0 };
  if (featured === 'true') q.featured = true;

  const [products, total] = await Promise.all([
    Product.find(q).populate('category', 'name slug').sort(SORTS[sort] || SORTS.newest).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(q),
  ]);
  res.json({ products, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// Data to build the filter sidebar
router.get('/filters', async (req, res) => {
  const [sizes, colors, price] = await Promise.all([
    Product.distinct('sizes'),
    Product.aggregate([{ $unwind: '$colors' }, { $group: { _id: '$colors.name', hex: { $first: '$colors.hex' } } }, { $sort: { _id: 1 } }]),
    Product.aggregate([{ $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }]),
  ]);
  const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
  sizes.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b, undefined, { numeric: true }));
  res.json({
    sizes,
    colors: colors.map((c) => ({ name: c._id, hex: c.hex })),
    minPrice: price[0]?.min || 0,
    maxPrice: price[0]?.max || 0,
  });
});

router.post('/upload', protect, admin, upload.array('images', 8), async (req, res) => {
  if (!req.files || !req.files.length) return res.status(400).json({ message: 'No images received' });
  if (process.env.CLOUDINARY_URL) return res.json({ urls: await Promise.all(req.files.map((f) => toCloud(f.buffer))) });
  if (process.env.VERCEL) return res.status(400).json({ message: 'Set CLOUDINARY_URL on Vercel to enable uploads (or paste image URLs)' });
  fs.mkdirSync(dir, { recursive: true });
  const urls = req.files.map((f) => {
    const name = `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(f.originalname).toLowerCase()}`;
    fs.writeFileSync(path.join(dir, name), f.buffer);
    return `/uploads/${name}`;
  });
  res.json({ urls });
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Product not found' });
  const p = await Product.findById(req.params.id).populate('category', 'name slug');
  p ? res.json(p) : res.status(404).json({ message: 'Product not found' });
});

router.post('/', protect, admin, async (req, res) => {
  res.status(201).json(await Product.create(req.body));
});

router.put('/:id', protect, admin, async (req, res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  p ? res.json(p) : res.status(404).json({ message: 'Product not found' });
});

router.delete('/:id', protect, admin, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
