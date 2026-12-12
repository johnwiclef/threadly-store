require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');

// Colourful placeholder photos – replace with real ones from the admin panel.
const ph = (label, hex, n) => `https://placehold.co/600x800/${hex}/FFFFFF/png?text=${encodeURIComponent(label).replace(/%20/g, '+')}+${n}`;
const imgs = (label, hex) => [1, 2, 3, 4].map((n) => ph(label, hex, n));

const C = {
  Black: '#111111', White: '#FFFFFF', Red: '#E63946', Blue: '#3A86FF', Navy: '#1D3557', Green: '#2A9D8F',
  Yellow: '#FFD166', Pink: '#FF4D8D', Purple: '#7C3AED', Orange: '#FF9F1C', Beige: '#E9D8A6', Grey: '#8D99AE',
};
const col = (...names) => names.map((name) => ({ name, hex: C[name] }));
const TOP = ['S', 'M', 'L', 'XL'];
const BOTTOM = ['28', '30', '32', '34', '36'];
const KIDS = ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];

const categories = [
  { name: 'T-Shirts', image: ph('T-Shirts', 'FF4D8D', '') },
  { name: 'Shirts', image: ph('Shirts', '3A86FF', '') },
  { name: 'Jeans', image: ph('Jeans', '7C3AED', '') },
  { name: 'Dresses', image: ph('Dresses', 'FF9F1C', '') },
  { name: 'Kurtas', image: ph('Kurtas', '06D6A0', '') },
  { name: 'Hoodies', image: ph('Hoodies', 'E63946', '') },
  { name: 'Kids Wear', image: ph('Kids Wear', 'FFD166', '') },
];

const products = [
  ['T-Shirts', 'Graphic Cotton Tee', 'Urban Co', 'Men', 599, 999, TOP, col('Black', 'White', 'Red', 'Blue'), 40, true, 'FF4D8D'],
  ['T-Shirts', 'Oversized Drop-Shoulder Tee', 'Urban Co', 'Unisex', 699, 1199, TOP, col('Beige', 'Green', 'Pink'), 35, true, '06D6A0'],
  ['T-Shirts', 'Striped Crew Neck Tee', 'Basics', 'Women', 449, 799, ['XS', ...TOP], col('Navy', 'White', 'Yellow'), 28, false, '3A86FF'],
  ['Shirts', 'Slim Fit Oxford Shirt', 'Formal Edge', 'Men', 1299, 1999, TOP, col('Blue', 'White', 'Grey'), 25, true, '1D3557'],
  ['Shirts', 'Floral Print Resort Shirt', 'Sunday', 'Men', 999, 1599, TOP, col('Orange', 'Green', 'Pink'), 18, false, 'FF9F1C'],
  ['Jeans', 'Classic Straight Jeans', 'Denim Lab', 'Men', 1599, 2499, BOTTOM, col('Blue', 'Black', 'Grey'), 30, true, '7C3AED'],
  ['Jeans', 'High-Rise Skinny Jeans', 'Denim Lab', 'Women', 1499, 2299, ['26', '28', '30', '32'], col('Blue', 'Black'), 22, false, '3A86FF'],
  ['Dresses', 'Floral Midi Wrap Dress', 'Bloom', 'Women', 1799, 2999, ['XS', ...TOP], col('Pink', 'Purple', 'Yellow'), 15, true, 'FF4D8D'],
  ['Dresses', 'Summer Maxi Dress', 'Bloom', 'Women', 1999, 3299, ['XS', ...TOP], col('Orange', 'Green', 'Blue'), 12, true, 'FF9F1C'],
  ['Kurtas', 'Cotton Straight Kurta', 'Desi Threads', 'Women', 899, 1499, ['S', 'M', 'L', 'XL', 'XXL'], col('Pink', 'Green', 'Yellow', 'Purple'), 33, true, '06D6A0'],
  ['Kurtas', 'Embroidered Festive Kurta', 'Desi Threads', 'Men', 1399, 2299, ['M', 'L', 'XL', 'XXL'], col('Navy', 'Red', 'Beige'), 20, false, 'E63946'],
  ['Hoodies', 'Fleece Pullover Hoodie', 'Street', 'Unisex', 1499, 2499, ['S', 'M', 'L', 'XL', 'XXL'], col('Black', 'Grey', 'Purple', 'Red'), 45, true, '7C3AED'],
  ['Hoodies', 'Zip-Up Colour-Block Hoodie', 'Street', 'Men', 1799, 2799, TOP, col('Blue', 'Orange'), 16, false, '3A86FF'],
  ['Kids Wear', 'Dino Print Tee', 'Little Ones', 'Kids', 399, 699, KIDS, col('Green', 'Blue', 'Yellow'), 50, true, 'FFD166'],
  ['Kids Wear', 'Party Frock', 'Little Ones', 'Kids', 899, 1499, KIDS, col('Pink', 'Purple', 'Red'), 14, false, 'FF4D8D'],
  ['Kids Wear', 'Cotton Jogger Set', 'Little Ones', 'Kids', 799, 1299, KIDS, col('Navy', 'Grey', 'Orange'), 0, false, '06D6A0'], // sold out example
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany({ role: 'admin' }), Category.deleteMany(), Product.deleteMany(), Order.deleteMany()]);

  await User.create({ name: 'Admin', email: 'admin@store.com', password: 'admin123', role: 'admin' });

  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const cats = await Category.insertMany(categories.map((c) => ({ ...c, slug: slug(c.name) })));
  const byName = Object.fromEntries(cats.map((c) => [c.name, c._id]));

  await Product.insertMany(
    products.map(([cat, name, brand, gender, price, mrp, sizes, colors, stock, featured, hex]) => ({
      name, brand, gender, price, mrp, sizes, colors, stock, featured,
      category: byName[cat],
      description: `${name} by ${brand}. Soft, breathable fabric with a comfortable fit – made for everyday wear. Machine washable.`,
      images: imgs(name, hex),
    }))
  );

  console.log(`Seeded ${cats.length} categories, ${products.length} products and the admin user (admin@store.com / admin123)`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
