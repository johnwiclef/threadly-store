import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, img, rupees, discount } from '../api';
import { useApp } from '../context';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useApp();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [i, setI] = useState(0);
  const [size, setSize] = useState('');
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setP(null); setI(0); setSize(''); setColor(''); setQty(1); setMsg('');
    api(`/products/${id}`).then(setP).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="container empty">{error}</div>;
  if (!p) return <div className="container empty">Loading…</div>;

  const off = discount(p);
  const n = p.images.length;
  const go = (d) => setI((x) => (x + d + n) % n);

  const add = () => {
    if (p.sizes.length && !size) return setMsg('⚠️ Please choose a size');
    if (p.colors.length && !color) return setMsg('⚠️ Please choose a colour');
    addToCart({ product: p._id, name: p.name, image: p.images[0], price: p.price, qty, size, color, stock: p.stock });
    setMsg('added');
  };

  return (
    <div className="container pd">
      <div className="gallery">
        <div className="thumbs">
          {p.images.map((u, k) => <img key={k} src={img(u)} alt="" className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}
        </div>
        <div className="main-img">
          <img src={img(p.images[i])} alt={p.name} />
          {n > 1 && <><button className="arrow l" onClick={() => go(-1)}>‹</button><button className="arrow r" onClick={() => go(1)}>›</button></>}
          {off > 0 && <span className="tag tag-off">{off}% OFF</span>}
        </div>
      </div>

      <div className="info">
        <small>{p.category?.name} · {p.gender}</small>
        <h1>{p.name}</h1>
        {p.brand && <p className="brand">by {p.brand}</p>}
        <div className="price big">
          <b>{rupees(p.price)}</b>{off > 0 && <><s>{rupees(p.mrp)}</s><span className="save">Save {rupees(p.mrp - p.price)}</span></>}
        </div>

        {p.colors.length > 0 && (
          <div className="opt"><h4>Colour: <span>{color || 'Select'}</span></h4>
            <div className="swatches">
              {p.colors.map((c) => <button key={c.name} title={c.name} className={`swatch lg ${color === c.name ? 'on' : ''}`} style={{ background: c.hex }} onClick={() => setColor(c.name)} />)}
            </div>
          </div>
        )}
        {p.sizes.length > 0 && (
          <div className="opt"><h4>Size</h4>
            <div className="chips">{p.sizes.map((s) => <button key={s} className={`chip ${size === s ? 'on' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div>
          </div>
        )}

        {p.stock > 0 ? (
          <>
            <div className="opt qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span>{qty}</span><button onClick={() => setQty(Math.min(p.stock, qty + 1))}>+</button>
              {p.stock <= 5 && <small className="low">Only {p.stock} left!</small>}
            </div>
            <button className="btn btn-primary wide" onClick={add}>Add to bag 🛍️</button>
          </>
        ) : <button className="btn wide" disabled>Sold out</button>}

        {msg === 'added' ? <p className="ok">Added to your bag. <Link to="/cart">View bag →</Link></p> : msg && <p className="warn">{msg}</p>}
        <p className="desc">{p.description}</p>
      </div>
    </div>
  );
}
