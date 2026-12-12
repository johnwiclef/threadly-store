import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, img } from '../api';
import ProductCard from '../components/ProductCard';

const GRADS = [
  'linear-gradient(135deg,#ff4d8d,#ff9f1c)', 'linear-gradient(135deg,#3a86ff,#7c3aed)',
  'linear-gradient(135deg,#06d6a0,#3a86ff)', 'linear-gradient(135deg,#ff9f1c,#e63946)',
  'linear-gradient(135deg,#7c3aed,#ff4d8d)', 'linear-gradient(135deg,#e63946,#7c3aed)',
  'linear-gradient(135deg,#ffd166,#06d6a0)',
];

export default function Home() {
  const [cats, setCats] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [fresh, setFresh] = useState([]);

  useEffect(() => {
    api('/categories').then(setCats).catch(() => {});
    api('/products?featured=true&limit=8').then((d) => setFeatured(d.products)).catch(() => {});
    api('/products?sort=newest&limit=4').then((d) => setFresh(d.products)).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="pill pill-light">New season • Up to 50% off</span>
            <h1>Wear your <em>colour</em>.<br />Own your style.</h1>
            <p>Tees, jeans, dresses, kurtas and more – delivered to your door with cash on delivery.</p>
            <Link to="/shop" className="btn btn-light">Shop now →</Link>
            <Link to="/shop?sort=price-asc" className="btn btn-ghost">Best prices</Link>
          </div>
          <div className="hero-blobs"><i /><i /><i /></div>
        </div>
      </section>

      <section className="container section">
        <h2 className="title">Shop by category</h2>
        <div className="cat-grid">
          {cats.map((c, i) => (
            <Link key={c._id} to={`/shop?category=${c.slug}`} className="cat" style={{ background: GRADS[i % GRADS.length] }}>
              {c.image && <img src={img(c.image)} alt="" />}
              <div><b>{c.name}</b><small>{c.productCount} items</small></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <h2 className="title">Featured picks ⭐</h2>
        <div className="grid">{featured.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      </section>

      <section className="strip">
        <div className="container strip-inner">
          <div>🚚 Free delivery on all orders</div><div>💵 Cash on delivery</div><div>↩️ Easy returns</div><div>🎨 Loads of colours</div>
        </div>
      </section>

      <section className="container section">
        <h2 className="title">Just in 🆕</h2>
        <div className="grid">{fresh.map((p) => <ProductCard key={p._id} p={p} />)}</div>
      </section>
    </>
  );
}
